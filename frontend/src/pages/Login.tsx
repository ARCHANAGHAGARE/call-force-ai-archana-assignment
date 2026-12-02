
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setError("");

        if (!email || !password) {
            setError("Please enter email and password");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost/call-force-ai/backend/public/api/login",
                {
                    email: email,
                    password: password
                }
            );

            // Store authentication token
            const token =
                response.data.token ||
                response.data.access_token;

            if (!token) {
                setError("Login response does not contain a token");
                return;
            }

           localStorage.setItem("admin_token", token);

           localStorage.setItem(
                'admin_user',
                JSON.stringify(response.data.user)
            );
            // Redirect to dashboard
            navigate("/dashboard");

        } catch (err: any) {
            console.error("Login error:", err);

            setError(
                err.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div
                className="card shadow p-4 mx-auto"
                style={{ maxWidth: "400px" }}
            >
                <h2 className="text-center">Call Force AI</h2>

                <h4 className="text-center mb-4">
                    Admin Login
                </h4>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <input
                    type="email"
                    className="form-control mb-3"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type="password"
                    className="form-control mb-3"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button
                    className="btn btn-primary w-100"
                    onClick={handleLogin}
                    disabled={loading}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
            </div>
        </div>
    );
}

export default Login;
