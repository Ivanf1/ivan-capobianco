import HeroSection from "../components/HeroSection";
import ProjectsSection from "../components/ProjectsSection";
import ResumePreview from "../components/ResumePreview";
import ContactSection from "../components/ContactSection";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <ProjectsSection />
      <ResumePreview />
      <ContactSection />
    </div>
  );
}
