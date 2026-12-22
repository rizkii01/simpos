<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImmunizationVisit extends Model
{
    protected $fillable = ['target_id', 'session_id', 'tanggal', 'status', 'petugas'];

    protected function casts(): array
    {
        return ['tanggal' => 'date'];
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'targetId' => (string) $this->target_id,
            'sessionId' => (string) $this->session_id,
            'tanggal' => $this->tanggal?->toDateString(),
            'status' => $this->status,
            'petugas' => $this->petugas ?? '',
        ];
    }
}
