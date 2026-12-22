import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { activityApi, posyanduApi } from '@/api/endpoints'
import type { Activity, ActivityStatus } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Input, Modal, Select, Table, Td } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

const STATUSES: ActivityStatus[] = ['direncanakan', 'berlangsung', 'selesai', 'dibatalkan', 'dijadwalkan_ulang']

export function ActivitiesPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'activity.manage')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Partial<Activity>>({ jenis: 'Posyandu Rutin Bulanan', tanggal: '', waktu: '08:00', lokasi: '', penanggungJawab: '' })

  const { data: activities = [], isLoading } = useQuery({ queryKey: ['activities'], queryFn: activityApi.list })
  const { data: posyandu = [] } = useQuery({
    queryKey: ['posyandu'],
    queryFn: posyanduApi.list,
    enabled: can(user?.role, 'posyandu.view'),
  })
  const invalidate = () => void qc.invalidateQueries({ queryKey: ['activities'] })

  const save = useMutation({
    mutationFn: (payload: Partial<Activity>) => activityApi.create(payload),
    onSuccess: () => { notify('Jadwal kegiatan dibuat.'); setOpen(false); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ActivityStatus }) => activityApi.update(id, { status }),
    onSuccess: () => { notify('Status kegiatan diperbarui.'); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const nameOf = (id: string) => posyandu.find((p) => p.id === id)?.nama ?? id

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Jadwal & Kegiatan Posyandu</h1>
          <p className="text-xs text-slate-500">Kode check-in QR hanya untuk identifikasi kegiatan, bukan data pribadi.</p>
        </div>
        {canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Buat Jadwal</Button>}
      </div>

      <Card>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : activities.length === 0 ? (
          <EmptyState title="Belum ada jadwal" />
        ) : (
          <Table headers={['Tanggal & Waktu', 'Kegiatan / Posyandu', 'Lokasi', 'Kode Check-in', 'Status', 'Aksi']}>
            {activities.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50/70">
                <Td className="whitespace-nowrap text-xs">{a.tanggal} · {a.waktu}</Td>
                <Td><p className="font-medium text-slate-900">{a.jenis}</p><p className="text-xs text-slate-500">{nameOf(a.posyanduId)}</p></Td>
                <Td>{a.lokasi}</Td>
                <Td className="font-mono text-xs text-slate-500">{a.checkInCode}</Td>
                <Td><StatusBadge status={a.status} /></Td>
                <Td>
                  {canManage && (
                    <Select className="w-40 py-1 text-xs" value={a.status}
                      onChange={(e) => changeStatus.mutate({ id: a.id, status: e.target.value as ActivityStatus })}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </Select>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Buat Jadwal Kegiatan"
        footer={<>
          <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate({ ...form, posyanduId: form.posyanduId || posyandu[0]?.id })}>
            {save.isPending ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </>}>
        <div className="space-y-3">
          <Field label="Posyandu" required>
            <Select value={form.posyanduId || posyandu[0]?.id || ''} onChange={(e) => setForm({ ...form, posyanduId: e.target.value })}>
              {posyandu.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </Select>
          </Field>
          <Field label="Jenis kegiatan" required><Input value={form.jenis ?? ''} onChange={(e) => setForm({ ...form, jenis: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tanggal" required><Input type="date" value={form.tanggal ?? ''} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} /></Field>
            <Field label="Waktu" required><Input type="time" value={form.waktu ?? ''} onChange={(e) => setForm({ ...form, waktu: e.target.value })} /></Field>
          </div>
          <Field label="Lokasi" required><Input value={form.lokasi ?? ''} onChange={(e) => setForm({ ...form, lokasi: e.target.value })} /></Field>
          <Field label="Penanggung jawab"><Input value={form.penanggungJawab ?? ''} onChange={(e) => setForm({ ...form, penanggungJawab: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  )
}
