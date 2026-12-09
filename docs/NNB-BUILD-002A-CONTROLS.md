# NNB Build 002A · Gameplay controls review

Build 001 is recoverable at `7ad9a60`. The 002A branch retains the shared Suite 2021 property and the single bag. For local review, run `PORT=3000 python server.py` and open `/suite-2021-space.html`. Try walking with a partial stick deflection, orbiting while walking, running and reversing direction, taking the stairs both ways, and training without lifting the movement thumb.

## Controls

| Action | iPhone or touch | Keyboard and mouse | Standard controller |
| --- | --- | --- | --- |
| Move | Left stick, partial deflection walks | WASD, hold Z to walk | Left stick |
| Look | Right stick or drag the scene | Drag the scene | Right stick |
| Sprint | Hold Run and deflect movement | Hold Shift | Click left stick |
| Training | Train when nearby, Leave bag to exit | E | RB |
| Punch | Flick right pad and return to center | J, K, U, I | Directional right-stick flicks or face buttons |
| Guard / slip | Hold Guard / Slip. Left/right movement chooses the slip side | Space / C | LB / LT |
| Orbit in boxing | Drag the scene outside the controls | Drag the scene | Hold RT while using the right stick |
| Pause | Top-right pause button | Esc | Start |

Punch directions use up for jab, up-right for cross, left or right for a hook, and down for uppercut. Each flick commits one strike. Returning to the center re-arms the control. A follow-up can be buffered during the first punch and begins after recovery. Holding guard suppresses attacks. This directional scheme selects punches in zones and keeps independent footwork. It does not simulate an arbitrary punch trajectory. Camera sensitivity can be tuned with `?lookSensitivity=0.75` or another multiplier between 0.5 and 2.

## Design references

- Rockstar’s iOS listing describes dual analog movement and camera and contextual control visibility. NNB uses independent sticks, camera-relative movement, and controls that change at the bag. Rockstar’s GTA V promotional footage also provided a framing reference. Detailed GTA V control documentation was unavailable during this pass. [GTA San Andreas for iOS](https://apps.apple.com/us/app/grand-theft-auto-san-andreas/id763692274) · [GTA V footage](https://store.steampowered.com/app/3240220/Grand_Theft_Auto_V_Enhanced/)
- Fight Night Champion’s Full Spectrum Punch Control uses a dedicated directional attack stick and independent movement, with button alternatives and guard or lean modifiers. NNB uses the same separation of actions with original flick zones and a single follow-up buffer. [Fight Night Champion manual](https://eaassets-a.akamaihd.net/eahelp/manuals/fight-night-champion-manuals_Microsoft%20XBOX360.pdf)
- The GloveUp gameplay footage shows fighters stepping into range, striking and returning to guard. Its listing describes timing, movement, defense and physics-driven reactions. NNB keeps an in-range glove contact test, recovery and a directional bag response. [GloveUp Steam listing and gameplay clips](https://store.steampowered.com/app/4714010/GloveUp/)

## Implementation limits

Movement uses acceleration and braking with a continuous analog speed curve and a fixed 60 Hz simulation step. The browser limits catch-up after long stalls. The camera dampens vertical tracking, applies a shoulder offset, retracts at nearby geometry, and searches alternate side angles if direct framing becomes too close. Very tight spaces can still force a short camera distance. The avatar temporarily hides when the camera is extremely close to keep the scene readable.

The original procedural rig remains, with updated walking and running blending, arm swing, slip transitions, and a contact shadow. A more convincing skinned character, authored foot placement, defensive weight transfer and further boxing tuning belong to 002B. Browser checks cannot establish founder acceptance, physical iPhone feel, Safari performance, or physical gamepad behavior.

## Verification at this checkpoint

Node tests cover the analog speed curve, timestep-independent steering, shortest-angle turning, gesture directions, and the existing boxing and venue checks. Chromium rendered desktop and emulated iPhone in portrait and landscape. The gameplay checks covered simultaneous move/look/run, rapid reversals and stopping, the stair flight in both directions, storefront retraction and alternate landing framing, boxing entry and exit, a directional hit, buffered follow-up, guard and slip. The normal rendering loop also responded to simultaneous touch move/look and registered a bag hit using the existing CDN dependency.
