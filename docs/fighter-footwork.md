# Besuto movement and character update

The gym uses original changes to the existing first-party model and rig in art/create-besuto.py. The eye surfaces, fitted garment shapes, skeleton proportions and movement code were created for this project. No outside models, clips, textures, music or new license terms were introduced. The existing project rights apply.

Rebuild with Blender 4.3.2 using `blender -b -P art/create-besuto.py -- --rainwear`. Repeat with --balaclava and without an outfit flag. The Blender and GLB pairs live in assets/besuto.

The gym passes actual horizontal displacement after collision resolution to the rig in world units. The rig converts that vector into local travel and retains a world-space ankle target through stance. A sharp pivot releases the target if it falls outside the correction radius. Stairs still sample the property surface. Keep punch timing in suite-2021-boxing.mjs independent of gait.

Verified in Chromium with mobile and desktop viewports, including the ring and training wall. Checked profile, guard, walking and running. Physical iPhone and controller testing remains outstanding. The pre-existing soundtrack and punch buffer tests fail on the original revision c118b24 as well as this revision.
