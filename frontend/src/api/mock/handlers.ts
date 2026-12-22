import { http, HttpResponse, delay } from 'msw'
import type {
  Activity, ActivityReport, Attendance, AuthUser, Cadre,
  FollowUp, ImmunizationRecord, ImmunizationSession, ImmunizationTarget,
  ImmunizationVisit, Posyandu, Task,
} from '@/api/types'
import { can } from '@/lib/permissions'
import {
  ACTIVITIES, ATTENDANCES, AUDIT_LOGS, CADRES, FOLLOW_UPS, MOCK_PASSWORD,
  MOCK_USERS, POSYANDU, RECORDS, REPORTS, SESSIONS, TARGETS, TASKS, VISITS,
} from './data'

const BASE = '/api/v1'

const db = {
  posyandu: [...POSYANDU],
  cadres: [...CADRES],
  activities: [...ACTIVITIES],
  tasks: [...TASKS],
  attendances: [...ATTENDANCES],
  reports: [...REPORTS],
  targets: [...TARGETS],
  sessions: [...SESSIONS],
  visits: [...VISITS],
  records: [...RECORDS],
  followUps: [...FOLLOW_UPS],
  auditLogs: [...AUDIT_LOGS],
}

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`
const now = () => new Date().toISOString()

function userFrom(request: Request): AuthUser | null {
  const header = request.headers.get('Authorization') ?? ''
  const token = header.replace(/^Bearer\s+/i, '')
  if (!token.startsWith('mock-token-')) return null
  const id = token.replace('mock-token-', '')
  return MOCK_USERS.find((u) => u.id === id) ?? null
}

function guard(request: Request, permission?: Parameters<typeof can>[1]) {
  const user = userFrom(request)
  if (!user) return { error: HttpResponse.json({ message: 'Sesi berakhir. Silakan masuk kembali.' }, { status: 401 }) }
  if (permission && !can(user.role, permission)) {
    return { error: HttpResponse.json({ message: 'Anda tidak memiliki izin untuk aksi ini.' }, { status: 403 }) }
  }
  return { user }
}

function inScope<T extends { wilayah: string }>(user: AuthUser, rows: T[]): T[] {
  return user.wilayah === 'Semua Wilayah' ? rows : rows.filter((r) => r.wilayah === user.wilayah)
}

function log(actor: string, tindakan: string, objek: string, objekId: string,
  sebelum: Record<string, unknown> | null, sesudah: Record<string, unknown> | null,
  alasan: string | null = null) {
  db.auditLogs.unshift({ id: uid('aud'), aktor: actor, tindakan, objek, objekId, sebelum, sesudah, alasan, waktu: now() })
}

function posyanduScope<T extends { posyanduId?: string; activityId?: string }>(user: AuthUser, rows: T[]): T[] {
  const visible = new Set(db.posyandu.filter((p) => user.wilayah === 'Semua Wilayah' || p.wilayah === user.wilayah).map((p) => p.id))
  return rows.filter((r) => {
    const pid = r.posyanduId ?? (r.activityId ? db.activities.find((a) => a.id === r.activityId)?.posyanduId : undefined)
    return pid !== undefined && visible.has(pid)
  })
}

async function body<T>(request: Request): Promise<Partial<T>> {
  return (await request.json()) as Partial<T>
}

export const handlers = [
  http.post(`${BASE}/auth/login`, async ({ request }) => {
    await delay(250)
    const { email, password } = await body<{ email: string; password: string }>(request)
    const user = MOCK_USERS.find((u) => u.email.toLowerCase() === (email ?? '').toLowerCase())
    if (!user || user.status !== 'aktif' || password !== MOCK_PASSWORD) {
      return HttpResponse.json({ message: 'Email atau kata sandi salah.' }, { status: 422 })
    }
    return HttpResponse.json({ token: `mock-token-${user.id}`, user })
  }),

  http.get(`${BASE}/auth/me`, async ({ request }) => {
    const { user, error } = guard(request)
    return error ?? HttpResponse.json(user)
  }),

  http.post(`${BASE}/auth/logout`, async () => {
    return HttpResponse.json({ message: 'Berhasil keluar.' })
  }),

  http.get(`${BASE}/dashboard`, async ({ request }) => {
    const { user, error } = guard(request, 'dashboard.view')
    if (error) return error
    const posyanduCount = inScope(user, db.posyandu).filter((p) => p.status === 'aktif').length
    const cadreCount = posyanduScope(user, db.cadres).filter((c) => c.status === 'aktif').length
    const activityCount = posyanduScope(user, db.activities).length
    const selesai = posyanduScope(user, db.activities).filter((a) => a.status === 'selesai').length
    const tugasBelum = posyanduScope(user, db.tasks).filter((t) => t.status !== 'selesai').length
    const laporanBelum = posyanduScope(user, db.reports).filter((r) => r.status !== 'disetujui').length
    const canSeeTarget = can(user.role, 'target.view')
    return HttpResponse.json({
      jumlahPosyandu: posyanduCount,
      kaderAktif: cadreCount,
      jadwalMendatang: posyanduScope(user, db.activities).filter((a) => a.status === 'direncanakan').length,
      kegiatanTerlaksana: selesai,
      kegiatanTertunda: activityCount - selesai,
      tugasBelumSelesai: tugasBelum,
      laporanBelumSelesai: laporanBelum,
      jumlahSasaran: canSeeTarget ? inScope(user, db.targets).filter((t) => t.status === 'aktif').length : 0,
      kunjunganPeriode: canSeeTarget ? db.visits.filter((v) => v.status === 'hadir').length : 0,
      catatanTerverifikasi: can(user.role, 'record.view') ? db.records.length : 0,
      tindakLanjutAktif: can(user.role, 'followup.view')
        ? db.followUps.filter((f) => f.status !== 'selesai').length : 0,
      trenKegiatan: [
        { bulan: 'Sep', terlaksana: 3, laporan: 3 },
        { bulan: 'Okt', terlaksana: 4, laporan: 4 },
        { bulan: 'Nov', terlaksana: 3, laporan: 2 },
        { bulan: 'Des', terlaksana: selesai, laporan: db.reports.length },
      ],
      kunjunganPerLokasi: canSeeTarget ? [
        { lokasi: 'Melati I', kunjungan: 12 },
        { lokasi: 'Melati II', kunjungan: 9 },
        { lokasi: 'Mawar', kunjungan: 14 },
      ] : [],
    })
  }),

  // Modul A - Master Posyandu
  http.get(`${BASE}/posyandu`, async ({ request }) => {
    const { user, error } = guard(request, 'posyandu.view')
    return error ?? HttpResponse.json(inScope(user, db.posyandu))
  }),
  http.post(`${BASE}/posyandu`, async ({ request }) => {
    const { user, error } = guard(request, 'posyandu.manage')
    if (error) return error
    const p = await body<Posyandu>(request)
    if (db.posyandu.some((x) => x.kode.toLowerCase() === String(p.kode).toLowerCase())) {
      return HttpResponse.json({ message: 'Kode Posyandu sudah digunakan.' }, { status: 422 })
    }
    const created: Posyandu = {
      id: uid('pys'), kode: p.kode ?? '', nama: p.nama ?? '', wilayah: p.wilayah ?? user.wilayah,
      alamatUmum: p.alamatUmum ?? '', status: p.status ?? 'aktif',
      penanggungJawab: p.penanggungJawab ?? '', updatedAt: now(),
    }
    db.posyandu.unshift(created)
    log(user.name, 'tambah_posyandu', 'posyandu', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),
  http.patch(`${BASE}/posyandu/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'posyandu.manage')
    if (error) return error
    const idx = db.posyandu.findIndex((p) => p.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Posyandu tidak ditemukan.' }, { status: 404 })
    const before = { ...db.posyandu[idx] }
    const patch = await body<Posyandu>(request)
    db.posyandu[idx] = { ...before, ...patch, updatedAt: now() }
    log(user.name, patch.status && patch.status !== before.status ? 'ubah_status_posyandu' : 'ubah_posyandu',
      'posyandu', before.id, before, { ...db.posyandu[idx] })
    return HttpResponse.json(db.posyandu[idx])
  }),
  http.get(`${BASE}/posyandu/:id/history`, async ({ request, params }) => {
    const { error } = guard(request, 'posyandu.view')
    return error ?? HttpResponse.json(db.auditLogs.filter((l) => l.objek === 'posyandu' && l.objekId === params.id))
  }),

  // Modul B - Kader
  http.get(`${BASE}/cadres`, async ({ request }) => {
    const { user, error } = guard(request, 'cadre.view')
    return error ?? HttpResponse.json(posyanduScope(user, db.cadres))
  }),
  http.post(`${BASE}/cadres`, async ({ request }) => {
    const { user, error } = guard(request, 'cadre.manage')
    if (error) return error
    const c = await body<Cadre>(request)
    const created: Cadre = {
      id: uid('kdr'), nama: c.nama ?? '', kontakKerja: c.kontakKerja ?? '',
      status: 'aktif', peran: c.peran ?? 'Kader', posyanduId: c.posyanduId ?? db.posyandu[0].id,
      tanggalMulai: c.tanggalMulai ?? new Date().toISOString().slice(0, 10), tanggalAkhir: null,
    }
    db.cadres.unshift(created)
    log(user.name, 'tambah_kader', 'cadres', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),
  http.patch(`${BASE}/cadres/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'cadre.manage')
    if (error) return error
    const idx = db.cadres.findIndex((c) => c.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Kader tidak ditemukan.' }, { status: 404 })
    const before = { ...db.cadres[idx] }
    db.cadres[idx] = { ...before, ...(await body<Cadre>(request)) }
    log(user.name, 'ubah_kader', 'cadres', before.id, before, { ...db.cadres[idx] })
    return HttpResponse.json(db.cadres[idx])
  }),

  // Modul C - Jadwal & Kegiatan
  http.get(`${BASE}/activities`, async ({ request }) => {
    const { user, error } = guard(request, 'activity.view')
    return error ?? HttpResponse.json(posyanduScope(user, db.activities))
  }),
  http.post(`${BASE}/activities`, async ({ request }) => {
    const { user, error } = guard(request, 'activity.manage')
    if (error) return error
    const a = await body<Activity>(request)
    const created: Activity = {
      id: uid('act'), posyanduId: a.posyanduId ?? db.posyandu[0].id, jenis: a.jenis ?? 'Posyandu Rutin',
      tanggal: a.tanggal ?? '', waktu: a.waktu ?? '08:00', lokasi: a.lokasi ?? '',
      penanggungJawab: a.penanggungJawab ?? user.name, status: 'direncanakan',
      kaderIds: a.kaderIds ?? [], checkInCode: `CHK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    }
    db.activities.unshift(created)
    log(user.name, 'buat_jadwal', 'activities', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),
  http.patch(`${BASE}/activities/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'activity.manage')
    if (error) return error
    const idx = db.activities.findIndex((a) => a.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Kegiatan tidak ditemukan.' }, { status: 404 })
    const before = { ...db.activities[idx] }
    db.activities[idx] = { ...before, ...(await body<Activity>(request)) }
    log(user.name, 'ubah_jadwal', 'activities', before.id, before, { ...db.activities[idx] })
    return HttpResponse.json(db.activities[idx])
  }),

  // Modul D - Tugas & Absensi
  http.get(`${BASE}/tasks`, async ({ request }) => {
    const { user, error } = guard(request, 'task.view')
    if (error) return error
    const rows = posyanduScope(user, db.tasks)
    return HttpResponse.json(user.role === 'kader' ? rows.filter((t) => t.cadreId === 'kdr-001') : rows)
  }),
  http.patch(`${BASE}/tasks/:id`, async ({ request, params }) => {
    const { error } = guard(request, 'task.manage')
    if (error) return error
    const idx = db.tasks.findIndex((t) => t.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Tugas tidak ditemukan.' }, { status: 404 })
    db.tasks[idx] = { ...db.tasks[idx], ...(await body<Task>(request)) }
    return HttpResponse.json(db.tasks[idx])
  }),
  http.get(`${BASE}/attendances`, async ({ request }) => {
    const { user, error } = guard(request, 'attendance.view')
    return error ?? HttpResponse.json(posyanduScope(user, db.attendances))
  }),
  http.post(`${BASE}/attendances/check-in`, async ({ request }) => {
    const { user, error } = guard(request, 'attendance.manage')
    if (error) return error
    const { kode, activityId, cadreId, status } = await body<{ kode: string; activityId: string; cadreId: string; status: Attendance['status'] }>(request)
    const activity = db.activities.find((a) => a.id === activityId)
    if (!activity || (kode ?? '').trim().toUpperCase() !== activity.checkInCode) {
      return HttpResponse.json({ message: 'Kode check-in tidak sesuai kegiatan.' }, { status: 422 })
    }
    const item: Attendance = {
      id: uid('att'), activityId: activityId ?? '', cadreId: cadreId ?? '', status: status ?? 'hadir', metode: 'qr',
      waktuCheckIn: now(), alasanKoreksi: null, updatedBy: user.name,
    }
    db.attendances.push(item)
    log(user.name, 'check_in_qr', 'attendances', item.id, null, { ...item })
    return HttpResponse.json(item, { status: 201 })
  }),
  http.patch(`${BASE}/attendances/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'attendance.correct')
    if (error) return error
    const idx = db.attendances.findIndex((a) => a.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Absensi tidak ditemukan.' }, { status: 404 })
    const patch = await body<Attendance>(request)
    if (!patch.alasanKoreksi?.trim()) {
      return HttpResponse.json({ message: 'Alasan koreksi wajib diisi.' }, { status: 422 })
    }
    const before = { ...db.attendances[idx] }
    db.attendances[idx] = { ...before, status: patch.status ?? before.status, alasanKoreksi: patch.alasanKoreksi, metode: 'koreksi', updatedBy: user.name }
    log(user.name, 'koreksi_absensi', 'attendances', before.id, before, { ...db.attendances[idx] }, patch.alasanKoreksi)
    return HttpResponse.json(db.attendances[idx])
  }),

  // Modul E - Laporan Kegiatan
  http.get(`${BASE}/activity-reports`, async ({ request }) => {
    const { user, error } = guard(request, 'report.view')
    return error ?? HttpResponse.json(posyanduScope(user, db.reports))
  }),
  http.post(`${BASE}/activity-reports`, async ({ request }) => {
    const { user, error } = guard(request, 'report.manage')
    if (error) return error
    const r = await body<ActivityReport>(request)
    const created: ActivityReport = {
      id: uid('rpt'), activityId: r.activityId ?? '', posyanduId: r.posyanduId ?? db.posyandu[0].id,
      periode: r.periode ?? 'Desember 2026', ringkasan: r.ringkasan ?? '',
      jumlahKaderHadir: Number(r.jumlahKaderHadir ?? 0), status: 'diajukan', pengirim: user.name,
      catatanPemeriksaan: null, updatedAt: now(),
    }
    db.reports.unshift(created)
    log(user.name, 'ajukan_laporan', 'activity_reports', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),
  http.patch(`${BASE}/activity-reports/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'report.verify')
    if (error) return error
    const idx = db.reports.findIndex((r) => r.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Laporan tidak ditemukan.' }, { status: 404 })
    const before = { ...db.reports[idx] }
    db.reports[idx] = { ...before, ...(await body<ActivityReport>(request)), updatedAt: now() }
    log(user.name, 'periksa_laporan', 'activity_reports', before.id, before, { ...db.reports[idx] })
    return HttpResponse.json(db.reports[idx])
  }),

  // Modul F - Sasaran Imunisasi
  http.get(`${BASE}/immunization/targets`, async ({ request }) => {
    const { user, error } = guard(request, 'target.view')
    if (error) return error
    const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? ''
    return HttpResponse.json(inScope(user, db.targets).filter((t) =>
      !q || t.kodeInternal.toLowerCase().includes(q) || t.identitasTampilan.toLowerCase().includes(q)))
  }),
  http.post(`${BASE}/immunization/targets`, async ({ request }) => {
    const { user, error } = guard(request, 'target.manage')
    if (error) return error
    const t = await body<ImmunizationTarget>(request)
    const created: ImmunizationTarget = {
      id: uid('trg'), kodeInternal: `SGS-${new Date().getFullYear()}-${String(db.targets.length + 1).padStart(4, '0')}`,
      identitasTampilan: t.identitasTampilan ?? '', tanggalLahir: t.tanggalLahir ?? '',
      kelompokUmur: t.kelompokUmur ?? '', wilayah: t.wilayah ?? user.wilayah,
      kontakWali: t.kontakWali ?? null, status: 'aktif',
    }
    db.targets.unshift(created)
    log(user.name, 'tambah_sasaran', 'immunization_targets', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),

  // Modul G - Sesi Imunisasi
  http.get(`${BASE}/immunization/sessions`, async ({ request }) => {
    const { error } = guard(request, 'session.view')
    return error ?? HttpResponse.json(db.sessions)
  }),
  http.post(`${BASE}/immunization/sessions`, async ({ request }) => {
    const { user, error } = guard(request, 'session.manage')
    if (error) return error
    const s = await body<ImmunizationSession>(request)
    const created: ImmunizationSession = {
      id: uid('ses'), tanggal: s.tanggal ?? '', waktu: s.waktu ?? '08:30',
      lokasi: s.lokasi ?? '', penanggungJawab: s.penanggungJawab ?? user.name,
      status: 'direncanakan', targetIds: s.targetIds ?? [],
    }
    db.sessions.unshift(created)
    log(user.name, 'buat_sesi', 'immunization_sessions', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),

  // Modul H - Kunjungan & Catatan Imunisasi (khusus nakes)
  http.get(`${BASE}/immunization/visits`, async ({ request }) => {
    const { error } = guard(request, 'visit.manage')
    return error ?? HttpResponse.json(db.visits)
  }),
  http.post(`${BASE}/immunization/visits`, async ({ request }) => {
    const { user, error } = guard(request, 'visit.manage')
    if (error) return error
    const v = await body<ImmunizationVisit>(request)
    const created: ImmunizationVisit = {
      id: uid('vst'), targetId: v.targetId ?? '', sessionId: v.sessionId ?? '',
      tanggal: v.tanggal ?? new Date().toISOString().slice(0, 10),
      status: v.status ?? 'hadir', petugas: user.name,
    }
    db.visits.unshift(created)
    log(user.name, 'catat_kunjungan', 'immunization_visits', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),
  http.get(`${BASE}/immunization/records`, async ({ request }) => {
    const { error } = guard(request, 'record.view')
    return error ?? HttpResponse.json(db.records)
  }),
  http.post(`${BASE}/immunization/records`, async ({ request }) => {
    const { user, error } = guard(request, 'record.manage')
    if (error) return error
    const r = await body<ImmunizationRecord>(request)
    const created: ImmunizationRecord = {
      id: uid('rec'), visitId: r.visitId ?? '', targetId: r.targetId ?? '',
      jenisVaksin: r.jenisVaksin ?? '', tanggalPemberian: r.tanggalPemberian ?? '',
      dosisUrutan: r.dosisUrutan ?? '', batchLot: r.batchLot ?? null,
      petugasPencatat: user.name, revisiAlasan: null, createdAt: now(),
    }
    db.records.unshift(created)
    log(user.name, 'catat_imunisasi', 'immunization_records', created.id, null, { ...created })
    return HttpResponse.json(created, { status: 201 })
  }),
  http.patch(`${BASE}/immunization/records/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'record.revise')
    if (error) return error
    const idx = db.records.findIndex((r) => r.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Catatan tidak ditemukan.' }, { status: 404 })
    const patch = await body<ImmunizationRecord>(request)
    if (!patch.revisiAlasan?.trim()) {
      return HttpResponse.json({ message: 'Alasan revisi wajib diisi.' }, { status: 422 })
    }
    const before = { ...db.records[idx] }
    db.records[idx] = {
      ...before,
      jenisVaksin: patch.jenisVaksin ?? before.jenisVaksin,
      dosisUrutan: patch.dosisUrutan ?? before.dosisUrutan,
      revisiAlasan: patch.revisiAlasan ?? null,
    }
    log(user.name, 'revisi_imunisasi', 'immunization_records', before.id, before, { ...db.records[idx] }, patch.revisiAlasan)
    return HttpResponse.json(db.records[idx])
  }),

  // Modul I - Tindak Lanjut
  http.get(`${BASE}/follow-ups`, async ({ request }) => {
    const { error } = guard(request, 'followup.view')
    return error ?? HttpResponse.json(db.followUps)
  }),
  http.patch(`${BASE}/follow-ups/:id`, async ({ request, params }) => {
    const { user, error } = guard(request, 'followup.manage')
    if (error) return error
    const idx = db.followUps.findIndex((f) => f.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Tindak lanjut tidak ditemukan.' }, { status: 404 })
    const before = { ...db.followUps[idx] }
    db.followUps[idx] = { ...before, ...(await body<FollowUp>(request)) }
    log(user.name, 'ubah_tindak_lanjut', 'follow_ups', before.id, before, { ...db.followUps[idx] })
    return HttpResponse.json(db.followUps[idx])
  }),

  // Audit Log
  http.get(`${BASE}/audit-logs`, async ({ request }) => {
    const { error } = guard(request, 'audit.view')
    return error ?? HttpResponse.json(db.auditLogs)
  }),
]
