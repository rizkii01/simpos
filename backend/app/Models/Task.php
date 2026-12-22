<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    protected $fillable = ['activity_id', 'cadre_id', 'deskripsi', 'tenggat', 'status'];

    protected function casts(): array
    {
        return ['tenggat' => 'date'];
    }

    public function activity(): BelongsTo
    {
        return $this->belongsTo(Activity::class);
    }

    public function cadre(): BelongsTo
    {
        return $this->belongsTo(Cadre::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'activityId' => (string) $this->activity_id,
            'cadreId' => (string) $this->cadre_id,
            'deskripsi' => $this->deskripsi,
            'tenggat' => $this->tenggat?->toDateString(),
            'status' => $this->status,
        ];
    }
}
