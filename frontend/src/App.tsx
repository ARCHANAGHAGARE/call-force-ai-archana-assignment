
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';

import Organizations from './pages/Organizations';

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

function App() {
    return (
        <BrowserRouter>

            <div className="d-flex">

                {/* Sidebar */}

                <div
                    className="bg-dark text-white p-3"
                    style={{
                        width: '230px',
                        minHeight: '100vh'
                    }}
                >

                    <h4 className="mb-4">
                        Call Force AI
                    </h4>

                    <ul className="nav flex-column">

                        <li className="nav-item mb-2">
                            <Link
                                to="/dashboard"
                                className="nav-link text-white"
                            >
                                Dashboard
                            </Link>
                        </li>

                        <li className="nav-item mb-2">
                            <Link
                                to="/organizations"
                                className="nav-link text-white"
                            >
                                Organizations
                            </Link>
                        </li>

                        <li className="nav-item mb-2">
                            <Link
                                to="/agents"
                                className="nav-link text-white"
                            >
                                Agents
                            </Link>
                        </li>

                        <li className="nav-item mb-2">
                            <Link
                                to="/packages"
                                className="nav-link text-white"
                            >
                                Packages
                            </Link>
                        </li>

                        <li className="nav-item mb-2">
                            <Link
                                to="/payments"
                                className="nav-link text-white"
                            >
                                Payments
                            </Link>
                        </li>

                        <li className="nav-item mb-2">
                            <Link
                                to="/finance"
                                className="nav-link text-white"
                            >
                                Finance
                            </Link>
                        </li>

                        <li className="nav-item mb-2">
                            <Link
                                to="/campaigns"
                                className="nav-link text-white"
                            >
                                Campaigns
                            </Link>
                        </li>

                    </ul>

                </div>

                {/* Main content */}

                <div className="flex-grow-1 bg-light">

                    <Routes>

                        <Route
                            path="/"
                            element={<Navigate to="/dashboard" replace />}
                        />

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/organizations"
                            element={<Organizations />}
                        />

                    </Routes>

                </div>

            </div>

        </BrowserRouter>
    );
}

export default App;
