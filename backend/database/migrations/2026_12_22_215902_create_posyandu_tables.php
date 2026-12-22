<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posyandu', function (Blueprint $table) {
            $table->id();
            $table->string('kode')->unique();
            $table->string('nama');
            $table->string('wilayah');
            $table->string('alamat_umum')->nullable();
            $table->string('status')->default('aktif');
            $table->string('penanggung_jawab')->nullable();
            $table->timestamps();
        });

        Schema::create('posyandu_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('posyandu_id')->constrained('posyandu')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['user_id', 'posyandu_id']);
        });

        Schema::create('cadres', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('kontak_kerja')->nullable();
            $table->string('status')->default('aktif');
            $table->string('peran')->default('Kader');
            $table->foreignId('posyandu_id')->constrained('posyandu')->cascadeOnDelete();
            $table->date('tanggal_mulai')->nullable();
            $table->date('tanggal_akhir')->nullable();
            $table->timestamps();
        });

        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('posyandu_id')->constrained('posyandu')->cascadeOnDelete();
            $table->string('jenis');
            $table->date('tanggal');
            $table->string('waktu')->nullable();
            $table->string('lokasi')->nullable();
            $table->string('penanggung_jawab')->nullable();
            $table->string('status')->default('direncanakan');
            $table->string('check_in_code')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_cadre', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
            $table->foreignId('cadre_id')->constrained('cadres')->cascadeOnDelete();
            $table->unique(['activity_id', 'cadre_id']);
        });

        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
            $table->foreignId('cadre_id')->constrained('cadres')->cascadeOnDelete();
            $table->string('deskripsi');
            $table->date('tenggat')->nullable();
            $table->string('status')->default('belum_dimulai');
            $table->timestamps();
        });

        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
            $table->foreignId('cadre_id')->constrained('cadres')->cascadeOnDelete();
            $table->string('status');
            $table->string('metode')->default('manual');
            $table->timestamp('waktu_check_in')->nullable();
            $table->text('alasan_koreksi')->nullable();
            $table->string('updated_by')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
            $table->foreignId('posyandu_id')->constrained('posyandu')->cascadeOnDelete();
            $table->string('periode')->nullable();
            $table->text('ringkasan')->nullable();
            $table->unsignedInteger('jumlah_kader_hadir')->default(0);
            $table->string('status')->default('draft');
            $table->string('pengirim')->nullable();
            $table->text('catatan_pemeriksaan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_reports');
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('tasks');
        Schema::dropIfExists('activity_cadre');
        Schema::dropIfExists('activities');
        Schema::dropIfExists('cadres');
        Schema::dropIfExists('posyandu_user');
        Schema::dropIfExists('posyandu');
    }
};
