import type {
  Activity,
  ActivityReport,
  Attendance,
  AuditLog,
  AuthUser,
  Cadre,
  FollowUp,
  ImmunizationRecord,
  ImmunizationSession,
  ImmunizationTarget,
  ImmunizationVisit,
  Posyandu,
  Role,
  Task,
} from '@/api/types'
import { ROLE_LABELS } from '@/lib/permissions'

/** Semua data di bawah ini DUMMY untuk pengembangan. Tidak ada data pasien nyata. */
export const MOCK_PASSWORD = 'dummy123'

export const MOCK_USERS: AuthUser[] = [
  {
    id: 'usr-sa', name: 'Rina Supriani', email: 'superadmin@simpos.test',
    role: 'super_admin', roleLabel: ROLE_LABELS.super_admin,
    wilayah: 'Semua Wilayah', posyanduIds: [], status: 'aktif',
  },
  {
    id: 'usr-ap', name: 'Drs. Bambang Suryono', email: 'admin@puskesmas.test',
    role: 'admin_puskesmas', roleLabel: ROLE_LABELS.admin_puskesmas,
    wilayah: 'Semua Wilayah', posyanduIds: [], status: 'aktif',
  },
  {
    id: 'usr-ko', name: 'Siti Nurhaliza, SKM', email: 'koordinator@simpos.test',
    role: 'koordinator_imunisasi', roleLabel: ROLE_LABELS.koordinator_imunisasi,
    wilayah: 'Semua Wilayah', posyanduIds: [], status: 'aktif',
  },
  {
    id: 'usr-nk', name: 'dr. Andi Pratama', email: 'nakes@simpos.test',
    role: 'tenaga_kesehatan', roleLabel: ROLE_LABELS.tenaga_kesehatan,
    wilayah: 'Semua Wilayah', posyanduIds: [], status: 'aktif',
  },
  {
    id: 'usr-pg', name: 'Dewi Kartika', email: 'pengurus@simpos.test',
    role: 'pengurus_posyandu', roleLabel: ROLE_LABELS.pengurus_posyandu,
    wilayah: 'Desa Melati', posyanduIds: ['pys-001', 'pys-002'], status: 'aktif',
  },
  {
    id: 'usr-kd', name: 'Eka Wulandari', email: 'kader@simpos.test',
    role: 'kader', roleLabel: ROLE_LABELS.kader,
    wilayah: 'Desa Melati', posyanduIds: ['pys-001'], status: 'aktif',
  },
  {
    id: 'usr-pm', name: 'H. Ahmad Fauzi', email: 'pimpinan@simpos.test',
    role: 'pimpinan', roleLabel: ROLE_LABELS.pimpinan,
    wilayah: 'Semua Wilayah', posyanduIds: [], status: 'aktif',
  },
]

export const DEMO_ACCOUNTS: { role: Role; email: string; label: string }[] =
  MOCK_USERS.map((u) => ({ role: u.role, email: u.email, label: u.roleLabel }))

export const POSYANDU: Posyandu[] = [
  { id: 'pys-001', kode: 'PYS-MLT-01', nama: 'Posyandu Melati I', wilayah: 'Desa Melati', alamatUmum: 'Jl. Kenanga No. 12', status: 'aktif', penanggungJawab: 'Dewi Kartika', updatedAt: '2026-12-10T08:00:00Z' },
  { id: 'pys-002', kode: 'PYS-MLT-02', nama: 'Posyandu Melati II', wilayah: 'Desa Melati', alamatUmum: 'Jl. Mawar Blok C', status: 'aktif', penanggungJawab: 'Ratna Sari', updatedAt: '2026-12-11T09:30:00Z' },
  { id: 'pys-003', kode: 'PYS-MWR-01', nama: 'Posyandu Mawar', wilayah: 'Desa Mawar', alamatUmum: 'Jl. Anggrek No. 5', status: 'aktif', penanggungJawab: 'Yuni Astuti', updatedAt: '2026-12-12T10:15:00Z' },
  { id: 'pys-004', kode: 'PYS-ANG-01', nama: 'Posyandu Anggrek', wilayah: 'Desa Anggrek', alamatUmum: 'Jl. Dahlia No. 8', status: 'nonaktif', penanggungJawab: 'Sri Wahyuni', updatedAt: '2026-11-20T14:00:00Z' },
]

export const CADRES: Cadre[] = [
  { id: 'kdr-001', nama: 'Eka Wulandari', kontakKerja: '0812-0000-1001', status: 'aktif', peran: 'Kader Penimbangan', posyanduId: 'pys-001', tanggalMulai: '2025-01-15', tanggalAkhir: null },
  { id: 'kdr-002', nama: 'Fitri Handayani', kontakKerja: '0812-0000-1002', status: 'aktif', peran: 'Kader Administrasi', posyanduId: 'pys-001', tanggalMulai: '2025-03-01', tanggalAkhir: null },
  { id: 'kdr-003', nama: 'Nur Aisyah', kontakKerja: '0812-0000-1003', status: 'aktif', peran: 'Kader Kunjungan Rumah', posyanduId: 'pys-002', tanggalMulai: '2025-06-10', tanggalAkhir: null },
  { id: 'kdr-004', nama: 'Lina Marlina', kontakKerja: '0812-0000-1004', status: 'aktif', peran: 'Kader Penimbangan', posyanduId: 'pys-003', tanggalMulai: '2024-09-01', tanggalAkhir: null },
  { id: 'kdr-005', nama: 'Yuni Astuti', kontakKerja: '0812-0000-1005', status: 'nonaktif', peran: 'Kader Administrasi', posyanduId: 'pys-004', tanggalMulai: '2024-02-01', tanggalAkhir: '2026-11-20' },
]

export const ACTIVITIES: Activity[] = [
  { id: 'act-001', posyanduId: 'pys-001', jenis: 'Posyandu Rutin Bulanan', tanggal: '2026-12-05', waktu: '08:00', lokasi: 'Balai Warga Melati I', penanggungJawab: 'Dewi Kartika', status: 'selesai', kaderIds: ['kdr-001', 'kdr-002'], checkInCode: 'CHK-MLT-1205' },
  { id: 'act-002', posyanduId: 'pys-002', jenis: 'Posyandu Rutin Bulanan', tanggal: '2026-12-12', waktu: '08:30', lokasi: 'Posyandu Melati II', penanggungJawab: 'Ratna Sari', status: 'selesai', kaderIds: ['kdr-003'], checkInCode: 'CHK-MLT-1212' },
  { id: 'act-003', posyanduId: 'pys-003', jenis: 'Kunjungan Rumah', tanggal: '2026-12-18', waktu: '09:00', lokasi: 'Dusun Timur', penanggungJawab: 'Yuni Astuti', status: 'berlangsung', kaderIds: ['kdr-004'], checkInCode: 'CHK-MWR-1218' },
  { id: 'act-004', posyanduId: 'pys-001', jenis: 'Posyandu Rutin Bulanan', tanggal: '2026-12-28', waktu: '08:00', lokasi: 'Balai Warga Melati I', penanggungJawab: 'Dewi Kartika', status: 'direncanakan', kaderIds: ['kdr-001', 'kdr-002'], checkInCode: 'CHK-MLT-1228' },
  { id: 'act-005', posyanduId: 'pys-002', jenis: 'Penyuluhan Kader', tanggal: '2027-01-09', waktu: '10:00', lokasi: 'Posyandu Melati II', penanggungJawab: 'Ratna Sari', status: 'direncanakan', kaderIds: ['kdr-003'], checkInCode: 'CHK-MLT-0109' },
]

export const TASKS: Task[] = [
  { id: 'tsk-001', activityId: 'act-001', cadreId: 'kdr-001', deskripsi: 'Menyiapkan alat timbangan dan kelengkapan register', tenggat: '2026-12-05', status: 'selesai' },
  { id: 'tsk-002', activityId: 'act-001', cadreId: 'kdr-002', deskripsi: 'Menginput absensi kader dan rekap kehadiran', tenggat: '2026-12-05', status: 'selesai' },
  { id: 'tsk-003', activityId: 'act-004', cadreId: 'kdr-001', deskripsi: 'Menyiapkan meja pendaftaran dan kursi tunggu', tenggat: '2026-12-28', status: 'belum_dimulai' },
  { id: 'tsk-004', activityId: 'act-004', cadreId: 'kdr-002', deskripsi: 'Menghubungi kader untuk konfirmasi jadwal', tenggat: '2026-12-26', status: 'berlangsung' },
]

export const ATTENDANCES: Attendance[] = [
  { id: 'att-001', activityId: 'act-001', cadreId: 'kdr-001', status: 'hadir', metode: 'qr', waktuCheckIn: '2026-12-05T07:52:00Z', alasanKoreksi: null, updatedBy: 'Sistem QR' },
  { id: 'att-002', activityId: 'act-001', cadreId: 'kdr-002', status: 'hadir', metode: 'qr', waktuCheckIn: '2026-12-05T07:55:00Z', alasanKoreksi: null, updatedBy: 'Sistem QR' },
  { id: 'att-003', activityId: 'act-002', cadreId: 'kdr-003', status: 'izin', metode: 'manual', waktuCheckIn: null, alasanKoreksi: null, updatedBy: 'Dewi Kartika' },
  { id: 'att-004', activityId: 'act-003', cadreId: 'kdr-004', status: 'hadir', metode: 'manual', waktuCheckIn: '2026-12-18T09:02:00Z', alasanKoreksi: null, updatedBy: 'Yuni Astuti' },
]

export const REPORTS: ActivityReport[] = [
  { id: 'rpt-001', activityId: 'act-001', posyanduId: 'pys-001', periode: 'Desember 2026', ringkasan: 'Kegiatan berjalan lancar, kader hadir tepat waktu.', jumlahKaderHadir: 2, status: 'disetujui', pengirim: 'Dewi Kartika', catatanPemeriksaan: 'Laporan sesuai SOP.', updatedAt: '2026-12-06T11:00:00Z' },
  { id: 'rpt-002', activityId: 'act-002', posyanduId: 'pys-002', periode: 'Desember 2026', ringkasan: 'Satu kader izin, kegiatan tetap terlaksana.', jumlahKaderHadir: 1, status: 'diajukan', pengirim: 'Ratna Sari', catatanPemeriksaan: null, updatedAt: '2026-12-13T10:20:00Z' },
  { id: 'rpt-003', activityId: 'act-003', posyanduId: 'pys-003', periode: 'Desember 2026', ringkasan: 'Kunjungan rumah dusun timur selesai.', jumlahKaderHadir: 1, status: 'draft', pengirim: 'Yuni Astuti', catatanPemeriksaan: null, updatedAt: '2026-12-18T16:00:00Z' },
]

/** Identitas tampilan sengaja anonim/fiktif; tanpa NIK atau nomor rekam medis. */
export const TARGETS: ImmunizationTarget[] = [
  { id: 'trg-001', kodeInternal: 'SGS-2026-0001', identitasTampilan: 'Sasaran A (Anak 12 bulan)', tanggalLahir: '2025-12-04', kelompokUmur: '12 bulan', wilayah: 'Desa Melati', kontakWali: '0812-****-2001', status: 'aktif' },
  { id: 'trg-002', kodeInternal: 'SGS-2026-0002', identitasTampilan: 'Sasaran B (Anak 18 bulan)', tanggalLahir: '2025-06-20', kelompokUmur: '18 bulan', wilayah: 'Desa Melati', kontakWali: '0812-****-2002', status: 'aktif' },
  { id: 'trg-003', kodeInternal: 'SGS-2026-0003', identitasTampilan: 'Sasaran C (Anak 24 bulan)', tanggalLahir: '2024-12-11', kelompokUmur: '24 bulan', wilayah: 'Desa Mawar', kontakWali: '0812-****-2003', status: 'aktif' },
  { id: 'trg-004', kodeInternal: 'SGS-2026-0004', identitasTampilan: 'Sasaran D (Anak 9 bulan)', tanggalLahir: '2026-03-02', kelompokUmur: '9 bulan', wilayah: 'Desa Mawar', kontakWali: null, status: 'pindah' },
  { id: 'trg-005', kodeInternal: 'SGS-2026-0005', identitasTampilan: 'Sasaran E (Anak 15 bulan)', tanggalLahir: '2025-09-14', kelompokUmur: '15 bulan', wilayah: 'Desa Anggrek', kontakWali: '0812-****-2005', status: 'aktif' },
]

export const SESSIONS: ImmunizationSession[] = [
  { id: 'ses-001', tanggal: '2026-12-08', waktu: '08:30', lokasi: 'Posyandu Melati I', penanggungJawab: 'dr. Andi Pratama', status: 'selesai', targetIds: ['trg-001', 'trg-002'] },
  { id: 'ses-002', tanggal: '2026-12-22', waktu: '09:00', lokasi: 'Posyandu Mawar', penanggungJawab: 'Ns. Rina Melati', status: 'dikonfirmasi', targetIds: ['trg-003', 'trg-004'] },
  { id: 'ses-003', tanggal: '2027-01-05', waktu: '08:30', lokasi: 'Posyandu Melati II', penanggungJawab: 'dr. Andi Pratama', status: 'direncanakan', targetIds: ['trg-001', 'trg-005'] },
]

export const VISITS: ImmunizationVisit[] = [
  { id: 'vst-001', targetId: 'trg-001', sessionId: 'ses-001', tanggal: '2026-12-08', status: 'hadir', petugas: 'dr. Andi Pratama' },
  { id: 'vst-002', targetId: 'trg-002', sessionId: 'ses-001', tanggal: '2026-12-08', status: 'tidak_hadir', petugas: 'dr. Andi Pratama' },
  { id: 'vst-003', targetId: 'trg-003', sessionId: 'ses-002', tanggal: '2026-12-22', status: 'hadir', petugas: 'Ns. Rina Melati' },
  { id: 'vst-004', targetId: 'trg-004', sessionId: 'ses-002', tanggal: '2026-12-22', status: 'ditunda', petugas: 'Ns. Rina Melati' },
]

export const RECORDS: ImmunizationRecord[] = [
  { id: 'rec-001', visitId: 'vst-001', targetId: 'trg-001', jenisVaksin: 'BCG', tanggalPemberian: '2026-12-08', dosisUrutan: 'Dosis 1', batchLot: 'LOT-DUMMY-01', petugasPencatat: 'dr. Andi Pratama', revisiAlasan: null, createdAt: '2026-12-08T10:10:00Z' },
  { id: 'rec-002', visitId: 'vst-003', targetId: 'trg-003', jenisVaksin: 'Campak Rubella', tanggalPemberian: '2026-12-22', dosisUrutan: 'Dosis 1', batchLot: 'LOT-DUMMY-02', petugasPencatat: 'Ns. Rina Melati', revisiAlasan: null, createdAt: '2026-12-22T09:40:00Z' },
]

export const FOLLOW_UPS: FollowUp[] = [
  { id: 'flu-001', targetId: 'trg-002', alasanAdministratif: 'Tidak hadir pada sesi terjadwal', jadwal: '2026-12-29', status: 'belum_dihubungi', penanggungJawab: 'Koordinator Imunisasi', catatan: null },
  { id: 'flu-002', targetId: 'trg-004', alasanAdministratif: 'Sesi ditunda', jadwal: '2027-01-05', status: 'dijadwalkan_ulang', penanggungJawab: 'Ns. Rina Melati', catatan: 'Menunggu konfirmasi wali' },
]

export const AUDIT_LOGS: AuditLog[] = [
  { id: 'aud-001', aktor: 'Dewi Kartika', tindakan: 'koreksi_absensi', objek: 'attendances', objekId: 'att-001', sebelum: { status: 'tidak_hadir' }, sesudah: { status: 'hadir' }, alasan: 'Check-in QR terverifikasi', waktu: '2026-12-05T10:12:00Z' },
  { id: 'aud-002', aktor: 'dr. Andi Pratama', tindakan: 'catat_imunisasi', objek: 'immunization_records', objekId: 'rec-001', sebelum: null, sesudah: { jenisVaksin: 'BCG', dosisUrutan: 'Dosis 1' }, alasan: null, waktu: '2026-12-08T10:10:00Z' },
  { id: 'aud-003', aktor: 'Admin Puskesmas', tindakan: 'nonaktifkan_posyandu', objek: 'posyandu', objekId: 'pys-004', sebelum: { status: 'aktif' }, sesudah: { status: 'nonaktif' }, alasan: 'Posyandu bergabung dengan unit lain', waktu: '2026-11-20T14:00:00Z' },
]
