import { useEffect, useState } from 'react';
import api from '../services/api';

interface Organization {
    id: number;
    name: string;
}

interface Package {
    id: number;
    name: string;
    price: string;
    included_minutes: number;
}

interface Payment {
    id: number;
    amount: string;
    currency: string;
    status: string;
    created_at: string;
    organization?: Organization;
    package?: Package;
}

function Payments() {
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [packages, setPackages] = useState<Package[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);

    const [organizationId, setOrganizationId] = useState('');
    const [packageId, setPackageId] = useState('');

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadData();

        const params = new URLSearchParams(window.location.search);

        if (params.get('success') === '1') {
            setMessage(
                'Checkout completed. Your wallet will be credited after Stripe confirms the payment.'
            );
        } else if (params.get('cancelled') === '1') {
            setMessage('Payment was cancelled.');
        }
    }, []);

    const loadData = async () => {
        try {
            const [orgResponse, packageResponse, paymentResponse] =
                await Promise.all([
                    api.get('/organizations?per_page=100'),
                    api.get('/packages?per_page=100'),
                    api.get('/payments'),
                ]);

            setOrganizations(orgResponse.data.data);
            setPackages(packageResponse.data.data);
            setPayments(paymentResponse.data.data);
        } catch (error) {
            console.error(error);
            setMessage('Unable to load payment information.');
        }
    };

    const handleCheckout = async () => {
        if (!organizationId || !packageId) {
            setMessage('Please select an organization and package.');
            return;
        }

        try {
            setLoading(true);
            setMessage('');

            const response = await api.post('/payments/checkout', {
                organization_id: Number(organizationId),
                package_id: Number(packageId),
            });

            // Redirect customer to Stripe Checkout.
            window.location.href = response.data.checkout_url;

        } catch (error: any) {
            setMessage(
                error.response?.data?.message || 'Unable to start checkout.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid p-4">
            <h2 className="mb-4">Payments</h2>

            {message && (
                <div className="alert alert-info">
                    {message}
                </div>
            )}

            <div className="card shadow-sm mb-4">
                <div className="card-header">
                    <h5 className="mb-0">Purchase Package</h5>
                </div>

                <div className="card-body">
                    <div className="row">
                        <div className="col-md-5 mb-3">
                            <label className="form-label">
                                Organization
                            </label>

                            <select
                                className="form-select"
                                value={organizationId}
                                onChange={(e) =>
                                    setOrganizationId(e.target.value)
                                }
                            >
                                <option value="">Select Organization</option>

                                {organizations.map((org) => (
                                    <option key={org.id} value={org.id}>
                                        {org.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-5 mb-3">
                            <label className="form-label">
                                Package
                            </label>

                            <select
                                className="form-select"
                                value={packageId}
                                onChange={(e) =>
                                    setPackageId(e.target.value)
                                }
                            >
                                <option value="">Select Package</option>

                                {packages.map((pkg) => (
                                    <option key={pkg.id} value={pkg.id}>
                                        {pkg.name} - ₹{pkg.price}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-2 d-flex align-items-end mb-3">
                            <button
                                className="btn btn-primary w-100"
                                onClick={handleCheckout}
                                disabled={loading}
                            >
                                {loading ? 'Please wait...' : 'Buy Now'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm">
                <div className="card-header">
                    <h5 className="mb-0">Payment History</h5>
                </div>

                <div className="card-body table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-light">
                            <tr>
                                <th>ID</th>
                                <th>Organization</th>
                                <th>Package</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {payments.length > 0 ? (
                                payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td>{payment.id}</td>
                                        <td>
                                            {payment.organization?.name || '-'}
                                        </td>
                                        <td>
                                            {payment.package?.name || '-'}
                                        </td>
                                        <td>
                                            {payment.currency.toUpperCase()} {payment.amount}
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${
                                                    payment.status === 'paid'
                                                        ? 'bg-success'
                                                        : payment.status === 'failed'
                                                        ? 'bg-danger'
                                                        : 'bg-warning text-dark'
                                                }`}
                                            >
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td>
                                            {new Date(
                                                payment.created_at
                                            ).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="text-center">
                                        No payment records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Payments;