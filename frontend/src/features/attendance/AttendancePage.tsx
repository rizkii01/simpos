import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QrCode } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { activityApi, attendanceApi, cadreApi, taskApi } from '@/api/endpoints'
import type { Attendance, AttendanceStatus, TaskStatus } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, Field, Input, Modal, Select, Td, Table, Textarea } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

const TASK_STATUSES: TaskStatus[] = ['belum_dimulai', 'berlangsung', 'selesai', 'perlu_tindak_lanjut']
const ATT_STATUSES: AttendanceStatus[] = ['hadir', 'izin', 'tidak_hadir']

export function AttendancePage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'attendance.manage')
  const canCorrect = can(user?.role, 'attendance.correct')
  const canTaskManage = can(user?.role, 'task.manage')

  const [checkInCode, setCheckInCode] = useState('')
  const [activityId, setActivityId] = useState('')
  const [cadreId, setCadreId] = useState('')
  const [correcting, setCorrecting] = useState<Attendance | null>(null)
  const [reason, setReason] = useState('')
  const [correctStatus, setCorrectStatus] = useState<AttendanceStatus>('hadir')

  const { data: tasks = [] } = useQuery({ queryKey: ['tasks'], queryFn: taskApi.list })
  const { data: attendances = [] } = useQuery({ queryKey: ['attendances'], queryFn: attendanceApi.list })
  const { data: activities = [] } = useQuery({ queryKey: ['activities'], queryFn: activityApi.list })
  const { data: cadres = [] } = useQuery({
    queryKey: ['cadres'],
    queryFn: cadreApi.list,
    enabled: can(user?.role, 'cadre.view'),
  })
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['attendances'] })
    void qc.invalidateQueries({ queryKey: ['tasks'] })
  }

  const checkIn = useMutation({
    mutationFn: () => attendanceApi.checkIn({ kode: checkInCode, activityId, cadreId }),
    onSuccess: () => { notify('Check-in tercatat.'); setCheckInCode(''); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const updateTask = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) => taskApi.update(id, { status }),
    onSuccess: () => { notify('Status tugas diperbarui.'); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const correct = useMutation({
    mutationFn: () => {
      if (!correcting) throw new Error('Tidak ada absensi yang dipilih.')
      return attendanceApi.correct(correcting.id, { status: correctStatus, alasanKoreksi: reason })
    },
    onSuccess: () => { notify('Koreksi absensi tersimpan dengan alasan & audit log.'); setCorrecting(null); setReason(''); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const activityName = (id: string) => activities.find((a) => a.id === id)?.jenis ?? id
  const cadreName = (id: string) => {
    if (id === 'kdr-001' && user?.role === 'kader') return user.name
    return cadres.find((c) => c.id === id)?.nama ?? id
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Penugasan & Kehadiran Kader</h1>
        <p className="text-xs text-slate-500">Koreksi absensi hanya oleh pengurus berwenang dan wajib mencantumkan alasan.</p>
      </div>

      {canManage && (
        <Card title="Check-in kegiatan (QR / kode)" subtitle="Kode kegiatan tersedia di halaman Jadwal & Kegiatan">
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label="Kegiatan">
              <Select value={activityId || activities[0]?.id || ''} onChange={(e) => setActivityId(e.target.value)}>
                {activities.map((a) => <option key={a.id} value={a.id}>{a.tanggal} · {a.jenis}</option>)}
              </Select>
            </Field>
            <Field label="Kader">
              <Select value={cadreId || cadres[0]?.id || ''} onChange={(e) => setCadreId(e.target.value)}>
                {cadres.map((c) => <option key={c.id} value={c.id}>{c.nama}</option>)}
              </Select>
            </Field>
            <Field label="Kode check-in">
              <Input value={checkInCode} onChange={(e) => setCheckInCode(e.target.value)} placeholder="CHK-…" />
            </Field>
            <div className="flex items-end">
              <Button className="w-full" disabled={checkIn.isPending} onClick={() => checkIn.mutate()}>
                <QrCode className="h-4 w-4" /> Check-in
              </Button>
            </div>
          </div>
        </Card>
      )}

      <Card title="Daftar Tugas">
        <Table headers={['Tugas', 'Kader', 'Kegiatan', 'Tenggat', 'Status']}>
          {tasks.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50/70">
              <Td>{t.deskripsi}</Td>
              <Td>{cadreName(t.cadreId)}</Td>
              <Td className="text-xs">{activityName(t.activityId)}</Td>
              <Td className="text-xs">{t.tenggat}</Td>
              <Td>
                {canTaskManage ? (
                  <Select className="w-40 py-1 text-xs" value={t.status}
                    onChange={(e) => updateTask.mutate({ id: t.id, status: e.target.value as TaskStatus })}>
                    {TASK_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </Select>
                ) : <StatusBadge status={t.status} />}
              </Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Rekap Absensi">
        <Table headers={['Kegiatan', 'Kader', 'Status', 'Metode', 'Alasan Koreksi', 'Aksi']}>
          {attendances.map((a) => (
            <tr key={a.id} className="hover:bg-slate-50/70">
              <Td className="text-xs">{activityName(a.activityId)}</Td>
              <Td>{cadreName(a.cadreId)}</Td>
              <Td><StatusBadge status={a.status} /></Td>
              <Td className="text-xs uppercase">{a.metode}</Td>
              <Td className="text-xs text-slate-500">{a.alasanKoreksi ?? '—'}</Td>
              <Td>
                {canCorrect && <Button variant="ghost" size="sm" onClick={() => { setCorrecting(a); setCorrectStatus(a.status); setReason('') }}>Koreksi</Button>}
              </Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={!!correcting} onClose={() => setCorrecting(null)} title="Koreksi Absensi"
        footer={<>
          <Button variant="outline" onClick={() => setCorrecting(null)}>Batal</Button>
          <Button disabled={correct.isPending} onClick={() => correct.mutate()}>Simpan Koreksi</Button>
        </>}>
        <Field label="Status yang benar" required>
          <Select value={correctStatus} onChange={(e) => setCorrectStatus(e.target.value as AttendanceStatus)}>
            {ATT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </Select>
        </Field>
        <Field label="Alasan koreksi" required hint="Wajib diisi dan akan tercatat pada audit log">
          <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: bukti check-in QR terverifikasi" />
        </Field>
      </Modal>
    </div>
  )
}
