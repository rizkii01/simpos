import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { NAV_ITEMS } from '@/app/navigation'
import { useAuth } from '@/context/AuthContext'
import { can } from '@/lib/permissions'
import type { Permission } from '@/api/types'
import { LoginPage } from '@/features/auth/LoginPage'

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const PosyanduPage = lazy(() => import('@/features/posyandu/PosyanduPage').then((m) => ({ default: m.PosyanduPage })))
const CadresPage = lazy(() => import('@/features/cadres/CadresPage').then((m) => ({ default: m.CadresPage })))
const ActivitiesPage = lazy(() => import('@/features/activities/ActivitiesPage').then((m) => ({ default: m.ActivitiesPage })))
const AttendancePage = lazy(() => import('@/features/attendance/AttendancePage').then((m) => ({ default: m.AttendancePage })))
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage').then((m) => ({ default: m.ReportsPage })))
const TargetsPage = lazy(() => import('@/features/immunization/TargetsPage').then((m) => ({ default: m.TargetsPage })))
const SessionsPage = lazy(() => import('@/features/immunization/SessionsPage').then((m) => ({ default: m.SessionsPage })))
const RecordsPage = lazy(() => import('@/features/immunization/RecordsPage').then((m) => ({ default: m.RecordsPage })))
const FollowUpsPage = lazy(() => import('@/features/followups/FollowUpsPage').then((m) => ({ default: m.FollowUpsPage })))
const AuditPage = lazy(() => import('@/features/audit/AuditPage').then((m) => ({ default: m.AuditPage })))

function Loading() {
  return <p className="p-6 text-sm text-slate-500">Memuat halaman…</p>
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  if (initializing) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { user } = useAuth()
  if (!can(user?.role, permission)) {
    const firstAllowed = NAV_ITEMS.find((item) => can(user?.role, item.permission))
    return <Navigate to={firstAllowed?.to ?? '/login'} replace />
  }
  return <>{children}</>
}

export function AppRoutes() {
  const { user } = useAuth()
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<RequirePermission permission="dashboard.view"><DashboardPage /></RequirePermission>} />
          <Route path="posyandu" element={<RequirePermission permission="posyandu.view"><PosyanduPage /></RequirePermission>} />
          <Route path="cadres" element={<RequirePermission permission="cadre.view"><CadresPage /></RequirePermission>} />
          <Route path="activities" element={<RequirePermission permission="activity.view"><ActivitiesPage /></RequirePermission>} />
          <Route path="attendance" element={<RequirePermission permission="attendance.view"><AttendancePage /></RequirePermission>} />
          <Route path="reports" element={<RequirePermission permission="report.view"><ReportsPage /></RequirePermission>} />
          <Route path="targets" element={<RequirePermission permission="target.view"><TargetsPage /></RequirePermission>} />
          <Route path="sessions" element={<RequirePermission permission="session.view"><SessionsPage /></RequirePermission>} />
          <Route path="records" element={<RequirePermission permission="record.view"><RecordsPage /></RequirePermission>} />
          <Route path="follow-ups" element={<RequirePermission permission="followup.view"><FollowUpsPage /></RequirePermission>} />
          <Route path="audit" element={<RequirePermission permission="audit.view"><AuditPage /></RequirePermission>} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}
