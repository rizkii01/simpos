<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = [
        'aktor', 'tindakan', 'objek', 'objek_id', 'sebelum', 'sesudah', 'alasan', 'waktu',
    ];

    protected function casts(): array
    {
        return [
            'sebelum' => 'array',
            'sesudah' => 'array',
            'waktu' => 'datetime',
        ];
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'aktor' => $this->aktor ?? '',
            'tindakan' => $this->tindakan,
            'objek' => $this->objek,
            'objekId' => (string) ($this->objek_id ?? ''),
            'sebelum' => $this->sebelum,
            'sesudah' => $this->sesudah,
            'alasan' => $this->alasan,
            'waktu' => $this->waktu?->toISOString(),
        ];
    }
}
