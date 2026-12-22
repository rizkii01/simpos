import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download, Plus } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { activityApi, posyanduApi, reportApi } from '@/api/endpoints'
import type { ActivityReport, ReportStatus } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Input, Modal, Select, Table, Td, Textarea } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

const REPORT_STATUSES: ReportStatus[] = ['draft', 'diajukan', 'disetujui', 'perlu_revisi']

export function ReportsPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'report.manage')
  const canVerify = can(user?.role, 'report.verify')
  const canExport = can(user?.role, 'report.export')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Partial<ActivityReport>>({ periode: 'Desember 2026', ringkasan: '', jumlahKaderHadir: 0 })

  const { data: reports = [], isLoading } = useQuery({ queryKey: ['reports'], queryFn: reportApi.list })
  const { data: activities = [] } = useQuery({ queryKey: ['activities'], queryFn: activityApi.list })
  const { data: posyandu = [] } = useQuery({
    queryKey: ['posyandu'],
    queryFn: posyanduApi.list,
    enabled: can(user?.role, 'posyandu.view'),
  })
  const invalidate = () => void qc.invalidateQueries({ queryKey: ['reports'] })

  const save = useMutation({
    mutationFn: (payload: Partial<ActivityReport>) => reportApi.create(payload),
    onSuccess: () => { notify('Laporan diajukan untuk pemeriksaan.'); setOpen(false); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const verify = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReportStatus }) => reportApi.verify(id, { status }),
    onSuccess: () => { notify('Status pemeriksaan diperbarui.'); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const exportCsv = () => {
    const header = ['ID', 'Periode', 'Posyandu', 'Ringkasan', 'Jumlah Kader Hadir', 'Status']
    const lines = reports.map((r) => [
      r.id, r.periode, posyandu.find((p) => p.id === r.posyanduId)?.nama ?? r.posyanduId,
      `"${r.ringkasan.replace(/"/g, '""')}"`, String(r.jumlahKaderHadir), r.status,
    ].join(','))
    const blob = new Blob(['\uFEFF' + [header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'laporan-kegiatan-dummy.csv'
    a.click()
    URL.revokeObjectURL(url)
    notify('Ekspor CSV (data dummy) diunduh.')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Laporan Kegiatan Posyandu</h1>
          <p className="text-xs text-slate-500">Ringkasan umum saja; data pemeriksaan individu tidak disalin ke laporan ini.</p>
        </div>
        <div className="flex gap-2">
          {canExport && <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> Ekspor CSV</Button>}
          {canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Ajukan Laporan</Button>}
        </div>
      </div>

      <Card>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : reports.length === 0 ? (
          <EmptyState title="Belum ada laporan" />
        ) : (
          <Table headers={['Periode', 'Kegiatan', 'Ringkasan', 'Kader Hadir', 'Status', 'Pemeriksaan']}>
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/70">
                <Td className="whitespace-nowrap text-xs">{r.periode}</Td>
                <Td className="text-xs">{activities.find((a) => a.id === r.activityId)?.jenis ?? r.activityId}</Td>
                <Td><p className="text-sm text-slate-700">{r.ringkasan}</p><p className="text-[11px] text-slate-400">Oleh {r.pengirim}</p></Td>
                <Td className="tabular-nums">{r.jumlahKaderHadir}</Td>
                <Td><StatusBadge status={r.status} /></Td>
                <Td>
                  {canVerify ? (
                    <Select className="w-36 py-1 text-xs" value={r.status}
                      onChange={(e) => verify.mutate({ id: r.id, status: e.target.value as ReportStatus })}>
                      {REPORT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </Select>
                  ) : <span className="text-xs text-slate-500">{r.catatanPemeriksaan ?? '—'}</span>}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Ajukan Laporan Kegiatan"
        footer={<>
          <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate({ ...form, activityId: form.activityId || activities[0]?.id })}>
            {save.isPending ? 'Mengirim…' : 'Ajukan'}
          </Button>
        </>}>
        <div className="space-y-3">
          <Field label="Kegiatan" required>
            <Select value={form.activityId || activities[0]?.id || ''} onChange={(e) => setForm({ ...form, activityId: e.target.value })}>
              {activities.map((a) => <option key={a.id} value={a.id}>{a.tanggal} · {a.jenis}</option>)}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Periode" required><Input value={form.periode ?? ''} onChange={(e) => setForm({ ...form, periode: e.target.value })} /></Field>
            <Field label="Jumlah kader hadir" required>
              <Input type="number" min={0} value={form.jumlahKaderHadir ?? 0} onChange={(e) => setForm({ ...form, jumlahKaderHadir: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Ringkasan umum" required>
            <Textarea rows={3} value={form.ringkasan ?? ''} onChange={(e) => setForm({ ...form, ringkasan: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
