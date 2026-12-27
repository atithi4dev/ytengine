import AuthLayout from "../../components/AuthLayout";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../api/auth.api";

const Register = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        userName: "",
        email: "",
        fullName: "",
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
            // Validate required fields
            if (
                !form.userName ||
                !form.email ||
                !form.fullName ||
                !form.password
            ) {
                setError("All fields are required");
                setLoading(false);
                return;
            }

            console.log("📝 Submitting registration with:", {
                userName: form.userName,
                email: form.email,
                fullName: form.fullName,
            });

            const response = await registerUser(form);
            console.log("✅ Registration successful:", response.data);

            // Store user data and redirect to login
            navigate("/login", {
                state: {
                    message: "Account created successfully! Please login.",
                },
            });
        } catch (err) {
            console.error("❌ Registration error:", err);
            setError(
                err?.response?.data?.message ||
                    err.message ||
                    "Registration Failed",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <form onSubmit={handleSubmit} className="auth-form space-y-4">
                <h1>Create your account</h1>
                <label>
                    Username
                    <input
                        type="text"
                        name="userName"
                        value={form.userName}
                        onChange={handleChange}
                        className="form-field"
                        required
                    />
                </label>

                <label>
                    Email
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        className="form-field"
                        required
                    />
                </label>

                <label>
                    Full Name
                    <input
                        type="text"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        className="form-field"
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        className="form-field"
                        required
                    />
                </label>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className="primary-button w-full"
                >
                    {loading ? "Creating account..." : "Register"}
                </button>
                <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                    Already registered?{" "}
                    <Link
                        to="/login"
                        className="font-semibold underline-offset-4 hover:underline"
                    >
                        Login
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
};

export default Register;
