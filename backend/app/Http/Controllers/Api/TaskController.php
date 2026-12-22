<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $q = Task::query()->orderByDesc('id');
        if ($request->user()->wilayah !== 'Semua Wilayah') {
            $q->whereHas('activity.posyandu', fn ($p) => $p->where('wilayah', $request->user()->wilayah));
        }
        // kader hanya lihat tugasnya sendiri (di mock pakai kdr-001; di real pakai mapping nanti)
        return response()->json($q->get()->map->toApiArray()->values());
    }

    public function update(Request $request, Task $task)
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(['belum_dimulai', 'berlangsung', 'selesai', 'perlu_tindak_lanjut'])],
            'deskripsi' => ['sometimes', 'string', 'max:255'],
        ]);

        $task->fill([
            'status' => $data['status'] ?? $task->status,
            'deskripsi' => $data['deskripsi'] ?? $task->deskripsi,
        ])->save();

        return response()->json($task->fresh()->toApiArray());
    }
}
