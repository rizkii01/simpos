<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Activity extends Model
{
    protected $fillable = [
        'posyandu_id', 'jenis', 'tanggal', 'waktu', 'lokasi', 'penanggung_jawab', 'status', 'check_in_code',
    ];

    protected function casts(): array
    {
        return ['tanggal' => 'date'];
    }

    public function posyandu(): BelongsTo
    {
        return $this->belongsTo(Posyandu::class);
    }

    public function cadres(): BelongsToMany
    {
        return $this->belongsToMany(Cadre::class, 'activity_cadre');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'posyanduId' => (string) $this->posyandu_id,
            'jenis' => $this->jenis,
            'tanggal' => $this->tanggal?->toDateString(),
            'waktu' => $this->waktu ?? '',
            'lokasi' => $this->lokasi ?? '',
            'penanggungJawab' => $this->penanggung_jawab ?? '',
            'status' => $this->status,
            'kaderIds' => $this->cadres()->pluck('cadres.id')->map(fn ($id) => (string) $id)->values()->all(),
            'checkInCode' => $this->check_in_code ?? '',
        ];
    }
}
