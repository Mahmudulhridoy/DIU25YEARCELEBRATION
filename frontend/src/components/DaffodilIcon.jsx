// An original stylized daffodil-flower icon (six petals + trumpet center).
// This is decorative flower art, not a reproduction of DIU's institutional logo.
// Swap in the real DIU logo file yourself if you have licensed rights to use it.
export default function DaffodilIcon({ size = 40, color = '#FFC93C', trumpet = '#FF6B9D' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="50"
          cy="28"
          rx="11"
          ry="20"
          fill={color}
          opacity="0.92"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="13" fill={trumpet} />
      <circle cx="50" cy="50" r="13" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.5" />
    </svg>
  );
}
