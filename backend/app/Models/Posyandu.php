<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Posyandu extends Model
{
    protected $table = 'posyandu';

    protected $fillable = [
        'kode', 'nama', 'wilayah', 'alamat_umum', 'status', 'penanggung_jawab',
    ];

    public function cadres(): HasMany
    {
        return $this->hasMany(Cadre::class);
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'kode' => $this->kode,
            'nama' => $this->nama,
            'wilayah' => $this->wilayah,
            'alamatUmum' => $this->alamat_umum ?? '',
            'status' => $this->status,
            'penanggungJawab' => $this->penanggung_jawab ?? '',
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
