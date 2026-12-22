<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImmunizationTarget extends Model
{
    protected $fillable = [
        'kode_internal', 'identitas_tampilan', 'tanggal_lahir', 'kelompok_umur', 'wilayah', 'kontak_wali', 'status',
    ];

    protected function casts(): array
    {
        return ['tanggal_lahir' => 'date'];
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'kodeInternal' => $this->kode_internal,
            'identitasTampilan' => $this->identitas_tampilan,
            'tanggalLahir' => $this->tanggal_lahir?->toDateString(),
            'kelompokUmur' => $this->kelompok_umur ?? '',
            'wilayah' => $this->wilayah,
            'kontakWali' => $this->kontak_wali,
            'status' => $this->status,
        ];
    }
}
