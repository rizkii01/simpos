<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ActivityController extends Controller
{
    public function index(Request $request)
    {
        $q = Activity::query()->orderByDesc('tanggal')->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->whereHas('posyandu', fn ($p) => $p->where('wilayah', $request->user()->wilayah));
        }
        return response()->json($q->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'posyanduId' => ['required', 'integer', 'exists:posyandu,id'],
            'jenis' => ['required', 'string', 'max:150'],
            'tanggal' => ['required', 'date'],
            'waktu' => ['nullable', 'string', 'max:20'],
            'lokasi' => ['nullable', 'string', 'max:200'],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
            'kaderIds' => ['nullable', 'array'],
            'kaderIds.*' => ['integer', 'exists:cadres,id'],
        ]);

        $a = Activity::create([
            'posyandu_id' => $data['posyanduId'],
            'jenis' => $data['jenis'],
            'tanggal' => $data['tanggal'],
            'waktu' => $data['waktu'] ?? '08:00',
            'lokasi' => $data['lokasi'] ?? null,
            'penanggung_jawab' => $data['penanggungJawab'] ?? $request->user()->name,
            'status' => 'direncanakan',
            'check_in_code' => 'CHK-'.strtoupper(Str::random(6)),
        ]);
        $a->cadres()->sync($data['kaderIds'] ?? []);

        Audit::log($request->user()->name, 'buat_jadwal', 'activities', $a->id, null, $a->toApiArray());
        return response()->json($a->fresh()->toApiArray(), 201);
    }

    public function update(Request $request, Activity $activity)
    {
        $data = $request->validate([
            'posyanduId' => ['sometimes', 'integer', 'exists:posyandu,id'],
            'jenis' => ['sometimes', 'string', 'max:150'],
            'tanggal' => ['sometimes', 'date'],
            'waktu' => ['nullable', 'string', 'max:20'],
            'lokasi' => ['nullable', 'string', 'max:200'],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
            'status' => ['sometimes', Rule::in(['direncanakan', 'berlangsung', 'selesai', 'dibatalkan', 'dijadwalkan_ulang'])],
            'kaderIds' => ['nullable', 'array'],
            'kaderIds.*' => ['integer', 'exists:cadres,id'],
        ]);

        $before = $activity->toApiArray();
        $activity->fill([
            'posyandu_id' => $data['posyanduId'] ?? $activity->posyandu_id,
            'jenis' => $data['jenis'] ?? $activity->jenis,
            'tanggal' => $data['tanggal'] ?? $activity->tanggal,
            'waktu' => $data['waktu'] ?? $activity->waktu,
            'lokasi' => array_key_exists('lokasi', $data) ? $data['lokasi'] : $activity->lokasi,
            'penanggung_jawab' => array_key_exists('penanggungJawab', $data) ? $data['penanggungJawab'] : $activity->penanggung_jawab,
            'status' => $data['status'] ?? $activity->status,
        ])->save();
        if (array_key_exists('kaderIds', $data)) {
            $activity->cadres()->sync($data['kaderIds'] ?? []);
        }

        Audit::log($request->user()->name, 'ubah_jadwal', 'activities', $activity->id, $before, $activity->fresh()->toApiArray());
        return response()->json($activity->fresh()->toApiArray());
    }
}
