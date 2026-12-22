<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImmunizationRecord extends Model
{
    protected $fillable = [
        'visit_id', 'target_id', 'jenis_vaksin', 'tanggal_pemberian', 'dosis_urutan', 'batch_lot', 'petugas_pencatat', 'revisi_alasan',
    ];

    protected function casts(): array
    {
        return ['tanggal_pemberian' => 'date'];
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'visitId' => (string) $this->visit_id,
            'targetId' => (string) $this->target_id,
            'jenisVaksin' => $this->jenis_vaksin,
            'tanggalPemberian' => $this->tanggal_pemberian?->toDateString(),
            'dosisUrutan' => $this->dosis_urutan ?? '',
            'batchLot' => $this->batch_lot,
            'petugasPencatat' => $this->petugas_pencatat ?? '',
            'revisiAlasan' => $this->revisi_alasan,
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }
}
