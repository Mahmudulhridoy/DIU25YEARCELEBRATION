import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import UniversityLogo from "../components/UniversityLogo.jsx";
import "./AdminDashboard.css";

const STAT_COLORS = [
  "color-gold",
  "color-teal",
  "color-pink",
  "color-purple",
  "color-orange",
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [tab, setTab] = useState("approvals");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("diu25_user") || "null");
    if (!user || user.role !== "admin") {
      navigate("/login");
      return;
    }
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [statsRes, usersRes, paymentsRes, approvalsRes] = await Promise.all(
        [
          api.get("/admin/stats"),
          api.get("/admin/users"),
          api.get("/admin/payments"),
          api.get("/admin/approvals"),
        ],
      );
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setPayments(paymentsRes.data.payments);
      setApprovals(approvalsRes.data.pending);
    } catch {
      navigate("/login");
    }
  };

  const verifyPayment = async (id) => {
    try {
      await api.put(`/payment/${id}/verify`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.error || "Could not verify payment");
    }
  };

  const rejectPayment = async (id) => {
    try {
      await api.put(`/payment/${id}/reject`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.error || "Could not reject payment");
    }
  };

  const approveUser = async (id) => {
    try {
      await api.put(`/admin/users/${id}/approve`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.error || "Could not approve registration");
    }
  };

  const rejectUser = async (id) => {
    try {
      await api.put(`/admin/users/${id}/reject`);
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.error || "Could not reject registration");
    }
  };

  const logout = () => {
    localStorage.removeItem("diu25_token");
    localStorage.removeItem("diu25_user");
    navigate("/");
  };

  if (!stats) return null;

  const statItems = [
    { label: "Total Users", value: stats.totalUsers },
    { label: "Paid", value: stats.paidUsers },
    { label: "Pending", value: stats.pendingUsers },
    { label: "Awaiting Approval", value: stats.pendingApprovals },
    { label: "Events", value: stats.totalEvents },
    { label: "Pending Payments", value: stats.pendingPayments },
  ];

  return (
    <main className="admin-page">
      <div className="admin-container">
        <div className="admin-topbar">
          <Link to="/" className="admin-back-link">
            ← Home
          </Link>
          <button onClick={logout} className="admin-back-link focus-ring">
            Log out
          </button>
        </div>

        <div className="admin-who">
          <UniversityLogo size={30} />
          <h1>Admin Dashboard</h1>
        </div>

        <div className="admin-stats-grid">
          {statItems.map((s, i) => (
            <Stat
              key={s.label}
              label={s.label}
              value={s.value}
              colorClass={STAT_COLORS[i % STAT_COLORS.length]}
            />
          ))}
        </div>

        <div className="admin-tabs">
          {["approvals", "overview", "users", "payments"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`admin-tab focus-ring ${tab === t ? "admin-tab--active" : ""}`}
            >
              {t}
              {t === "approvals" && approvals.length > 0 && (
                <span className="admin-tab-badge">{approvals.length}</span>
              )}
            </button>
          ))}
        </div>

        {tab === "approvals" && (
          <div className="approvals-list">
            {approvals.length === 0 && (
              <p className="admin-empty-note">
                No registrations waiting for review.
              </p>
            )}
            {approvals.map((u) => (
              <div key={u.id} className="approval-card">
                <div className="approval-card-top">
                  <div>
                    <p className="approval-name">{u.name}</p>
                    <p className="approval-sub">
                      {u.email} · {u.role.replace("_", " ")}
                    </p>
                  </div>
                  <div className="approval-actions">
                    <button
                      onClick={() => approveUser(u.id)}
                      className="approve-btn focus-ring"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => rejectUser(u.id)}
                      className="reject-btn focus-ring"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                <div className="approval-details">
                  {(u.role === "student" || u.role === "alumni") && (
                    <>
                      <Detail label="Student ID" value={u.student_id} />
                      <Detail
                        label="Date of Birth"
                        value={u.date_of_birth?.slice(0, 10)}
                      />
                      <Detail label="Batch" value={u.batch} />
                    </>
                  )}
                  {(u.role === "faculty" || u.role === "ex_faculty") && (
                    <Detail label="Faculty ID" value={u.faculty_id} />
                  )}
                  <Detail label="Department" value={u.department} />
                  <Detail label="Phone" value={u.phone} />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "users" && (
          <div className="admin-list">
            {users.map((u) => (
              <div key={u.id} className="admin-list-row">
                <div>
                  <p className="admin-list-name">{u.name}</p>
                  <p className="admin-list-sub">
                    {u.email} · {u.role}
                  </p>
                </div>
                <div className="admin-list-status-col">
                  <span
                    className={
                      u.approval_status === "approved"
                        ? "color-teal"
                        : u.approval_status === "rejected"
                          ? "color-pink"
                          : "color-gold"
                    }
                  >
                    {u.approval_status}
                  </span>
                  <br />
                  <span
                    className={
                      u.status === "paid" ? "color-teal" : "admin-list-sub"
                    }
                  >
                    {u.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "payments" && (
          <div className="admin-list">
            {payments.length === 0 && (
              <p className="admin-empty-note">No payments submitted yet.</p>
            )}
            {payments.map((p) => (
              <div key={p.id} className="admin-list-row">
                <div>
                  <p className="admin-list-name">{p.name}</p>
                  <p className="admin-list-sub">
                    {p.method} · ৳{p.amount}
                  </p>
                  {p.transaction_id && (
                    <p className="admin-list-sub">Txn: {p.transaction_id}</p>
                  )}
                </div>
                {p.status === "pending" ? (
                  <div className="approval-actions">
                    <button
                      onClick={() => verifyPayment(p.id)}
                      className="admin-verify-btn focus-ring"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => rejectPayment(p.id)}
                      className="reject-btn focus-ring"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span
                    className={
                      p.status === "verified" ? "color-teal" : "color-pink"
                    }
                  >
                    {p.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "overview" && (
          <p className="admin-overview-text">
            Start with the Approvals tab to review identity details
            (Student/Faculty ID and date of birth) for new registrations. Every
            payment — bKash, Nagad, Rocket, and Cash alike — also needs manual
            verification from the Payments tab before a user is marked paid and
            their event list unlocks, since there's no live payment gateway
            connected to confirm transaction IDs automatically.
          </p>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value, colorClass }) {
  return (
    <div className="admin-stat">
      <div className={`admin-stat-value ${colorClass}`}>{value}</div>
      <div className="admin-stat-label">{label}</div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="approval-detail-label">{label}</p>
      <p className="approval-detail-value">{value || "—"}</p>
    </div>
  );
}
