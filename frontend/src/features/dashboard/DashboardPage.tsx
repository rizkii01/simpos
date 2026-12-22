import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dashboardApi } from '@/api/endpoints'
import { Card, EmptyState } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'

function Stat({ label, value, tone = 'text-slate-900' }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, error } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.get })
  const showPosyandu = can(user?.role, 'posyandu.view') || can(user?.role, 'activity.view')
  const showImmunization = can(user?.role, 'target.view') || can(user?.role, 'followup.view')

  if (isLoading) return <p className="text-sm text-slate-500">Memuat ringkasan…</p>
  if (error || !data) return <EmptyState title="Gagal memuat dashboard" description="Coba muat ulang halaman." />

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-xs text-slate-500">
          Ringkasan wilayah kerja: {user?.wilayah} · angka indikator resmi masih menunggu validasi Puskesmas
        </p>
      </div>

      {showPosyandu && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-700">Posyandu & Kader</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Posyandu aktif" value={data.jumlahPosyandu} tone="text-brand-700" />
            <Stat label="Kader aktif" value={data.kaderAktif} />
            <Stat label="Jadwal mendatang" value={data.jadwalMendatang} />
            <Stat label="Kegiatan terlaksana" value={data.kegiatanTerlaksana} tone="text-emerald-700" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Kegiatan tertunda" value={data.kegiatanTertunda} tone="text-amber-700" />
            <Stat label="Tugas belum selesai" value={data.tugasBelumSelesai} />
            <Stat label="Laporan belum selesai" value={data.laporanBelumSelesai} />
          </div>
        </section>
      )}

      {showImmunization && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-700">Imunisasi (Ringkasan Administratif)</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Sasaran aktif" value={data.jumlahSasaran} tone="text-brand-700" />
            <Stat label="Kunjungan periode" value={data.kunjunganPeriode} />
            <Stat label="Catatan terverifikasi" value={data.catatanTerverifikasi} />
            <Stat label="Tindak lanjut aktif" value={data.tindakLanjutAktif} tone="text-amber-700" />
          </div>
        </section>
      )}

      <Card title="Tren kegiatan & laporan" subtitle="Data dummy untuk validasi tampilan">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.trenKegiatan} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="terlaksana" name="Kegiatan" fill="#0d9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="laporan" name="Laporan" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
