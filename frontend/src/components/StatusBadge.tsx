import { STATUS_LABELS } from '@/lib/permissions'

const TONE: Record<string, string> = {
  aktif: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  hadir: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  selesai: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  disetujui: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  berlangsung: 'bg-sky-50 text-sky-700 ring-sky-200',
  dikonfirmasi: 'bg-sky-50 text-sky-700 ring-sky-200',
  diajukan: 'bg-sky-50 text-sky-700 ring-sky-200',
  direncanakan: 'bg-amber-50 text-amber-800 ring-amber-200',
  draft: 'bg-amber-50 text-amber-800 ring-amber-200',
  belum_dimulai: 'bg-amber-50 text-amber-800 ring-amber-200',
  belum_dihubungi: 'bg-amber-50 text-amber-800 ring-amber-200',
  perlu_tindak_lanjut: 'bg-orange-50 text-orange-800 ring-orange-200',
  perlu_revisi: 'bg-orange-50 text-orange-800 ring-orange-200',
  izin: 'bg-violet-50 text-violet-700 ring-violet-200',
  ditunda: 'bg-violet-50 text-violet-700 ring-violet-200',
  dijadwalkan_ulang: 'bg-violet-50 text-violet-700 ring-violet-200',
  nonaktif: 'bg-slate-100 text-slate-600 ring-slate-200',
  dibatalkan: 'bg-rose-50 text-rose-700 ring-rose-200',
  tidak_hadir: 'bg-rose-50 text-rose-700 ring-rose-200',
  tidak_dapat_dihubungi: 'bg-rose-50 text-rose-700 ring-rose-200',
  pindah: 'bg-slate-100 text-slate-600 ring-slate-200',
  tidak_sasaran: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function StatusBadge({ status }: { status: string }) {
  const tone = TONE[status] ?? 'bg-slate-100 text-slate-700 ring-slate-200'
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tone}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}
