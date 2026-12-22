<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\ActivityReport;
use App\Models\Attendance;
use App\Models\AuditLog;
use App\Models\Cadre;
use App\Models\FollowUp;
use App\Models\ImmunizationRecord;
use App\Models\ImmunizationSession;
use App\Models\ImmunizationTarget;
use App\Models\ImmunizationVisit;
use App\Models\Posyandu;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('dummy123');

        $users = [
            ['name' => 'Rina Supriani', 'email' => 'superadmin@simpos.test', 'role' => 'super_admin', 'role_label' => 'Super Admin / Admin Sistem', 'wilayah' => 'Semua Wilayah', 'status' => 'aktif'],
            ['name' => 'Drs. Bambang Suryono', 'email' => 'admin@puskesmas.test', 'role' => 'admin_puskesmas', 'role_label' => 'Admin Puskesmas', 'wilayah' => 'Semua Wilayah', 'status' => 'aktif'],
            ['name' => 'Siti Nurhaliza, SKM', 'email' => 'koordinator@simpos.test', 'role' => 'koordinator_imunisasi', 'role_label' => 'Koordinator Imunisasi', 'wilayah' => 'Semua Wilayah', 'status' => 'aktif'],
            ['name' => 'dr. Andi Pratama', 'email' => 'nakes@simpos.test', 'role' => 'tenaga_kesehatan', 'role_label' => 'Tenaga Kesehatan / Pencatat Vaksin', 'wilayah' => 'Semua Wilayah', 'status' => 'aktif'],
            ['name' => 'Dewi Kartika', 'email' => 'pengurus@simpos.test', 'role' => 'pengurus_posyandu', 'role_label' => 'Ketua / Pengurus Posyandu', 'wilayah' => 'Desa Melati', 'status' => 'aktif'],
            ['name' => 'Eka Wulandari', 'email' => 'kader@simpos.test', 'role' => 'kader', 'role_label' => 'Kader', 'wilayah' => 'Desa Melati', 'status' => 'aktif'],
            ['name' => 'H. Ahmad Fauzi', 'email' => 'pimpinan@simpos.test', 'role' => 'pimpinan', 'role_label' => 'Pimpinan / Penanggung Jawab Program', 'wilayah' => 'Semua Wilayah', 'status' => 'aktif'],
        ];

        $userModels = [];
        foreach ($users as $u) {
            $userModels[$u['email']] = User::create($u + ['password' => $password]);
        }

        $p1 = Posyandu::create(['kode' => 'PYS-MLT-01', 'nama' => 'Posyandu Melati I', 'wilayah' => 'Desa Melati', 'alamat_umum' => 'Jl. Kenanga No. 12', 'status' => 'aktif', 'penanggung_jawab' => 'Dewi Kartika']);
        $p2 = Posyandu::create(['kode' => 'PYS-MLT-02', 'nama' => 'Posyandu Melati II', 'wilayah' => 'Desa Melati', 'alamat_umum' => 'Jl. Mawar Blok C', 'status' => 'aktif', 'penanggung_jawab' => 'Ratna Sari']);
        $p3 = Posyandu::create(['kode' => 'PYS-MWR-01', 'nama' => 'Posyandu Mawar', 'wilayah' => 'Desa Mawar', 'alamat_umum' => 'Jl. Anggrek No. 5', 'status' => 'aktif', 'penanggung_jawab' => 'Yuni Astuti']);
        $p4 = Posyandu::create(['kode' => 'PYS-ANG-01', 'nama' => 'Posyandu Anggrek', 'wilayah' => 'Desa Anggrek', 'alamat_umum' => 'Jl. Dahlia No. 8', 'status' => 'nonaktif', 'penanggung_jawab' => 'Sri Wahyuni']);

        $userModels['pengurus@simpos.test']->posyandu()->sync([$p1->id, $p2->id]);
        $userModels['kader@simpos.test']->posyandu()->sync([$p1->id]);

        $c1 = Cadre::create(['nama' => 'Eka Wulandari', 'kontak_kerja' => '0812-0000-1001', 'status' => 'aktif', 'peran' => 'Kader Penimbangan', 'posyandu_id' => $p1->id, 'tanggal_mulai' => '2025-01-15']);
        $c2 = Cadre::create(['nama' => 'Fitri Handayani', 'kontak_kerja' => '0812-0000-1002', 'status' => 'aktif', 'peran' => 'Kader Administrasi', 'posyandu_id' => $p1->id, 'tanggal_mulai' => '2025-03-01']);
        $c3 = Cadre::create(['nama' => 'Nur Aisyah', 'kontak_kerja' => '0812-0000-1003', 'status' => 'aktif', 'peran' => 'Kader Kunjungan Rumah', 'posyandu_id' => $p2->id, 'tanggal_mulai' => '2025-06-10']);
        $c4 = Cadre::create(['nama' => 'Lina Marlina', 'kontak_kerja' => '0812-0000-1004', 'status' => 'aktif', 'peran' => 'Kader Penimbangan', 'posyandu_id' => $p3->id, 'tanggal_mulai' => '2024-09-01']);
        Cadre::create(['nama' => 'Yuni Astuti', 'kontak_kerja' => '0812-0000-1005', 'status' => 'nonaktif', 'peran' => 'Kader Administrasi', 'posyandu_id' => $p4->id, 'tanggal_mulai' => '2024-02-01', 'tanggal_akhir' => '2026-11-20']);

        $a1 = Activity::create(['posyandu_id' => $p1->id, 'jenis' => 'Posyandu Rutin Bulanan', 'tanggal' => '2026-12-05', 'waktu' => '08:00', 'lokasi' => 'Balai Warga Melati I', 'penanggung_jawab' => 'Dewi Kartika', 'status' => 'selesai', 'check_in_code' => 'CHK-MLT-1205']);
        $a1->cadres()->sync([$c1->id, $c2->id]);
        $a2 = Activity::create(['posyandu_id' => $p2->id, 'jenis' => 'Posyandu Rutin Bulanan', 'tanggal' => '2026-12-12', 'waktu' => '08:30', 'lokasi' => 'Posyandu Melati II', 'penanggung_jawab' => 'Ratna Sari', 'status' => 'selesai', 'check_in_code' => 'CHK-MLT-1212']);
        $a2->cadres()->sync([$c3->id]);
        $a3 = Activity::create(['posyandu_id' => $p3->id, 'jenis' => 'Kunjungan Rumah', 'tanggal' => '2026-12-18', 'waktu' => '09:00', 'lokasi' => 'Dusun Timur', 'penanggung_jawab' => 'Yuni Astuti', 'status' => 'berlangsung', 'check_in_code' => 'CHK-MWR-1218']);
        $a3->cadres()->sync([$c4->id]);
        $a4 = Activity::create(['posyandu_id' => $p1->id, 'jenis' => 'Posyandu Rutin Bulanan', 'tanggal' => '2026-12-28', 'waktu' => '08:00', 'lokasi' => 'Balai Warga Melati I', 'penanggung_jawab' => 'Dewi Kartika', 'status' => 'direncanakan', 'check_in_code' => 'CHK-MLT-1228']);
        $a4->cadres()->sync([$c1->id, $c2->id]);
        $a5 = Activity::create(['posyandu_id' => $p2->id, 'jenis' => 'Penyuluhan Kader', 'tanggal' => '2027-01-09', 'waktu' => '10:00', 'lokasi' => 'Posyandu Melati II', 'penanggung_jawab' => 'Ratna Sari', 'status' => 'direncanakan', 'check_in_code' => 'CHK-MLT-0109']);
        $a5->cadres()->sync([$c3->id]);

        Task::create(['activity_id' => $a1->id, 'cadre_id' => $c1->id, 'deskripsi' => 'Menyiapkan alat timbangan dan kelengkapan register', 'tenggat' => '2026-12-05', 'status' => 'selesai']);
        Task::create(['activity_id' => $a1->id, 'cadre_id' => $c2->id, 'deskripsi' => 'Menginput absensi kader dan rekap kehadiran', 'tenggat' => '2026-12-05', 'status' => 'selesai']);
        Task::create(['activity_id' => $a4->id, 'cadre_id' => $c1->id, 'deskripsi' => 'Menyiapkan meja pendaftaran dan kursi tunggu', 'tenggat' => '2026-12-28', 'status' => 'belum_dimulai']);
        Task::create(['activity_id' => $a4->id, 'cadre_id' => $c2->id, 'deskripsi' => 'Menghubungi kader untuk konfirmasi jadwal', 'tenggat' => '2026-12-26', 'status' => 'berlangsung']);

        Attendance::create(['activity_id' => $a1->id, 'cadre_id' => $c1->id, 'status' => 'hadir', 'metode' => 'qr', 'waktu_check_in' => '2026-12-05 07:52:00', 'updated_by' => 'Sistem QR']);
        Attendance::create(['activity_id' => $a1->id, 'cadre_id' => $c2->id, 'status' => 'hadir', 'metode' => 'qr', 'waktu_check_in' => '2026-12-05 07:55:00', 'updated_by' => 'Sistem QR']);
        Attendance::create(['activity_id' => $a2->id, 'cadre_id' => $c3->id, 'status' => 'izin', 'metode' => 'manual', 'updated_by' => 'Dewi Kartika']);
        Attendance::create(['activity_id' => $a3->id, 'cadre_id' => $c4->id, 'status' => 'hadir', 'metode' => 'manual', 'waktu_check_in' => '2026-12-18 09:02:00', 'updated_by' => 'Yuni Astuti']);

        ActivityReport::create(['activity_id' => $a1->id, 'posyandu_id' => $p1->id, 'periode' => 'Desember 2026', 'ringkasan' => 'Kegiatan berjalan lancar, kader hadir tepat waktu.', 'jumlah_kader_hadir' => 2, 'status' => 'disetujui', 'pengirim' => 'Dewi Kartika', 'catatan_pemeriksaan' => 'Laporan sesuai SOP.']);
        ActivityReport::create(['activity_id' => $a2->id, 'posyandu_id' => $p2->id, 'periode' => 'Desember 2026', 'ringkasan' => 'Satu kader izin, kegiatan tetap terlaksana.', 'jumlah_kader_hadir' => 1, 'status' => 'diajukan', 'pengirim' => 'Ratna Sari']);
        ActivityReport::create(['activity_id' => $a3->id, 'posyandu_id' => $p3->id, 'periode' => 'Desember 2026', 'ringkasan' => 'Kunjungan rumah dusun timur selesai.', 'jumlah_kader_hadir' => 1, 'status' => 'draft', 'pengirim' => 'Yuni Astuti']);

        $t1 = ImmunizationTarget::create(['kode_internal' => 'SGS-2026-0001', 'identitas_tampilan' => 'Sasaran A (Anak 12 bulan)', 'tanggal_lahir' => '2025-12-04', 'kelompok_umur' => '12 bulan', 'wilayah' => 'Desa Melati', 'kontak_wali' => '0812-****-2001', 'status' => 'aktif']);
        $t2 = ImmunizationTarget::create(['kode_internal' => 'SGS-2026-0002', 'identitas_tampilan' => 'Sasaran B (Anak 18 bulan)', 'tanggal_lahir' => '2025-06-20', 'kelompok_umur' => '18 bulan', 'wilayah' => 'Desa Melati', 'kontak_wali' => '0812-****-2002', 'status' => 'aktif']);
        $t3 = ImmunizationTarget::create(['kode_internal' => 'SGS-2026-0003', 'identitas_tampilan' => 'Sasaran C (Anak 24 bulan)', 'tanggal_lahir' => '2024-12-11', 'kelompok_umur' => '24 bulan', 'wilayah' => 'Desa Mawar', 'kontak_wali' => '0812-****-2003', 'status' => 'aktif']);
        $t4 = ImmunizationTarget::create(['kode_internal' => 'SGS-2026-0004', 'identitas_tampilan' => 'Sasaran D (Anak 9 bulan)', 'tanggal_lahir' => '2026-03-02', 'kelompok_umur' => '9 bulan', 'wilayah' => 'Desa Mawar', 'kontak_wali' => null, 'status' => 'pindah']);
        $t5 = ImmunizationTarget::create(['kode_internal' => 'SGS-2026-0005', 'identitas_tampilan' => 'Sasaran E (Anak 15 bulan)', 'tanggal_lahir' => '2025-09-14', 'kelompok_umur' => '15 bulan', 'wilayah' => 'Desa Anggrek', 'kontak_wali' => '0812-****-2005', 'status' => 'aktif']);

        $s1 = ImmunizationSession::create(['tanggal' => '2026-12-08', 'waktu' => '08:30', 'lokasi' => 'Posyandu Melati I', 'penanggung_jawab' => 'dr. Andi Pratama', 'status' => 'selesai']);
        $s1->targets()->sync([$t1->id, $t2->id]);
        $s2 = ImmunizationSession::create(['tanggal' => '2026-12-22', 'waktu' => '09:00', 'lokasi' => 'Posyandu Mawar', 'penanggung_jawab' => 'Ns. Rina Melati', 'status' => 'dikonfirmasi']);
        $s2->targets()->sync([$t3->id, $t4->id]);
        $s3 = ImmunizationSession::create(['tanggal' => '2027-01-05', 'waktu' => '08:30', 'lokasi' => 'Posyandu Melati II', 'penanggung_jawab' => 'dr. Andi Pratama', 'status' => 'direncanakan']);
        $s3->targets()->sync([$t1->id, $t5->id]);

        $v1 = ImmunizationVisit::create(['target_id' => $t1->id, 'session_id' => $s1->id, 'tanggal' => '2026-12-08', 'status' => 'hadir', 'petugas' => 'dr. Andi Pratama']);
        $v2 = ImmunizationVisit::create(['target_id' => $t2->id, 'session_id' => $s1->id, 'tanggal' => '2026-12-08', 'status' => 'tidak_hadir', 'petugas' => 'dr. Andi Pratama']);
        $v3 = ImmunizationVisit::create(['target_id' => $t3->id, 'session_id' => $s2->id, 'tanggal' => '2026-12-22', 'status' => 'hadir', 'petugas' => 'Ns. Rina Melati']);
        ImmunizationVisit::create(['target_id' => $t4->id, 'session_id' => $s2->id, 'tanggal' => '2026-12-22', 'status' => 'ditunda', 'petugas' => 'Ns. Rina Melati']);

        ImmunizationRecord::create(['visit_id' => $v1->id, 'target_id' => $t1->id, 'jenis_vaksin' => 'BCG', 'tanggal_pemberian' => '2026-12-08', 'dosis_urutan' => 'Dosis 1', 'batch_lot' => 'LOT-DUMMY-01', 'petugas_pencatat' => 'dr. Andi Pratama']);
        ImmunizationRecord::create(['visit_id' => $v3->id, 'target_id' => $t3->id, 'jenis_vaksin' => 'Campak Rubella', 'tanggal_pemberian' => '2026-12-22', 'dosis_urutan' => 'Dosis 1', 'batch_lot' => 'LOT-DUMMY-02', 'petugas_pencatat' => 'Ns. Rina Melati']);

        FollowUp::create(['target_id' => $t2->id, 'alasan_administratif' => 'Tidak hadir pada sesi terjadwal', 'jadwal' => '2026-12-29', 'status' => 'belum_dihubungi', 'penanggung_jawab' => 'Koordinator Imunisasi', 'catatan' => null]);
        FollowUp::create(['target_id' => $t4->id, 'alasan_administratif' => 'Sesi ditunda', 'jadwal' => '2027-01-05', 'status' => 'dijadwalkan_ulang', 'penanggung_jawab' => 'Ns. Rina Melati', 'catatan' => 'Menunggu konfirmasi wali']);

        AuditLog::create(['aktor' => 'Dewi Kartika', 'tindakan' => 'koreksi_absensi', 'objek' => 'attendances', 'objek_id' => '1', 'sebelum' => ['status' => 'tidak_hadir'], 'sesudah' => ['status' => 'hadir'], 'alasan' => 'Check-in QR terverifikasi', 'waktu' => '2026-12-05 10:12:00']);
        AuditLog::create(['aktor' => 'dr. Andi Pratama', 'tindakan' => 'catat_imunisasi', 'objek' => 'immunization_records', 'objek_id' => '1', 'sebelum' => null, 'sesudah' => ['jenisVaksin' => 'BCG', 'dosisUrutan' => 'Dosis 1'], 'alasan' => null, 'waktu' => '2026-12-08 10:10:00']);
        AuditLog::create(['aktor' => 'Admin Puskesmas', 'tindakan' => 'nonaktifkan_posyandu', 'objek' => 'posyandu', 'objek_id' => (string) $p4->id, 'sebelum' => ['status' => 'aktif'], 'sesudah' => ['status' => 'nonaktif'], 'alasan' => 'Posyandu bergabung dengan unit lain', 'waktu' => '2026-11-20 14:00:00']);
    }
}
