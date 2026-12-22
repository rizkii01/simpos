export type Role =
  | 'super_admin'
  | 'admin_puskesmas'
  | 'koordinator_imunisasi'
  | 'tenaga_kesehatan'
  | 'pengurus_posyandu'
  | 'kader'
  | 'pimpinan'

export type Permission =
  | 'posyandu.view'
  | 'posyandu.manage'
  | 'cadre.view'
  | 'cadre.manage'
  | 'activity.view'
  | 'activity.manage'
  | 'task.view'
  | 'task.manage'
  | 'attendance.view'
  | 'attendance.manage'
  | 'attendance.correct'
  | 'report.view'
  | 'report.manage'
  | 'report.verify'
  | 'report.export'
  | 'target.view'
  | 'target.manage'
  | 'session.view'
  | 'session.manage'
  | 'visit.manage'
  | 'record.view'
  | 'record.manage'
  | 'record.revise'
  | 'followup.view'
  | 'followup.manage'
  | 'dashboard.view'
  | 'audit.view'
  | 'user.manage'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  roleLabel: string
  wilayah: string
  posyanduIds: string[]
  status: 'aktif' | 'nonaktif'
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export type PosyanduStatus = 'aktif' | 'nonaktif'

export interface Posyandu {
  id: string
  kode: string
  nama: string
  wilayah: string
  alamatUmum: string
  status: PosyanduStatus
  penanggungJawab: string
  updatedAt: string
}

export interface Cadre {
  id: string
  nama: string
  kontakKerja: string
  status: 'aktif' | 'nonaktif'
  peran: string
  posyanduId: string
  tanggalMulai: string
  tanggalAkhir: string | null
}

export type ActivityStatus =
  | 'direncanakan'
  | 'berlangsung'
  | 'selesai'
  | 'dibatalkan'
  | 'dijadwalkan_ulang'

export interface Activity {
  id: string
  posyanduId: string
  jenis: string
  tanggal: string
  waktu: string
  lokasi: string
  penanggungJawab: string
  status: ActivityStatus
  kaderIds: string[]
  checkInCode: string
}

export type TaskStatus = 'belum_dimulai' | 'berlangsung' | 'selesai' | 'perlu_tindak_lanjut'

export interface Task {
  id: string
  activityId: string
  cadreId: string
  deskripsi: string
  tenggat: string
  status: TaskStatus
}

export type AttendanceStatus = 'hadir' | 'izin' | 'tidak_hadir'

export interface Attendance {
  id: string
  activityId: string
  cadreId: string
  status: AttendanceStatus
  metode: 'qr' | 'manual' | 'koreksi'
  waktuCheckIn: string | null
  alasanKoreksi: string | null
  updatedBy: string
}

export type ReportStatus = 'draft' | 'diajukan' | 'disetujui' | 'perlu_revisi'

export interface ActivityReport {
  id: string
  activityId: string
  posyanduId: string
  periode: string
  ringkasan: string
  jumlahKaderHadir: number
  status: ReportStatus
  pengirim: string
  catatanPemeriksaan: string | null
  updatedAt: string
}

/** Data minimum sasaran. Sengaja tidak ada NIK / nomor rekam medis. */
export interface ImmunizationTarget {
  id: string
  kodeInternal: string
  identitasTampilan: string
  tanggalLahir: string
  kelompokUmur: string
  wilayah: string
  kontakWali: string | null
  status: 'aktif' | 'pindah' | 'tidak_sasaran'
}

export type SessionStatus = 'direncanakan' | 'dikonfirmasi' | 'selesai' | 'dibatalkan'

export interface ImmunizationSession {
  id: string
  tanggal: string
  waktu: string
  lokasi: string
  penanggungJawab: string
  status: SessionStatus
  targetIds: string[]
}

export type VisitStatus = 'hadir' | 'tidak_hadir' | 'ditunda'

export interface ImmunizationVisit {
  id: string
  targetId: string
  sessionId: string
  tanggal: string
  status: VisitStatus
  petugas: string
}

export interface ImmunizationRecord {
  id: string
  visitId: string
  targetId: string
  jenisVaksin: string
  tanggalPemberian: string
  dosisUrutan: string
  batchLot: string | null
  petugasPencatat: string
  revisiAlasan: string | null
  createdAt: string
}

export type FollowUpStatus =
  | 'belum_dihubungi'
  | 'sudah_dihubungi'
  | 'dijadwalkan_ulang'
  | 'selesai'
  | 'tidak_dapat_dihubungi'

export interface FollowUp {
  id: string
  targetId: string
  alasanAdministratif: string
  jadwal: string
  status: FollowUpStatus
  penanggungJawab: string
  catatan: string | null
}

export interface AuditLog {
  id: string
  aktor: string
  tindakan: string
  objek: string
  objekId: string
  sebelum: Record<string, unknown> | null
  sesudah: Record<string, unknown> | null
  alasan: string | null
  waktu: string
}

export interface DashboardSummary {
  jumlahPosyandu: number
  kaderAktif: number
  jadwalMendatang: number
  kegiatanTerlaksana: number
  kegiatanTertunda: number
  tugasBelumSelesai: number
  laporanBelumSelesai: number
  jumlahSasaran: number
  kunjunganPeriode: number
  catatanTerverifikasi: number
  tindakLanjutAktif: number
  trenKegiatan: { bulan: string; terlaksana: number; laporan: number }[]
  kunjunganPerLokasi: { lokasi: string; kunjungan: number }[]
}

export interface ApiErrorBody {
  message: string
  errors?: Record<string, string[]>
}
