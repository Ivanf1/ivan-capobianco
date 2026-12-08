"""Joint-driven FBX preparation, imported by prepare-raspbot.py inside Blender."""
import json
import re
from mathutils import Matrix, Vector


def canonical(name):
    return re.sub(r" v\d+(?=:)", "", name)


def prepare(root, metadata_path):
    data = json.loads(metadata_path.read_text())
    assert not data["warnings"], "Review joint export warnings before conversion"
    occurrences = {o["path"]: o for o in data["occurrences"]}
    owners = {}
    frames = {}
    for joint in data["joints"]:
        if joint["suppressed"]:
            continue
        for side, other in (("One", "Two"), ("Two", "One")):
            path = joint["occurrence" + side] or ""
            if not path.startswith("screws:1+"):
                continue
            owner = joint["occurrence" + other]
            assert owner and not owner.startswith("screws:1+"), (path, owner)
            owner = owner.split("+")[0]
            assert path not in owners or owners[path] == owner, f"Ambiguous ownership: {path}"
            owners[path] = owner
            frames[path] = joint["geometry" + side + "Transform"]

    # Fusion centimeters/Z-up -> imported Blender meters/negative-Y-up.
    basis = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
    top = {canonical(o.name): o for o in root.children}
    assert len(top) == 28, "Review changed top-level assembly hierarchy"
    for path, obj in top.items():
        m = occurrences[path]["transform"]
        expected = basis @ Vector((m[3], m[7], m[11])) * 0.01
        assert (obj.matrix_world.translation - expected).length < 0.00001, f"FBX/JSON pose mismatch: {path}"

    screw_container = top.pop("screws:1")
    screws = list(screw_container.children[0].children)
    assert len(screws) == len(owners) == 34, "Every shared screw must have exactly one owner"
    used = set()
    audit = []
    for obj in screws:
        matches = []
        for path in owners:
            m = occurrences[path]["transform"]
            expected = basis @ Vector((m[3], m[7], m[11])) * 0.01
            rotation = basis @ Matrix([m[i:i+4][:3] for i in (0, 4, 8)])
            actual_rotation = obj.matrix_world.to_3x3().normalized()
            error = max(abs(rotation[i][j] - actual_rotation[i][j]) for i in range(3) for j in range(3))
            if (obj.matrix_world.translation - expected).length < 0.00001 and error < 0.0001:
                matches.append(path)
        assert len(matches) == 1, f"Screw identity is not unique: {obj.name}: {matches}"
        path = matches[0]
        assert path not in used, f"Duplicate screw match: {path}"
        used.add(path)
        frame = frames[path]
        axis = (basis @ Vector((frame[2], frame[6], frame[10]))).normalized()
        origin = basis @ Vector((frame[3], frame[7], frame[11])) * 0.01
        vertices = [mesh.matrix_world @ v.co for mesh in obj.children_recursive if mesh.type == "MESH" for v in mesh.data.vertices]
        projections = [(v-origin).dot(axis) for v in vertices]
        low, high = min(projections), max(projections)
        span = high-low
        # The screw head is wider than its shank. Measure each end to choose
        # the outward extraction sign, rather than assuming a joint-axis sign.
        radii = [((v-origin) - axis*t).length for v,t in zip(vertices, projections)]
        low_radius = max(r for r,t in zip(radii,projections) if t < low + span*0.25)
        high_radius = max(r for r,t in zip(radii,projections) if t > high - span*0.25)
        assert max(low_radius, high_radius) > min(low_radius, high_radius)*1.15, f"Review screw head direction: {path}"
        if low_radius > high_radius:
            axis.negate()
        # Existing export orientation + glTF Y-up conversion maps Blender XYZ
        # to viewer (X, -Y, -Z).
        direction = [axis.x, -axis.y, -axis.z]
        owner_name = owners[path].removesuffix(":1")
        obj["fastenerOwner"] = owner_name
        obj["extractionDirection"] = direction
        obj["fusionPath"] = path
        world = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_world = world
        obj.name = f"fastener_{len(audit)+1:02d}"
        audit.append({"name": obj.name, "fusionPath": path, "owner": owner_name, "direction": direction})

    import bpy
    for obj in list(screw_container.children_recursive):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.objects.remove(screw_container, do_unlink=True)
    for path, obj in top.items():
        obj["assembly"] = path.removesuffix(":1") if path.count(":") == 1 and path.endswith(":1") and not path.startswith(("motor:", "mecanum_")) else path.replace(":", "_")
    return audit
