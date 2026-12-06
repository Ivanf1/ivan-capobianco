import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { raspbotAssemblies } from "../content/raspbot-model";
import { applyRaspbotMaterials } from "../content/raspbot-materials";

type ViewerApi = {
  explode: (value: number) => void;
  reset: () => void;
  zoom: (factor: number) => void;
  rotate: (angle: number) => void;
  play: () => void;
  stop: () => void;
};

function disposeModel(model: THREE.Object3D) {
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => material.dispose());
  });
}

export default function ModelCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<ViewerApi | null>(null);
  const [status, setStatus] = useState("Loading model…");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [amount, setAmount] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = host.current!;
    let disposed = false;
    let frame = 0;
    let inView = false;
    let resetAnimationClock = false;
    const resetClock = () => {
      resetAnimationClock = true;
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!disposed) setPlaying(false);
    };
    const visibility = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        resetClock();
      },
      { threshold: 0.2 },
    );
    visibility.observe(element);
    let model: THREE.Object3D | undefined;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      setStatus(
        "3D rendering is unavailable in this browser. You can still read about Raspbot below.",
      );
      visibility.disconnect();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.setAttribute(
      "aria-label",
      "Raspbot 3D model. Drag to rotate; use the controls below to zoom and explode.",
    );
    renderer.domElement.setAttribute("role", "img");
    element.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = false;
    // Let wheel scrolling continue down the project page. Zoom buttons work on all devices.
    controls.enableZoom = false;
    controls.addEventListener("start", stop);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room);
    scene.environment = environment.texture;
    room.dispose();
    pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x72685a, 1.3));
    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(-3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xce8b64, 1.5);
    rim.position.set(3, 2, -4);
    scene.add(rim);
    const wrapper = new THREE.Group();
    scene.add(wrapper);
    const render = () => {
      if (!disposed) renderer.render(scene, camera);
    };
    controls.addEventListener("change", render);
    const fit = () => {
      if (!model) return;
      const box = new THREE.Box3().setFromObject(wrapper);
      const center = box.getCenter(new THREE.Vector3());
      const direction = camera.position.clone().sub(controls.target).normalize();
      if (direction.lengthSq() === 0) direction.set(-1.5, 1, 1.5).normalize();
      const vertical = THREE.MathUtils.degToRad(camera.fov / 2);
      const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
      const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize();
      const up = new THREE.Vector3().crossVectors(direction, right).normalize();
      let distance = 0;
      // Fit the individual parts, not the empty corners of one huge exploded box.
      wrapper.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
        const bounds = object.geometry.boundingBox!;
        for (const x of [bounds.min.x, bounds.max.x])
          for (const y of [bounds.min.y, bounds.max.y])
            for (const z of [bounds.min.z, bounds.max.z]) {
              const corner = new THREE.Vector3(x, y, z)
                .applyMatrix4(object.matrixWorld)
                .sub(center);
              const depth = corner.dot(direction);
              distance = Math.max(
                distance,
                depth + Math.abs(corner.dot(right)) / Math.tan(horizontal),
                depth + Math.abs(corner.dot(up)) / Math.tan(vertical),
              );
            }
      });
      controls.target.copy(center);
      camera.position.copy(center).addScaledVector(direction, distance * 1.06);
      controls.update();
      render();
    };
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fit();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    // Three.js bundles its decoder URLs locally through Vite; no external CDN.
    const decoder = new DRACOLoader();
    decoder.setWorkerLimit(2);
    const loader = new GLTFLoader().setDRACOLoader(decoder);
    const abort = new AbortController();
    const load = async () => {
      try {
        const response = await fetch("/models/raspbot.glb", { signal: abort.signal });
        if (!response.ok) throw new Error(`Model request failed: ${response.status}`);
        const buffer = await response.arrayBuffer();
        if (disposed) return;
        setStatus("Preparing assemblies…");
        const gltf = await loader.parseAsync(buffer, "/models/");
        if (disposed) {
          disposeModel(gltf.scene);
          return;
        }
        model = gltf.scene;
        applyRaspbotMaterials(model);
        wrapper.add(model);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const scale = 2 / Math.max(size.x, size.y, size.z);
        wrapper.scale.setScalar(scale);
        wrapper.position.copy(bounds.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
        wrapper.updateMatrixWorld(true);
        const parts: { object: THREE.Object3D; origin: THREE.Vector3; delta: THREE.Vector3 }[] = [];
        model.traverse((object) => {
          const definition = raspbotAssemblies[object.userData.assembly];
          if (!definition || !object.parent) return;
          const origin = object.position.clone();
          const destination = object
            .getWorldPosition(new THREE.Vector3())
            .add(new THREE.Vector3(...definition.offset));
          const delta = object.parent.worldToLocal(destination).sub(origin);
          parts.push({ object, origin, delta });
        });
        if (parts.length !== Object.keys(raspbotAssemblies).length)
          throw new Error("Assembly hierarchy does not match explosion configuration");
        const explode = (value: number) => {
          parts.forEach(({ object, origin, delta }) =>
            object.position.copy(origin).addScaledVector(delta, value),
          );
          wrapper.updateMatrixWorld(true);
          fit();
        };
        const reset = () => {
          stop();
          camera.position.set(-3, 2, 3);
          controls.target.set(0, 0, 0);
          explode(0);
          setAmount(0);
        };
        const play = () => {
          reset();
          if (motion.matches) {
            explode(1);
            setAmount(100);
            return;
          }
          setPlaying(true);
          let elapsed = 0;
          let previous: number | undefined;
          const startOrbit = new THREE.Spherical().setFromVector3(
            camera.position.clone().sub(controls.target),
          );
          const orbit = startOrbit.clone();
          const tick = (now: number) => {
            if (disposed) return;
            const delta = previous === undefined || resetAnimationClock ? 0 : now - previous;
            resetAnimationClock = false;
            previous = now;
            if (!inView || document.hidden) {
              previous = undefined;
              frame = requestAnimationFrame(tick);
              return;
            }
            elapsed += delta;
            // Hold assembled for 0.9s, then reveal over 3.6s. One finite sequence.
            const t = THREE.MathUtils.clamp((elapsed - 900) / 3600, 0, 1);
            const eased = t * t * t * (t * (t * 6 - 15) + 10);
            // Same direction as Rotate left, with a higher viewpoint revealing the electronics.
            orbit.theta = startOrbit.theta + eased * 0.28;
            orbit.phi = startOrbit.phi + eased * 0.24;
            camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(orbit));
            explode(eased);
            setAmount(Math.round(eased * 100));
            if (t < 1) frame = requestAnimationFrame(tick);
            else {
              frame = 0;
              setPlaying(false);
            }
          };
          frame = requestAnimationFrame(tick);
        };
        api.current = {
          play,
          stop,
          explode: (value) => {
            stop();
            explode(value);
          },
          reset,
          rotate: (angle) => {
            stop();
            const offset = camera.position
              .clone()
              .sub(controls.target)
              .applyAxisAngle(camera.up, angle);
            camera.position.copy(controls.target).add(offset);
            controls.update();
            render();
          },
          zoom: (factor) => {
            stop();
            const offset = camera.position.clone().sub(controls.target);
            const distance = THREE.MathUtils.clamp(offset.length() * factor, 0.5, 30);
            camera.position.copy(controls.target).add(offset.setLength(distance));
            controls.update();
            render();
          },
        };
        reset();
        setReady(true);
        setStatus("Drag to explore · Scroll to continue");
        if (!motion.matches) play();
      } catch (error) {
        if (disposed) return;
        console.error("Raspbot viewer:", error);
        setFailed(true);
        setStatus(
          "The model could not be loaded. Reload the page to try again, or continue reading below.",
        );
      }
    };
    void load();
    const contextLost = (event: Event) => {
      event.preventDefault();
      stop();
      setReady(false);
      setFailed(true);
      setStatus("3D rendering was interrupted. Reload the page to restore it.");
    };
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    const motionChanged = () => {
      if (motion.matches) api.current?.reset();
    };
    motion.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", resetClock);
    return () => {
      disposed = true;
      stop();
      visibility.disconnect();
      abort.abort();
      api.current = null;
      motion.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", resetClock);
      observer.disconnect();
      controls.dispose();
      decoder.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      if (model) disposeModel(model);
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  const button =
    "rounded border border-border px-3 py-2 text-sm hover:border-accent disabled:opacity-40";
  return (
    <div>
      <div className="relative">
        <div ref={host} className={failed ? "hidden" : "h-model-stage w-full overflow-hidden"} />
        {failed && (
          <img
            src="/models/raspbot-preview.png"
            alt="Assembled Raspbot chassis, viewed from the front and side"
            className="h-model-stage w-full object-contain"
          />
        )}
      </div>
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
              onClick={() => api.current?.play()}
            >
              Replay reveal
            </button>
            {playing && (
              <button type="button" className={button} onClick={() => api.current?.stop()}>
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
              onClick={() => api.current?.rotate(-Math.PI / 8)}
            >
              Rotate left
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => api.current?.rotate(Math.PI / 8)}
            >
              Rotate right
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => api.current?.zoom(0.8)}
            >
              Zoom in
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => api.current?.zoom(1.25)}
            >
              Zoom out
            </button>
            <button
              type="button"
              className={button}
              disabled={!ready || failed}
              onClick={() => api.current?.reset()}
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
              setAmount(value);
              api.current?.explode(value / 100);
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
