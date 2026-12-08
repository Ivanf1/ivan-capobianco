"""Run inside Fusion with the complete Raspbot design active. Read-only export."""
import json
import traceback
from pathlib import Path

import adsk.core
import adsk.fusion


def items(collection):
    """Support both Fusion count/item collections and iterable API vectors."""
    count = getattr(collection, "count", None)
    item = getattr(collection, "item", None)
    if isinstance(count, int) and callable(item):
        return [item(i) for i in range(count)]
    # JointVector and AsBuiltJointVector expose Python sequence iteration,
    # rather than the count/item interface used by allOccurrences.
    return list(collection)


def occurrence_path(occurrence):
    return occurrence.fullPathName if occurrence else None


def run(context):
    app = adsk.core.Application.get()
    ui = app.userInterface
    try:
        design = adsk.fusion.Design.cast(app.activeProduct)
        if not design:
            ui.messageBox("Open the complete Raspbot design in the Design workspace first.")
            return
        root = design.rootComponent
        warnings = []

        def optional(obj, attribute, convert=lambda value: value):
            try:
                value = getattr(obj, attribute)
                return convert(value) if value is not None else None
            except Exception as error:
                warnings.append(f"{obj.name if hasattr(obj, 'name') else obj.objectType}.{attribute}: {error}")
                return None

        occurrences = [{
            "path": occurrence.fullPathName,
            "name": occurrence.name,
            "component": occurrence.component.name,
            "transform": list(occurrence.transform2.asArray()),
        } for occurrence in items(root.allOccurrences)]
        joints = []
        for kind, collection in (("joint", root.allJoints), ("asBuiltJoint", root.allAsBuiltJoints)):
            for joint in items(collection):
                record = {
                    "name": joint.name,
                    "kind": kind,
                    "occurrenceOne": occurrence_path(joint.occurrenceOne),
                    "occurrenceTwo": occurrence_path(joint.occurrenceTwo),
                    "suppressed": joint.isSuppressed,
                    "motionType": joint.jointMotion.objectType,
                }
                for attribute in (("geometryOneTransform", "geometryTwoTransform") if kind == "joint" else ("transform",)):
                    record[attribute] = optional(joint, attribute, lambda matrix: list(matrix.asArray()))
                if "Revolute" in joint.jointMotion.objectType:
                    record["rotationAxisVector"] = optional(joint.jointMotion, "rotationAxisVector", lambda vector: list(vector.asArray()))
                joints.append(record)

        payload = {
            "schemaVersion": 1,
            "document": app.activeDocument.name,
            "rootComponent": root.name,
            "units": "Fusion internal units: centimeters; angles in radians",
            "coordinateSystem": "Fusion API assembly context; not FBX/glTF coordinates",
            "occurrences": occurrences,
            "joints": joints,
            "warnings": warnings,
        }
        dialog = ui.createFileDialog()
        dialog.title = "Export Raspbot joint metadata"
        dialog.filter = "JSON files (*.json)"
        dialog.initialFilename = "raspbot_wheels.joints.json"
        if dialog.showSave() != adsk.core.DialogResults.DialogOK:
            return
        destination = Path(dialog.filename)
        # Never silently replace a previous export.
        with destination.open("x", encoding="utf-8") as output:
            json.dump(payload, output, indent=2)
        ui.messageBox(f"Exported {len(joints)} joints and {len(occurrences)} occurrences.\n"
                      f"Warnings: {len(warnings)} (included in JSON).\n{destination}\n\nDesign unchanged.")
    except Exception:
        ui.messageBox("Export failed; the design was not modified.\n" + traceback.format_exc())
