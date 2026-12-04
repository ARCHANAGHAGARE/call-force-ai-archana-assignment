
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('call_transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->cascadeOnDelete();

            $table->foreignId('agent_id')
                ->constrained('agents')
                ->cascadeOnDelete();

            $table->string('call_id')->unique();

            $table->decimal('call_cost', 12, 2)->default(0);
            $table->decimal('call_revenue', 12, 2)->default(0);
            $table->decimal('profit', 12, 2)->default(0);

            $table->unsignedInteger('duration')->default(0);

            $table->string('status')->default('completed');

            $table->timestamp('call_date')->index();

            $table->timestamps();

            $table->index(['organization_id', 'call_date']);
            $table->index(['agent_id', 'call_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('call_transactions');
    }
};
