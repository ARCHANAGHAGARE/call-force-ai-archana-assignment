
import { useEffect, useState } from 'react';
import api from '../services/api';

interface Organization {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    status: 'active' | 'inactive';
    sms_enabled: boolean;
    call_transfer_enabled: boolean;
    caller_memory_enabled: boolean;
}

interface OrganizationForm {
    name: string;
    email: string;
    phone: string;
    status: 'active' | 'inactive';
    sms_enabled: boolean;
    call_transfer_enabled: boolean;
    caller_memory_enabled: boolean;
}

interface PaginationData {
    current_page: number;
    last_page: number;
    total: number;
    data: Organization[];
}

const initialForm: OrganizationForm = {
    name: '',
    email: '',
    phone: '',
    status: 'active',
    sms_enabled: false,
    call_transfer_enabled: false,
    caller_memory_enabled: false,
};

function Organizations() {

    const [organizations, setOrganizations] =
        useState<Organization[]>([]);

    const [form, setForm] =
        useState<OrganizationForm>(initialForm);

    const [editingId, setEditingId] =
        useState<number | null>(null);

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Get organizations from Laravel
    const fetchOrganizations = async () => {

        setLoading(true);
        setError('');

        try {

            const response = await api.get<PaginationData>(
                '/organizations',
                {
                    params: {
                        search,
                        status,
                        page: currentPage,
                    },
                }
            );

            setOrganizations(response.data.data);
            setLastPage(response.data.last_page);
            setTotal(response.data.total);

        } catch (err) {

            console.error(err);
            setError('Unable to load organizations.');

        } finally {

            setLoading(false);

        }
    };

    // Load data when filters or page change
    useEffect(() => {
        fetchOrganizations();
    }, [search, status, currentPage]);

    // Handle form input
    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement
        >
    ) => {

        const { name, value, type } = e.target;

        const checked =
            type === 'checkbox'
                ? (e.target as HTMLInputElement).checked
                : undefined;

        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

    };

    // Create or update organization
    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();

        setSaving(true);
        setError('');

        try {

            if (editingId) {

                await api.put(
                    `/organizations/${editingId}`,
                    form
                );

                alert('Organization updated successfully');

            } else {

                await api.post('/organizations', form);

                alert('Organization created successfully');

            }

            setForm(initialForm);
            setEditingId(null);
            setCurrentPage(1);

            await fetchOrganizations();

        } catch (err: any) {

            console.error(err);

            if (err.response?.data?.errors) {

                const messages = Object.values(
                    err.response.data.errors
                ).flat();

                setError(messages.join(', '));

            } else {

                setError(
                    err.response?.data?.message ||
                    'Something went wrong.'
                );

            }

        } finally {

            setSaving(false);

        }
    };

    // Edit organization
    const handleEdit = (organization: Organization) => {

        setEditingId(organization.id);

        setForm({
            name: organization.name,
            email: organization.email || '',
            phone: organization.phone || '',
            status: organization.status,
            sms_enabled: organization.sms_enabled,
            call_transfer_enabled:
                organization.call_transfer_enabled,
            caller_memory_enabled:
                organization.caller_memory_enabled,
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    // Delete organization
    const handleDelete = async (id: number) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this organization?'
        );

        if (!confirmed) return;

        try {

            await api.delete(`/organizations/${id}`);

            alert('Organization deleted successfully');

            await fetchOrganizations();

        } catch (err) {

            console.error(err);
            setError('Unable to delete organization.');

        }
    };

    // Reset form
    const resetForm = () => {

        setForm(initialForm);
        setEditingId(null);
        setError('');

    };

    return (

        <div className="container-fluid p-4">

            <h2 className="mb-4">
                Organizations Management
            </h2>

            {/* Add/Edit Form */}

            <div className="card shadow-sm mb-4">

                <div className="card-header bg-white">
                    <h5 className="mb-0">
                        {editingId
                            ? 'Edit Organization'
                            : 'Add New Organization'}
                    </h5>
                </div>

                <div className="card-body">

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="row">

                            <div className="col-md-4 mb-3">
                                <label className="form-label">
                                    Organization Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">
                                    Phone
                                </label>

                                <input
                                    type="text"
                                    name="phone"
                                    className="form-control"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    className="form-select"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="active">
                                        Active
                                    </option>

                                    <option value="inactive">
                                        Inactive
                                    </option>
                                </select>
                            </div>

                            <div className="col-md-4 mb-3">

                                <label className="form-label d-block">
                                    Features
                                </label>

                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        name="sms_enabled"
                                        className="form-check-input"
                                        checked={form.sms_enabled}
                                        onChange={handleChange}
                                    />

                                    <label className="form-check-label">
                                        SMS Enabled
                                    </label>
                                </div>

                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        name="call_transfer_enabled"
                                        className="form-check-input"
                                        checked={form.call_transfer_enabled}
                                        onChange={handleChange}
                                    />

                                    <label className="form-check-label">
                                        Call Transfer Enabled
                                    </label>
                                </div>

                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        name="caller_memory_enabled"
                                        className="form-check-input"
                                        checked={form.caller_memory_enabled}
                                        onChange={handleChange}
                                    />

                                    <label className="form-check-label">
                                        Caller Memory Enabled
                                    </label>
                                </div>

                            </div>

                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary me-2"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Organization'
                                    : 'Save Organization'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}

                    </form>

                </div>
            </div>

            {/* Search and Filters */}

            <div className="card shadow-sm">

                <div className="card-body">

                    <div className="row mb-3">

                        <div className="col-md-5 mb-2">

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search organization..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />

                        </div>

                        <div className="col-md-3 mb-2">

                            <select
                                className="form-select"
                                value={status}
                                onChange={(e) => {
                                    setStatus(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >

                                <option value="">
                                    All Status
                                </option>

                                <option value="active">
                                    Active
                                </option>

                                <option value="inactive">
                                    Inactive
                                </option>

                            </select>

                        </div>

                    </div>

                    {/* Organization Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered table-hover">

                            <thead className="table-light">

                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Status</th>
                                    <th>Features</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td colSpan={7} className="text-center">
                                            Loading...
                                        </td>
                                    </tr>

                                ) : organizations.length === 0 ? (

                                    <tr>
                                        <td colSpan={7} className="text-center">
                                            No organizations found.
                                        </td>
                                    </tr>

                                ) : (

                                    organizations.map((org) => (

                                        <tr key={org.id}>

                                            <td>{org.id}</td>

                                            <td>{org.name}</td>

                                            <td>{org.email || '-'}</td>

                                            <td>{org.phone || '-'}</td>

                                            <td>
                                                <span className={
                                                    org.status === 'active'
                                                        ? 'badge bg-success'
                                                        : 'badge bg-secondary'
                                                }>
                                                    {org.status}
                                                </span>
                                            </td>

                                            <td>
                                                {org.sms_enabled && 'SMS '}
                                                {org.call_transfer_enabled && 'Transfer '}
                                                {org.caller_memory_enabled && 'Memory'}
                                                {!org.sms_enabled &&
                                                 !org.call_transfer_enabled &&
                                                 !org.caller_memory_enabled && '-'}
                                            </td>

                                            <td>
                                                <button
                                                    className="btn btn-sm btn-warning me-2"
                                                    onClick={() => handleEdit(org)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDelete(org.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                    {/* Pagination */}

                    <div className="d-flex justify-content-between align-items-center">

                        <span>
                            Total Organizations: {total}
                        </span>

                        <div>

                            <button
                                className="btn btn-outline-primary btn-sm me-2"
                                disabled={currentPage <= 1 || loading}
                                onClick={() => setCurrentPage(p => p - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {currentPage} of {lastPage}
                            </span>

                            <button
                                className="btn btn-outline-primary btn-sm ms-2"
                                disabled={currentPage >= lastPage || loading}
                                onClick={() => setCurrentPage(p => p + 1)}
                            >
                                Next
                            </button>

                        </div>

                    </div>

                </div>
            </div>

        </div>
    );
}

export default Organizations;
