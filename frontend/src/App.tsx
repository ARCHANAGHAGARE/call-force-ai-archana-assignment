
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate,
    Outlet,
    useNavigate
} from 'react-router-dom';

import Organizations from './pages/Organizations';
import Agents from './pages/Agents';
import Packages from './pages/Packages';
import Payments from './pages/Payments';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import api from './services/api';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import Finance from './pages/Finance';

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



function Campaigns() {
    return <div className="container p-4"><h2>Campaigns</h2></div>;
}

// Admin layout

function AdminLayout() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            // Call Laravel logout API
            await api.post('/logout');

        } catch (error) {
            console.error('Logout API error:', error);

        } finally {
            // Clear login information from browser
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');

            // Redirect to login page
            navigate('/login', { replace: true });
        }
    };

    return (
        <div className="d-flex">

            <div
                className="bg-dark text-white p-3 d-flex flex-column"
                style={{
                    width: '230px',
                    minHeight: '100vh'
                }}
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

                {/* Logout button at bottom */}
                <div className="mt-auto">
                    <hr className="border-light" />

                    <button
                        type="button"
                        className="btn btn-danger w-100"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>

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

                {/* Public Login */}
                <Route path="/login" element={<Login />} />

                {/* All authenticated admins */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<AdminLayout />}>

                        <Route path="/dashboard" element={<Dashboard />} />

                        {/* Super Admin + Support */}
                        <Route element={
                            <RoleProtectedRoute
                                allowedRoles={['super_admin', 'support']}
                            />
                        }>
                            <Route path="/organizations" element={<Organizations />} />
                            <Route path="/agents" element={<Agents />} />
                        </Route>

                        {/* Super Admin only */}
                        <Route element={
                            <RoleProtectedRoute
                                allowedRoles={['super_admin']}
                            />
                        }>
                            <Route path="/packages" element={<Packages />} />
                        </Route>

                        {/* Super Admin + Finance + Support */}
                        <Route element={
                            <RoleProtectedRoute
                                allowedRoles={['super_admin', 'finance', 'support']}
                            />
                        }>
                            <Route path="/payments" element={<Payments />} />
                        </Route>

                        <Route
                            element={
                                <RoleProtectedRoute
                                    allowedRoles={['super_admin', 'finance']}
                                />
                            }
                        >
                            <Route
                                path="/finance/summary"
                                element={<Finance />}
                            />
                        </Route>

                    </Route>
                </Route>

                {/* Default Route */}
              <Route path="/finance" element={<Finance />} />

                {/* Unknown Routes */}
                <Route path="*" element={<Navigate to="/login" replace />} />

            </Routes>
        </BrowserRouter>
    );
}


export default App;
