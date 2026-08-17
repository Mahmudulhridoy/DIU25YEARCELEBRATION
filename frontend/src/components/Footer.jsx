import UniversityLogo from "./UniversityLogo.jsx";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-logo">
            <UniversityLogo size={32} />
          </div>
          <div>
            <strong>DIU · XXV</strong>
            <span>Daffodil International University, Dhaka, Bangladesh</span>
          </div>
        </div>
        <p className="footer-copyright">
          © 2026 DIU 25 Years Celebration Committee. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
