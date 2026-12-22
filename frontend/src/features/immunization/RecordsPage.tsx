import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { recordApi, sessionApi, targetApi, visitApi } from '@/api/endpoints'
import type { ImmunizationRecord, ImmunizationVisit, VisitStatus } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Input, Modal, Select, Table, Td, Textarea } from '@/components/ui'
import { can } from '@/lib/permissions'
import { useAuth } from '@/context/AuthContext'

const VISIT_STATUSES: VisitStatus[] = ['hadir', 'tidak_hadir', 'ditunda']

export function RecordsPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canInput = can(user?.role, 'visit.manage')
  const canRevise = can(user?.role, 'record.revise')

  const [visitOpen, setVisitOpen] = useState(false)
  const [recordOpen, setRecordOpen] = useState(false)
  const [revisi, setRevisi] = useState<ImmunizationRecord | null>(null)
  const [alasan, setAlasan] = useState('')
  const [visitForm, setVisitForm] = useState<Partial<ImmunizationVisit>>({ status: 'hadir' })
  const [recordForm, setRecordForm] = useState<Partial<ImmunizationRecord>>({ jenisVaksin: '', dosisUrutan: 'Dosis 1', batchLot: '' })
  const [revisiForm, setRevisiForm] = useState<{ jenisVaksin: string; dosisUrutan: string }>({ jenisVaksin: '', dosisUrutan: '' })

  const { data: visits = [] } = useQuery({ queryKey: ['visits'], queryFn: visitApi.list, enabled: canInput })
  const { data: records = [], isLoading } = useQuery({ queryKey: ['records'], queryFn: recordApi.list })
  const { data: targets = [] } = useQuery({ queryKey: ['targets-all'], queryFn: () => targetApi.list() })
  const { data: sessions = [] } = useQuery({ queryKey: ['sessions'], queryFn: sessionApi.list })

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['records'] })
    void qc.invalidateQueries({ queryKey: ['visits'] })
  }
  const saveVisit = useMutation({
    mutationFn: () => visitApi.create(visitForm),
    onSuccess: () => { notify('Kunjungan dicatat.'); setVisitOpen(false); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const saveRecord = useMutation({
    mutationFn: () => recordApi.create({ ...recordForm, batchLot: recordForm.batchLot || null }),
    onSuccess: () => { notify('Catatan imunisasi tersimpan dengan identitas petugas.'); setRecordOpen(false); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const saveRevisi = useMutation({
    mutationFn: () => {
      if (!revisi) throw new Error('Tidak ada catatan yang dipilih.')
      return recordApi.revise(revisi.id, { ...revisiForm, revisiAlasan: alasan })
    },
    onSuccess: () => { notify('Revisi tersimpan dengan alasan dan audit log.'); setRevisi(null); setAlasan(''); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const targetLabel = (id: string) => targets.find((t) => t.id === id)?.kodeInternal ?? id

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Kunjungan & Catatan Imunisasi</h1>
          <p className="text-xs text-slate-500">Khusus tenaga kesehatan berwenang. Sistem tidak menentukan kontraindikasi atau keputusan klinis.</p>
        </div>
        {canInput && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setVisitOpen(true)}><Plus className="h-4 w-4" /> Catat Kunjungan</Button>
            <Button onClick={() => setRecordOpen(true)}><Plus className="h-4 w-4" /> Catat Imunisasi</Button>
          </div>
        )}
      </div>

      {!canInput && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <ShieldAlert className="h-4 w-4 shrink-0" /> Hak akses Anda tidak mencakup input atau koreksi catatan klinis.
        </div>
      )}

      {canInput && (
        <Card title="Catatan Kunjungan">
          <Table headers={['Sasaran', 'Sesi', 'Tanggal', 'Status', 'Petugas']}>
            {visits.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/70">
                <Td className="font-mono text-xs">{targetLabel(v.targetId)}</Td>
                <Td className="text-xs">{sessions.find((s) => s.id === v.sessionId)?.lokasi ?? v.sessionId}</Td>
                <Td className="text-xs">{v.tanggal}</Td>
                <Td><StatusBadge status={v.status} /></Td>
                <Td className="text-xs">{v.petugas}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}

      <Card title="Riwayat Pemberian Imunisasi">
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : records.length === 0 ? (
          <EmptyState title="Belum ada catatan imunisasi" />
        ) : (
          <Table headers={['Sasaran', 'Jenis Vaksin', 'Tanggal', 'Dosis/Urutan', 'Batch/Lot', 'Petugas', 'Aksi']}>
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/70">
                <Td className="font-mono text-xs">{targetLabel(r.targetId)}</Td>
                <Td className="font-medium text-slate-900">{r.jenisVaksin}</Td>
                <Td className="text-xs">{r.tanggalPemberian}</Td>
                <Td className="text-xs">{r.dosisUrutan}</Td>
                <Td className="font-mono text-xs text-slate-500">{r.batchLot ?? '—'}</Td>
                <Td className="text-xs">{r.petugasPencatat}</Td>
                <Td>
                  {canRevise && <Button variant="ghost" size="sm" onClick={() => {
                    setRevisi(r); setRevisiForm({ jenisVaksin: r.jenisVaksin, dosisUrutan: r.dosisUrutan }); setAlasan('')
                  }}>Revisi</Button>}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={visitOpen} onClose={() => setVisitOpen(false)} title="Catat Kunjungan Sasaran"
        footer={<>
          <Button variant="outline" onClick={() => setVisitOpen(false)}>Batal</Button>
          <Button disabled={saveVisit.isPending} onClick={() => saveVisit.mutate()}>Simpan</Button>
        </>}>
        <div className="space-y-3">
          <Field label="Sasaran" required>
            <Select value={visitForm.targetId ?? targets[0]?.id ?? ''} onChange={(e) => setVisitForm({ ...visitForm, targetId: e.target.value })}>
              {targets.map((t) => <option key={t.id} value={t.id}>{t.kodeInternal} · {t.identitasTampilan}</option>)}
            </Select>
          </Field>
          <Field label="Sesi" required>
            <Select value={visitForm.sessionId ?? sessions[0]?.id ?? ''} onChange={(e) => setVisitForm({ ...visitForm, sessionId: e.target.value })}>
              {sessions.map((s) => <option key={s.id} value={s.id}>{s.tanggal} · {s.lokasi}</option>)}
            </Select>
          </Field>
          <Field label="Status layanan" required>
            <Select value={visitForm.status ?? 'hadir'} onChange={(e) => setVisitForm({ ...visitForm, status: e.target.value as VisitStatus })}>
              {VISIT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </Select>
          </Field>
        </div>
      </Modal>

      <Modal open={recordOpen} onClose={() => setRecordOpen(false)} title="Catat Pemberian Imunisasi"
        footer={<>
          <Button variant="outline" onClick={() => setRecordOpen(false)}>Batal</Button>
          <Button disabled={saveRecord.isPending} onClick={() => saveRecord.mutate()}>Simpan</Button>
        </>}>
        <div className="space-y-3">
          <Field label="Kunjungan" required>
            <Select value={recordForm.visitId ?? visits[0]?.id ?? ''} onChange={(e) => setRecordForm({ ...recordForm, visitId: e.target.value })}>
              {visits.map((v) => <option key={v.id} value={v.id}>{targetLabel(v.targetId)} · {v.tanggal}</option>)}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Jenis vaksin (nomenklatur resmi)" required>
              <Input value={recordForm.jenisVaksin ?? ''} onChange={(e) => setRecordForm({ ...recordForm, jenisVaksin: e.target.value })} />
            </Field>
            <Field label="Dosis / urutan" required>
              <Input value={recordForm.dosisUrutan ?? ''} onChange={(e) => setRecordForm({ ...recordForm, dosisUrutan: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tanggal pemberian" required>
              <Input type="date" value={recordForm.tanggalPemberian ?? ''} onChange={(e) => setRecordForm({ ...recordForm, tanggalPemberian: e.target.value })} />
            </Field>
            <Field label="Batch / lot (bila diwajibkan)">
              <Input value={recordForm.batchLot ?? ''} onChange={(e) => setRecordForm({ ...recordForm, batchLot: e.target.value })} />
            </Field>
          </div>
          <Field label="Target" required>
            <Select value={recordForm.targetId ?? targets[0]?.id ?? ''} onChange={(e) => setRecordForm({ ...recordForm, targetId: e.target.value })}>
              {targets.map((t) => <option key={t.id} value={t.id}>{t.kodeInternal}</option>)}
            </Select>
          </Field>
        </div>
      </Modal>

      <Modal open={!!revisi} onClose={() => setRevisi(null)} title="Revisi Catatan Imunisasi"
        footer={<>
          <Button variant="outline" onClick={() => setRevisi(null)}>Batal</Button>
          <Button disabled={saveRevisi.isPending} onClick={() => saveRevisi.mutate()}>Simpan Revisi</Button>
        </>}>
        <Field label="Jenis vaksin"><Input value={revisiForm.jenisVaksin} onChange={(e) => setRevisiForm({ ...revisiForm, jenisVaksin: e.target.value })} /></Field>
        <Field label="Dosis / urutan"><Input value={revisiForm.dosisUrutan} onChange={(e) => setRevisiForm({ ...revisiForm, dosisUrutan: e.target.value })} /></Field>
        <Field label="Alasan revisi" required hint="Wajib diisi; nilai sebelum/sesudah tercatat di audit log">
          <Textarea rows={3} value={alasan} onChange={(e) => setAlasan(e.target.value)} />
        </Field>
      </Modal>
    </div>
  )
}
