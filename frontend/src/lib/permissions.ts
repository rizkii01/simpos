import type { Permission, Role } from '@/api/types'

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  admin_puskesmas: 'Admin Puskesmas',
  koordinator_imunisasi: 'Koordinator Imunisasi',
  tenaga_kesehatan: 'Tenaga Kesehatan',
  pengurus_posyandu: 'Pengurus Posyandu',
  kader: 'Kader',
  pimpinan: 'Pimpinan / Viewer',
}

const ALL: Permission[] = [
  'posyandu.view', 'posyandu.manage',
  'cadre.view', 'cadre.manage',
  'activity.view', 'activity.manage',
  'task.view', 'task.manage',
  'attendance.view', 'attendance.manage', 'attendance.correct',
  'report.view', 'report.manage', 'report.verify', 'report.export',
  'target.view', 'target.manage',
  'session.view', 'session.manage',
  'visit.manage', 'record.view', 'record.manage', 'record.revise',
  'followup.view', 'followup.manage',
  'dashboard.view', 'audit.view', 'user.manage',
]

/** Matriks hak akses mengikuti bagian 4 PRD. Catatan klinis dikunci khusus nakes. */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  super_admin: ALL,
  admin_puskesmas: [
    'posyandu.view', 'posyandu.manage', 'cadre.view',
    'activity.view', 'report.view', 'report.verify', 'report.export',
    'dashboard.view', 'audit.view', 'user.manage',
  ],
  koordinator_imunisasi: [
    'posyandu.view', 'target.view', 'target.manage',
    'session.view', 'session.manage', 'followup.view', 'followup.manage',
    'dashboard.view', 'report.export',
  ],
  tenaga_kesehatan: [
    'target.view', 'session.view',
    'visit.manage', 'record.view', 'record.manage', 'record.revise',
    'followup.view', 'followup.manage', 'dashboard.view',
  ],
  pengurus_posyandu: [
    'posyandu.view', 'cadre.view', 'cadre.manage',
    'activity.view', 'activity.manage',
    'task.view', 'task.manage',
    'attendance.view', 'attendance.manage', 'attendance.correct',
    'report.view', 'report.manage', 'dashboard.view',
  ],
  kader: [
    'activity.view', 'task.view', 'attendance.view', 'report.view',
  ],
  pimpinan: [
    'posyandu.view', 'activity.view', 'report.view', 'report.export',
    'dashboard.view',
  ],
}

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false
  return ROLE_PERMISSIONS[role].includes(permission)
}

export function isClinicalRole(role: Role | undefined): boolean {
  return role === 'tenaga_kesehatan' || role === 'super_admin'
}

export const STATUS_LABELS: Record<string, string> = {
  aktif: 'Aktif',
  nonaktif: 'Nonaktif',
  direncanakan: 'Direncanakan',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
  dijadwalkan_ulang: 'Dijadwalkan Ulang',
  belum_dimulai: 'Belum Dimulai',
  perlu_tindak_lanjut: 'Perlu Tindak Lanjut',
  hadir: 'Hadir',
  izin: 'Izin',
  tidak_hadir: 'Tidak Hadir',
  ditunda: 'Ditunda',
  draft: 'Draft',
  diajukan: 'Diajukan',
  disetujui: 'Disetujui',
  perlu_revisi: 'Perlu Revisi',
  dikonfirmasi: 'Dikonfirmasi',
  pindah: 'Pindah',
  tidak_sasaran: 'Tidak Lagi Sasaran',
  belum_dihubungi: 'Belum Dihubungi',
  sudah_dihubungi: 'Sudah Dihubungi',
  tidak_dapat_dihubungi: 'Tidak Dapat Dihubungi',
}
