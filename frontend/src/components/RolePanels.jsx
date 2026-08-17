import { Link } from "react-router-dom";
import FloatingFlower from "./FloatingFlower.jsx";
import "./RolePanels.css";

const ROLES = [
  {
    key: "alumni",
    label: "Alumni",
    desc: "Reconnect with your batch and campus.",
  },
  {
    key: "student",
    label: "Current Students",
    desc: "Join the celebration as a current Daffodilian.",
  },
  {
    key: "faculty",
    label: "Faculty",
    desc: "Register as active teaching or administrative faculty.",
  },
  {
    key: "ex_faculty",
    label: "Ex-Faculty",
    desc: "Return to the campus that shaped your career.",
  },
  {
    key: "admin",
    label: "Admin Unit",
    desc: "Organizing committee and event administration.",
  },
];

export default function RolePanels() {
  return (
    <section className="roles-section">
      <FloatingFlower
        top="4%"
        left="94%"
        size={26}
        delay={0.4}
        duration={6}
        color="#FF6B9D"
        trumpet="#FFC93C"
        opacity={0.5}
      />

      <div className="roles-container">
        <p className="roles-eyebrow">Choose Your Seat</p>
        <h2 className="roles-heading">Every role has a place in this story</h2>

        <div className="roles-grid">
          {ROLES.map((role, i) => (
            <Link
              key={role.key}
              to={role.key === "admin" ? "/login" : `/register/${role.key}`}
              className={`role-card role-card--${role.key} tilt-card focus-ring`}
            >
              <div className="role-card-glow" />
              <span className="role-card-index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{role.label}</h3>
                <p>{role.desc}</p>
              </div>
              <span className="role-card-enter">Enter →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
