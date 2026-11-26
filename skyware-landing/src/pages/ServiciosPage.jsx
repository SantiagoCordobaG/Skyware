import PageLayout from "../components/layout/PageLayout";
import AddOnsSection from "../components/sections/AddOnsSection";
import HostingSection from "../components/sections/HostingSection";
import PlansSection from "../components/sections/PlansSection";
import ServicesSection from "../components/sections/ServicesSection";

export default function ServiciosPage() {
  return (
    <PageLayout currentPath="/servicios/" pageTitle="Servicios y planes">
      <ServicesSection />
      <PlansSection />
      <AddOnsSection />
      <HostingSection />
    </PageLayout>
  );
}
