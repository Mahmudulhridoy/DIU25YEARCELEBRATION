import UniversityLogo from "./UniversityLogo.jsx";
import "./ContactSection.css";

// Contact details sourced from daffodilvarsity.edu.bd as of Aug 2026.
export default function ContactSection() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">
        <p className="contact-eyebrow">Get In Touch</p>
        <h2 className="contact-heading">
          Contact Daffodil International University
        </h2>

        <div className="contact-grid">
          <div className="contact-card">
            <span className="contact-label">Address</span>
            <p>
              Daffodil Smart City (DSC), Birulia, Savar, Dhaka-1216, Bangladesh
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-label">Phone</span>
            <p>
              +880 2 224441833
              <br />
              +880 2 224441834
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-label">Email</span>
            <p>info@daffodilvarsity.edu.bd</p>
          </div>
          <div className="contact-card">
            <span className="contact-label">Website</span>
            <p>
              <a
                href="https://daffodilvarsity.edu.bd"
                target="_blank"
                rel="noreferrer"
              >
                daffodilvarsity.edu.bd
              </a>
            </p>
          </div>
        </div>

        <div className="contact-brand">
          <div className="contact-brand-logo">
            <UniversityLogo size={26} />
          </div>
          <span>DIU · XXV Celebration Organizing Committee</span>
        </div>
      </div>
    </section>
  );
}
