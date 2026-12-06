import PcbEdges from "./PcbEdges";
import About from "./components/About";
import SiteHeader from "./components/SiteHeader";
import HeroSection from "./components/HeroSection";
import { useEffect } from "react";
import ResumePreview from "./components/ResumePreview";
import ProjectPage from "./components/ProjectPage";
import { projects } from "./content/projects";
import ProjectsSection from "./components/ProjectsSection";
import ContactSection from "./components/ContactSection";
import MouseBiteDivider from "./components/MouseBiteDivider";

export default function App() {
  // Ordinary links provide native navigation, history, and scroll restoration.
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const project = projects.find(item => path === `/projects/${item.slug}`);
  const isHome = path === "/";
  const isResume = path === "/resume";
  useEffect(() => {
    document.title = `${isHome ? "Robotics & embedded systems" : isResume ? "Résumé" : project?.title ?? "Page not found"} — Ivan Capobianco`;
  }, [isHome, isResume, project]);
  return (
    <div id="home" className="relative isolate min-h-svh bg-board rail:px-rail">
      <a className="absolute left-4 top-2 z-10 -translate-y-full bg-surface p-2 focus:translate-y-0" href="#main">
        Skip to content
      </a>
      <PcbEdges />
      <div className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col px-3 rail:px-12">
        <SiteHeader />

        <main id="main" className="grow">
          {isHome ? <>
          <HeroSection />
          <MouseBiteDivider />
          <ProjectsSection />
          <ResumePreview />
          <MouseBiteDivider />
          <ContactSection />
          </> : isResume ? <About /> : project ? <ProjectPage project={project} /> : (
            <section className="py-20">
              <h1 className="text-section">Page not found.</h1>
              <a className="mt-6 inline-block text-accent underline underline-offset-4" href="/">Return home</a>
            </section>
          )}
        </main>

        <footer className="border-t border-border py-6 text-sm text-muted">
          Ivan Capobianco
        </footer>
      </div>
    </div>
  );
}
