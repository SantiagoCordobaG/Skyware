import PageLayout from "../components/layout/PageLayout";
import ProcessSection from "../components/sections/ProcessSection";
import SocialProofSection from "../components/sections/SocialProofSection";

export default function ProyectosPage() {
  return (
    <PageLayout currentPath="/proyectos/" pageTitle="Proceso y proyectos">
      <ProcessSection />
      <SocialProofSection />
    </PageLayout>
  );
}
