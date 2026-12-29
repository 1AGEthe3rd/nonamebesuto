# NNB Build 001 · character review

This is an isolated review build. The checkpoint immediately before Build 001 is
`946e0dc`. The earlier walking and bag revisions are included. No production push,
new runtime service, external animation purchase or change to another 1AGE
repository is part of this checkpoint.

## Watch and play

Serve the repository on localhost with `python3 -m http.server 8000 --bind 127.0.0.1`
and open [the existing gym](http://127.0.0.1:8000/suite-2021-space.html).
The existing Three.js imports require connectivity. Stay at the starting location
and leave both sticks alone. The first performance starts after about 1.65 seconds.
At three seconds the camera starts its move. Give the first form practice about
twenty seconds to begin. Move to interrupt it. Drag or use the right stick to
take over the current shot. Switch to the rainwear outfit to see the eyes.

| Intent | Keyboard | Touch or controller |
|---|---|---|
| Walk, jog, sprint | WASD with Z, alone or with Shift | Left stick, increasing displacement |
| Move with hands behind back | Hold B while moving | Also appears autonomously at rest |
| Small jump on the ground | Space in exploration | Jump or bottom face button |
| Lower posture | Hold C in exploration | Crouch or left trigger |
| Accelerate into a short step | X with direction | Release then flick again in the same direction |
| Enter or leave bag training | E near the bag | Train or Leave bag |
| Jab, cross, hook, uppercut | J, K, U, I | Four punch controls |
| Change lead or feint | T or F in training | Right stick click for feint |
| Cover, slip, duck | Space, C, both | Guard, Slip, both |
| Roll | Begin a slip while pulling back | Same combination on the movement stick |
| Recenter scene | R | Reload the gym |

A jump is an animated hop over the existing floor. It cannot vault props or bypass
collision. The rehearsal layer cannot start a bout, move the player capsule,
register a bag hit, grant a reward or spend currency. Normal gameplay has no
separate cinematic mode. Existing optional activities remain available.

## Investigation and technical decisions

* The suite runs Three.js 0.164.1, GLTFLoader and AnimationMixer at a fixed
  60 Hz simulation step. Its clock limits catch-up, so slow GPU frames can
  stretch time in real play. It has no general rigid-body solver. Property
  queries handle floor levels, stair treads, walls and solid furnishings.
  The bag has its own damped motion and swept-glove test.
* A three-clip model attached the head and both arms directly to a single
  chest. Its sine-driven walk and run ran on mixer time while feet followed
  distance. This allowed shoulder and step timing to drift. Gameplay arm
  targets, idle gestures and training each overwrote portions of the pose.
  Rigid glove meshes and a covered mouth limit facial and finger acting.
* Controls already merge touch, keyboard and gamepad. The shared camera has
  ray probes and a side fallback, but was unaware of intent, shot duration,
  pose and gameplay props. Shared 1AGE travel, property, camera and input
  modules remain in place. The changes are scoped to the NNB suite and its
  local actor assets. Other 1AGE installations do not inherit the changes.
* Blender 4.3.2 and the current GLB pipeline support additional joints,
  face morphs, NLA clips, skinning and retargeting without changing engines.
  Godot would require porting browser input, travel and property collision
  and would still require authored movement. No demonstrated benefit warrants
  that migration. A licensed capture session could improve start/stop and
  pivot timing. None was available or used. A future retarget pass should
  align shoulder width, gloves, soles, hip height and contact markers before
  comparing a clip against the same recorded input.

## How the character works

1. The Blender source in `art/create-besuto.py` generates three compatible
   outfits for one character. The common 19-joint skeleton has a separate
   spine, neck and two clavicles. Each export contains Idle, Walk, Run,
   Spring, Compose, Study, Loosen and Guard. Contact, compression, pass,
   lift and recovery are hand keyed in the source. The rainwear eye patches
   carry blink, gaze and eyebrow shape keys. The mask remains intact.
2. `besuto-authored.mjs` removes redundant bind-pose position and scale
   tracks only when they are static in all clips. The mixer crossfades
   authored body motion. Actual displacement after collision drives the
   two stride clips and procedural ground contacts. The rig solves lower
   limbs to foot targets, corrects the boot angle and places gloves with
   two-link IK. Foot locks release beyond reach. Arm and leg endpoints still
   depend substantially on procedural adjustments.
3. `besuto-athletics.mjs` coordinates anticipation, landing compression,
   quick steps, duck, roll, feint and brief performance feedback. Punch
   names, peak times and durations come from the existing boxing controller.
   One follow-up can be buffered. A lead switch moves the feet through an arc.
4. `besuto-performance.mjs` selects composed poses, observation, stretches,
   recovery and practice. It alternates deliberate form, defensive work,
   fast combinations and angled steps. Idle punches are visual events on
   a separate timeline. During practice, the camera reframes toward a
   three-quarter or side view. Manual camera input inherits the live azimuth.
   Change the exported framing defaults or pass overrides to Performance.
   Delay, orbitSeconds and restore use seconds. Other distances are feet.
5. The gym, lighting, material definitions and texture sources are retained.
   No anime shader, additional fighter, music or new paid dependencies were
   added. New movement keys and facial targets are original work built on
   the existing NNB source and subject to its existing project terms.
   No reference-game assets or recordings are embedded.

## Rebuild and verification

From the NNB repository, regenerate only when changing the Blender source.

```sh
blender -b -P art/create-besuto.py -- --rainwear
blender -b -P art/create-besuto.py -- --balaclava
blender -b -P art/create-besuto.py
node --test tests/*.test.mjs
```

With the local server running, the optional Playwright and ffmpeg harness
records the actual gameplay canvas. It uses the existing manual test hook to
advance the fixed-step game clock. It does not alter the camera or pose.
The movement timeline uses a scene reset and a placement near the bag. The
five-minute idle timeline is uninterrupted. Each output is silent.

```sh
python3 tools/capture-build001.py idle.mp4
python3 tools/capture-build001.py movement.mp4 --movement --fps 15
```

To compare or return to the pre-build source without destroying this branch,
use `git worktree add --detach ../nnb-baseline 946e0dc` and serve that tree.
Keep the current live deployment in place pending founder review.

## Review results and remaining work

* The movement reel is an edit of gameplay passes at 480 × 300, 15 sampled
  frames per simulated second. It includes a walk, sprint, direction changes,
  landing, crouch, dash, resuming control during a close shot and manual bag
  strikes. The repeat camera pass follows a correction to include the locker
  in the sightline tests. The bag chapter starts from the test placement.
* The continuous take uses the same gym, renderer, initial spawn and update
  loop at 400 × 250, 10 captured frames per simulated second. The engine
  advances six 60 Hz updates between captured frames. There are no injected
  strikes, edits, camera commands or changes of location in that take.
  The capture started before the subsequent locomotion keyframe, action
  input, prop collision and resize refinements. Treat it as a development
  pass for the autonomous sequence. The short reel and touch checks cover
  later changes. The reusable recorder will generate new performances
  because the pose ordering and durations vary.
* The touch-emulated pass exercised the orbit, right-stick handoff, walking,
  jumping, rotation, entering training and each of the four punches. A separate
  live-loop run displayed the character in portrait at 390 × 700, landscape at
  720 × 360 and portrait again. The initial fixed-step screenshot went blank
  on resize. The test mode now redraws when the canvas is resized.
* Node's full suite passed 40 of 41 test files, including the new seven checks.
  The existing music test reads a second track from a one-item catalog. No
  changes were made to music. The boxing buffer now starts the next strike
  on frame zero. All four punches registered during the touch pass.
* Performance remains unapproved. The two-core cloud workspace exposed
  software rendering only. With concurrent captures, short live mobile-layout
  samples measured about 0.5–1.2 frames per second. The desktop recorder also
  ran below real time. Encoded frame rates describe sampling, not device FPS.
  The current rainwear mesh has 42,828 triangles in 86 mesh objects and one
  skin. Character CPU work and gym draw calls should be profiled on a physical
  phone and a hardware-accelerated desktop before rollout.
* No physical iPhone, hardware controller, long-session thermal test or
  professional animator review was available. Endpoints can still slip on
  fast reversals, during stance recovery or near obstructions. Training steps
  shift balance and the feet within a stationary collision capsule. Current
  close shots use the eyes, hood and gloves for expression. There is no
  exposed mouth, individual finger rig, seated interaction, captured facial
  performance, full-body motion capture or simulated muscle system. The
  gloves can meet behind the back, but fingers do not interlock. Rare poses,
  wardrobe permutations, stairs and all camera obstacles have not received
  exhaustive visual review. These remain acceptance gaps.

## Capture verification

The continuous MP4 decoded to exactly 3,000 distinct consecutive frames in
300 seconds. No black frames or freezes were detected. One brief still moment
in the movement reel corresponds to the authored pause before the idle orbit.
Review of the long take identified occasional forearm poke-through in deep
folds. After capture, the rainwear export lost four hidden under-sleeve meshes
and the glove transitions gained clearance around the coat. The rerendered
pose check is separate from the earlier recordings.

The final 39-frame pose check showed the sleeve staying intact as the gloves
rose and lowered. The isolated software desktop sample at 480 × 300 averaged
2.74 fixed-step captures per wall-clock second including JPEG readback. This
is a capture measurement, not a real-device benchmark.

The Git bundle includes the walking and boxing work since commit `404b257`.
From an NNB clone containing that commit, import the review branch without
touching main with `git fetch /path/to/NNB-001.bundle refs/heads/besuto/build-001:refs/heads/review-001`.
Then use `git worktree add ../nnb-review review-001`.

## Local punch mechanics handoff

Base commit 4211dec. This revision uses the two founder-provided Dec 29 recordings
(10:38:09 and 10:39:10) as visual reference for weight transfer and heel timing.
The motion curves and forefoot IK corrections are original. No reference video,
audio or third-party motion was imported into the game.

The pressure, shoulder and wrist envelopes share contact time with the existing
bag logic. The jab steps and plants, the cross drives off the back foot, the
hook pivots on the lead foot, and the uppercut compresses before rising.
The pivot is estimated from boot geometry. The walking cycle supplies steps
while traveling. No changes to input bindings, collision movement or damage.

For review use J, K, U and I at the heavy bag, then switch stance with T.
Compare planted and moving shots and check side views for boot slip.
Tests cover both stances and the mathematical pivot, not physical device latency.
Full Node suite passed 40 of 41 files. The unrelated music test assumes a
second track and the local review also reported a missing soundtrack file.
Local Chromium review registered all four bag strikes in desktop and mobile-sized layouts with keyboard input. No production push.
