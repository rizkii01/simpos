<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ImmunizationTarget;
use App\Support\Audit;
use Illuminate\Http\Request;

class TargetController extends Controller
{
    public function index(Request $request)
    {
        $q = ImmunizationTarget::query()->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->where('wilayah', $request->user()->wilayah);
        }
        if ($search = $request->query('q')) {
            $q->where(function ($qq) use ($search) {
                $qq->where('kode_internal', 'ilike', "%{$search}%")
                    ->orWhere('identitas_tampilan', 'ilike', "%{$search}%");
            });
        }
        return response()->json($q->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'identitasTampilan' => ['required', 'string', 'max:150'],
            'tanggalLahir' => ['nullable', 'date'],
            'kelompokUmur' => ['nullable', 'string', 'max:50'],
            'wilayah' => ['nullable', 'string', 'max:150'],
            'kontakWali' => ['nullable', 'string', 'max:50'],
        ]);

        $count = ImmunizationTarget::count() + 1;
        $t = ImmunizationTarget::create([
            'kode_internal' => 'SGS-'.now()->year.'-'.str_pad((string) $count, 4, '0', STR_PAD_LEFT),
            'identitas_tampilan' => $data['identitasTampilan'],
            'tanggal_lahir' => $data['tanggalLahir'] ?? null,
            'kelompok_umur' => $data['kelompokUmur'] ?? null,
            'wilayah' => $data['wilayah'] ?? $request->user()->wilayah,
            'kontak_wali' => $data['kontakWali'] ?? null,
            'status' => 'aktif',
        ]);

        Audit::log($request->user()->name, 'tambah_sasaran', 'immunization_targets', $t->id, null, $t->toApiArray());
        return response()->json($t->toApiArray(), 201);
    }
}
