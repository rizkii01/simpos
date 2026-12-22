<?php

namespace App\Http\Middleware;

use App\Support\RolePermissions;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePermission
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user || $user->status !== 'aktif') {
            return response()->json(['message' => 'Sesi berakhir. Silakan masuk kembali.'], 401);
        }

        if (! RolePermissions::can($user->role, $permission)) {
            return response()->json(['message' => 'Anda tidak memiliki izin untuk aksi ini.'], 403);
        }

        return $next($request);
    }
}
