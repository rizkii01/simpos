<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\ActivityReport;
use App\Models\Cadre;
use App\Models\FollowUp;
use App\Models\ImmunizationRecord;
use App\Models\ImmunizationTarget;
use App\Models\ImmunizationVisit;
use App\Models\Posyandu;
use App\Models\Task;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        $posyanduQuery = Posyandu::query();
        if ($user->wilayah !== 'Semua Wilayah') {
            $posyanduQuery->where('wilayah', $user->wilayah);
        }
        $posyanduIds = $posyanduQuery->pluck('id');

        $cadreQuery = Cadre::whereIn('posyandu_id', $posyanduIds);
        $activityQuery = Activity::whereIn('posyandu_id', $posyanduIds);
        $taskQuery = Task::whereHas('activity', fn ($q) => $q->whereIn('posyandu_id', $posyanduIds));
        $reportQuery = ActivityReport::whereIn('posyandu_id', $posyanduIds);

        $selesai = (clone $activityQuery)->where('status', 'selesai')->count();

        return response()->json([
            'jumlahPosyandu' => (clone $posyanduQuery)->where('status', 'aktif')->count(),
            'kaderAktif' => (clone $cadreQuery)->where('status', 'aktif')->count(),
            'jadwalMendatang' => (clone $activityQuery)->where('status', 'direncanakan')->count(),
            'kegiatanTerlaksana' => $selesai,
            'kegiatanTertunda' => max(0, (clone $activityQuery)->count() - $selesai),
            'tugasBelumSelesai' => (clone $taskQuery)->where('status', '!=', 'selesai')->count(),
            'laporanBelumSelesai' => (clone $reportQuery)->where('status', '!=', 'disetujui')->count(),
            'jumlahSasaran' => ImmunizationTarget::when($user->wilayah !== 'Semua Wilayah', fn ($q) => $q->where('wilayah', $user->wilayah))
                ->where('status', 'aktif')->count(),
            'kunjunganPeriode' => ImmunizationVisit::where('status', 'hadir')->count(),
            'catatanTerverifikasi' => ImmunizationRecord::count(),
            'tindakLanjutAktif' => FollowUp::where('status', '!=', 'selesai')->count(),
            'trenKegiatan' => [
                ['bulan' => 'Sep', 'terlaksana' => 3, 'laporan' => 3],
                ['bulan' => 'Okt', 'terlaksana' => 4, 'laporan' => 4],
                ['bulan' => 'Nov', 'terlaksana' => 3, 'laporan' => 2],
                ['bulan' => 'Des', 'terlaksana' => $selesai, 'laporan' => (clone $reportQuery)->count()],
            ],
            'kunjunganPerLokasi' => [
                ['lokasi' => 'Melati I', 'kunjungan' => 12],
                ['lokasi' => 'Melati II', 'kunjungan' => 9],
                ['lokasi' => 'Mawar', 'kunjungan' => 14],
            ],
        ]);
    }
}
