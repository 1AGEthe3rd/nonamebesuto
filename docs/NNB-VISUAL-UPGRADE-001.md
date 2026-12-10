# No Name Besuto · Visual Upgrade 001

## Baseline and scope

Development began from `2430c7f` on `feature/nnb-besuto-character-foundation` in `1AGEthe3rd/nonamebesuto`. The visual audit used the Phase 001 renders. They showed abrupt transitions between the sleeves and forearms, rectangular boots, flat vest panels, and gear attached without secondary motion. The upgraded Suite 2021 route adds a presentation layer; the vacant property, venue collision, production gym and HQ1 connection remain on their existing implementations.

## Visual changes

- **Character.** Continuous tapered sleeve and trouser profiles, smoother mask and inset visor trim, rounded boot toes and structured soles, and a reshaped glove with piping. Mask, vest, boots, gloves and other wearable mounts remain modular. The original logo asset supplies the garment, sling and gym marks.
- **Gear.** Rounded vest panels, visible webbing, hardware, pocket flaps and seams, plus a removable cross-body sling with a buckle, zip detail and branded pouch. Utility fabrics share one tiny procedural bump texture. Leather, rubber, trim, visor and shell have distinct roughness and response.
- **Motion.** Idle breathing and slight resting weight and head shifts blend away as movement and boxing take over. Clamped damped springs respond to turning, speed changes and gait. The sling pouch and strap adjustment tab move separately and settle when Besuto stops. The boxing joints and glove contact points retain their gameplay geometry.
- **Scene and camera.** Warm lighting around the bag and a cool rim light, a wall sign, dark olive bag material, a bag badge and a flush training ring decal give the bay a focal point. The default framing has a little more shoulder separation. The optional `?gear=1` view brings exploration's camera closer for outfit review. Drag the scene to orbit. Boxing keeps its normal camera distances.

## Performance and limits

The visual pass uses procedural meshes and a shared 64 px cloth bump texture. It adds mesh draw calls and two lights. Secondary animation updates two gear transforms per simulation step. There is no cloth solver, global shadow map, or post-processing pass. Desktop Chromium and emulated mobile were exercised. Physical iPhone performance and lighting costs remain unmeasured.

The current character is refined procedural art with rigid joint-mounted meshes. A production skinned asset matched to the founder's current turnarounds is still needed for continuous joint deformation, authored poses, foot placement and apparel layering. Further mask variants, rainwear and outerwear were not made in this pass. The next useful phase is an approved skinned character and garment authoring pass, followed by close cameras and device profiling before adding more scene complexity.

Node tests and syntax checks passed. Chromium verified the sling spring reacts and settles, desktop movement and reversal, stair traversal, camera retraction, timed combination recovery, touch multitasking, guard and slip, bag contact, and clean training exit. Portrait and landscape screenshots are rendered in-engine.
