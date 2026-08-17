import "./AboutSection.css";

const ACHIEVEMENTS = [
  {
    title: "UN Sustainability Pioneer",
    detail:
      "First university in Bangladesh to sign the UN's Commitment to Sustainable Practices of Higher Education Institutions.",
  },
  {
    title: "#1 Private University for Research",
    detail:
      "Ranked 2nd among all universities and 1st among private universities in Bangladesh for Scopus-indexed research publications (2022).",
  },
  {
    title: "Bangladesh's First Digital University",
    detail:
      "A fully digital campus — education ERP, campus-wide WiFi, and technology-based administration since its founding.",
  },
  {
    title: "Largest Private University Campus",
    detail:
      "A 360-acre campus at Daffodil Smart City, Savar — the largest private university campus in Bangladesh.",
  },
];

export default function AboutSection() {
  return (
    <section className="about-section" id="about">
      <div className="about-container">
        <p className="about-eyebrow">The Journey So Far</p>
        <h2 className="about-heading">
          From a single campus to a nationwide legacy
        </h2>
        <p className="about-lede">
          Daffodil International University (DIU) was established on 24 January
          2002 by founder Md. Sabur Khan under the Private University Act of
          1992. In the years since, it has grown into one of Bangladesh's
          leading private universities — and this silver jubilee brings that
          whole community back together to celebrate it.
        </p>

        <div className="about-gallery">
          <div className="about-gallery-tall">
            <img
              src="/images/rainy-signage.jpg"
              alt="DIU academic building on a rainy campus afternoon"
            />
            <p className="about-caption">
              DIU Academic Building — a rainy campus afternoon
            </p>
          </div>
          <div className="about-gallery-cell">
            <img
              src="/images/ab4-stairs.jpg"
              alt="Spiral staircase atrium inside DIU's AB4 building"
            />
            <p className="about-caption">
              Inside AB4 — spiral staircase atrium
            </p>
          </div>
        </div>

        <div className="about-stats">
          <div>
            <span className="about-stat-value">21,752+</span>
            <span className="about-stat-label">Students</span>
          </div>
          <div>
            <span className="about-stat-value">1,061</span>
            <span className="about-stat-label">Academic Staff</span>
          </div>
          <div>
            <span className="about-stat-value">360</span>
            <span className="about-stat-label">Acre Campus</span>
          </div>
          <div>
            <span className="about-stat-value">25</span>
            <span className="about-stat-label">Years</span>
          </div>
        </div>

        <div className="about-achievements">
          <p className="about-eyebrow about-eyebrow--achievements">
            Achievements
          </p>
          <div className="achievements-grid">
            {ACHIEVEMENTS.map((a) => (
              <div className="achievement-card" key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
