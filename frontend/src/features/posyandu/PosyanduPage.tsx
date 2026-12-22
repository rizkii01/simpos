import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { History, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { posyanduApi } from '@/api/endpoints'
import type { AuditLog, Posyandu } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { useToast } from '@/components/ToastProvider'
import { Button, Card, EmptyState, Field, Input, Modal, Select, Td, Table } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

const EMPTY_FORM: Partial<Posyandu> = {
  kode: '', nama: '', wilayah: '', alamatUmum: '', penanggungJawab: '', status: 'aktif',
}

export function PosyanduPage() {
  const { user } = useAuth()
  const { notify } = useToast()
  const qc = useQueryClient()
  const canManage = can(user?.role, 'posyandu.manage')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Posyandu | null>(null)
  const [form, setForm] = useState<Partial<Posyandu>>(EMPTY_FORM)
  const [history, setHistory] = useState<{ posyandu: Posyandu; logs: AuditLog[] } | null>(null)

  const { data = [], isLoading } = useQuery({ queryKey: ['posyandu'], queryFn: posyanduApi.list })
  const invalidate = () => void qc.invalidateQueries({ queryKey: ['posyandu'] })

  const save = useMutation({
    mutationFn: (payload: Partial<Posyandu>) =>
      editing ? posyanduApi.update(editing.id, payload) : posyanduApi.create(payload),
    onSuccess: () => { notify(editing ? 'Data Posyandu diperbarui.' : 'Posyandu ditambahkan.'); setModalOpen(false); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Posyandu['status'] }) => posyanduApi.update(id, { status }),
    onSuccess: () => { notify('Status Posyandu diperbarui dan dicatat di audit log.'); invalidate() },
    onError: (e) => notify(getErrorMessage(e), 'error'),
  })

  const openForm = (row?: Posyandu) => {
    setEditing(row ?? null)
    setForm(row ? { ...row } : { ...EMPTY_FORM, wilayah: user?.wilayah === 'Semua Wilayah' ? '' : user?.wilayah })
    setModalOpen(true)
  }

  const showHistory = async (row: Posyandu) => {
    try {
      setHistory({ posyandu: row, logs: await posyanduApi.history(row.id) })
    } catch (e) { notify(getErrorMessage(e), 'error') }
  }

  const rows = data.filter((p) =>
    !search || `${p.kode} ${p.nama} ${p.wilayah}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Posyandu</h1>
          <p className="text-xs text-slate-500">Data Posyandu dinonaktifkan, tidak dihapus, agar riwayat tetap tertelusur.</p>
        </div>
        {canManage && <Button onClick={() => openForm()}><Plus className="h-4 w-4" /> Tambah Posyandu</Button>}
      </div>

      <Card>
        <div className="relative mb-4 max-w-xs">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input className="pl-9" placeholder="Cari kode, nama, wilayah…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {isLoading ? <p className="text-sm text-slate-500">Memuat…</p> : rows.length === 0 ? (
          <EmptyState title="Tidak ada Posyandu" description="Ubah kata kunci atau tambah data baru." />
        ) : (
          <Table headers={['Kode', 'Nama & Lokasi', 'Wilayah', 'Penanggung Jawab', 'Status', 'Aksi']}>
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <Td className="font-mono text-xs">{p.kode}</Td>
                <Td>
                  <p className="font-medium text-slate-900">{p.nama}</p>
                  <p className="text-xs text-slate-500">{p.alamatUmum}</p>
                </Td>
                <Td>{p.wilayah}</Td>
                <Td>{p.penanggungJawab}</Td>
                <Td><StatusBadge status={p.status} /></Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <Button variant="ghost" size="sm" onClick={() => void showHistory(p)}><History className="h-3.5 w-3.5" /> Riwayat</Button>
                    {canManage && <Button variant="outline" size="sm" onClick={() => openForm(p)}>Ubah</Button>}
                    {canManage && (
                      <Button variant="ghost" size="sm" className="text-amber-700"
                        onClick={() => setStatus.mutate({ id: p.id, status: p.status === 'aktif' ? 'nonaktif' : 'aktif' })}>
                        {p.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Ubah Posyandu' : 'Tambah Posyandu'}
        footer={<>
          <Button variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
          <Button disabled={save.isPending} onClick={() => save.mutate(form)}>{save.isPending ? 'Menyimpan…' : 'Simpan'}</Button>
        </>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Kode" required><Input value={form.kode ?? ''} disabled={!!editing} onChange={(e) => setForm({ ...form, kode: e.target.value })} placeholder="PYS-MLT-03" /></Field>
          <Field label="Status"><Select value={form.status ?? 'aktif'} onChange={(e) => setForm({ ...form, status: e.target.value as Posyandu['status'] })}>
            <option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option>
          </Select></Field>
          <Field label="Nama" required className="sm:col-span-2"><Input value={form.nama ?? ''} onChange={(e) => setForm({ ...form, nama: e.target.value })} /></Field>
          <Field label="Wilayah / Desa" required><Input value={form.wilayah ?? ''} onChange={(e) => setForm({ ...form, wilayah: e.target.value })} /></Field>
          <Field label="Penanggung Jawab"><Input value={form.penanggungJawab ?? ''} onChange={(e) => setForm({ ...form, penanggungJawab: e.target.value })} /></Field>
          <Field label="Alamat umum" hint="Tanpa alamat rinci/data pribadi" className="sm:col-span-2">
            <Input value={form.alamatUmum ?? ''} onChange={(e) => setForm({ ...form, alamatUmum: e.target.value })} />
          </Field>
        </div>
      </Modal>

      <Modal open={!!history} onClose={() => setHistory(null)} title={`Riwayat perubahan · ${history?.posyandu.nama ?? ''}`}>
        {history && history.logs.length === 0 ? <EmptyState title="Belum ada riwayat perubahan" /> : (
          <ul className="space-y-3 text-xs">
            {history?.logs.map((l) => (
              <li key={l.id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-semibold text-slate-800">{l.tindakan} <span className="font-normal text-slate-500">· {l.aktor}</span></p>
                <p className="mt-1 text-slate-500">{new Date(l.waktu).toLocaleString('id-ID')}</p>
                {l.alasan && <p className="mt-1 text-slate-600">Alasan: {l.alasan}</p>}
                <pre className="mt-2 overflow-x-auto rounded bg-slate-50 p-2 text-[11px] text-slate-600">
                  {JSON.stringify({ sebelum: l.sebelum, sesudah: l.sesudah }, null, 2)}
                </pre>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  )
}
