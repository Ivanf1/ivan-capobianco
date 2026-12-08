import { lazy, Suspense } from "react";

const ModelCanvas = lazy(() => import("./ModelCanvas"));

export default function RaspbotViewer() {
  return (
    <section className="-mx-3 mt-2 rail:-mx-12" aria-labelledby="model-title">
      <h2 id="model-title" className="sr-only">
        Explore the Raspbot assembly
      </h2>
      <div>
        <Suspense
          fallback={
            <div className="relative h-model-stage">
              <img
                src="/models/raspbot-wheels-preview.png"
                alt="Assembled Raspbot chassis"
                className="size-full object-contain opacity-40"
              />
              <p
                role="status"
                className="absolute inset-x-0 bottom-6 text-center text-sm text-muted"
              >
                Loading 3D viewer…
              </p>
            </div>
          }
        >
          <ModelCanvas />
        </Suspense>
      </div>
    </section>
  );
}
