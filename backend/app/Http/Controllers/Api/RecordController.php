<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ImmunizationRecord;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class RecordController extends Controller
{
    public function index()
    {
        return response()->json(ImmunizationRecord::orderByDesc('id')->get()->map->toApiArray()->values());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'visitId' => ['required', 'integer', 'exists:immunization_visits,id'],
            'targetId' => ['required', 'integer', 'exists:immunization_targets,id'],
            'jenisVaksin' => ['required', 'string', 'max:150'],
            'tanggalPemberian' => ['required', 'date'],
            'dosisUrutan' => ['nullable', 'string', 'max:100'],
            'batchLot' => ['nullable', 'string', 'max:100'],
        ]);

        $r = ImmunizationRecord::create([
            'visit_id' => $data['visitId'],
            'target_id' => $data['targetId'],
            'jenis_vaksin' => $data['jenisVaksin'],
            'tanggal_pemberian' => $data['tanggalPemberian'],
            'dosis_urutan' => $data['dosisUrutan'] ?? null,
            'batch_lot' => $data['batchLot'] ?? null,
            'petugas_pencatat' => $request->user()->name,
        ]);

        Audit::log($request->user()->name, 'catat_imunisasi', 'immunization_records', $r->id, null, $r->toApiArray());
        return response()->json($r->toApiArray(), 201);
    }

    public function update(Request $request, ImmunizationRecord $record)
    {
        $data = $request->validate([
            'jenisVaksin' => ['sometimes', 'string', 'max:150'],
            'dosisUrutan' => ['sometimes', 'string', 'max:100'],
            'revisiAlasan' => ['required', 'string', 'max:500'],
        ]);

        $before = $record->toApiArray();
        $record->update([
            'jenis_vaksin' => $data['jenisVaksin'] ?? $record->jenis_vaksin,
            'dosis_urutan' => $data['dosisUrutan'] ?? $record->dosis_urutan,
            'revisi_alasan' => $data['revisiAlasan'],
        ]);

        Audit::log($request->user()->name, 'revisi_imunisasi', 'immunization_records', $record->id, $before, $record->fresh()->toApiArray(), $data['revisiAlasan']);
        return response()->json($record->fresh()->toApiArray());
    }
}
