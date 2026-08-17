import { useEffect, useState } from "react";
import api from "../api/axios";
import "./ScheduleSection.css";

const ACCENTS = ["#FF6B9D", "#4ECDC4", "#FFC93C", "#A78BFA", "#34D399"];

export default function ScheduleSection() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/events")
      .then((res) => setEvents(res.data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="schedule" className="schedule-section">
      <div className="schedule-container">
        <p className="schedule-eyebrow">Order of Events</p>
        <h2 className="schedule-heading">Three days, one celebration</h2>

        <div className="schedule-list">
          {loading && <p className="schedule-empty">Loading schedule…</p>}

          {!loading && events.length === 0 && (
            <p className="schedule-empty">Schedule will be announced soon.</p>
          )}

          {events.map((event, i) => (
            <div
              key={event.id}
              className="schedule-card tilt-card"
              style={{ borderColor: ACCENTS[i % ACCENTS.length] }}
            >
              <div
                className="schedule-date"
                style={{ color: ACCENTS[i % ACCENTS.length] }}
              >
                {new Date(event.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}{" "}
                · {event.time?.slice(0, 5)}
              </div>
              <div>
                <h3>{event.title}</h3>
                {event.description && (
                  <p className="schedule-desc">{event.description}</p>
                )}
                {event.venue && <p className="schedule-venue">{event.venue}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
