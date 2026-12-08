import { Canvas } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import RaspbotScene, { type RaspbotSceneApi } from "./raspbot/RaspbotScene";

const button =
  "rounded border border-border px-3 py-2 text-sm hover:border-accent disabled:opacity-40";
const unavailableMessage =
  "3D rendering is unavailable in this browser. You can still read about Raspbot below.";
const loadErrorMessage =
  "The model could not be loaded. Reload the page to try again, or continue reading below.";

type SceneErrorBoundaryProps = {
  children: ReactNode;
  onError: (error: Error) => void;
};

type SceneErrorBoundaryState = {
  hasError: boolean;
};

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function CanvasFallback() {
  return (
    <img
      src="/models/raspbot-wheels-preview.png"
      alt="Assembled Raspbot chassis, viewed from the front and side"
      className="h-model-stage w-full object-contain"
    />
  );
}

export default function ModelCanvas() {
  const scene = useRef<RaspbotSceneApi>(null);
  const rendererCreated = useRef(false);
  const [status, setStatus] = useState("Loading model…");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [amount, setAmount] = useState(0);
  const [playing, setPlaying] = useState(false);

  const handleFailure = useCallback((message: string) => {
    setReady(false);
    setFailed(true);
    setStatus(message);
  }, []);
  const handleReady = useCallback(() => setReady(true), []);
  const handleSceneError = useCallback(
    (error: Error) => {
      console.error("Raspbot viewer:", error);
      handleFailure(rendererCreated.current ? loadErrorMessage : unavailableMessage);
    },
    [handleFailure],
  );
  const handleCanvasCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      rendererCreated.current = true;
      gl.domElement.setAttribute(
        "aria-label",
        "Raspbot 3D model. Drag to rotate; use the controls below to zoom and explode.",
      );
      gl.domElement.setAttribute("role", "img");
    },
    [],
  );

  return (
    <div>
      <div className={failed ? "hidden" : "h-model-stage w-full overflow-hidden"}>
        <SceneErrorBoundary onError={handleSceneError}>
          <Canvas
            frameloop="demand"
            dpr={[1, 1.5]}
            camera={{ fov: 40, near: 0.01, far: 100, position: [-3, 2, 3] }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            fallback={<CanvasFallback />}
            onCreated={handleCanvasCreated}
          >
            <Suspense fallback={null}>
              <RaspbotScene
                ref={scene}
                onStatus={setStatus}
                onReady={handleReady}
                onError={handleFailure}
                onAmountChange={setAmount}
                onPlayingChange={setPlaying}
              />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      </div>
      {failed && (
        <img
          src="/models/raspbot-wheels-preview.png"
          alt="Assembled Raspbot chassis, viewed from the front and side"
          className="h-model-stage w-full object-contain"
        />
      )}
      <div className="mx-auto max-w-copy space-y-5 px-5 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role={failed ? "alert" : "status"} className="text-xs text-muted">
            {status}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => scene.current?.play()}
            >
              Replay reveal
            </button>
            {playing && (
              <button type="button" className={button} onClick={() => scene.current?.stop()}>
                Stop animation
              </button>
            )}
          </div>
        </div>
        <details>
          <summary className="cursor-pointer text-xs text-muted hover:text-ink">
            Camera controls
          </summary>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => scene.current?.rotate(-Math.PI / 8)}
            >
              Rotate left
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => scene.current?.rotate(Math.PI / 8)}
            >
              Rotate right
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => scene.current?.zoom(0.8)}
            >
              Zoom in
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => scene.current?.zoom(1.25)}
            >
              Zoom out
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => scene.current?.reset()}
            >
              Reset view
            </button>
          </div>
        </details>
        <label className="block text-sm">
          <span className="flex justify-between gap-4">
            <span>Exploded view</span>
            <output>{amount}%</output>
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={amount}
            disabled={!ready || failed}
            className="mt-3 w-full accent-accent"
            onChange={(event) => {
              const value = Number(event.target.value);
              scene.current?.stop();
              setAmount(value);
              scene.current?.explode(value / 100);
            }}
          />
          <span className="mt-1 flex justify-between text-xs text-muted">
            <span>Assembled</span>
            <span>Exploded</span>
          </span>
        </label>
      </div>
    </div>
  );
}
