import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function SceneEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const environment = generator.fromScene(room).texture;
    scene.environment = environment;
    room.dispose();
    generator.dispose();
    invalidate();

    return () => {
      if (scene.environment === environment) scene.environment = null;
      environment.dispose();
    };
  }, [gl, scene, invalidate]);

  return (
    <>
      <hemisphereLight args={[0xffffff, 0x72685a, 1.3]} />
      <directionalLight color={0xffffff} intensity={2.5} position={[-3, 5, 4]} />
      <directionalLight color={0xce8b64} intensity={1.5} position={[3, 2, -4]} />
    </>
  );
}

export default function RaspbotEnvironment({
  onError,
}: {
  onError: (message: string) => void;
}) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onError("3D rendering was interrupted. Reload the page to restore it.");
    };
    gl.domElement.addEventListener("webglcontextlost", handleContextLost);
    return () => gl.domElement.removeEventListener("webglcontextlost", handleContextLost);
  }, [gl, onError]);

  return <SceneEnvironment />;
}
