import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { cadreApi, posyanduApi } from '@/api/endpoints'
import type { Cadre } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Input, Modal, Select, Table, Td } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

export function CadresPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'cadre.manage')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<Partial<Cadre>>({ nama: '', kontakKerja: '', peran: 'Kader Penimbangan', posyanduId: '' })

  const { data: cadres = [], isLoading } = useQuery({ queryKey: ['cadres'], queryFn: cadreApi.list })
  const { data: posyandu = [] } = useQuery({ queryKey: ['posyandu'], queryFn: posyanduApi.list })

  const invalidate = () => void qc.invalidateQueries({ queryKey: ['cadres'] })
  const save = useMutation({
    mutationFn: (payload: Partial<Cadre>) => cadreApi.create(payload),
    onSuccess: () => { notify('Kader ditambahkan dan penugasan dicatat.'); setOpen(false); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })
  const status = useMutation({
    mutationFn: ({ id, value }: { id: string; value: Cadre['status'] }) => cadreApi.update(id, { status: value }),
    onSuccess: () => { notify('Status kader diperbarui.'); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const nameOf = (id: string) => posyandu.find((p) => p.id === id)?.nama ?? id
  const rows = cadres.filter((c) =>
    !search || `${c.nama} ${c.peran} ${nameOf(c.posyanduId)}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Data Kader & Penugasan</h1>
          <p className="text-xs text-slate-500">Data pribadi dibatasi pada kebutuhan koordinasi; nomor identitas tidak diwajibkan.</p>
        </div>
        {canManage && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Tambah Kader</Button>}
      </div>

      <Card>
        <div className="relative mb-4 max-w-xs">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input className="pl-9" placeholder="Cari nama, peran, Posyandu…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : rows.length === 0 ? (
          <EmptyState title="Tidak ada data kader" />
        ) : (
          <Table headers={['Nama', 'Peran', 'Penempatan', 'Mulai / Akhir Tugas', 'Status', 'Aksi']}>
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/70">
                <Td>
                  <p className="font-medium text-slate-900">{c.nama}</p>
                  <p className="text-xs text-slate-500">{c.kontakKerja}</p>
                </Td>
                <Td>{c.peran}</Td>
                <Td>{nameOf(c.posyanduId)}</Td>
                <Td className="text-xs">{c.tanggalMulai} {c.tanggalAkhir ? `– ${c.tanggalAkhir}` : '– sekarang'}</Td>
                <Td><StatusBadge status={c.status} /></Td>
                <Td>
                  {canManage && (
                    <Button variant="ghost" size="sm"
                      onClick={() => status.mutate({ id: c.id, value: c.status === 'aktif' ? 'nonaktif' : 'aktif' })}>
                      {c.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Kader & Penugasan"
        footer={<>
          <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate({ ...form, posyanduId: form.posyanduId || posyandu[0]?.id })}>
            {save.isPending ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </>}>
        <div className="space-y-3">
          <Field label="Nama" required><Input value={form.nama ?? ''} onChange={(e) => setForm({ ...form, nama: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Kontak kerja (opsional)"><Input value={form.kontakKerja ?? ''} onChange={(e) => setForm({ ...form, kontakKerja: e.target.value })} /></Field>
            <Field label="Peran"><Input value={form.peran ?? ''} onChange={(e) => setForm({ ...form, peran: e.target.value })} /></Field>
          </div>
          <Field label="Penempatan Posyandu">
            <Select value={form.posyanduId || posyandu[0]?.id || ''} onChange={(e) => setForm({ ...form, posyanduId: e.target.value })}>
              {posyandu.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </Select>
          </Field>
        </div>
      </Modal>
    </div>
  )
}
