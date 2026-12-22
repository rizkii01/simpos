import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { sessionApi, targetApi } from '@/api/endpoints'
import type { ImmunizationSession } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, Field, Input, Modal, Table, Td } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

export function SessionsPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'session.manage')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Partial<ImmunizationSession>>({ tanggal: '', waktu: '08:30', lokasi: '', penanggungJawab: '' })

  const { data: sessions = [] } = useQuery({ queryKey: ['sessions'], queryFn: sessionApi.list })
  const { data: targets = [] } = useQuery({ queryKey: ['targets-all'], queryFn: () => targetApi.list() })
  const save = useMutation({
    mutationFn: (payload: Partial<ImmunizationSession>) => sessionApi.create(payload),
    onSuccess: () => { notify('Sesi imunisasi dibuat. Penentuan jadwal klinis tetap divalidasi nakes.'); setOpen(false); void qc.invalidateQueries({ queryKey: ['sessions'] }) },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Jadwal Sesi Imunisasi</h1>
          <p className="text-xs text-slate-500">Pengingat bersifat administratif; kelayakan vaksin tetap menjadi kewenangan tenaga kesehatan.</p>
        </div>
        {canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Buat Sesi</Button>}
      </div>

      <Card>
        <Table headers={['Tanggal & Waktu', 'Lokasi', 'Penanggung Jawab', 'Sasaran Direncanakan', 'Status']}>
          {sessions.map((s) => (
            <tr key={s.id} className="hover:bg-slate-50/70">
              <Td className="whitespace-nowrap text-xs">{s.tanggal} · {s.waktu}</Td>
              <Td className="font-medium text-slate-900">{s.lokasi}</Td>
              <Td>{s.penanggungJawab}</Td>
              <Td className="text-xs">
                {s.targetIds.length ? s.targetIds.map((id) => targets.find((t) => t.id === id)?.kodeInternal ?? id).join(', ') : 'Belum ditentukan'}
              </Td>
              <Td><StatusBadge status={s.status} /></Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Buat Sesi Imunisasi"
        footer={<>
          <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate(form)}>{save.isPending ? 'Menyimpan…' : 'Simpan'}</Button>
        </>}>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tanggal" required><Input type="date" value={form.tanggal ?? ''} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} /></Field>
            <Field label="Waktu" required><Input type="time" value={form.waktu ?? ''} onChange={(e) => setForm({ ...form, waktu: e.target.value })} /></Field>
          </div>
          <Field label="Lokasi" required><Input value={form.lokasi ?? ''} onChange={(e) => setForm({ ...form, lokasi: e.target.value })} /></Field>
          <Field label="Penanggung jawab"><Input value={form.penanggungJawab ?? ''} onChange={(e) => setForm({ ...form, penanggungJawab: e.target.value })} /></Field>
          <Field label="Sasaran direncanakan" hint="Daftar sasaran diverifikasi petugas sesuai SOP">
            <select
              multiple
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              value={form.targetIds ?? []}
              onChange={(e) => setForm({ ...form, targetIds: Array.from(e.target.selectedOptions, (o) => o.value) })}
            >
              {targets.map((t) => <option key={t.id} value={t.id}>{t.kodeInternal} · {t.identitasTampilan}</option>)}
            </select>
          </Field>
        </div>
      </Modal>
    </div>
  )
}
