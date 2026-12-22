<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ImmunizationSession extends Model
{
    protected $fillable = ['tanggal', 'waktu', 'lokasi', 'penanggung_jawab', 'status'];

    protected function casts(): array
    {
        return ['tanggal' => 'date'];
    }

    public function targets(): BelongsToMany
    {
        return $this->belongsToMany(ImmunizationTarget::class, 'immunization_session_target');
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'tanggal' => $this->tanggal?->toDateString(),
            'waktu' => $this->waktu ?? '',
            'lokasi' => $this->lokasi ?? '',
            'penanggungJawab' => $this->penanggung_jawab ?? '',
            'status' => $this->status,
            'targetIds' => $this->targets()->pluck('immunization_targets.id')->map(fn ($id) => (string) $id)->values()->all(),
        ];
    }
}
