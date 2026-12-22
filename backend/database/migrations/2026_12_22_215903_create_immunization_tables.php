<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('immunization_targets', function (Blueprint $table) {
            $table->id();
            $table->string('kode_internal')->unique();
            $table->string('identitas_tampilan');
            $table->date('tanggal_lahir')->nullable();
            $table->string('kelompok_umur')->nullable();
            $table->string('wilayah');
            $table->string('kontak_wali')->nullable();
            $table->string('status')->default('aktif');
            $table->timestamps();
        });

        Schema::create('immunization_sessions', function (Blueprint $table) {
            $table->id();
            $table->date('tanggal');
            $table->string('waktu')->nullable();
            $table->string('lokasi')->nullable();
            $table->string('penanggung_jawab')->nullable();
            $table->string('status')->default('direncanakan');
            $table->timestamps();
        });

        Schema::create('immunization_session_target', function (Blueprint $table) {
            $table->id();
            $table->foreignId('immunization_session_id')->constrained('immunization_sessions')->cascadeOnDelete();
            $table->foreignId('immunization_target_id')->constrained('immunization_targets')->cascadeOnDelete();
            $table->unique(['immunization_session_id', 'immunization_target_id'], 'session_target_unique');
        });

        Schema::create('immunization_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('target_id')->constrained('immunization_targets')->cascadeOnDelete();
            $table->foreignId('session_id')->constrained('immunization_sessions')->cascadeOnDelete();
            $table->date('tanggal');
            $table->string('status');
            $table->string('petugas')->nullable();
            $table->timestamps();
        });

        Schema::create('immunization_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('visit_id')->constrained('immunization_visits')->cascadeOnDelete();
            $table->foreignId('target_id')->constrained('immunization_targets')->cascadeOnDelete();
            $table->string('jenis_vaksin');
            $table->date('tanggal_pemberian');
            $table->string('dosis_urutan')->nullable();
            $table->string('batch_lot')->nullable();
            $table->string('petugas_pencatat')->nullable();
            $table->text('revisi_alasan')->nullable();
            $table->timestamps();
        });

        Schema::create('follow_ups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('target_id')->constrained('immunization_targets')->cascadeOnDelete();
            $table->string('alasan_administratif');
            $table->date('jadwal')->nullable();
            $table->string('status')->default('belum_dihubungi');
            $table->string('penanggung_jawab')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('follow_ups');
        Schema::dropIfExists('immunization_records');
        Schema::dropIfExists('immunization_visits');
        Schema::dropIfExists('immunization_session_target');
        Schema::dropIfExists('immunization_sessions');
        Schema::dropIfExists('immunization_targets');
    }
};
