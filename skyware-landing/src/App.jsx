import PageLayout from "./components/layout/PageLayout";
import FAQSection from "./components/sections/FAQSection";
import FinalCTA from "./components/sections/FinalCTA";
import Hero from "./components/sections/Hero";
import PlansSection from "./components/sections/PlansSection";
import ProcessSection from "./components/sections/ProcessSection";
import ServicesSection from "./components/sections/ServicesSection";
import SocialProofSection from "./components/sections/SocialProofSection";

export default function SkywareLandingPage() {
  return (
    <PageLayout currentPath="/">
      <Hero />
      <div className="landing-content relative z-10 bg-[var(--theme-page)]">
        <ServicesSection />
        <ProcessSection />
        <SocialProofSection projectsHref="/proyectos/#proyectos" />
        <PlansSection />
        <FAQSection />
        <FinalCTA />
      </div>
    </PageLayout>
  );
}
