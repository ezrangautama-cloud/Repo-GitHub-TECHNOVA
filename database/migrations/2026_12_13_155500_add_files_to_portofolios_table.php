<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('portofolios', function (Blueprint $table) {
            $table->string('pdf_url', 500)->nullable()->after('file_url');
            $table->string('project_file_url', 500)->nullable()->after('pdf_url');
        });
    }

    public function down(): void
    {
        Schema::table('portofolios', function (Blueprint $table) {
            $table->dropColumn(['pdf_url', 'project_file_url']);
        });
    }
};
