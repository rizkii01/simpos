<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cadre extends Model
{
    protected $fillable = [
        'nama', 'kontak_kerja', 'status', 'peran', 'posyandu_id', 'tanggal_mulai', 'tanggal_akhir',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_mulai' => 'date',
            'tanggal_akhir' => 'date',
        ];
    }

    public function posyandu(): BelongsTo
    {
        return $this->belongsTo(Posyandu::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'nama' => $this->nama,
            'kontakKerja' => $this->kontak_kerja ?? '',
            'status' => $this->status,
            'peran' => $this->peran,
            'posyanduId' => (string) $this->posyandu_id,
            'tanggalMulai' => $this->tanggal_mulai?->toDateString(),
            'tanggalAkhir' => $this->tanggal_akhir?->toDateString(),
        ];
    }
}
