<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ImmunizationSession;
use App\Support\Audit;
use Illuminate\Http\Request;

class SessionController extends Controller
{
    public function index()
    {
        return response()->json(ImmunizationSession::orderByDesc('tanggal')->orderByDesc('id')->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'tanggal' => ['required', 'date'],
            'waktu' => ['nullable', 'string', 'max:20'],
            'lokasi' => ['nullable', 'string', 'max:200'],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
            'targetIds' => ['nullable', 'array'],
            'targetIds.*' => ['integer', 'exists:immunization_targets,id'],
        ]);

        $s = ImmunizationSession::create([
            'tanggal' => $data['tanggal'],
            'waktu' => $data['waktu'] ?? '08:30',
            'lokasi' => $data['lokasi'] ?? null,
            'penanggung_jawab' => $data['penanggungJawab'] ?? $request->user()->name,
            'status' => 'direncanakan',
        ]);
        $s->targets()->sync($data['targetIds'] ?? []);

        Audit::log($request->user()->name, 'buat_sesi', 'immunization_sessions', $s->id, null, $s->fresh()->toApiArray());
        return response()->json($s->fresh()->toApiArray(), 201);
    }
}
