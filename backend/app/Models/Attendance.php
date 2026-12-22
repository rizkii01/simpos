<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'activity_id', 'cadre_id', 'status', 'metode', 'waktu_check_in', 'alasan_koreksi', 'updated_by',
    ];

    protected function casts(): array
    {
        return ['waktu_check_in' => 'datetime'];
    }

    public function activity(): BelongsTo
    {
        return $this->belongsTo(Activity::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'activityId' => (string) $this->activity_id,
            'cadreId' => (string) $this->cadre_id,
            'status' => $this->status,
            'metode' => $this->metode,
            'waktuCheckIn' => $this->waktu_check_in?->toISOString(),
            'alasanKoreksi' => $this->alasan_koreksi,
            'updatedBy' => $this->updated_by ?? '',
        ];
    }
}
