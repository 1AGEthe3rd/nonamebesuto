# NNB · Art Direction Correction 002

The isolated branch starts at `f3b7c3c`. Its audit confirmed that the existing Besuto uses joint-mounted spheres, lathed profiles, and extruded meshes. It has procedural motion and wearable sockets, but no weighted character skin. The existing mesh is a gameplay fallback. The visual target needs an authored replacement. The shared property, service configuration, venue dimensions, existing routes and gameplay remain at their prior baseline.

## Authoring contract

1. Start with the original founder-approved 3D render and turnarounds. Establish the silhouette, exact visor and mask shapes, and all outfit layers in neutral poses before retopology.
2. Create a Blender source project with an armature and weight-painted control mesh. Build the vest, mask, gloves, boots, cargo pants and sling as distinct meshes. Skin cloth layers where they need to deform. Use authored accessory bones and baked secondary animation for the sling and loose gear. Keep the face concealed from every view.
3. Author or retarget in-place `Idle`, `Walk`, and `Run` clips with planted feet and clean loop boundaries. The browser blends these by measured movement speed. Export a self-contained binary glTF 2.0 file with armature, skin weights, clips, embedded PBR textures, and baked animation. Use Y up, +Z forward, meters, and boot soles at Y=0. Keep total adult character height between 1.2 and 2.5 m for this review route. Avoid Draco and external resources in this initial importer.
4. Bring the GLB into the test area, compare four fixed angles against the founder render and turnarounds, then review idle, walk, run and the garment response in motion. Review the silhouette and apparel construction before texture or polygon optimization.
5. For combat integration, author boxing stance, strikes, recovery and defense, plus left and right glove contact sockets. Validate reach and collision against the preserved bag before replacing the training rig.

## Private test area

Use `/suite-2021-space.html?artTest=1` and select a **local** GLB. The file is read in the browser. The importer verifies that the file is binary glTF, contains an armature-weighted mesh, includes the three required clips, fits the scale convention and has embedded resources. Use Front, Side, Rear and Three-quarter for repeatable comparisons, then Play to return to movement. The test area adds a warm shadow-casting key and a cool rim over the existing gym. The ordinary route does not enable these lights or the importer. An imported character is used during exploration; boxing retains the existing functional rig.

A synthetic, two-bone Blender export is used for import verification only. It is excluded from the review build. The founder render, turnarounds, and a corresponding authored Besuto GLB were unavailable. The gym-lighting screenshot therefore shows the existing rig and is solely a staging check. Replacement character screenshots, gameplay recording and direct visual comparison remain pending.

Node tests passed. Chromium rejected an invalid file, loaded a real Blender skin export with three clips, exercised all four camera angles and returned to movement, then verified a bag hit and training exit with the preserved rig. No physical device was tested.

## Founder-reference character checkpoint

The founder's follow-up included the 3D reference render, two turnaround and apparel sheets, and the alternate mask sheet. The 3D render is the primary reference for this outfit. The supplied references are review images. An editable production model was not supplied.

The new authoring source is `art/create-besuto.py`. Regenerate the editable project and the embedded game asset with `blender -b --python art/create-besuto.py`. The review route now loads `assets/besuto/besuto.glb` automatically and still supports a local candidate file. The base route continues to use the earlier character. The new GLB has a shared armature, weighted cloth and limb section meshes, three baked in-place animation clips, and a separately weighted sling pouch. The many discrete garments and hardware meshes keep the design editable. The appearance currently comes from modeled seams and PBR material settings. Textile normal maps and a device profiling pass are still needed before optimizing draw calls.

| Reference | In-engine interpretation | Remaining difference |
| --- | --- | --- |
| 3D render silhouette | Oversized round white mask, low curved green visor, abbreviated torso, broad dangling gloves and heavy boots | The torso and gloves have simpler compression folds and the digital stance is more upright. |
| 3D render apparel | Short olive sleeve over the white arm layer, one frontal zip pocket, side hardware and dark cargo trousers | Zippers, folds, welts, and outsole tread are simplified. The render's softer material and studio gradients remain a quality target. |
| Turnaround and equipment sheets | Profile mask depth, back carrier, sling and rear branding as modeled shapes | Final logo master and finer commercial product construction should go through founder review. The alternate mask sheet remains a reference for future variants. |
| Action pose sheet | Authored idle, walk and run loops with arm swing and independent sling motion | Foot placement and cloth refinement need further iteration, and boxing still switches to the existing contact-tested rig. |

Desktop Chromium verified the bundled skinned model, four 1600 × 1000 inspection views, exploration, bag contact and return from training. These images are taken in the gym, so the background and lighting differ from the founder's studio image. No true mobile hardware, merchandise material scans, or authored boxing clips were used.
