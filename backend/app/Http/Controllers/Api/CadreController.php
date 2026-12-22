<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cadre;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CadreController extends Controller
{
    public function index(Request $request)
    {
        $q = Cadre::query()->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->whereHas('posyandu', fn ($p) => $p->where('wilayah', $request->user()->wilayah));
        }
        return response()->json($q->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:150'],
            'kontakKerja' => ['nullable', 'string', 'max:50'],
            'peran' => ['nullable', 'string', 'max:100'],
            'posyanduId' => ['required', 'integer', 'exists:posyandu,id'],
            'tanggalMulai' => ['nullable', 'date'],
        ]);

        $c = Cadre::create([
            'nama' => $data['nama'],
            'kontak_kerja' => $data['kontakKerja'] ?? null,
            'status' => 'aktif',
            'peran' => $data['peran'] ?? 'Kader',
            'posyandu_id' => $data['posyanduId'],
            'tanggal_mulai' => $data['tanggalMulai'] ?? now()->toDateString(),
        ]);

        Audit::log($request->user()->name, 'tambah_kader', 'cadres', $c->id, null, $c->toApiArray());
        return response()->json($c->toApiArray(), 201);
    }

    public function update(Request $request, Cadre $cadre)
    {
        $data = $request->validate([
            'nama' => ['sometimes', 'string', 'max:150'],
            'kontakKerja' => ['nullable', 'string', 'max:50'],
            'status' => ['sometimes', Rule::in(['aktif', 'nonaktif'])],
            'peran' => ['sometimes', 'string', 'max:100'],
            'posyanduId' => ['sometimes', 'integer', 'exists:posyandu,id'],
            'tanggalAkhir' => ['nullable', 'date'],
        ]);

        $before = $cadre->toApiArray();
        $cadre->fill([
            'nama' => $data['nama'] ?? $cadre->nama,
            'kontak_kerja' => array_key_exists('kontakKerja', $data) ? $data['kontakKerja'] : $cadre->kontak_kerja,
            'status' => $data['status'] ?? $cadre->status,
            'peran' => $data['peran'] ?? $cadre->peran,
            'posyandu_id' => $data['posyanduId'] ?? $cadre->posyandu_id,
            'tanggal_akhir' => array_key_exists('tanggalAkhir', $data) ? $data['tanggalAkhir'] : $cadre->tanggal_akhir,
        ])->save();

        Audit::log($request->user()->name, 'ubah_kader', 'cadres', $cadre->id, $before, $cadre->fresh()->toApiArray());
        return response()->json($cadre->fresh()->toApiArray());
    }
}
