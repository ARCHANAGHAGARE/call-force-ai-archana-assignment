<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CallTransaction;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class FinanceController extends Controller
{
    /**
     * Validate finance filters.
     */
    private function validateFilters(Request $request): void
    {
        $request->validate([
            'organization_id' => 'nullable|integer|exists:organizations,id',
            'agent_id' => 'nullable|integer|exists:agents,id',
            'from_date' => 'nullable|date',
            'to_date' => 'nullable|date|after_or_equal:from_date',
            'result' => 'nullable|in:profit,loss',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);
    }

    /**
     * Common filtered transaction query.
     */
    private function filteredQuery(Request $request): Builder
    {
        $this->validateFilters($request);

        $query = CallTransaction::query()
            ->with([
                'organization:id,name',
                'agent:id,name',
            ]);

        if ($request->filled('organization_id')) {
            $query->where(
                'organization_id',
                $request->organization_id
            );
        }

        if ($request->filled('agent_id')) {
            $query->where('agent_id', $request->agent_id);
        }

        if ($request->filled('from_date')) {
            $query->where(
                'call_date',
                '>=',
                $request->from_date . ' 00:00:00'
            );
        }

        if ($request->filled('to_date')) {
            $query->where(
                'call_date',
                '<=',
                $request->to_date . ' 23:59:59'
            );
        }

        if ($request->result === 'profit') {
            $query->whereRaw('call_revenue > call_cost');
        }

        if ($request->result === 'loss') {
            $query->whereRaw('call_revenue < call_cost');
        }

        return $query;
    }

    /**
     * 1. Finance dashboard summary.
     */
    public function summary(Request $request)
    {dd("dataguru prasan");
        $totals = $this->filteredQuery($request)
            ->reorder()
            ->selectRaw('
                COUNT(*) as total_calls,
                COALESCE(SUM(call_revenue), 0) as total_revenue,
                COALESCE(SUM(call_cost), 0) as total_cost,
                COALESCE(SUM(call_revenue - call_cost), 0) as total_profit,
                COALESCE(SUM(
                    CASE
                        WHEN call_cost > call_revenue
                        THEN call_cost - call_revenue
                        ELSE 0
                    END
                ), 0) as total_loss
            ')
            ->first();

        $revenue = (float) $totals->total_revenue;
        $cost = (float) $totals->total_cost;
        $profit = (float) $totals->total_profit;

        return response()->json([
            'success' => true,
            'data' => [
                'total_calls' => (int) $totals->total_calls,
                'total_revenue' => round($revenue, 2),
                'total_cost' => round($cost, 2),
                'total_profit' => round($profit, 2),
                'total_loss' => round(
                    (float) $totals->total_loss,
                    2
                ),
                'profit_margin' => $revenue > 0
                    ? round(($profit / $revenue) * 100, 2)
                    : 0,
            ],
        ]);
    }

    /**
     * 2. Monthly revenue vs cost chart.
     */
    public function monthlyTrend(Request $request)
    {
        $request->validate([
            'year' => 'nullable|integer|min:2000|max:2100',
            'organization_id' => 'nullable|integer|exists:organizations,id',
            'agent_id' => 'nullable|integer|exists:agents,id',
        ]);

        $year = $request->integer('year', now()->year);

        $query = CallTransaction::query()
            ->whereYear('call_date', $year);

        if ($request->filled('organization_id')) {
            $query->where(
                'organization_id',
                $request->organization_id
            );
        }

        if ($request->filled('agent_id')) {
            $query->where('agent_id', $request->agent_id);
        }

        $records = $query
            ->selectRaw('
                MONTH(call_date) as month,
                SUM(call_revenue) as revenue,
                SUM(call_cost) as cost
            ')
            ->groupByRaw('MONTH(call_date)')
            ->orderBy('month')
            ->get()
            ->keyBy('month');

        $months = [];

        for ($month = 1; $month <= 12; $month++) {
            $record = $records->get($month);

            $months[] = [
                'month' => date('M', mktime(0, 0, 0, $month, 1)),
                'revenue' => round(
                    (float) ($record->revenue ?? 0),
                    2
                ),
                'cost' => round(
                    (float) ($record->cost ?? 0),
                    2
                ),
            ];
        }

        return response()->json([
            'success' => true,
            'year' => $year,
            'data' => $months,
        ]);
    }

    /**
     * 3. Paginated per-call finance ledger.
     */
    public function transactions(Request $request)
    {
        $transactions = $this->filteredQuery($request)
            ->orderByDesc('call_date')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $transactions,
        ]);
    }

    /**
     * 4. Organization-wise financial totals.
     */
    public function organizationTotals(Request $request)
    {
        $query = $this->filteredQuery($request)
            ->reorder();

        // Group transactions by organization.
        $totals = $query
            ->selectRaw('
                organization_id,
                COUNT(*) as total_calls,
                SUM(call_revenue) as total_revenue,
                SUM(call_cost) as total_cost,
                SUM(call_revenue - call_cost) as total_profit,
                SUM(
                    CASE
                        WHEN call_cost > call_revenue
                        THEN call_cost - call_revenue
                        ELSE 0
                    END
                ) as total_loss
            ')
            ->groupBy('organization_id')
            ->get();

        $organizationIds = $totals->pluck('organization_id');

        $organizations = DB::table('organizations')
            ->whereIn('id', $organizationIds)
            ->pluck('name', 'id');

        $data = $totals->map(function ($item) use ($organizations) {
            $revenue = (float) $item->total_revenue;
            $profit = (float) $item->total_profit;

            return [
                'organization_id' => $item->organization_id,
                'organization_name' => $organizations->get(
                    $item->organization_id
                ),
                'total_calls' => (int) $item->total_calls,
                'total_revenue' => round($revenue, 2),
                'total_cost' => round((float) $item->total_cost, 2),
                'total_profit' => round($profit, 2),
                'total_loss' => round((float) $item->total_loss, 2),
                'profit_margin' => $revenue > 0
                    ? round(($profit / $revenue) * 100, 2)
                    : 0,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    /**
     * 5. Export filtered ledger to CSV.
     */
    public function export(Request $request)
    {
        $query = $this->filteredQuery($request)
            ->orderBy('id');

        $fileName = 'finance-report-' .
            now()->format('Y-m-d-His') . '.csv';

        return response()->streamDownload(function () use ($query) {

            $handle = fopen('php://output', 'w');

            // UTF-8 BOM for Excel compatibility.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Call ID',
                'Organization',
                'Agent',
                'Call Cost',
                'Call Revenue',
                'Profit/Loss',
                'Duration',
                'Status',
                'Call Date',
            ]);

            $query->chunkById(500, function ($transactions) use ($handle) {

                foreach ($transactions as $transaction) {

                    $profit = (float) $transaction->call_revenue
                        - (float) $transaction->call_cost;

                    fputcsv($handle, [
                        $transaction->call_id,
                        $transaction->organization?->name,
                        $transaction->agent?->name,
                        $transaction->call_cost,
                        $transaction->call_revenue,
                        round($profit, 2),
                        $transaction->duration,
                        $transaction->status,
                        $transaction->call_date?->format(
                            'Y-m-d H:i:s'
                        ),
                    ]);
                }
            });

            fclose($handle);

        }, $fileName, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
