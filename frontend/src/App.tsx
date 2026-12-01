
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate,
    Outlet
} from 'react-router-dom';

import Organizations from './pages/Organizations';
import Agents from './pages/Agents';


import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';

function Dashboard() {
    return (
        <div className="container-fluid p-4">
            <h2>Dashboard</h2>

            <div className="row mt-4">
                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm p-3">
                        <h5>Organizations</h5>
                        <h2>50</h2>
                    </div>
                </div>

                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm p-3">
                        <h5>Active Agents</h5>
                        <h2>200</h2>
                    </div>
                </div>

                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm p-3">
                        <h5>Total Calls</h5>
                        <h2>1250</h2>
                    </div>
                </div>

                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm p-3">
                        <h5>Profit</h5>
                        <h2>₹30,000</h2>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Temporary pages until we develop these modules
function Payments() {
    return <div className="container p-4"><h2>Payments</h2></div>;
}

function Finance() {
    return <div className="container p-4"><h2>Finance</h2></div>;
}

function Campaigns() {
    return <div className="container p-4"><h2>Campaigns</h2></div>;
}

// Admin layout
function AdminLayout() {
    return (
        <div className="d-flex">

            <div
                className="bg-dark text-white p-3"
                style={{ width: '230px', minHeight: '100vh' }}
            >
                <h4 className="mb-4">Call Force AI</h4>

                <ul className="nav flex-column">

                    <li className="nav-item mb-2">
                        <Link to="/dashboard" className="nav-link text-white">
                            Dashboard
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/organizations" className="nav-link text-white">
                            Organizations
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/agents" className="nav-link text-white">
                            Agents
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/packages" className="nav-link text-white">
                            Packages
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/payments" className="nav-link text-white">
                            Payments
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/finance" className="nav-link text-white">
                            Finance
                        </Link>
                    </li>

                    <li className="nav-item mb-2">
                        <Link to="/campaigns" className="nav-link text-white">
                            Campaigns
                        </Link>
                    </li>

                </ul>
            </div>

            <div className="flex-grow-1 bg-light">
                <Outlet />
            </div>

        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public login */}
                <Route path="/login" element={<Login />} />

                {/* Protected admin routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<AdminLayout />}>

                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/organizations" element={<Organizations />} />
                        <Route path="/agents" element={<Agents />} />
                     

                    </Route>
                </Route>

                {/* Default route */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />

                {/* Unknown routes */}
                <Route path="*" element={<Navigate to="/login" replace />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
