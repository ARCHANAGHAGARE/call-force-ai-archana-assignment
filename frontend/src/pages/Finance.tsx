
import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts';

import './Finance.css';

interface Summary {
    total_calls: number;
    total_revenue: number;
    total_cost: number;
    total_profit: number;
    total_loss: number;
    profit_margin: number;
}

interface Transaction {
    id: number;
    call_id: string;
    organization_id: number;
    agent_id: number;
    call_cost: string | number;
    call_revenue: string | number;
    profit: string | number;
    duration: number;
    status: string;
    call_date: string;
    organization?: { name: string };
    agent?: { name: string };
}

interface OrganizationTotal {
    organization_id: number;
    organization_name: string;
    total_calls: number;
    total_revenue: number;
    total_cost: number;
    total_profit: number;
    total_loss: number;
    profit_margin: number;
}

interface MonthlyRecord {
    month: string;
    revenue: number;
    cost: number;
}

interface PaginatedTransactions {
    data: Transaction[];
    current_page: number;
    last_page: number;
    total: number;
}

interface FilterState {
    organization_id: string;
    agent_id: string;
    from_date: string;
    to_date: string;
    result: string;
}

const initialFilters: FilterState = {
    organization_id: '',
    agent_id: '',
    from_date: '',
    to_date: '',
    result: '',
};

const money = (value: number | string) =>
    '₹' + Number(value || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

function Finance() {
    const [summary, setSummary] = useState<Summary>({
        total_calls: 0,
        total_revenue: 0,
        total_cost: 0,
        total_profit: 0,
        total_loss: 0,
        profit_margin: 0,
    });

    const [transactions, setTransactions] =
        useState<Transaction[]>([]);

    const [organizations, setOrganizations] =
        useState<OrganizationTotal[]>([]);

    const [monthlyData, setMonthlyData] =
        useState<MonthlyRecord[]>([]);

    const [filters, setFilters] =
        useState<FilterState>(initialFilters);

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);

    const [year, setYear] = useState(
        new Date().getFullYear()
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const getParams = useCallback(() => {
        const params: Record<string, string | number> = {};

        Object.entries(filters).forEach(([key, value]) => {
            if (value) {
                params[key] = value;
            }
        });

        return params;
    }, [filters]);

    // Load summary cards.
    const loadSummary = useCallback(async () => {
        const response = await api.get('/finance/summary', {
            params: getParams(),
        });

        setSummary(response.data.data);
    }, [getParams]);

    // Load monthly chart.
    const loadMonthlyData = useCallback(async () => {
        const response = await api.get(
            '/finance/monthly-trend',
            {
                params: {
                    year,
                    organization_id: filters.organization_id || undefined,
                    agent_id: filters.agent_id || undefined,
                },
            }
        );

        setMonthlyData(response.data.data);
    }, [year, filters.organization_id, filters.agent_id]);

    // Load call transactions.
    const loadTransactions = useCallback(async () => {
        const response = await api.get(
            '/finance/transactions',
            {
                params: {
                    ...getParams(),
                    page,
                    per_page: 20,
                },
            }
        );

        const result: PaginatedTransactions =
            response.data.data;

        setTransactions(result.data);
        setLastPage(result.last_page);
        setTotalRecords(result.total);
    }, [getParams, page]);

    // Load organization report.
    const loadOrganizations = useCallback(async () => {
        const response = await api.get(
            '/finance/organization-totals',
            {
                params: getParams(),
            }
        );

        setOrganizations(response.data.data);
    }, [getParams]);

    // Load all finance data.
    const loadFinanceData = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            await Promise.all([
                loadSummary(),
                loadMonthlyData(),
                loadTransactions(),
                loadOrganizations(),
            ]);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                'Unable to load finance data.'
            );
        } finally {
            setLoading(false);
        }
    }, [
        loadSummary,
        loadMonthlyData,
        loadTransactions,
        loadOrganizations,
    ]);

    useEffect(() => {
        loadFinanceData();
    }, [loadFinanceData]);

    const handleFilterChange = (
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement
        >
    ) => {
        setFilters(previous => ({
            ...previous,
            [event.target.name]: event.target.value,
        }));

        setPage(1);
    };

    const resetFilters = () => {
        setFilters(initialFilters);
        setPage(1);
    };

    const downloadCSV = async () => {
        try {
            const response = await api.get(
                '/finance/export',
                {
                    params: getParams(),
                    responseType: 'blob',
                }
            );

            const blob = new Blob([response.data], {
                type: 'text/csv;charset=utf-8;',
            });

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = 'finance-report.csv';

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch {
            alert('Unable to export finance report.');
        }
    };

    const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}m ${remainingSeconds}s`;
    };

    return (
       <div className="container-fluid p-4 finance-page">

            <div className="finance-header">
                <div>
                    <h2>Finance Management</h2>
                    <p>
                        Monitor call revenue, costs and profitability.
                    </p>
                </div>

                <button
                    className="finance-export-btn"
                    onClick={downloadCSV}
                >
                    Export CSV
                </button>
            </div>

            {error && (
                <div className="finance-error">
                    {error}
                </div>
            )}

            {/* Summary cards */}
            <div className="finance-cards">

                <div className="finance-card revenue-card">
                    <span>Total Revenue</span>
                    <h2>{money(summary.total_revenue)}</h2>
                    <small>Revenue from calls</small>
                </div>

                <div className="finance-card cost-card">
                    <span>Total Cost</span>
                    <h2>{money(summary.total_cost)}</h2>
                    <small>Call operating cost</small>
                </div>

                <div className="finance-card profit-card">
                    <span>Total Profit</span>
                    <h2>{money(summary.total_profit)}</h2>
                    <small>
                        Margin: {summary.profit_margin}%
                    </small>
                </div>

                <div className="finance-card calls-card">
                    <span>Total Calls</span>
                    <h2>{summary.total_calls.toLocaleString()}</h2>
                    <small>
                        Loss: {money(summary.total_loss)}
                    </small>
                </div>

            </div>

            {/* Monthly chart */}
            <div className="finance-panel">
                <div className="finance-panel-header">
                    <h3>Revenue vs Cost</h3>

                    <select
                        value={year}
                        onChange={event =>
                            setYear(Number(event.target.value))
                        }
                    >
                        {Array.from(
                            { length: 5 },
                            (_, index) =>
                                new Date().getFullYear() - index
                        ).map(item => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="finance-chart">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip
                                formatter={(value: number) =>
                                    money(value)
                                }
                            />
                            <Legend />
                            <Bar
                                dataKey="revenue"
                                name="Revenue"
                                fill="#16a34a"
                            />
                            <Bar
                                dataKey="cost"
                                name="Cost"
                                fill="#ef4444"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Filters */}
            <div className="finance-panel">

                <h3>Transaction Filters</h3>

                <div className="finance-filters">

                    <input
                        type="number"
                        name="organization_id"
                        placeholder="Organization ID"
                        value={filters.organization_id}
                        onChange={handleFilterChange}
                    />

                    <input
                        type="number"
                        name="agent_id"
                        placeholder="Agent ID"
                        value={filters.agent_id}
                        onChange={handleFilterChange}
                    />

                    <input
                        type="date"
                        name="from_date"
                        value={filters.from_date}
                        onChange={handleFilterChange}
                    />

                    <input
                        type="date"
                        name="to_date"
                        value={filters.to_date}
                        onChange={handleFilterChange}
                    />

                    <select
                        name="result"
                        value={filters.result}
                        onChange={handleFilterChange}
                    >
                        <option value="">All Results</option>
                        <option value="profit">Profit Only</option>
                        <option value="loss">Loss Only</option>
                    </select>

                    <button
                        className="finance-reset-btn"
                        onClick={resetFilters}
                    >
                        Reset Filters
                    </button>

                </div>
            </div>

            {/* Transaction ledger */}
            <div className="finance-panel">

                <div className="finance-panel-header">
                    <h3>Call Transaction Ledger</h3>
                    <span>{totalRecords} Records</span>
                </div>

                <div className="finance-table-wrapper">
                    <table className="finance-table">

                        <thead>
                            <tr>
                                <th>Call ID</th>
                                <th>Organization</th>
                                <th>Agent</th>
                                <th>Cost</th>
                                <th>Revenue</th>
                                <th>Profit/Loss</th>
                                <th>Duration</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={9}>
                                        Loading finance data...
                                    </td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={9}>
                                        No transactions found.
                                    </td>
                                </tr>
                            ) : (
                                transactions.map(item => {
                                    const profit =
                                        Number(item.call_revenue) -
                                        Number(item.call_cost);

                                    return (
                                        <tr key={item.id}>
                                            <td>{item.call_id}</td>

                                            <td>
                                                {item.organization?.name || '-'}
                                            </td>

                                            <td>
                                                {item.agent?.name || '-'}
                                            </td>

                                            <td>
                                                {money(item.call_cost)}
                                            </td>

                                            <td>
                                                {money(item.call_revenue)}
                                            </td>

                                            <td className={
                                                profit >= 0
                                                    ? 'profit-text'
                                                    : 'loss-text'
                                            }>
                                                {money(profit)}
                                            </td>

                                            <td>
                                                {formatDuration(item.duration)}
                                            </td>

                                            <td>
                                                <span className={
                                                    `finance-status ${item.status}`
                                                }>
                                                    {item.status}
                                                </span>
                                            </td>

                                            <td>
                                                {new Date(
                                                    item.call_date
                                                ).toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>

                    </table>
                </div>

                {/* Pagination */}
                <div className="finance-pagination">

                    <button
                        disabled={page <= 1 || loading}
                        onClick={() => setPage(previous => previous - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {lastPage}
                    </span>

                    <button
                        disabled={page >= lastPage || loading}
                        onClick={() => setPage(previous => previous + 1)}
                    >
                        Next
                    </button>

                </div>

            </div>

            {/* Organization report */}
            <div className="finance-panel">

                <h3>Organization-wise Financial Report</h3>

                <div className="finance-table-wrapper">
                    <table className="finance-table">

                        <thead>
                            <tr>
                                <th>Organization</th>
                                <th>Total Calls</th>
                                <th>Revenue</th>
                                <th>Cost</th>
                                <th>Profit</th>
                                <th>Loss</th>
                                <th>Margin %</th>
                            </tr>
                        </thead>

                        <tbody>
                            {organizations.length === 0 ? (
                                <tr>
                                    <td colSpan={7}>
                                        No organization records found.
                                    </td>
                                </tr>
                            ) : (
                                organizations.map(item => (
                                    <tr key={item.organization_id}>
                                        <td>
                                            {item.organization_name}
                                        </td>

                                        <td>{item.total_calls}</td>

                                        <td>
                                            {money(item.total_revenue)}
                                        </td>

                                        <td>
                                            {money(item.total_cost)}
                                        </td>

                                        <td className={
                                            item.total_profit >= 0
                                                ? 'profit-text'
                                                : 'loss-text'
                                        }>
                                            {money(item.total_profit)}
                                        </td>

                                        <td>
                                            {money(item.total_loss)}
                                        </td>

                                        <td>
                                            {item.profit_margin}%
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </div>

            </div>

        </div>
    );
}

export default Finance;
