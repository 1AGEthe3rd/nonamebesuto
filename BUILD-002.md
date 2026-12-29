# NNB Build 002 · Local development checkpoint

Branch besuto/build-002 in 1AGEthe3rd/nonamebesuto. Return to besuto/punch-footwork at 2f87de6 for the previous local game. No deployment, remote push, paid dependencies, or production data changes. The browser stores new history separately in nnb.lab.2. Switching versions does not erase it.

## Implementation

The existing Three.js scene uses feet for world space, a procedural collision controller, authored GLBs with layered poses and IK, a swept glove test, and a single HTML audio player. The ring was constructed by the property generator and triggered a coordinate-based automatic spar. Removed both and the separate floor border. Only the training scene adds the mat. Retained the existing deck, lighting, stairs, guardrails, stair collision and vacant property architecture. Added original procedural station models and an entrance gear area. Station placements are game design estimates. No changes to the Build 001 character assets, gait, authored rig or punch curves.

## Controls

| Action | Touch | Keyboard | Standard browser gamepad |
|---|---|---|---|
| Move | Left stick | WASD, Shift to run | Left stick |
| Look | Right stick outside boxing or drag | Mouse drag | Right stick, hold RT in boxing |
| Train or leave | Context button or Leave | E | RB |
| Solo boxing | Shadow | Q | D-pad up |
| Learn four punches | Learn | L | D-pad down in exploration |
| Spar, skip opening hold, stop | More → Spar | H | D-pad up in solo |
| Jab, cross, hook, uppercut | Main buttons | J K U I | A B X Y |
| Rear hook, lead uppercut | More | O P | D-pad left, right |
| Guard | Hold Guard | Space | LB |
| Lean and duck | Right stick | C to slip | Right stick, LT to slip |
| Step while moving | More → Step | X | Right stick click |
| Stance | More → Stance | T | D-pad down in boxing |
| Feint | More → Feint | F | Left stick click |
| Jump or crouch outside boxing | Jump or Crouch | Space or C | A or LT |
| Pause | Pause | Escape | Start |

Open Performance & controls from pause for history, gain, additional dead zone and opt-in vibration. D-pad and A/B navigate pause and wardrobe. Unmapped controllers and other menus require further work. Standard gamepad input was simulated. No Logitech hardware verified.

## Training checks

Approach stations from the positive Z side. Use E, RB or the contextual button. Walk north up the stairs at x = −8. Main floor drills include the existing heavy bag and timed round, Speed and Elastic rebound targets, timed Rope and crouched Weave. Upstairs try Reaction on green, the requested Precision sequence, Squat down and up, Run by pushing forward, Recover for faster energy restoration, and Records. Ordinary walk time counts as active time. Station XP requires completed actions. Shadow punches count as technique practice outside targeted accuracy. Power is relative impulse, not measured force. Training boosts are capped. Accuracy, experience and balance are currently tracked without dedicated gameplay modifiers.

Every future change to shared input, locomotion or combat must exercise solo, spar, heavy, Speed, Elastic, Precision, Reaction and both rope drills. Check stance, simultaneous movement, hit and miss, idle, pause, foot placement, glove clearance, clothing, walls, floor transitions and both camera orientations. Keep a clean baseline before release.

## Validation boundaries

Run node --test tests/*.test.mjs. Local Chromium used a manual simulation clock, keyboard, synthetic touch at 390×844 and 844×390, and simulated standard pad connection and disconnect. Station checks repositioned the player between drills, with separate walking tests up and down stairs. Three simulated minutes of repeated punches did not render every frame. Most gameplay checks skipped rendering between selected screenshots. A short 16-frame software-rendered sample at 640×360 measured about 0.7 FPS. Real mobile and GPU performance remain unverified.

The founder supplied kung fu kai 23kai.mp3 for restoration as assets/audio/kung-fu-kai.mp3. The file is byte-identical to the upload and is used only as the existing NNB soundtrack. No additional distribution rights assumed. Full FFmpeg decode passed. Local Chromium verified touch-triggered playback in shadowboxing, mute and resume, and a seek near the end to check loop rollover with a single active track on the deck. Physical mobile playback still needs review.

Still open for release review
- Rowing, seated rest, hydration and detailed hand, shoe and equipment interaction animation. Bench is part of the entrance preparation area only. Current boot choice changes trim.
- Rope grip, jump variations, treadmill foot contacts, station resistance, rebound accuracy, reactive defense, workout progression and physical collision polish. Current drills are playable prototypes.
- Distinct guard styles, body targeting, advanced parries, fighter reactions, staging and cinematic polish. Spar uses a distant spawn, skippable hold, approach and practice score.
- Clothing deformation, wall contact IK, gesture and camera clipping review. Braking and a short pose are only an initial response.
- Full menu and physical controller coverage, device performance and continuous real-time QA. Check local storage limits and private browsing. No cloud sync.
