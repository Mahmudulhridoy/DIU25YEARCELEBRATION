import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import UniversityLogo from "../components/UniversityLogo.jsx";
import FloatingFlower from "../components/FloatingFlower.jsx";
import "./Register.css";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      localStorage.setItem("diu25_token", res.data.token);
      localStorage.setItem("diu25_user", JSON.stringify(res.data.user));
      navigate(res.data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <FloatingFlower
        top="15%"
        left="12%"
        size={36}
        delay={0}
        duration={6}
        color="#4ECDC4"
        trumpet="#FFC93C"
        opacity={0.5}
      />
      <FloatingFlower
        top="70%"
        left="88%"
        size={44}
        delay={1}
        duration={7}
        color="#FF6B9D"
        trumpet="#7C3AED"
        opacity={0.5}
      />

      <div className="login-container">
        <Link to="/" className="auth-back-link">
          ← Back to home
        </Link>

        <div className="auth-header">
          <div className="auth-logo-badge">
            <UniversityLogo size={28} />
          </div>
          <h1>Log In</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="focus-ring"
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="focus-ring"
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="auth-submit focus-ring"
          >
            {loading ? "Logging in…" : "Log In"}
          </button>
        </form>

        <p className="auth-footer-line">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </main>
  );
}
