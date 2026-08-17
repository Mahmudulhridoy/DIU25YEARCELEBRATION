import { Link } from "react-router-dom";
import FloatingFlower from "./FloatingFlower.jsx";
import "./CTASection.css";

export default function CTASection() {
  return (
    <section className="cta-section">
      <FloatingFlower
        top="10%"
        left="8%"
        size={30}
        delay={0}
        duration={5}
        color="#FFC93C"
        trumpet="#fff"
        opacity={0.5}
      />
      <FloatingFlower
        top="60%"
        left="85%"
        size={36}
        delay={1}
        duration={6}
        color="#4ECDC4"
        trumpet="#fff"
        opacity={0.5}
      />

      <div className="cta-container">
        <div>
          <h2>Secure your seat at the jubilee</h2>
          <p>
            Registration fees start from ৳500 depending on your role. Pay online
            or in cash.
          </p>
        </div>
        <Link to="/register" className="cta-button focus-ring">
          Register Now
        </Link>
      </div>
    </section>
  );
}
