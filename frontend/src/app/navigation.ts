import {
  Activity, CalendarDays, ClipboardCheck, ClipboardList, FileText,
  LayoutDashboard, MapPin, ShieldCheck, Syringe, Users, UserCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Permission } from '@/api/types'

export interface NavItem {
  to: string
  label: string
  shortLabel: string
  icon: LucideIcon
  permission: Permission
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard, permission: 'dashboard.view' },
  { to: '/posyandu', label: 'Master Posyandu', shortLabel: 'Posyandu', icon: MapPin, permission: 'posyandu.view' },
  { to: '/cadres', label: 'Data Kader', shortLabel: 'Kader', icon: Users, permission: 'cadre.view' },
  { to: '/activities', label: 'Jadwal & Kegiatan', shortLabel: 'Jadwal', icon: CalendarDays, permission: 'activity.view' },
  { to: '/attendance', label: 'Tugas & Absensi', shortLabel: 'Absensi', icon: UserCheck, permission: 'attendance.view' },
  { to: '/reports', label: 'Laporan Kegiatan', shortLabel: 'Laporan', icon: FileText, permission: 'report.view' },
  { to: '/targets', label: 'Sasaran Imunisasi', shortLabel: 'Sasaran', icon: ClipboardList, permission: 'target.view' },
  { to: '/sessions', label: 'Sesi Imunisasi', shortLabel: 'Sesi', icon: Activity, permission: 'session.view' },
  { to: '/records', label: 'Kunjungan & Catatan', shortLabel: 'Catatan', icon: Syringe, permission: 'record.view' },
  { to: '/follow-ups', label: 'Tindak Lanjut', shortLabel: 'Tindak', icon: ClipboardCheck, permission: 'followup.view' },
  { to: '/audit', label: 'Audit Log', shortLabel: 'Audit', icon: ShieldCheck, permission: 'audit.view' },
]
