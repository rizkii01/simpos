import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { followUpApi, targetApi } from '@/api/endpoints'
import type { FollowUp, FollowUpStatus } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Modal, Select, Table, Td, Textarea } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

const STATUSES: FollowUpStatus[] = [
  'belum_dihubungi', 'sudah_dihubungi', 'dijadwalkan_ulang', 'selesai', 'tidak_dapat_dihubungi',
]

export function FollowUpsPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'followup.manage')
  const [edit, setEdit] = useState<FollowUp | null>(null)
  const [status, setStatus] = useState<FollowUpStatus>('belum_dihubungi')
  const [catatan, setCatatan] = useState('')

  const { data: rows = [], isLoading } = useQuery({ queryKey: ['follow-ups'], queryFn: followUpApi.list })
  const { data: targets = [] } = useQuery({ queryKey: ['targets-all'], queryFn: () => targetApi.list() })

  const save = useMutation({
    mutationFn: () => {
      if (!edit) throw new Error('Tidak ada data.')
      return followUpApi.update(edit.id, { status, catatan: catatan || null })
    },
    onSuccess: () => { notify('Status tindak lanjut diperbarui.'); setEdit(null); void qc.invalidateQueries({ queryKey: ['follow-ups'] }) },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const targetLabel = (id: string) => targets.find((t) => t.id === id)?.kodeInternal ?? id

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Tindak Lanjut Administratif</h1>
        <p className="text-xs text-slate-500">Daftar sasaran yang belum hadir pada sesi terjadwal; catatan bersifat administratif, bukan klinis.</p>
      </div>

      <Card>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : rows.length === 0 ? (
          <EmptyState title="Tidak ada tindak lanjut" />
        ) : (
          <Table headers={['Sasaran', 'Alasan Administratif', 'Jadwal', 'Penanggung Jawab', 'Status', 'Aksi']}>
            {rows.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50/70">
                <Td className="font-mono text-xs">{targetLabel(f.targetId)}</Td>
                <Td><p className="text-sm text-slate-700">{f.alasanAdministratif}</p><p className="text-[11px] text-slate-400">{f.catatan ?? ''}</p></Td>
                <Td className="text-xs">{f.jadwal}</Td>
                <Td className="text-xs">{f.penanggungJawab}</Td>
                <Td><StatusBadge status={f.status} /></Td>
                <Td>
                  {canManage && <Button variant="ghost" size="sm" onClick={() => {
                    setEdit(f); setStatus(f.status); setCatatan(f.catatan ?? '')
                  }}>Ubah Status</Button>}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={!!edit} onClose={() => setEdit(null)} title="Ubah Tindak Lanjut"
        footer={<>
          <Button variant="outline" onClick={() => setEdit(null)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate()}>Simpan</Button>
        </>}>
        <Field label="Status" required>
          <Select value={status} onChange={(e) => setStatus(e.target.value as FollowUpStatus)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </Select>
        </Field>
        <Field label="Catatan administratif"><Textarea rows={3} value={catatan} onChange={(e) => setCatatan(e.target.value)} /></Field>
      </Modal>
    </div>
  )
}
