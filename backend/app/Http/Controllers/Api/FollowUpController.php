<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FollowUp;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FollowUpController extends Controller
{
    public function index()
    {
        return response()->json(FollowUp::orderByDesc('id')->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'targetId' => ['required', 'integer', 'exists:immunization_targets,id'],
            'alasanAdministratif' => ['required', 'string', 'max:255'],
            'jadwal' => ['nullable', 'date'],
            'status' => ['nullable', Rule::in(['belum_dihubungi', 'dijadwalkan_ulang', 'selesai'])],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
            'catatan' => ['nullable', 'string'],
        ]);

        $f = FollowUp::create([
            'target_id' => $data['targetId'],
            'alasan_administratif' => $data['alasanAdministratif'],
            'jadwal' => $data['jadwal'] ?? null,
            'status' => $data['status'] ?? 'belum_dihubungi',
            'penanggung_jawab' => $data['penanggungJawab'] ?? $request->user()->name,
            'catatan' => $data['catatan'] ?? null,
        ]);

        Audit::log($request->user()->name, 'buat_tindak_lanjut', 'follow_ups', $f->id, null, $f->toApiArray());
        return response()->json($f->toApiArray(), 201);
    }

    public function update(Request $request, FollowUp $follow_up)
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(['belum_dihubungi', 'dijadwalkan_ulang', 'selesai'])],
            'jadwal' => ['nullable', 'date'],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
            'catatan' => ['nullable', 'string'],
        ]);

        $before = $follow_up->toApiArray();
        $follow_up->update([
            'status' => $data['status'] ?? $follow_up->status,
            'jadwal' => array_key_exists('jadwal', $data) ? $data['jadwal'] : $follow_up->jadwal,
            'penanggung_jawab' => array_key_exists('penanggungJawab', $data) ? $data['penanggungJawab'] : $follow_up->penanggung_jawab,
            'catatan' => array_key_exists('catatan', $data) ? $data['catatan'] : $follow_up->catatan,
        ]);

        Audit::log($request->user()->name, 'ubah_tindak_lanjut', 'follow_ups', $follow_up->id, $before, $follow_up->fresh()->toApiArray());
        return response()->json($follow_up->fresh()->toApiArray());
    }
}
