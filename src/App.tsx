import PcbEdges from "./PcbEdges";
import ResumePage from "./pages/ResumePage";
import SiteHeader from "./components/SiteHeader";
import HomePage from "./pages/HomePage";
import { useEffect } from "react";
import { AnimatePresence } from "motion/react";
import PageTransition from "./components/PageTransition";
import useNavigation from "./navigation/useNavigation";
import ProjectPage from "./pages/ProjectPage";
import NotFoundPage from "./pages/NotFoundPage";
import { projects } from "./content/projects";

export default function App() {
  const { navigation, pageMounted } = useNavigation();
  const { path } = navigation;
  const project = projects.find((item) => path === `/projects/${item.slug}`);
  const isHome = path === "/";
  const isResume = path === "/resume";
  useEffect(() => {
    document.title = `${isHome ? "Robotics & embedded systems" : isResume ? "Résumé" : (project?.title ?? "Page not found")} — Ivan Capobianco`;
  }, [isHome, isResume, project]);
  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={path} navigation={navigation} onMount={pageMounted}>
        <div id="home" className="relative isolate min-h-svh bg-board rail:px-rail">
          <a
            className="absolute left-4 top-2 z-10 -translate-y-full bg-surface p-2 focus:translate-y-0"
            href="#main"
          >
            Skip to content
          </a>
          {isHome && <PcbEdges />}
          <div className="relative mx-auto flex min-h-svh w-full flex-col px-4 rail:px-6">
            <SiteHeader />

            <main id="main" className="grow">
              {isHome ? (
                <HomePage />
              ) : isResume ? (
                <ResumePage />
              ) : project ? (
                <ProjectPage project={project} />
              ) : (
                <NotFoundPage />
              )}
            </main>

            <footer className="border-t border-border py-6 text-sm text-muted">
              Ivan Capobianco
            </footer>
          </div>
        </div>
      </PageTransition>
    </AnimatePresence>
  );
}
