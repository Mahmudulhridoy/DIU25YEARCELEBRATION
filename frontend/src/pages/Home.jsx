import HeroSection from "../components/HeroSection.jsx";
import RolePanels from "../components/RolePanels.jsx";
import AboutSection from "../components/AboutSection.jsx";
import CampusGallery from "../components/CampusGallery.jsx";
import ScheduleSection from "../components/ScheduleSection.jsx";
import CTASection from "../components/CTASection.jsx";
import StatsSection from "../components/StatsSection.jsx";
import FAQSection from "../components/FAQSection.jsx";
import ContactSection from "../components/ContactSection.jsx";
import Footer from "../components/Footer.jsx";
import ScrollReveal from "../components/ScrollReveal.jsx";

export default function Home() {
  return (
    <main>
      {/* Hero stays as-is (no reveal) so the page doesn't feel empty on first paint */}
      <HeroSection />

      <ScrollReveal>
        <RolePanels />
      </ScrollReveal>
      <ScrollReveal>
        <AboutSection />
      </ScrollReveal>
      <ScrollReveal>
        <CampusGallery />
      </ScrollReveal>
      <ScrollReveal>
        <ScheduleSection />
      </ScrollReveal>
      <ScrollReveal>
        <CTASection />
      </ScrollReveal>
      <ScrollReveal>
        <StatsSection />
      </ScrollReveal>
      <ScrollReveal>
        <FAQSection />
      </ScrollReveal>
      <ScrollReveal>
        <ContactSection />
      </ScrollReveal>

      <Footer />
    </main>
  );
}
