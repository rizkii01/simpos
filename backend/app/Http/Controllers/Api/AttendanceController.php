<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Attendance;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        $q = Attendance::query()->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->whereHas('activity.posyandu', fn ($p) => $p->where('wilayah', $request->user()->wilayah));
        }
        return response()->json($q->get()->map->toApiArray()->values());
    }

    public function checkIn(Request $request)
    {
        $data = $request->validate([
            'kode' => ['required', 'string'],
            'activityId' => ['required', 'integer', 'exists:activities,id'],
            'cadreId' => ['required', 'integer', 'exists:cadres,id'],
            'status' => ['nullable', Rule::in(['hadir', 'izin', 'tidak_hadir'])],
        ]);

        $activity = Activity::findOrFail($data['activityId']);
        if (strtoupper(trim($data['kode'])) !== strtoupper((string) $activity->check_in_code)) {
            throw ValidationException::withMessages(['kode' => ['Kode check-in tidak sesuai kegiatan.']]);
        }

        $att = Attendance::create([
            'activity_id' => $activity->id,
            'cadre_id' => $data['cadreId'],
            'status' => $data['status'] ?? 'hadir',
            'metode' => 'qr',
            'waktu_check_in' => now(),
            'updated_by' => $request->user()->name,
        ]);

        Audit::log($request->user()->name, 'check_in_qr', 'attendances', $att->id, null, $att->toApiArray());
        return response()->json($att->toApiArray(), 201);
    }

    public function update(Request $request, Attendance $attendance)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['hadir', 'izin', 'tidak_hadir'])],
            'alasanKoreksi' => ['required', 'string', 'max:500'],
        ]);

        $before = $attendance->toApiArray();
        $attendance->update([
            'status' => $data['status'],
            'metode' => 'koreksi',
            'alasan_koreksi' => $data['alasanKoreksi'],
            'updated_by' => $request->user()->name,
        ]);

        Audit::log($request->user()->name, 'koreksi_absensi', 'attendances', $attendance->id, $before, $attendance->fresh()->toApiArray(), $data['alasanKoreksi']);
        return response()->json($attendance->fresh()->toApiArray());
    }
}
