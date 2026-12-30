# NNB Build 003 · Cinema

Cinema is the creative direction for movement, training, interaction, framing and visual decisions. Preserve the single shared gym, rig, controller, progression and equipment. Treat both floors, manual takeover and return to automatic framing as regression cases for any future change.

## Touch controls

Both upper sticks drive a single camera. The first active left input takes priority if both sticks move simultaneously. Hold either center for half a second or double-tap to recenter. Manual input takes priority for 2.4 seconds.

Steer with lower left, lean and duck with lower right. Hold a displaced lower stick steady for 750 ms, wait for the green indicator and release to continue. Touch that stick to cancel. Pausing or leaving the page clears locks. Double-tap the lower left center to box or relax, lower right to guard briefly. These are adjustable design defaults in besuto-columns.mjs and suite-2021-space.html.

Swipe either action column up or down. The two rails share one page. The order reuses existing commands, including Box for the solo shadowboxing command.

| Page | Top | Middle | Bottom |
|---|---|---|---|
| 1 | Jab | Cross | Guard |
| 2 | Lead hook | Rear uppercut | Step |
| 3 | Rear hook | Lead uppercut | Feint |
| 4 | Box or relax | Switch stance | Spar |
| 5 | Jump | Crouch | Learn |

Bag and target drills use a shortened set. Exercise stations have contextual controls. Keyboard and standard gamepad mappings are in BUILD-002.md. The touch camera is independent of the right gamepad stick. Current quality profiles set render scale and texture filtering. Performance also reduces overhead light count. Balanced is the default. High and Cinematic can look similar at a device pixel ratio of one.

## Validation

- Chromium with synthetic touch and manual simulation. Screenshots at 390×844 and 760×440. Checked both columns' symmetry, height and center gap at 320×640, 390×844, 844×390 and 1024×768. Both cameras gave the same yaw with equal displacements. Verified simultaneous movement and punching, swipe forward/back, hold locks, cancellation and double-tap.
- Checked all 13 hologram actions, equipment scoring, stair traversal in both directions, recovery, saved stats, 180 simulated seconds of solo punches, spar scoring in both directions and a simulated standard gamepad disconnect. The extended simulation omitted rendered frames. Music began on touch during startup at 15%, continued into gameplay and stopped after a full accelerated playthrough. Manual replay passed.
- Software-rendered Chromium, four synchronous GPU readbacks per size, roughly 0.59 fps at 390×844 and 0.40 fps at 960×540. Simulation alone took about 0.22 ms per step over 600 steps. These are cloud diagnostics, not hardware predictions. Physical phones, Logitech devices, thermals, sustained GPU performance and a full external World round trip remain unverified.
- Contact uses swept glove positions and a bounded body proxy. The shadow shares the authored model and animation controller. Edge cases around crowded equipment, clothing intersections and camera occlusion need real-device playtesting. No new cloth simulation, screen-space reflections or ambient occlusion pass.
- All new control logic, visual changes and AI were authored locally. No purchased assets, paid services, new engine or platform changes.

## Recovery

Previous production was 61e22fc. The pre-controller checkpoint with the holograms and gym refresh is 76943a7. For a production rollback create a normal revert of the release commits newest first through the desired checkpoint, rerun tests and deploy through main. Do not overwrite remote history. Existing training records use the same storage keys.
