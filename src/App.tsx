import PcbEdges from "./PcbEdges";
import About from "./components/About";
import SiteHeader from "./components/SiteHeader";
import HeroSection from "./components/HeroSection";
import ApproachSection from "./components/ApproachSection";
import ProjectsSection from "./components/ProjectsSection";
import ContactSection from "./components/ContactSection";
import MouseBiteDivider from "./components/MouseBiteDivider";

export default function App() {
  return (
    <div id="home" className="portfolio-board relative isolate">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <PcbEdges />
      <div className="portfolio-content mx-auto flex min-h-svh max-w-5xl flex-col px-6 sm:px-12">
        <SiteHeader />

        <main id="main">
          <HeroSection />
          {/* <ApproachSection /> */}
          {/* <ProjectsSection /> */}

          <MouseBiteDivider />
          <About />
          <MouseBiteDivider />
          <ContactSection />
        </main>

        <footer className="border-t border-white/10 py-6 text-sm text-muted">
          Ivan Capobianco
        </footer>
      </div>
    </div>
  );
}
