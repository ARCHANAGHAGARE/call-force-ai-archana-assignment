import { useEffect, useState } from 'react';
import api from './services/api';

interface DashboardData {
  message: string;
  organizations: number;
  agents: number;
  calls: number;
  profit: number;
}

function App() {

  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    api.get('/dashboard-test')
      .then((response) => {
        setDashboard(response.data);
      })
      .catch((error) => {
        console.error('API Error:', error);
      })
      .finally(() => {
        setLoading(false);
      });

  }, []);

  if (loading) {
    return <div className="container mt-5">Loading...</div>;
  }

  if (!dashboard) {
    return (
      <div className="container mt-5">
        Failed to load dashboard.
      </div>
    );
  }

  return (
    <div className="container mt-5">

      <h1 className="text-primary">
        Call Force AI
      </h1>

      <p>{dashboard.message}</p>

      <div className="row mt-4">

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3">
            <h5>Organizations</h5>
            <h2>{dashboard.organizations}</h2>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3">
            <h5>Active Agents</h5>
            <h2>{dashboard.agents}</h2>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3">
            <h5>Total Calls</h5>
            <h2>{dashboard.calls}</h2>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3">
            <h5>Profit</h5>
            <h2>₹{dashboard.profit}</h2>
          </div>
        </div>

      </div>

    </div>
  );
}

export default App;