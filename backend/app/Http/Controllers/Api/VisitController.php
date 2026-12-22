<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ImmunizationVisit;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class VisitController extends Controller
{
    public function index()
    {
        return response()->json(ImmunizationVisit::orderByDesc('id')->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'targetId' => ['required', 'integer', 'exists:immunization_targets,id'],
            'sessionId' => ['required', 'integer', 'exists:immunization_sessions,id'],
            'tanggal' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['hadir', 'tidak_hadir', 'ditunda'])],
        ]);

        $v = ImmunizationVisit::create([
            'target_id' => $data['targetId'],
            'session_id' => $data['sessionId'],
            'tanggal' => $data['tanggal'] ?? now()->toDateString(),
            'status' => $data['status'],
            'petugas' => $request->user()->name,
        ]);

        Audit::log($request->user()->name, 'catat_kunjungan', 'immunization_visits', $v->id, null, $v->toApiArray());
        return response()->json($v->toApiArray(), 201);
    }
}
