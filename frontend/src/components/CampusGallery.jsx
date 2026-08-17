import "./CampusGallery.css";

const PHOTOS = [
  {
    src: "/images/anniversary-dance.jpg",
    label: "22nd Founding Anniversary — cultural performance",
  },
  {
    src: "/images/orientation-2024.jpg",
    label: "Orientation Program, Spring 2024",
  },
  { src: "/images/victory-day.jpg", label: "Victory Day candlelight tribute" },
  { src: "/images/sports-ground.jpg", label: "DIU Sports Ground — match day" },
  {
    src: "/images/students-lawn.jpg",
    label: "Students unwinding on the central lawn",
  },
  {
    src: "/images/monsoon-mural.jpg",
    label: "Monsoon on campus — rangoli walkway",
  },
];

export default function CampusGallery() {
  return (
    <section className="gallery-section" id="campus-life">
      <div className="gallery-container">
        <p className="gallery-eyebrow">Campus Life</p>
        <h2 className="gallery-heading">Moments that built this community</h2>
        <p className="gallery-lede">
          From founding anniversaries to orientation days, sports fields to
          rainy walkways — these are the everyday and once-a-year moments the
          silver jubilee is bringing everyone back for.
        </p>

        <div className="gallery-grid">
          {PHOTOS.map((p) => (
            <div className="gallery-item" key={p.src}>
              <img src={p.src} alt={p.label} loading="lazy" />
              <div className="gallery-item-label">{p.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
