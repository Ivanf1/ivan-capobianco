import { Mesh, MeshStandardMaterial, type Object3D } from "three";

// Presentation finishes only: the source CAD materials and GLB remain unchanged.
export const raspbotFinishes = {
  chassis: { color: "#1b1b1b", roughness: 0.62, metalness: 0.15 },
  accent: { color: "#b96130", roughness: 0.48, metalness: 0.35 },
  board: { color: "#176451", roughness: 0.62, metalness: 0.1 },
  steel: { color: "#a5b2bd", roughness: 0.3, metalness: 0.85 },
  brass: { color: "#bd914b", roughness: 0.35, metalness: 0.8 },
  glass: { color: "#16383f", roughness: 0.2, metalness: 0.25 },
};

type FinishName = keyof typeof raspbotFinishes;

const boardMaterialNames = new Set(["Opaque(0,0,255)", "Opaque(0,255,0)"]);

function getAssembly(object: Object3D) {
  for (let parent: Object3D | null = object; parent; parent = parent.parent) {
    if (typeof parent.userData.assembly === "string") return parent.userData.assembly;
  }
}

function getFinish(material: MeshStandardMaterial, assembly?: string): FinishName | undefined {
  const name = material.name;

  if (name.startsWith("EPX")) return assembly === "camera_mount" ? "accent" : "chassis";
  if (name.includes("Steel") || name.includes("Aluminum")) return "steel";
  if (name.includes("Brass")) return "brass";
  if (name.includes("Acrylic")) return "glass";
  if (assembly === "power_distribution_board" || boardMaterialNames.has(name)) return "board";
}

export function applyRaspbotMaterials(model: Object3D) {
  const originals = new Set<MeshStandardMaterial>();
  const replacements = new Map<string, MeshStandardMaterial>();

  const replaceMaterial = (source: MeshStandardMaterial, assembly?: string) => {
    const finish = getFinish(source, assembly);
    if (!finish) return source;

    originals.add(source);
    const key = `${source.uuid}:${finish}`;
    let replacement = replacements.get(key);
    if (!replacement) {
      replacement = source.clone();
      const { color, roughness, metalness } = raspbotFinishes[finish];
      replacement.color.set(color);
      replacement.roughness = roughness;
      replacement.metalness = metalness;
      replacements.set(key, replacement);
    }
    return replacement;
  };

  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const assembly = getAssembly(object);
    object.material = Array.isArray(object.material)
      ? object.material.map((material) => replaceMaterial(material, assembly))
      : replaceMaterial(object.material, assembly);
  });

  originals.forEach((material) => material.dispose());
}
