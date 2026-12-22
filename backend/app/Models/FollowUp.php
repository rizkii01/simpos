<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FollowUp extends Model
{
    protected $fillable = [
        'target_id', 'alasan_administratif', 'jadwal', 'status', 'penanggung_jawab', 'catatan',
    ];

    protected function casts(): array
    {
        return ['jadwal' => 'date'];
    }

    public function toApiArray(): array
    {
        return [
            'id' => (string) $this->id,
            'targetId' => (string) $this->target_id,
            'alasanAdministratif' => $this->alasan_administratif,
            'jadwal' => $this->jadwal?->toDateString(),
            'status' => $this->status,
            'penanggungJawab' => $this->penanggung_jawab ?? '',
            'catatan' => $this->catatan,
        ];
    }
}
