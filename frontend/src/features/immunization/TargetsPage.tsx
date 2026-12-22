import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { targetApi } from '@/api/endpoints'
import type { ImmunizationTarget } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Input, Modal, Table, Td } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

export function TargetsPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'target.manage')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Partial<ImmunizationTarget>>({ identitasTampilan: '', tanggalLahir: '', kelompokUmur: '', kontakWali: '' })

  const { data: targets = [], isLoading } = useQuery({ queryKey: ['targets', search], queryFn: () => targetApi.list(search) })
  const save = useMutation({
    mutationFn: (payload: Partial<ImmunizationTarget>) => targetApi.create(payload),
    onSuccess: () => { notify('Sasaran ditambahkan dengan ID internal.'); setOpen(false); void qc.invalidateQueries({ queryKey: ['targets'] }) },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Data Sasaran Imunisasi</h1>
          <p className="text-xs text-slate-500">Data minimum & ID internal; NIK/nomor rekam medis tidak digunakan sebagai kunci aplikasi.</p>
        </div>
        {canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Tambah Sasaran</Button>}
      </div>

      <Card>
        <div className="relative mb-4 max-w-xs">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input className="pl-9" placeholder="Cari kode internal atau identitas…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : targets.length === 0 ? (
          <EmptyState title="Tidak ada sasaran" description="Pencarian dibatasi oleh wilayah kerja dan hak akses." />
        ) : (
          <Table headers={['ID Internal', 'Identitas Tampilan', 'Umur / Lahir', 'Wilayah', 'Kontak Wali', 'Status']}>
            {targets.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/70">
                <Td className="font-mono text-xs">{t.kodeInternal}</Td>
                <Td className="font-medium text-slate-900">{t.identitasTampilan}</Td>
                <Td className="text-xs">{t.kelompokUmur}<br /><span className="text-slate-400">{t.tanggalLahir}</span></Td>
                <Td>{t.wilayah}</Td>
                <Td className="text-xs text-slate-500">{t.kontakWali ?? '—'}</Td>
                <Td><StatusBadge status={t.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Sasaran (Data Minimum)"
        footer={<>
          <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate(form)}>{save.isPending ? 'Menyimpan…' : 'Simpan'}</Button>
        </>}>
        <div className="space-y-3">
          <Field label="Identitas tampilan" required hint="Gunakan identitas anonim/fiktif pada lingkungan pengembangan">
            <Input value={form.identitasTampilan ?? ''} onChange={(e) => setForm({ ...form, identitasTampilan: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tanggal lahir"><Input type="date" value={form.tanggalLahir ?? ''} onChange={(e) => setForm({ ...form, tanggalLahir: e.target.value })} /></Field>
            <Field label="Kelompok umur"><Input value={form.kelompokUmur ?? ''} onChange={(e) => setForm({ ...form, kelompokUmur: e.target.value })} placeholder="12 bulan" /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Wilayah"><Input value={form.wilayah ?? (user?.wilayah === 'Semua Wilayah' ? '' : user?.wilayah)} onChange={(e) => setForm({ ...form, wilayah: e.target.value })} /></Field>
            <Field label="Kontak wali (bila diizinkan)"><Input value={form.kontakWali ?? ''} onChange={(e) => setForm({ ...form, kontakWali: e.target.value })} /></Field>
          </div>
        </div>
      </Modal>
    </div>
  )
}
