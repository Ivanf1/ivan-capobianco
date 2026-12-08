"""Run with Blender --background --factory-startup --python this-file -- source.fbx output.glb.

Creates a separate GLB; never writes the source FBX. Joins meshes per top-level
assembly without decimation, retaining material assignments and world transforms.
"""
import bpy
import json
import sys
from pathlib import Path
from mathutils import Matrix
from math import pi

arguments = sys.argv[sys.argv.index("--") + 1:]
source, destination = map(Path, arguments[:2])
if destination.exists():
    raise RuntimeError(f"Refusing to overwrite {destination}; choose a new output path.")
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.fbx(filepath=str(source))
roots = [obj for obj in bpy.context.scene.objects if obj.parent is None]
assert len(roots) == 1, "Expected one assembly root"
root = roots[0]
joint_audit = None
if len(arguments) == 3:
    sys.path.insert(0, str(Path(__file__).parent))
    from raspbot_joints import prepare
    joint_audit = prepare(root, Path(arguments[2]))
groups = list(root.children)
assert len(groups) == (61 if joint_audit is not None else 14), "Review changed assembly hierarchy before converting"
for obj in bpy.context.scene.objects:
    # Fusion instances may share mesh data across assemblies. Joining must not
    # mutate geometry that is still referenced by another assembly.
    if obj.type == "MESH":
        obj.data = obj.data.copy()
    obj.hide_set(False)
    obj.hide_viewport = False
    obj.hide_select = False
bpy.context.view_layer.update()

def bounds(objects):
    points = [obj.matrix_world @ vertex.co for obj in objects for vertex in obj.data.vertices]
    return [[min(p[i] for p in points) for i in range(3)],
            [max(p[i] for p in points) for i in range(3)]]

report = []
for group in groups:
    descendants = list(group.children_recursive)
    meshes = [obj for obj in descendants if obj.type == "MESH"]
    assert meshes, f"No meshes in {group.name}"
    before = bounds(meshes)
    triangles = sum(sum(len(p.vertices) - 2 for p in obj.data.polygons) for obj in meshes)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        # Detach before removing intermediate nodes. Keep assembled geometry fixed.
        matrix = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = matrix
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.context.view_layer.update()
    if len(meshes) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = group.name.replace(":1", "") + "_mesh"
    matrix = joined.matrix_world.copy()
    joined.parent = group
    joined.matrix_world = matrix
    bpy.context.view_layer.update()
    after = bounds([joined])
    assert max(abs(a-b) for aa, bb in zip(before, after) for a,b in zip(aa,bb)) < 0.00001, (group.name, before, after)
    # All surviving mesh geometry now belongs directly to the top-level group.
    for obj in list(group.children_recursive):
        if obj != joined:
            bpy.data.objects.remove(obj, do_unlink=True)
    group.name = group.get("assembly", group.name.replace(":1", ""))
    group["assembly"] = group.name
    report.append({"name": group.name, "sourceMeshes": len(meshes), "triangles": triangles,
                   "bounds": after, "materials": len(joined.data.materials)})

destination.parent.mkdir(parents=True, exist_ok=True)
root.matrix_world = Matrix.Rotation(-pi / 2, 4, "X") @ root.matrix_world
bpy.ops.export_scene.gltf(filepath=str(destination), export_format="GLB",
                          export_extras=True, export_animations=False,
                          export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=6)
destination.with_suffix(".report.json").write_text(json.dumps(report, indent=2))
if joint_audit is not None:
    destination.with_suffix(".joints-report.json").write_text(json.dumps(joint_audit, indent=2))
print("ASSEMBLY_REPORT", json.dumps(report))
print("OUTPUT_BYTES", destination.stat().st_size)
