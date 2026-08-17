import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import UniversityLogo from "../components/UniversityLogo.jsx";
import "./Dashboard.css";

const FEES = { student: 500, alumni: 1000, faculty: 800, ex_faculty: 800 };

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [payments, setPayments] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [method, setMethod] = useState("bkash");
  const [transactionId, setTransactionId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  useEffect(() => {
    if (!localStorage.getItem("diu25_token")) {
      navigate("/login");
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileRes, paymentsRes] = await Promise.all([
        api.get("/user/profile"),
        api.get("/payment/my"),
      ]);
      setProfile(profileRes.data.user);
      setPayments(paymentsRes.data.payments);

      if (profileRes.data.user.status === "paid") {
        loadMyEvents();
      }
    } catch {
      navigate("/login");
    }
  };

  const loadMyEvents = async () => {
    setEventsLoading(true);
    try {
      const res = await api.get("/events/my");
      setMyEvents(res.data.events);
    } catch {
      setMyEvents([]);
    } finally {
      setEventsLoading(false);
    }
  };

  const toggleParticipation = async (eventId, nextStatus) => {
    try {
      await api.put(`/events/${eventId}/participation`, { status: nextStatus });
      loadMyEvents();
    } catch (err) {
      alert(err.response?.data?.error || "Could not update participation");
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const res = await api.post("/payment", {
        method,
        transaction_id: method === "cash" ? undefined : transactionId.trim(),
      });
      setMessage(res.data.message);
      setMessageType("success");
      setTransactionId("");
      await loadData();
    } catch (err) {
      setMessage(err.response?.data?.error || "Payment failed");
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("diu25_token");
    localStorage.removeItem("diu25_user");
    navigate("/");
  };

  const downloadPass = async () => {
    try {
      const res = await api.get("/passes/my", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "DIU25-Event-Pass.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(
        "Could not download your pass right now. Please try again shortly.",
      );
    }
  };

  if (!profile) return null;

  const hasPendingPayment = payments.some((p) => p.status === "pending");

  const approvalClass =
    profile.approval_status === "approved"
      ? "status-approved"
      : profile.approval_status === "rejected"
        ? "status-rejected"
        : "status-pending";
  const paymentClass =
    profile.status === "paid" ? "status-paid" : "status-unpaid";

  return (
    <main className="dash-page">
      <div className="dash-container">
        <div className="dash-topbar">
          <Link to="/" className="dash-back-link">
            ← Home
          </Link>
          <button onClick={logout} className="dash-logout-btn focus-ring">
            Log out
          </button>
        </div>

        <div className="dash-who">
          <UniversityLogo size={30} />
          <div>
            <h1>Welcome, {profile.name}</h1>
            <p className="dash-meta">
              {profile.role.replace("_", " ")} · Approval:{" "}
              <span className={approvalClass}>{profile.approval_status}</span>
              {" · "}Payment:{" "}
              <span className={paymentClass}>{profile.status}</span>
            </p>
          </div>
        </div>

        {profile.approval_status === "pending" && (
          <section className="dash-card dash-card--gold">
            <h2 className="color-orange">⏳ Awaiting Admin Approval</h2>
            <p className="sub">
              Your submitted{" "}
              {profile.role === "faculty" || profile.role === "ex_faculty"
                ? "Faculty ID"
                : "Student ID and date of birth"}{" "}
              are being reviewed. Once an admin approves your registration,
              you'll be able to complete payment and receive your event pass.
            </p>
          </section>
        )}

        {profile.approval_status === "rejected" && (
          <section className="dash-card dash-card--pink">
            <h2 className="color-pink">Registration Not Approved</h2>
            <p className="sub">
              The admin team couldn't verify your details. Please contact the
              organizing committee to resolve this before you can register for
              the event.
            </p>
          </section>
        )}

        {profile.approval_status === "approved" &&
          profile.status !== "paid" &&
          !hasPendingPayment && (
            <section className="dash-card dash-card--white">
              <h2 className="color-purple">Complete Your Payment</h2>
              <p className="sub">
                Registration fee for your role: ৳{FEES[profile.role] || 500}.
                Pay within 3 days or your registration will be automatically
                removed. Every payment — bKash, Nagad, Rocket, or Cash — is
                checked and verified by an admin before your events unlock.
              </p>

              <form onSubmit={handlePay} className="dash-form">
                <label className="dash-field">
                  <span>Payment method</span>
                  <select
                    value={method}
                    onChange={(e) => {
                      setMethod(e.target.value);
                      setTransactionId("");
                    }}
                    className="focus-ring"
                  >
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="rocket">Rocket</option>
                    <option value="cash">Cash</option>
                  </select>
                </label>

                {method !== "cash" && (
                  <label className="dash-field">
                    <span>Transaction ID</span>
                    <input
                      type="text"
                      required
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="focus-ring"
                    />
                  </label>
                )}

                {message && (
                  <p
                    className={`dash-msg ${messageType === "success" ? "dash-msg--success" : "dash-msg--error"}`}
                  >
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="dash-submit focus-ring"
                >
                  {submitting ? "Submitting…" : "Submit Payment"}
                </button>
              </form>
            </section>
          )}

        {profile.approval_status === "approved" &&
          profile.status !== "paid" &&
          hasPendingPayment && (
            <section className="dash-card dash-card--gold">
              <h2 className="color-orange">⏳ Payment Awaiting Verification</h2>
              <p className="sub">
                Your payment has been submitted and is waiting for admin
                verification. You do not need to submit another payment.
              </p>
              <button
                type="button"
                onClick={loadData}
                className="dash-submit focus-ring"
                style={{ marginTop: 16 }}
              >
                Refresh Status
              </button>
            </section>
          )}

        {profile.status === "paid" && (
          <section className="dash-card dash-card--gold">
            <h2 className="color-orange">🎉 Payment Verified</h2>
            <p className="sub">
              Your event pass is ready. Download it below — this link is tied to
              your account, so nobody else can access it without logging in as
              you.
            </p>
            <button
              onClick={downloadPass}
              className="dash-submit focus-ring"
              style={{ marginTop: 16 }}
            >
              Download Event Pass (PDF)
            </button>
          </section>
        )}

        {profile.status === "paid" && (
          <section className="dash-section">
            <h2>Your Events</h2>
            <p className="dash-section-lede">
              Public celebration events plus events reserved just for{" "}
              {profile.role.replace("_", " ")}s. Join the ones you'll attend —
              you can change your mind any time before the event date.
            </p>

            <div className="dash-events-list">
              {eventsLoading && (
                <p className="dash-section-lede">Loading your events…</p>
              )}

              {!eventsLoading && myEvents.length === 0 && (
                <p className="dash-empty-note">No events available yet.</p>
              )}

              {myEvents.map((ev) => {
                const isPast =
                  new Date(ev.date) <= new Date(new Date().toDateString());
                const joined = ev.participation_status === "joined";
                return (
                  <div key={ev.id} className="event-card">
                    <div className="event-card-top">
                      <div>
                        <span
                          className={`event-audience-tag ${ev.audience === "public" ? "event-audience-tag--public" : "event-audience-tag--role"}`}
                        >
                          {ev.audience === "public"
                            ? "Open to everyone"
                            : `${ev.audience.replace("_", " ")} only`}
                        </span>
                        <h3>{ev.title}</h3>
                        {ev.description && (
                          <p className="event-card-desc">{ev.description}</p>
                        )}
                      </div>
                      {joined && !isPast && (
                        <span className="event-going-badge">You're going</span>
                      )}
                    </div>

                    <div className="event-meta">
                      <span>
                        📅{" "}
                        {new Date(ev.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {ev.time?.slice(0, 5)}
                      </span>
                      {ev.venue && <span>📍 {ev.venue}</span>}
                      {ev.highlight && (
                        <span className="highlight">✨ {ev.highlight}</span>
                      )}
                      {ev.prize_amount && (
                        <span className="prize">
                          🏆 ৳{Number(ev.prize_amount).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div className="event-action">
                      {isPast ? (
                        <span className="event-locked-note">
                          Event date has passed — participation locked
                        </span>
                      ) : joined ? (
                        <button
                          onClick={() =>
                            toggleParticipation(ev.id, "cancelled")
                          }
                          className="event-btn-cancel focus-ring"
                        >
                          Cancel Participation
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleParticipation(ev.id, "joined")}
                          className="event-btn-join focus-ring"
                        >
                          Join This Event
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="dash-section">
          <h2>Payment History</h2>
          <div className="dash-history-list">
            {payments.length === 0 && (
              <p className="dash-history-empty">No payments yet.</p>
            )}
            {payments.map((p) => (
              <div key={p.id} className="dash-history-row">
                <span>{p.method}</span>
                <span>৳{p.amount}</span>
                <span className="muted">{p.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
