import DaffodilIcon from "./DaffodilIcon.jsx";
import "./FloatingFlower.css";

export default function FloatingFlower({
  top,
  left,
  size = 34,
  delay = 0,
  duration = 6,
  color = "#FFC93C",
  trumpet = "#FF6B9D",
  opacity = 0.8,
}) {
  return (
    <div
      aria-hidden="true"
      className="floating-flower"
      style={{
        top,
        left,
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
        opacity,
      }}
    >
      <DaffodilIcon size={size} color={color} trumpet={trumpet} />
    </div>
  );
}
