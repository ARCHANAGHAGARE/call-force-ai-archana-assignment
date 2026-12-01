<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
         Schema::create('agents', function (Blueprint $table) {
        $table->id();

        $table->foreignId('organization_id')
            ->constrained()
            ->cascadeOnDelete();

        $table->string('name');
        $table->string('phone', 20);
        $table->string('voice')->default('female');
        $table->json('languages')->nullable();

        $table->enum('call_type', ['inbound', 'outbound', 'both'])
            ->default('both');

        $table->boolean('call_transfer_enabled')->default(false);

        $table->enum('connection_type', ['web', 'sip'])
            ->default('web');

        $table->enum('status', ['active', 'inactive'])
            ->default('active');

        $table->timestamps();

        $table->index(['organization_id', 'status']);
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};
