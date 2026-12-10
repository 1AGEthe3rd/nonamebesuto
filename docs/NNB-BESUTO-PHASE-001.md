# No Name Besuto · Phase 001 character foundation

The repository is `1AGEthe3rd/nonamebesuto`. The production branch is `main`, observed at `b599c1e`. This isolated checkpoint branches from the local Build 002A controls checkpoint `44006bf`. Build 001 remains at `7ad9a60`.

## Implemented

The playable third-person Suite 2021 route uses a provisional original Besuto based on the written brief. The model has a concealed face, white shell, green visor, olive utility garments, olive gloves and boots, black cargo pants, and removable vest elements. Badges reuse the existing NNB favicon artwork. The original static logo was retained.

`besuto-wearables.mjs` creates original procedural meshes and materials. `suite-2021-character.mjs` owns a named hierarchical rig, replaceable attachment slots, the movement and boxing pose logic, and the invisible glove contact markers. Those markers retain their prior coordinates independently of glove artwork. The same character factory can be instantiated more than once for future games or NPCs. The wardrobe interface replaces a rig-mounted object by slot. No inventory, unlock system, shop, title animation, or additional game is part of Phase 001.

The separate gym home route, ring, equipment, timed training, HQ1 entry and exit, Suite 2021 property, and Build 002A controls were preserved. The production gym route did not have a visible third-person boxer to replace. The Besuto substitution applies to the playable Suite 2021 route.

## Required assets and production workflow

The workspace did not contain the named character sheets, rendered Besuto reference, or an editable model when the prototype was made. The provisional proportions, visor shape and colors, badge selection, and garment details require comparison with founder artwork. The existing favicon is available. The full editable logo artwork and simplified run sequence assets are still needed for the separate introduction phase.

Use the approved front, side, and back turnarounds and rendered image to match the silhouette, colorways, visor, seams and brand marks. If no rigged source exists, model and skin the character in Blender from those references. Keep mask, shirt, vest, trousers, gloves, and boots as separate assets. Export a production GLB with named hips, chest, head, limb joints and sockets, and retain the editable source. Match the current person scale and glove contact offsets or measure and retune bag reach against the actual rig. Validate weight painting, walk/run blends, foot placement, coverage of the face from all angles, glove alignment, and performance before calling the production character ready.

## Review

Run `PORT=3000 python server.py` and open `/suite-2021-space.html`. On desktop, use WASD, drag to orbit, and press E near the bag. On touch, use the left and right sticks to move and look, then tap Train near the bag.

Node tests and module syntax checks passed. Chromium rendered the character in exploration, on the upper landing, and in boxing. Desktop and emulated portrait and landscape checks exercised movement and camera, stairs, training entry and exit, multi-touch, guard and slips, combo timing and a registered bag impact. The recording uses the repeatable browser harness. Physical iPhone rendering and performance remain unverified.
