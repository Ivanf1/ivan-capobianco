# Raspbot model workflow

## Current wheel model

The served asset is `public/models/raspbot-wheels.glb` (~6.6 MiB): 27 main assemblies plus 34 independently movable shared screws. The old chassis-only GLB is retained. The successful Fusion export contains 259 occurrences, 92 joints, and no warnings.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python-exit-code 1 --python scripts/prepare-raspbot.py -- ../fusion/raspbot_wheels.fbx public/models/raspbot-wheels.glb ../fusion/raspbot_wheels.joints.json
```

Choose a new output filename for subsequent rebuilds. [raspbot_joints.py](./raspbot_joints.py) matches shared screw identities by exported translation AND rotation because FBX truncates long names. Ownership comes exclusively from joint endpoints, never nearest-part guesses. Ambiguous identities, conflicting owners, missing joints, and mismatched top-level positions stop conversion. Headward extraction is measured by comparing the radial extent of both ends along the joint axis; insufficient head/shank contrast also stops conversion. Existing bounds-preservation checks still apply.

The generated `.joints-report.json` records each shared screw's source path, owner, and extraction direction. `.report.json` records assembly bounds and geometry counts. [raspbot-model.ts](../src/components/raspbot/raspbot-model.ts) configures independent motors, adapters and wheels. Each screw follows its owner's offset plus `raspbotFastenerExtraction` along its measured headward direction; both are multiplied by the global explosion scale. Internally embedded fasteners without separate joint assignments remain part of their existing subassembly. Wheel-spin animation is not enabled.

## Exporting joint metadata from Fusion

The new `../fusion/raspbot_wheels.fbx` contains 28 top-level assemblies, but no joint records. Its 34 shared screws must not be assigned by proximity. The matching `.f3z` contains the main design and linked components, with joint records in native binary streams. Use Fusion's API to export resolved occurrence paths rather than decoding those streams heuristically.

1. Open the complete updated Raspbot assembly in Fusion's Design workspace.
2. Open **Utilities → Scripts and Add-Ins → Scripts** and add the existing script folder `scripts/ExportRaspbotJoints` (the plus/add control).
3. Select **ExportRaspbotJoints**, then **Run**.
4. Save as `raspbot_wheels.joints.json` beside the FBX. Choose a new filename if one already exists; the script refuses overwrites.

The script only reads the active design and writes the selected JSON file. It exports standard/as-built joint endpoints, occurrence transforms, joint frames where available, and revolute axes. Optional-property failures are recorded in `warnings`; missing data must be reviewed, not guessed. Units remain Fusion centimeters and radians; coordinate conversion must be explicit. The exporter has been successfully run in Fusion.

The conversion described above implements the joint-based ownership and separate drive components. A joint axis alone does not establish which direction points toward a screw head, so geometry determines that sign.

## Legacy chassis outputs (retained for rollback)

- `public/models/raspbot.glb`: Draco-compressed web model (~3.1 MiB).
- `public/models/raspbot-preview.png`: screenshot of the assembled viewer; also used when WebGL/loading fails.
- `public/models/raspbot.report.json`: source mesh counts, triangle counts, materials, and pre-orientation assembly bounds in meters.

The original `/Users/ivan/Downloads/chassis.fbx` is not modified. The conversion retains 14 named assembly nodes and joins their 3,119 meshes into 14 Blender meshes. glTF splits these by material into rendering primitives; it does not mean only 14 draw calls. No decimation was applied: the ~867k triangles remain, with Draco quantization/compression for download size. Further geometry simplification is a separate visual-quality decision.

## Legacy chassis rebuild

Run Blender in a separate background process (not inside a working Blender session):

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python-exit-code 1 --python scripts/prepare-raspbot.py -- /Users/ivan/Downloads/chassis.fbx /absolute/path/to/new-output.glb
```

The script refuses to overwrite an existing output. It isolates shared mesh data, keeps world-space geometry fixed while joining, and checks each assembly's vertex bounds before/after within 0.00001m. It then rotates the imported negative-Y-up model upright and exports Y-up glTF. It also retains the source material assignments; this does not guarantee all Fusion appearance shaders translate identically.

Inspect the new output before replacing the served model. Never merge across independently movable assemblies. If the number or names of assemblies change, update conversion assertions and the configuration together.

## Viewer

[RaspbotViewer](../src/components/RaspbotViewer.tsx) automatically loads the React controls in [ModelCanvas](../src/components/ModelCanvas.tsx) on the Raspbot page. `ModelCanvas` owns accessible controls and UI state; [RaspbotScene](../src/components/raspbot/RaspbotScene.tsx) composes the robot-specific scene from `RaspbotEnvironment`, [useRaspbotModel](../src/components/raspbot/useRaspbotModel.ts), and [useRaspbotControls](../src/components/raspbot/useRaspbotControls.ts). The model hook loads and prepares assembly data, while the controls hook owns camera behavior and the cinematic timeline. The viewer is the primary centered hero, ahead of project metadata and prose. Three.js and its Draco decoder assets are bundled by Vite; no third-party model hosting or decoder CDN is used. Other project pages do not load the 3D module.

The model is normalized to a longest dimension of two viewer units. [raspbot-model.ts](../src/content/raspbot-model.ts) specifies each group's explosion offset in those units: X horizontal, Y up, Z depth. `raspbotExplosionScale` multiplies all offsets (currently 0.25); lower it for a tighter exploded view, or tune an individual tuple for one assembly. These are illustrative presentation offsets, not a physical disassembly sequence. The viewer converts world offsets into the group's parent space and always derives positions from the original assembled transforms, avoiding drift. Slider changes refit the camera using individual mesh bounds, avoiding excess empty space around an exploded global bounding box. Reset restores both camera and assembly positions.

The borderless stage extends across the center column beyond its text padding. It inherits the page background and uses `h-model-stage` (76svh, bounded between 28rem and 56rem). Metadata follows the viewer; camera controls are tucked into a disclosure below it. A subtle warm rim light and slow camera drift provide the cinematic treatment without a dashboard-style frame.

The cinematic introduction holds assembled for 900ms, then eases to exploded over 3600ms using smootherstep. A deterministic camera orbit turns left by 0.28 radians and rises by 0.24 radians, revealing the electronics without accumulating rotation between frames or replays. It runs once, not in a loop. The timeline waits while the stage is offscreen or the document hidden. Dragging, slider changes, and camera buttons cancel the reveal. Replay starts it again; Stop animation freezes it. Reduced-motion users start assembled without autoplay; an explicit replay shows the exploded state immediately. Changing the motion preference to reduce stops and resets the reveal.

### Material finishes

[raspbot-materials.ts](../src/content/raspbot-materials.ts) holds the editable presentation palette and source-material mapping: graphite chassis, copper camera mount, teal boards, satin steel fasteners, brass standoffs, and tinted display glass. Unmapped electronic details retain their imported materials. Overrides clone and cache materials by source and finish, so changing one assembly's finish cannot recolor another assembly sharing its original material. These finishes are illustrative, not claims about physical manufacturing materials. The GLB is unchanged; no Blender re-export is needed to edit colors, roughness, or metalness.

Drag rotates; the collapsed camera controls provide keyboard-accessible rotation/zoom/reset, and the native range slider supports keyboard interaction. Wheel zoom is disabled to keep page scrolling available. Outside the finite introduction, rendering occurs only on camera, size, or slider changes. Device pixel ratio is capped at 1.5. React Three Fiber releases the renderer with the canvas; cloned materials are disposed when the scene unmounts. `useLoader` retains cached GLTF geometry for revisits, and the shared Draco loader is kept available rather than prematurely disposed. Stage height is the shared Tailwind `h-model-stage` token.

## Verification

```sh
npm run build
TEST_BROWSER_PATH='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' npm run test:viewer
```

Or omit `TEST_BROWSER_PATH` when Playwright Chromium is installed. Tests start/reuse production preview on port 4173 (or use an existing server supplied through `TEST_BASE_URL`). They cover desktop and phone widths, automatic loading/reveal, interruption, reduced motion, explosion/reset controls, horizontal overflow, and failed downloads. Screenshots are saved under ignored `test-results/`.
