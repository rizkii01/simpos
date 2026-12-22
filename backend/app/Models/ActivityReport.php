<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityReport extends Model
{
    protected $fillable = [
        'activity_id', 'posyandu_id', 'periode', 'ringkasan', 'jumlah_kader_hadir', 'status', 'pengirim', 'catatan_pemeriksaan',
    ];

    public function posyandu(): BelongsTo
    {
        return $this->belongsTo(Posyandu::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'activityId' => (string) $this->activity_id,
            'posyanduId' => (string) $this->posyandu_id,
            'periode' => $this->periode ?? '',
            'ringkasan' => $this->ringkasan ?? '',
            'jumlahKaderHadir' => (int) $this->jumlah_kader_hadir,
            'status' => $this->status,
            'pengirim' => $this->pengirim ?? '',
            'catatanPemeriksaan' => $this->catatan_pemeriksaan,
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
