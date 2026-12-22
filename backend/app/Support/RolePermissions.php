<?php

namespace App\Support;

class RolePermissions
{
    /** @return list<string> */
    public static function forRole(?string $role): array
    {
        $all = [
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
        ];

        return match ($role) {
            'super_admin' => $all,
            'admin_puskesmas' => [
                'posyandu.view', 'posyandu.manage', 'cadre.view',
                'activity.view', 'report.view', 'report.verify', 'report.export',
                'dashboard.view', 'audit.view', 'user.manage',
            ],
            'koordinator_imunisasi' => [
                'posyandu.view', 'target.view', 'target.manage',
                'session.view', 'session.manage', 'followup.view', 'followup.manage',
                'dashboard.view', 'report.export',
            ],
            'tenaga_kesehatan' => [
                'target.view', 'session.view',
                'visit.manage', 'record.view', 'record.manage', 'record.revise',
                'followup.view', 'followup.manage', 'dashboard.view',
            ],
            'pengurus_posyandu' => [
                'posyandu.view', 'cadre.view', 'cadre.manage',
                'activity.view', 'activity.manage',
                'task.view', 'task.manage',
                'attendance.view', 'attendance.manage', 'attendance.correct',
                'report.view', 'report.manage', 'dashboard.view',
            ],
            'kader' => [
                'activity.view', 'task.view', 'attendance.view', 'report.view',
            ],
            'pimpinan' => [
                'posyandu.view', 'activity.view', 'report.view', 'report.export',
                'dashboard.view',
            ],
            default => [],
        };
    }

    public static function can(?string $role, string $permission): bool
    {
        return in_array($permission, self::forRole($role), true);
    }
}
