import AuthLayout from "../../components/AuthLayout";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, getCurrentUser } from "../../api/auth.api";
import { useAuthStore } from "../../stores/authStore";

const Login = () => {
    const navigate = useNavigate();
    const { setUser } = useAuthStore();

    const [form, setForm] = useState({
        userName: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const loginRes = await loginUser(form);

            // Save access token to localStorage for WebSocket auth
            const accessToken = loginRes?.data?.data?.accessToken;
            if (accessToken) {
                localStorage.setItem("accessToken", accessToken);
                console.log("✅ Access token saved");
            }

            const res = await getCurrentUser();
            setUser(res?.data?.data || null);

            navigate("/");
        } catch (error) {
            setError(error?.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <form onSubmit={handleSubmit} className="auth-form space-y-4">
                <h1>Sign in</h1>
                <p>Use your username or email.</p>
                <label>
                    Username
                    <input
                        type="text"
                        autoComplete="username"
                        name="userName"
                        value={form.userName}
                        onChange={handleChange}
                        className="form-field"
                    />
                </label>
                <label>
                    Email
                    <input
                        type="email"
                        autoComplete="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        className="form-field"
                    />
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        autoComplete="current-password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        className="form-field"
                        required
                    />
                </label>

                {error && <p className="text-red-600 text-sm">{error}</p>}
                <button
                    type="submit"
                    disabled={loading}
                    className="primary-button w-full"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
                <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                    New here?{" "}
                    <Link
                        className="font-semibold underline-offset-4 hover:underline"
                        to="/register"
                    >
                        Create account
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default Login;
