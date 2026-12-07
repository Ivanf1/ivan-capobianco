import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { useThree } from "@react-three/fiber";
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ComponentRef,
} from "react";
import * as THREE from "three";
import RaspbotEnvironment from "./RaspbotEnvironment";
import { useRaspbotControls, type RaspbotSceneApi } from "./useRaspbotControls";
import { useRaspbotModel, type AssemblyPart } from "./useRaspbotModel";

export type { RaspbotSceneApi } from "./useRaspbotControls";

type RaspbotSceneProps = {
  onStatus: (status: string) => void;
  onReady: () => void;
  onError: (message: string) => void;
  onAmountChange: (amount: number) => void;
  onPlayingChange: (playing: boolean) => void;
};

const RaspbotScene = forwardRef<RaspbotSceneApi, RaspbotSceneProps>(function RaspbotScene(
  { onStatus, onReady, onError, onAmountChange, onPlayingChange },
  forwardedRef,
) {
  const wrapper = useRef<THREE.Group>(null);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const parts = useRef<AssemblyPart[]>([]);
  const invalidate = useThree((state) => state.invalidate);

  const viewer = useRaspbotControls({
    wrapper,
    controls,
    parts,
    onAmountChange,
    onPlayingChange,
  });
  const model = useRaspbotModel({
    wrapper,
    parts,
    fitCamera: viewer.fitCamera,
    play: viewer.play,
    motionPreference: viewer.motionPreference,
    onStatus,
    onReady,
  });

  useImperativeHandle(
    forwardedRef,
    () => ({
      explode: viewer.explode,
      reset: viewer.reset,
      zoom: viewer.zoom,
      rotate: viewer.rotate,
      play: viewer.play,
      stop: viewer.stop,
    }),
    [viewer.explode, viewer.play, viewer.reset, viewer.rotate, viewer.stop, viewer.zoom],
  );

  return (
    <>
      <RaspbotEnvironment onError={onError} />
      <group ref={wrapper}>
        <primitive object={model} dispose={null} />
      </group>
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableDamping={false}
        enableZoom={false}
        onChange={() => invalidate()}
        onStart={viewer.stop}
      />
    </>
  );
});

export default RaspbotScene;
