import HeroSection from "../components/HeroSection";
import MouseBiteDivider from "../components/MouseBiteDivider";
import ProjectsSection from "../components/ProjectsSection";
import ResumePreview from "../components/ResumePreview";
import ContactSection from "../components/ContactSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MouseBiteDivider />
      <ProjectsSection />
      <ResumePreview />
      <MouseBiteDivider />
      <ContactSection />
    </>
  );
}
