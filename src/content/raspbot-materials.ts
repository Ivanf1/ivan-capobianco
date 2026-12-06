import { Mesh, MeshStandardMaterial, type Object3D } from "three";

// Presentation finishes only: the source CAD materials and GLB remain unchanged.
export const raspbotFinishes = {
  // chassis: { color: "#465563", roughness: 0.62, metalness: 0.15 },
  chassis: { color: "#1b1b1b", roughness: 0.62, metalness: 0.15 },
  accent: { color: "#b96130", roughness: 0.48, metalness: 0.35 },
  board: { color: "#176451", roughness: 0.62, metalness: 0.1 },
  steel: { color: "#a5b2bd", roughness: 0.3, metalness: 0.85 },
  brass: { color: "#bd914b", roughness: 0.35, metalness: 0.8 },
  glass: { color: "#16383f", roughness: 0.2, metalness: 0.25 },
};

export function applyRaspbotMaterials(model: Object3D) {
  const originals = new Set<MeshStandardMaterial>();
  const replacements = new Map<string, MeshStandardMaterial>();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    let parent: Object3D | null = object;
    while (parent && !parent.userData.assembly) parent = parent.parent;
    const assembly = parent?.userData.assembly;
    const replace = (source: MeshStandardMaterial) => {
      const name = source.name;
      const finish = name.startsWith("EPX")
        ? assembly === "camera_mount"
          ? "accent"
          : "chassis"
        : name.includes("Steel") || name.includes("Aluminum")
          ? "steel"
          : name.includes("Brass")
            ? "brass"
            : name.includes("Acrylic")
              ? "glass"
              : assembly === "power_distribution_board" ||
                  name === "Opaque(0,0,255)" ||
                  name === "Opaque(0,255,0)"
                ? "board"
                : undefined;
      if (!finish) return source;
      originals.add(source);
      const key = `${source.uuid}:${finish}`;
      if (!replacements.has(key)) {
        const material = source.clone();
        const { color, roughness, metalness } = raspbotFinishes[finish];
        material.color.set(color);
        material.roughness = roughness;
        material.metalness = metalness;
        replacements.set(key, material);
      }
      return replacements.get(key)!;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(replace)
      : replace(object.material);
  });
  originals.forEach((material) => material.dispose());
}
