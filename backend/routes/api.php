<?php

use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\ActivityReportController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CadreController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FollowUpController;
use App\Http\Controllers\Api\PosyanduController;
use App\Http\Controllers\Api\RecordController;
use App\Http\Controllers\Api\SessionController;
use App\Http\Controllers\Api\TargetController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\VisitController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/dashboard', DashboardController::class)->middleware('permission:dashboard.view');

        Route::get('/posyandu', [PosyanduController::class, 'index'])->middleware('permission:posyandu.view');
        Route::post('/posyandu', [PosyanduController::class, 'store'])->middleware('permission:posyandu.manage');
        Route::patch('/posyandu/{posyandu}', [PosyanduController::class, 'update'])->middleware('permission:posyandu.manage');
        Route::get('/posyandu/{posyandu}/history', [PosyanduController::class, 'history'])->middleware('permission:posyandu.view');

        Route::get('/cadres', [CadreController::class, 'index'])->middleware('permission:cadre.view');
        Route::post('/cadres', [CadreController::class, 'store'])->middleware('permission:cadre.manage');
        Route::patch('/cadres/{cadre}', [CadreController::class, 'update'])->middleware('permission:cadre.manage');

        Route::get('/activities', [ActivityController::class, 'index'])->middleware('permission:activity.view');
        Route::post('/activities', [ActivityController::class, 'store'])->middleware('permission:activity.manage');
        Route::patch('/activities/{activity}', [ActivityController::class, 'update'])->middleware('permission:activity.manage');

        Route::get('/tasks', [TaskController::class, 'index'])->middleware('permission:task.view');
        Route::patch('/tasks/{task}', [TaskController::class, 'update'])->middleware('permission:task.manage');

        Route::get('/attendances', [AttendanceController::class, 'index'])->middleware('permission:attendance.view');
        Route::post('/attendances/check-in', [AttendanceController::class, 'checkIn'])->middleware('permission:attendance.manage');
        Route::patch('/attendances/{attendance}', [AttendanceController::class, 'update'])->middleware('permission:attendance.correct');

        Route::get('/activity-reports', [ActivityReportController::class, 'index'])->middleware('permission:report.view');
        Route::post('/activity-reports', [ActivityReportController::class, 'store'])->middleware('permission:report.manage');
        Route::patch('/activity-reports/{activity_report}', [ActivityReportController::class, 'update'])->middleware('permission:report.verify');

        Route::get('/immunization/targets', [TargetController::class, 'index'])->middleware('permission:target.view');
        Route::post('/immunization/targets', [TargetController::class, 'store'])->middleware('permission:target.manage');

        Route::get('/immunization/sessions', [SessionController::class, 'index'])->middleware('permission:session.view');
        Route::post('/immunization/sessions', [SessionController::class, 'store'])->middleware('permission:session.manage');

        Route::get('/immunization/visits', [VisitController::class, 'index'])->middleware('permission:session.view');
        Route::post('/immunization/visits', [VisitController::class, 'store'])->middleware('permission:visit.manage');

        Route::get('/immunization/records', [RecordController::class, 'index'])->middleware('permission:record.view');
        Route::post('/immunization/records', [RecordController::class, 'store'])->middleware('permission:record.manage');
        Route::patch('/immunization/records/{record}', [RecordController::class, 'update'])->middleware('permission:record.revise');

        Route::get('/follow-ups', [FollowUpController::class, 'index'])->middleware('permission:followup.view');
        Route::post('/follow-ups', [FollowUpController::class, 'store'])->middleware('permission:followup.manage');
        Route::patch('/follow-ups/{follow_up}', [FollowUpController::class, 'update'])->middleware('permission:followup.manage');

        Route::get('/audit-logs', [AuditLogController::class, 'index'])->middleware('permission:audit.view');
    });
});
