import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import UniversityLogo from "../components/UniversityLogo.jsx";
import FloatingFlower from "../components/FloatingFlower.jsx";
import "./Register.css";

const ROLE_LABELS = {
  alumni: "Alumni",
  student: "Current Student",
  faculty: "Faculty",
  ex_faculty: "Ex-Faculty",
};

export default function Register() {
  const { role: roleParam } = useParams();
  const navigate = useNavigate();
  const [role, setRole] = useState(roleParam || "student");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    student_id: "",
    faculty_id: "",
    date_of_birth: "",
    batch: "",
    department: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      (role === "student" || role === "alumni") &&
      (!form.student_id || !form.date_of_birth)
    ) {
      setError("Student ID and date of birth are required for this role.");
      return;
    }
    if ((role === "faculty" || role === "ex_faculty") && !form.faculty_id) {
      setError("Faculty ID is required for this role.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/register", { ...form, role });
      localStorage.setItem("diu25_token", res.data.token);
      localStorage.setItem("diu25_user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.error || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <FloatingFlower
        top="10%"
        left="85%"
        size={40}
        delay={0}
        duration={7}
        color="#FFC93C"
        trumpet="#FF6B9D"
        opacity={0.5}
      />
      <FloatingFlower
        top="75%"
        left="6%"
        size={30}
        delay={1}
        duration={6}
        color="#4ECDC4"
        trumpet="#FFC93C"
        opacity={0.4}
      />

      <div className="auth-container">
        <Link to="/" className="auth-back-link">
          ← Back to home
        </Link>

        <div className="auth-header">
          <div className="auth-logo-badge">
            <UniversityLogo size={28} />
          </div>
          <h1>Register</h1>
        </div>

        <p className="auth-role-line">
          Registering as{" "}
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="auth-role-select focus-ring"
          >
            {Object.entries(ROLE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <Field
            label="Full name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <Field
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />

          {(role === "student" || role === "alumni") && (
            <>
              <Field
                label="Student ID"
                name="student_id"
                value={form.student_id}
                onChange={handleChange}
                required
                placeholder="e.g. 201-15-1234"
              />
              <Field
                label="Date of Birth"
                name="date_of_birth"
                type="date"
                value={form.date_of_birth}
                onChange={handleChange}
                required
              />
              <Field
                label="Batch"
                name="batch"
                value={form.batch}
                onChange={handleChange}
              />
            </>
          )}

          {(role === "faculty" || role === "ex_faculty") && (
            <Field
              label="Faculty ID"
              name="faculty_id"
              value={form.faculty_id}
              onChange={handleChange}
              required
              placeholder="e.g. FAC-0456"
            />
          )}

          <Field
            label="Department"
            name="department"
            value={form.department}
            onChange={handleChange}
          />

          <p className="auth-note">
            Your ID and details will be reviewed by an admin before your account
            is approved for payment and event access.
          </p>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="auth-submit focus-ring"
          >
            {loading ? "Creating account…" : "🎉 Create Account"}
          </button>
        </form>

        <p className="auth-footer-line">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  required,
  placeholder,
}) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="focus-ring"
      />
    </label>
  );
}
