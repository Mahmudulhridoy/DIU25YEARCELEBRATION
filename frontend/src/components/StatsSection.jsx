import { useEffect, useState } from "react";
import api from "../api/axios";
import "./StatsSection.css";

export default function StatsSection() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api
      .get("/stats")
      .then((res) => setStats(res.data))
      .catch((err) => {
        console.error("Failed to load homepage statistics:", err);
        setStats({ totalEvents: 0, registeredUsers: 0, confirmedPayments: 0 });
      });
  }, []);

  const items = [
    {
      label: "Total Events",
      value: stats?.totalEvents ?? "—",
      colorClass: "stats-value--gold",
    },
    {
      label: "Registered Users",
      value: stats?.registeredUsers ?? "—",
      colorClass: "stats-value--pink",
    },
    {
      label: "Confirmed Payments",
      value: stats?.confirmedPayments ?? "—",
      colorClass: "stats-value--teal",
    },
  ];

  return (
    <section className="stats-section">
      <div className="stats-grid">
        {items.map((item) => (
          <div key={item.label} className="stats-card">
            <div className={`stats-value ${item.colorClass}`}>{item.value}</div>
            <div className="stats-label">{item.label}</div>
          </div>
        ))}
      </div>
      <p className="stats-footnote">
        Live registration and payment statistics.
      </p>
    </section>
  );
}
