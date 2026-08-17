import { useScrollReveal } from "../hooks/useScrollReveal.js";
import "./ScrollReveal.css";

export default function ScrollReveal({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? "scroll-reveal--visible" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
