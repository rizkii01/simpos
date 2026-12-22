<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Posyandu;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PosyanduController extends Controller
{
    public function index(Request $request)
    {
        $q = Posyandu::query()->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->where('wilayah', $request->user()->wilayah);
        }

        return response()->json($q->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'kode' => ['required', 'string', 'max:50', 'unique:posyandu,kode'],
            'nama' => ['required', 'string', 'max:150'],
            'wilayah' => ['required', 'string', 'max:150'],
            'alamatUmum' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['aktif', 'nonaktif'])],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
        ]);

        $p = Posyandu::create([
            'kode' => $data['kode'],
            'nama' => $data['nama'],
            'wilayah' => $data['wilayah'],
            'alamat_umum' => $data['alamatUmum'] ?? null,
            'status' => $data['status'] ?? 'aktif',
            'penanggung_jawab' => $data['penanggungJawab'] ?? null,
        ]);

        Audit::log($request->user()->name, 'tambah_posyandu', 'posyandu', $p->id, null, $p->toApiArray());

        return response()->json($p->toApiArray(), 201);
    }

    public function update(Request $request, Posyandu $posyandu)
    {
        $data = $request->validate([
            'kode' => ['sometimes', 'string', 'max:50', Rule::unique('posyandu', 'kode')->ignore($posyandu->id)],
            'nama' => ['sometimes', 'string', 'max:150'],
            'wilayah' => ['sometimes', 'string', 'max:150'],
            'alamatUmum' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', Rule::in(['aktif', 'nonaktif'])],
            'penanggungJawab' => ['nullable', 'string', 'max:150'],
        ]);

        $before = $posyandu->toApiArray();
        $posyandu->fill([
            'kode' => $data['kode'] ?? $posyandu->kode,
            'nama' => $data['nama'] ?? $posyandu->nama,
            'wilayah' => $data['wilayah'] ?? $posyandu->wilayah,
            'alamat_umum' => array_key_exists('alamatUmum', $data) ? $data['alamatUmum'] : $posyandu->alamat_umum,
            'status' => $data['status'] ?? $posyandu->status,
            'penanggung_jawab' => array_key_exists('penanggungJawab', $data) ? $data['penanggungJawab'] : $posyandu->penanggung_jawab,
        ])->save();

        $action = ($before['status'] ?? null) !== $posyandu->status ? 'ubah_status_posyandu' : 'ubah_posyandu';
        Audit::log($request->user()->name, $action, 'posyandu', $posyandu->id, $before, $posyandu->fresh()->toApiArray());

        return response()->json($posyandu->fresh()->toApiArray());
    }

    public function history(Request $request, Posyandu $posyandu)
    {
        $logs = AuditLog::where('objek', 'posyandu')->where('objek_id', (string) $posyandu->id)
            ->orderByDesc('waktu')->get();

        return response()->json($logs->map->toApiArray()->values());
    }
}
