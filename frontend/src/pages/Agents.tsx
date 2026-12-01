
import { useEffect, useState } from 'react';
import api from '../services/api';

interface Organization {
  id: number;
  name: string;
}

interface Agent {
  id: number;
  organization_id: number;
  organization?: Organization;
  name: string;
  phone: string;
  voice: string;
  languages: string[];
  call_type: string;
  call_transfer_enabled: boolean;
  connection_type: string;
  status: string;
}

const emptyForm = {
  organization_id: '',
  name: '',
  phone: '',
  voice: 'female',
  languages: 'English',
  call_type: 'both',
  call_transfer_enabled: false,
  connection_type: 'web',
  status: 'active',
};

function Agents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [callType, setCallType] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Fetch organizations for dropdown
  const fetchOrganizations = async () => {
    try {
      const response = await api.get('/organizations', {
        params: { per_page: 100 },
      });

      setOrganizations(response.data.data);
    } catch (err) {
      console.error('Organization loading failed', err);
    }
  };

  // Fetch agents
  const fetchAgents = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/agents', {
        params: {
          search,
          status,
          call_type: callType,
          page,
        },
      });

      setAgents(response.data.data);
      setLastPage(response.data.last_page);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Unable to load agents'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [search, status, callType, page]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : value,
    }));
  };

  // Create or update agent
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      organization_id: Number(form.organization_id),
      languages: form.languages
        .split(',')
        .map((language) => language.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/agents/${editingId}`, payload);
        alert('Agent updated successfully');
      } else {
        await api.post('/agents', payload);
        alert('Agent created successfully');
      }

      resetForm();
      fetchAgents();
    } catch (err: any) {
      const errors = err.response?.data?.errors;

      if (errors) {
        setError(
          Object.values(errors).flat().join(' ')
        );
      } else {
        setError(
          err.response?.data?.message || 'Something went wrong'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Edit agent
  const handleEdit = (agent: Agent) => {
    setEditingId(agent.id);

    setForm({
      organization_id: String(agent.organization_id),
      name: agent.name,
      phone: agent.phone,
      voice: agent.voice,
      languages: (agent.languages || []).join(', '),
      call_type: agent.call_type,
      call_transfer_enabled: agent.call_transfer_enabled,
      connection_type: agent.connection_type,
      status: agent.status,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete agent
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) {
      return;
    }

    try {
      await api.delete(`/agents/${id}`);
      fetchAgents();
    } catch (err: any) {
      alert(
        err.response?.data?.message || 'Delete failed'
      );
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  return (
    <div className="container-fluid p-4">

      <h2 className="mb-4">Agents Management</h2>

      {/* Agent form */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-white">
          <h5 className="mb-0">
            {editingId ? 'Edit Agent' : 'Create New Agent'}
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
                  Organization *
                </label>

                <select
                  name="organization_id"
                  className="form-select"
                  value={form.organization_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select organization</option>

                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Agent Name *</label>
                <input
                  name="name"
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Phone *</label>
                <input
                  name="phone"
                  className="form-control"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+919876543210"
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Voice</label>
                <select
                  name="voice"
                  className="form-select"
                  value={form.voice}
                  onChange={handleChange}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">
                  Languages (comma separated)
                </label>
                <input
                  name="languages"
                  className="form-control"
                  value={form.languages}
                  onChange={handleChange}
                  placeholder="English, Hindi, Marathi"
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Call Type</label>
                <select
                  name="call_type"
                  className="form-select"
                  value={form.call_type}
                  onChange={handleChange}
                >
                  <option value="inbound">Inbound</option>
                  <option value="outbound">Outbound</option>
                  <option value="both">Both</option>
                </select>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">
                  Connection Type
                </label>
                <select
                  name="connection_type"
                  className="form-select"
                  value={form.connection_type}
                  onChange={handleChange}
                >
                  <option value="web">Web</option>
                  <option value="sip">SIP</option>
                </select>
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

              <div className="col-md-4 mb-3 d-flex align-items-center">
                <div className="form-check mt-3">
                  <input
                    type="checkbox"
                    name="call_transfer_enabled"
                    className="form-check-input"
                    checked={form.call_transfer_enabled}
                    onChange={handleChange}
                  />

                  <label className="form-check-label">
                    Enable Call Transfer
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
                ? 'Update Agent'
                : 'Create Agent'}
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

      {/* Agent list */}
      <div className="card shadow-sm">
        <div className="card-body">

          <div className="row mb-3">

            <div className="col-md-4 mb-2">
              <input
                className="form-control"
                placeholder="Search name or phone..."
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

            <div className="col-md-3 mb-2">
              <select
                className="form-select"
                value={callType}
                onChange={(e) => {
                  setPage(1);
                  setCallType(e.target.value);
                }}
              >
                <option value="">All Call Types</option>
                <option value="inbound">Inbound</option>
                <option value="outbound">Outbound</option>
                <option value="both">Both</option>
              </select>
            </div>

          </div>

          {loading ? (
            <p>Loading agents...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">

                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Agent</th>
                    <th>Organization</th>
                    <th>Phone</th>
                    <th>Voice</th>
                    <th>Languages</th>
                    <th>Call Type</th>
                    <th>Transfer</th>
                    <th>Connection</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {agents.map((agent) => (
                    <tr key={agent.id}>
                      <td>{agent.id}</td>
                      <td>{agent.name}</td>
                      <td>
                        {agent.organization?.name || '-'}
                      </td>
                      <td>{agent.phone}</td>
                      <td>{agent.voice}</td>
                      <td>
                        {(agent.languages || []).join(', ')}
                      </td>
                      <td>{agent.call_type}</td>
                      <td>
                        {agent.call_transfer_enabled
                          ? 'Yes'
                          : 'No'}
                      </td>
                      <td>{agent.connection_type}</td>
                      <td>
                        <span
                          className={`badge ${
                            agent.status === 'active'
                              ? 'bg-success'
                              : 'bg-secondary'
                          }`}
                        >
                          {agent.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-1"
                          onClick={() => handleEdit(agent)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(agent.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {agents.length === 0 && (
                    <tr>
                      <td colSpan={11} className="text-center">
                        No agents found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <button
              className="btn btn-outline-primary"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {lastPage}
            </span>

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

export default Agents;
