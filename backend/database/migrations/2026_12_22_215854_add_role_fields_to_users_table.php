<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('kader')->after('password');
            $table->string('role_label')->nullable()->after('role');
            $table->string('wilayah')->default('Semua Wilayah')->after('role_label');
            $table->string('status')->default('aktif')->after('wilayah');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'role_label', 'wilayah', 'status']);
        });
    }
};
