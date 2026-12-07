import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, type ComponentRef } from "react";
import * as THREE from "three";
import type { AssemblyPart } from "./useRaspbotModel";

const revealPauseMs = 900; // How long the assembled model waits before moving.
const revealDurationMs = 3600; // How long the reveal takes to finish.
const revealCameraTurnRadians = 0.28; // Horizontal camera orbit during the reveal, in radians.
const revealCameraTiltRadians = 0.24; // Vertical camera orbit during the reveal, in radians.

type MutableRef<T> = { current: T };

type AnimationState = {
  playing: boolean;
  inView: boolean;
  resetClock: boolean;
  elapsed: number;
  startOrbit: THREE.Spherical | null;
  lastAmount: number;
};

type UseRaspbotControlsOptions = {
  wrapper: MutableRef<THREE.Group | null>;
  controls: MutableRef<ComponentRef<typeof OrbitControls> | null>;
  parts: MutableRef<AssemblyPart[]>;
  onAmountChange: (amount: number) => void;
  onPlayingChange: (playing: boolean) => void;
};

export type RaspbotSceneApi = {
  explode: (value: number) => void;
  reset: () => void;
  zoom: (factor: number) => void;
  rotate: (angle: number) => void;
  play: () => void;
  stop: () => void;
};

export function useRaspbotControls({
  wrapper,
  controls,
  parts,
  onAmountChange,
  onPlayingChange,
}: UseRaspbotControlsOptions) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const motionPreference = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  const timeline = useRef<AnimationState>({
    playing: false,
    inView: false,
    resetClock: true,
    elapsed: 0,
    startOrbit: null,
    lastAmount: 0,
  });

  const stop = useCallback(() => {
    timeline.current.playing = false;
    onPlayingChange(false);
    invalidate();
  }, [invalidate, onPlayingChange]);

  const fitCamera = useCallback(() => {
    const group = wrapper.current;
    if (!group || !parts.current.length || !(camera instanceof THREE.PerspectiveCamera)) return;

    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    const target = controls.current?.target ?? new THREE.Vector3();
    const direction = camera.position.clone().sub(target).normalize();
    if (direction.lengthSq() === 0) direction.set(-1.5, 1, 1.5).normalize();
    const vertical = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
    const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize();
    const up = new THREE.Vector3().crossVectors(direction, right).normalize();
    let distance = 0;

    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
      const bounds = object.geometry.boundingBox!;
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z]) {
            const corner = new THREE.Vector3(x, y, z).applyMatrix4(object.matrixWorld).sub(center);
            const depth = corner.dot(direction);
            distance = Math.max(
              distance,
              depth + Math.abs(corner.dot(right)) / Math.tan(horizontal),
              depth + Math.abs(corner.dot(up)) / Math.tan(vertical),
            );
          }
    });

    if (controls.current) controls.current.target.copy(center);
    camera.position.copy(center).addScaledVector(direction, distance * 1.06);
    controls.current?.update();
    invalidate();
  }, [camera, controls, invalidate, parts, wrapper]);

  const explode = useCallback(
    (value: number) => {
      for (const { object, origin, delta } of parts.current) {
        object.position.copy(origin).addScaledVector(delta, value);
      }
      wrapper.current?.updateMatrixWorld(true);
      fitCamera();
    },
    [fitCamera, parts, wrapper],
  );

  const reset = useCallback(() => {
    stop();
    camera.position.set(-3, 2, 3);
    if (controls.current) controls.current.target.set(0, 0, 0);
    explode(0);
    onAmountChange(0);
  }, [camera, controls, explode, onAmountChange, stop]);

  const play = useCallback(() => {
    reset();
    if (motionPreference.matches) {
      explode(1);
      onAmountChange(100);
      return;
    }

    timeline.current.playing = true;
    timeline.current.elapsed = 0;
    timeline.current.resetClock = true;
    timeline.current.lastAmount = 0;
    const target = controls.current?.target ?? new THREE.Vector3();
    timeline.current.startOrbit = new THREE.Spherical().setFromVector3(
      camera.position.clone().sub(target),
    );
    onPlayingChange(true);
    invalidate();
  }, [
    camera,
    controls,
    explode,
    invalidate,
    motionPreference,
    onAmountChange,
    onPlayingChange,
    reset,
  ]);

  const rotate = useCallback(
    (angle: number) => {
      stop();
      const target = controls.current?.target ?? new THREE.Vector3();
      const offset = camera.position.clone().sub(target).applyAxisAngle(camera.up, angle);
      camera.position.copy(target).add(offset);
      controls.current?.update();
      invalidate();
    },
    [camera, controls, invalidate, stop],
  );

  const zoom = useCallback(
    (factor: number) => {
      stop();
      const target = controls.current?.target ?? new THREE.Vector3();
      const offset = camera.position.clone().sub(target);
      const distance = THREE.MathUtils.clamp(offset.length() * factor, 0.5, 30);
      camera.position.copy(target).add(offset.setLength(distance));
      controls.current?.update();
      invalidate();
    },
    [camera, controls, invalidate, stop],
  );

  useEffect(() => {
    if (parts.current.length) fitCamera();
  }, [fitCamera, parts, size.width, size.height]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        timeline.current.inView = entry.isIntersecting;
        timeline.current.resetClock = true;
        if (entry.isIntersecting) invalidate();
      },
      { threshold: 0.2 },
    );
    observer.observe(gl.domElement);
    const onVisibilityChange = () => {
      timeline.current.resetClock = true;
      if (!document.hidden) invalidate();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [gl, invalidate]);

  useEffect(() => {
    const onMotionPreferenceChange = () => {
      if (motionPreference.matches) reset();
    };
    motionPreference.addEventListener("change", onMotionPreferenceChange);
    return () => motionPreference.removeEventListener("change", onMotionPreferenceChange);
  }, [motionPreference, reset]);

  useFrame((_, delta) => {
    const state = timeline.current;
    if (!state.playing) return;
    if (!state.inView || document.hidden) {
      state.resetClock = true;
      return;
    }
    if (state.resetClock) {
      state.resetClock = false;
      invalidate();
      return;
    }

    state.elapsed += delta * 1000;
    const t = THREE.MathUtils.clamp(
      (state.elapsed - revealPauseMs) / revealDurationMs,
      0,
      1,
    );
    // Smootherstep eases the reveal in and out; replace this curve to change the animation feel.
    const eased = t * t * t * (t * (t * 6 - 15) + 10);
    const target = controls.current?.target ?? new THREE.Vector3();
    const startOrbit = state.startOrbit;
    if (!startOrbit) return;
    const orbit = startOrbit.clone();
    orbit.theta = startOrbit.theta + eased * revealCameraTurnRadians;
    orbit.phi = startOrbit.phi + eased * revealCameraTiltRadians;
    camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(orbit));
    explode(eased);

    const amount = Math.round(eased * 100);
    if (amount !== state.lastAmount) {
      state.lastAmount = amount;
      onAmountChange(amount);
    }
    if (t < 1) {
      invalidate();
    } else {
      state.playing = false;
      onPlayingChange(false);
    }
  });

  return { fitCamera, motionPreference, explode, reset, zoom, rotate, play, stop };
}
