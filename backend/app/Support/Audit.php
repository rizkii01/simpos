<?php

namespace App\Support;

use App\Models\AuditLog;

class Audit
{
    public static function log(string $aktor, string $tindakan, string $objek, string|int|null $objekId, mixed $sebelum = null, mixed $sesudah = null, ?string $alasan = null): void
    {
        AuditLog::create([
            'aktor' => $aktor,
            'tindakan' => $tindakan,
            'objek' => $objek,
            'objek_id' => $objekId !== null ? (string) $objekId : null,
            'sebelum' => $sebelum,
            'sesudah' => $sesudah,
            'alasan' => $alasan,
            'waktu' => now(),
        ]);
    }
}
