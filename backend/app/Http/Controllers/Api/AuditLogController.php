<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;

class AuditLogController extends Controller
{
    public function index()
    {
        return response()->json(
            AuditLog::orderByDesc('waktu')->orderByDesc('id')->limit(200)->get()->map->toApiArray()->values()
        );
    }
}
