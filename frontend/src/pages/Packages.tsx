
import { useEffect, useState } from 'react';
import api from '../services/api';

interface PackageItem {
  id: number;
  name: string;
  description: string | null;
  price: string;
  included_minutes: number;
  extra_minute_price: string;
  status: string;
}

const emptyForm = {
  name: '',
  description: '',
  price: '',
  included_minutes: '100',
  extra_minute_price: '0',
  status: 'active',
};

function Packages() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Fetch packages
const fetchPackages = async () => {
    setLoading(true);
    setError('');

    try {
        const response = await api.get('/packages');

        console.log('Packages API response:', response.data);

        setPackages(response.data.data);
        setLastPage(response.data.last_page);

    } catch (err: any) {
        console.error('Packages API Error:', err);
        console.error('Status:', err.response?.status);
        console.error('Error response:', err.response?.data);

        setError(
            err.response?.data?.message ||
            err.message ||
            'Unable to load packages'
        );
    } finally {
        setLoading(false);
    }
};

  useEffect(() => {
    fetchPackages();
  }, [search, status, page]);

  // Handle form fields
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update package
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      price: Number(form.price),
      included_minutes: Number(form.included_minutes),
      extra_minute_price: Number(form.extra_minute_price),
    };

    try {
      if (editingId) {
        await api.put(`/packages/${editingId}`, payload);
        alert('Package updated successfully');
      } else {
        await api.post('/packages', payload);
        alert('Package created successfully');
      }

      resetForm();
      fetchPackages();
    } catch (err: any) {
      const errors = err.response?.data?.errors;

      if (errors) {
        setError(Object.values(errors).flat().join(' '));
      } else {
        setError(
          err.response?.data?.message || 'Something went wrong'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Edit package
  const handleEdit = (item: PackageItem) => {
    setEditingId(item.id);

    setForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      included_minutes: String(item.included_minutes),
      extra_minute_price: String(item.extra_minute_price),
      status: item.status,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete package
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this package?')) {
      return;
    }

    try {
      await api.delete(`/packages/${id}`);
      fetchPackages();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  return (
    <div className="container-fluid p-4">
      <h2 className="mb-4">Packages Management</h2>

      {/* Package form */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-white">
          <h5 className="mb-0">
            {editingId ? 'Edit Package' : 'Create New Package'}
          </h5>
        </div>

        <div className="card-body">
          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Package Name *</label>
                <input
                  name="name"
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  className="form-control"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows={2}
                  value={form.description}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">
                  Included Minutes *
                </label>
                <input
                  type="number"
                  name="included_minutes"
                  min="0"
                  className="form-control"
                  value={form.included_minutes}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">
                  Extra Price Per Minute (₹) *
                </label>
                <input
                  type="number"
                  name="extra_minute_price"
                  min="0"
                  step="0.0001"
                  className="form-control"
                  value={form.extra_minute_price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  className="form-select"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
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
                ? 'Update Package'
                : 'Create Package'}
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

      {/* Package list */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-5 mb-2">
              <input
                className="form-control"
                placeholder="Search package..."
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
            </div>

            <div className="col-md-3 mb-2">
              <select
                className="form-select"
                value={status}
                onChange={(e) => {
                  setPage(1);
                  setStatus(e.target.value);
                }}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p>Loading packages...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Package Name</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Included Minutes</th>
                    <th>Extra / Minute</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {packages.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.name}</td>
                      <td>{item.description || '-'}</td>
                      <td>₹{Number(item.price).toFixed(2)}</td>
                      <td>{item.included_minutes}</td>
                      <td>
                        ₹{Number(item.extra_minute_price).toFixed(4)}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            item.status === 'active'
                              ? 'bg-success'
                              : 'bg-secondary'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-1"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {packages.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center">
                        No packages found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mt-3">
            <button
              className="btn btn-outline-primary"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>

            <span>Page {page} of {lastPage}</span>

            <button
              className="btn btn-outline-primary"
              disabled={page >= lastPage}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Packages;
