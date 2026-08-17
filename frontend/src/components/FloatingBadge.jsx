import UniversityLogo from "./UniversityLogo.jsx";
import "./FloatingBadge.css";

export default function FloatingBadge() {
  return (
    <div aria-hidden="true" className="floating-badge">
      <div className="floating-badge-inner">
        <UniversityLogo size={40} />
        <span>XXV</span>
      </div>
    </div>
  );
}
