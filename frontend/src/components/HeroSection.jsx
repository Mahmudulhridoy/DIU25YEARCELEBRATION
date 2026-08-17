import { Link } from "react-router-dom";
import { useCountdown } from "./useCountdown";
import UniversityLogo from "./UniversityLogo.jsx";
import FloatingFlower from "./FloatingFlower.jsx";
import "./HeroSection.css";

// Event date is configurable — update to the real celebration date.
const EVENT_DATE = "2026-12-01T10:00:00";

export default function HeroSection() {
  const { days, hours, minutes, seconds } = useCountdown(EVENT_DATE);

  const units = [
    { label: "Days", value: days },
    { label: "Hours", value: hours },
    { label: "Minutes", value: minutes },
    { label: "Seconds", value: seconds },
  ];

  return (
    <section className="hero-section">
      <div className="hero-bg" />
      <div className="hero-overlay" />

      <div className="hero-glow hero-glow--pink" />
      <div className="hero-glow hero-glow--teal" />

      <FloatingFlower
        top="8%"
        left="6%"
        size={46}
        delay={0}
        duration={6}
        color="#FFC93C"
        trumpet="#FF6B9D"
        opacity={0.9}
      />
      <FloatingFlower
        top="18%"
        left="88%"
        size={34}
        delay={1.2}
        duration={7}
        color="#4ECDC4"
        trumpet="#FFC93C"
        opacity={0.8}
      />
      <FloatingFlower
        top="62%"
        left="4%"
        size={30}
        delay={0.6}
        duration={5.5}
        color="#A78BFA"
        trumpet="#FFC93C"
        opacity={0.7}
      />
      <FloatingFlower
        top="72%"
        left="92%"
        size={50}
        delay={2}
        duration={8}
        color="#FF8C42"
        trumpet="#7C3AED"
        opacity={0.85}
      />

      <div className="hero-inner">
        <div className="hero-eyebrow">
          <UniversityLogo size={18} />
          <p>Daffodil International University · Est. 2002</p>
        </div>

        <h1 className="hero-heading">
          Twenty-Five Years of{" "}
          <span className="gradient-text">Building Futures</span>
        </h1>

        <p className="hero-lede">
          A silver jubilee gathering every generation of DIU — students,
          faculty, and alumni — for three days of color, music, reunion, and
          celebration.
        </p>

        <div className="hero-btn-row">
          <Link to="/register" className="hero-btn-primary focus-ring">
            🎉 Register Now
          </Link>
          <a href="#schedule" className="hero-btn-secondary focus-ring">
            View Schedule
          </a>
        </div>

        <div className="hero-countdown">
          {units.map((u, i) => (
            <div
              key={u.label}
              className="hero-countdown-box"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="hero-countdown-value">
                {String(u.value).padStart(2, "0")}
              </div>
              <div className="hero-countdown-label">{u.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
