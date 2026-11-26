import PageLayout from "../components/layout/PageLayout";
import FAQSection from "../components/sections/FAQSection";
import FinalCTA from "../components/sections/FinalCTA";

export default function NosotrosPage() {
  return (
    <PageLayout currentPath="/Nosotros/" pageTitle="Preguntas y contacto">
      <FAQSection />
      <FinalCTA />
    </PageLayout>
  );
}
