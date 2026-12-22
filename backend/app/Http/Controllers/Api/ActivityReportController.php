<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityReport;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ActivityReportController extends Controller
{
    public function index(Request $request)
    {
        $q = ActivityReport::query()->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->whereHas('posyandu', fn ($p) => $p->where('wilayah', $request->user()->wilayah));
        }
        return response()->json($q->get()->map(fn ($r) => $r->toApiArray())->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'activityId' => ['required', 'integer', 'exists:activities,id'],
            'posyanduId' => ['required', 'integer', 'exists:posyandu,id'],
            'periode' => ['nullable', 'string', 'max:100'],
            'ringkasan' => ['required', 'string'],
            'jumlahKaderHadir' => ['nullable', 'integer', 'min:0'],
        ]);

        $r = ActivityReport::create([
            'activity_id' => $data['activityId'],
            'posyandu_id' => $data['posyanduId'],
            'periode' => $data['periode'] ?? null,
            'ringkasan' => $data['ringkasan'],
            'jumlah_kader_hadir' => $data['jumlahKaderHadir'] ?? 0,
            'status' => 'diajukan',
            'pengirim' => $request->user()->name,
        ]);

        Audit::log($request->user()->name, 'ajukan_laporan', 'activity_reports', $r->id, null, $r->toApiArray());
        return response()->json($r->toApiArray(), 201);
    }

    public function update(Request $request, ActivityReport $activity_report)
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(['draft', 'diajukan', 'disetujui', 'perlu_revisi'])],
            'catatanPemeriksaan' => ['nullable', 'string'],
        ]);

        $before = $activity_report->toApiArray();
        $activity_report->update([
            'status' => $data['status'] ?? $activity_report->status,
            'catatan_pemeriksaan' => array_key_exists('catatanPemeriksaan', $data) ? $data['catatanPemeriksaan'] : $activity_report->catatan_pemeriksaan,
        ]);

        Audit::log($request->user()->name, 'periksa_laporan', 'activity_reports', $activity_report->id, $before, $activity_report->fresh()->toApiArray());
        return response()->json($activity_report->fresh()->toApiArray());
    }
}
