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
    <div id="home" className="relative isolate min-h-svh bg-board rail:px-rail">
      <a className="absolute left-4 top-2 z-10 -translate-y-full bg-surface p-2 focus:translate-y-0" href="#main">
        Skip to content
      </a>
      <PcbEdges />
      <div className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col px-3 rail:px-12">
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

        <footer className="border-t border-border py-6 text-sm text-muted">
          Ivan Capobianco
        </footer>
      </div>
    </div>
  );
}
