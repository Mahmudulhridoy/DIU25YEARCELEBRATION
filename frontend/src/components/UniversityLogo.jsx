export default function UniversityLogo({ size = 40, className = "" }) {
  return (
    <img
      src="/images/diu-logo.png"
      alt="Daffodil International University logo"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}
