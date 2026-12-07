import { useLoader } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { raspbotAssemblies } from "../../content/raspbot-model";
import { applyRaspbotMaterials } from "../../content/raspbot-materials";

const modelUrl = "/models/raspbot.glb";
const dracoLoader = new DRACOLoader();
dracoLoader.setWorkerLimit(2);

export type AssemblyPart = {
  object: THREE.Object3D;
  origin: THREE.Vector3;
  delta: THREE.Vector3;
};

type MutableRef<T> = { current: T };

type UseRaspbotModelOptions = {
  wrapper: MutableRef<THREE.Group | null>;
  parts: MutableRef<AssemblyPart[]>;
  fitCamera: () => void;
  play: () => void;
  motionPreference: MediaQueryList;
  onStatus: (status: string) => void;
  onReady: () => void;
};

function configureLoader(loader: GLTFLoader) {
  loader.setDRACOLoader(dracoLoader);
}

function cloneModel(source: THREE.Object3D) {
  const model = source.clone(true);
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.material = Array.isArray(object.material)
      ? object.material.map((material) => material.clone())
      : object.material.clone();
  });
  applyRaspbotMaterials(model);
  return model;
}

function disposeModelMaterials(model: THREE.Object3D) {
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => material.dispose());
  });
}

export function useRaspbotModel({
  wrapper,
  parts,
  fitCamera,
  play,
  motionPreference,
  onStatus,
  onReady,
}: UseRaspbotModelOptions) {
  const gltf = useLoader(GLTFLoader, modelUrl, configureLoader);
  const model = useMemo(() => cloneModel(gltf.scene), [gltf.scene]);

  useLayoutEffect(() => {
    const group = wrapper.current;
    if (!group) return;
    onStatus("Preparing assemblies…");

    const bounds = new THREE.Box3().setFromObject(model);
    const modelSize = bounds.getSize(new THREE.Vector3());
    const scale = 2 / Math.max(modelSize.x, modelSize.y, modelSize.z);
    group.scale.setScalar(scale);
    group.position.copy(bounds.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
    group.updateMatrixWorld(true);

    const modelParts: AssemblyPart[] = [];
    model.traverse((object) => {
      const definition = raspbotAssemblies[object.userData.assembly];
      if (!definition || !object.parent) return;
      const origin = object.position.clone();
      const destination = object
        .getWorldPosition(new THREE.Vector3())
        .add(new THREE.Vector3(...definition.offset));
      const delta = object.parent.worldToLocal(destination).sub(origin);
      modelParts.push({ object, origin, delta });
    });
    if (modelParts.length !== Object.keys(raspbotAssemblies).length)
      throw new Error("Assembly hierarchy does not match explosion configuration");
    parts.current = modelParts;

    fitCamera();
    onReady();
    onStatus("Drag to explore · Scroll to continue");
    if (!motionPreference.matches) play();

    return () => {
      disposeModelMaterials(model);
      parts.current = [];
    };
  }, [fitCamera, model, motionPreference, onReady, onStatus, parts, play, wrapper]);

  return model;
}
