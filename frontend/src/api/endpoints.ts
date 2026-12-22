import { api } from './client'
import type {
  Activity, ActivityReport, Attendance, AuditLog, AuthUser, Cadre,
  DashboardSummary, FollowUp, ImmunizationRecord, ImmunizationSession,
  ImmunizationTarget, ImmunizationVisit, LoginPayload, LoginResponse,
  Posyandu, Task,
} from './types'

export const authApi = {
  login: (payload: LoginPayload) => api.post<LoginResponse>('/auth/login', payload).then((r) => r.data),
  me: () => api.get<AuthUser>('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout'),
}

export const dashboardApi = {
  get: () => api.get<DashboardSummary>('/dashboard').then((r) => r.data),
}

export const posyanduApi = {
  list: () => api.get<Posyandu[]>('/posyandu').then((r) => r.data),
  create: (data: Partial<Posyandu>) => api.post<Posyandu>('/posyandu', data).then((r) => r.data),
  update: (id: string, data: Partial<Posyandu>) => api.patch<Posyandu>(`/posyandu/${id}`, data).then((r) => r.data),
  history: (id: string) => api.get<AuditLog[]>(`/posyandu/${id}/history`).then((r) => r.data),
}

export const cadreApi = {
  list: () => api.get<Cadre[]>('/cadres').then((r) => r.data),
  create: (data: Partial<Cadre>) => api.post<Cadre>('/cadres', data).then((r) => r.data),
  update: (id: string, data: Partial<Cadre>) => api.patch<Cadre>(`/cadres/${id}`, data).then((r) => r.data),
}

export const activityApi = {
  list: () => api.get<Activity[]>('/activities').then((r) => r.data),
  create: (data: Partial<Activity>) => api.post<Activity>('/activities', data).then((r) => r.data),
  update: (id: string, data: Partial<Activity>) => api.patch<Activity>(`/activities/${id}`, data).then((r) => r.data),
}

export const taskApi = {
  list: () => api.get<Task[]>('/tasks').then((r) => r.data),
  update: (id: string, data: Partial<Task>) => api.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),
}

export const attendanceApi = {
  list: () => api.get<Attendance[]>('/attendances').then((r) => r.data),
  checkIn: (data: { kode: string; activityId: string; cadreId: string; status?: Attendance['status'] }) =>
    api.post<Attendance>('/attendances/check-in', data).then((r) => r.data),
  correct: (id: string, data: Partial<Attendance>) => api.patch<Attendance>(`/attendances/${id}`, data).then((r) => r.data),
}

export const reportApi = {
  list: () => api.get<ActivityReport[]>('/activity-reports').then((r) => r.data),
  create: (data: Partial<ActivityReport>) => api.post<ActivityReport>('/activity-reports', data).then((r) => r.data),
  verify: (id: string, data: Partial<ActivityReport>) => api.patch<ActivityReport>(`/activity-reports/${id}`, data).then((r) => r.data),
}

export const targetApi = {
  list: (q?: string) => api.get<ImmunizationTarget[]>('/immunization/targets', { params: { q } }).then((r) => r.data),
  create: (data: Partial<ImmunizationTarget>) => api.post<ImmunizationTarget>('/immunization/targets', data).then((r) => r.data),
}

export const sessionApi = {
  list: () => api.get<ImmunizationSession[]>('/immunization/sessions').then((r) => r.data),
  create: (data: Partial<ImmunizationSession>) => api.post<ImmunizationSession>('/immunization/sessions', data).then((r) => r.data),
}

export const visitApi = {
  list: () => api.get<ImmunizationVisit[]>('/immunization/visits').then((r) => r.data),
  create: (data: Partial<ImmunizationVisit>) => api.post<ImmunizationVisit>('/immunization/visits', data).then((r) => r.data),
}

export const recordApi = {
  list: () => api.get<ImmunizationRecord[]>('/immunization/records').then((r) => r.data),
  create: (data: Partial<ImmunizationRecord>) => api.post<ImmunizationRecord>('/immunization/records', data).then((r) => r.data),
  revise: (id: string, data: Partial<ImmunizationRecord>) =>
    api.patch<ImmunizationRecord>(`/immunization/records/${id}`, data).then((r) => r.data),
}

export const followUpApi = {
  list: () => api.get<FollowUp[]>('/follow-ups').then((r) => r.data),
  update: (id: string, data: Partial<FollowUp>) => api.patch<FollowUp>(`/follow-ups/${id}`, data).then((r) => r.data),
}

export const auditApi = {
  list: () => api.get<AuditLog[]>('/audit-logs').then((r) => r.data),
}
