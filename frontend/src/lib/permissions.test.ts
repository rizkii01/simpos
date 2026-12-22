import { describe, expect, it } from 'vitest'
import { can, ROLE_PERMISSIONS } from './permissions'
import type { Role } from '@/api/types'

describe('matriks hak akses (PRD bagian 4)', () => {
  it('kader tidak dapat mengakses data sasaran maupun catatan imunisasi', () => {
    expect(can('kader', 'activity.view')).toBe(true)
    expect(can('kader', 'task.view')).toBe(true)
    expect(can('kader', 'attendance.view')).toBe(true)
    expect(can('kader', 'target.view')).toBe(false)
    expect(can('kader', 'record.view')).toBe(false)
    expect(can('kader', 'followup.view')).toBe(false)
  })

  it('catatan klinis hanya untuk tenaga kesehatan berwenang dan super admin', () => {
    const clinical: Role[] = ['super_admin', 'tenaga_kesehatan']
    for (const role of Object.keys(ROLE_PERMISSIONS) as Role[]) {
      expect(can(role, 'record.manage')).toBe(clinical.includes(role))
      expect(can(role, 'record.revise')).toBe(clinical.includes(role))
    }
  })

  it('pimpinan/viewer hanya membaca agregat dan ekspor', () => {
    expect(can('pimpinan', 'dashboard.view')).toBe(true)
    expect(can('pimpinan', 'report.export')).toBe(true)
    expect(can('pimpinan', 'posyandu.manage')).toBe(false)
    expect(can('pimpinan', 'record.view')).toBe(false)
  })
})
