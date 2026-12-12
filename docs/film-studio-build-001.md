# No Name ベスト — Film Studio Build 001
Founder handoff: December 11, 2026. Independent production department under NNB / 1AGEthe3rd Virtual Studio. Draft only.

## Repository audit
- suite-2021-space.html owns the public scene loop, gameplay modes, perspective camera, touch/keyboard input and HQ1 travel. Its camera follow and resize functions assume gameplay; do not replace them.
- suite-2021-property.mjs constructs the property scene in feet, storefront +Z. Width 100, depth 57.5 and roof height 19 are estimates, not verified survey dimensions. Do not claim a physical film studio exists at this address.
- besuto-authored.mjs is the existing character model integration; reuse masked approved assets and animation adapters rather than inventing a face.
- besuto-music.mjs provides playback and preferences, not a film editing or audio mixing engine.
- Existing browser preview workflow and unit tests are the regression baseline. Earlier gameplay builds remain subject to CI.

## Architecture decision (provisional)
Build a separate private walkable department scene reached via an NNB entrance with a validated return point. Avoid carving out existing gym floor or overwriting public scene state. Use shared movement, character and asset modules where compatible. A dedicated film camera, separate scene state and explicit director/playback modes keep production controls isolated. No public upload, payment, broadcast, screening or production deployment.

## Build sequence
001 audit and architecture; 002 physical department (stage, configurable backdrop, lights, cameras, director station, dressing room, props, editing, sound booth, private screening); 003 cinematic camera; 004 lighting and scene controls; 005 character direction; 006 timeline and choreography; 007 clean capture; 008 editing; 009 voice and SFX; 010 NorthLeftChef soundtrack integration; 011 optional visual filters; 012 project management; 013 social formats; 014 screening room; 015 performance and compatibility review.

## Data boundaries
Versioned local project metadata: scene, camera presets, character cues, props, lighting, time/weather overrides, timeline, media references, output format. Media blobs eventually in IndexedDB or user-selected files, not localStorage or public URLs. No recording until explicit user action. Feature-detect canvas capture, MediaRecorder and MIME support; audio permissions only when requested. Do not claim slow motion, resolution, codec or export support until device testing. Landscape, portrait, square and widescreen are framing presets, not guaranteed encoding capabilities.

## Acceptance gates
Preserve gym, arcade, stories, character, HQ1 travel and controls. Validate entrance and return, private scene isolation, keyboard/touch, mobile portrait/landscape and desktop. Actual browser screenshots only. No finalized character backstory, public screenings or commercial distribution without founder approval. NorthLeftChef remains independent; inspect its actual implementation before reusing code, import only authorized original recordings. No music transfer or recording implemented in this build.

## Open items
Exact department placement, stage dimensions and art direction not founder-approved; separate fictional interior proposed. NLC code compatibility not yet audited. Browser capture, editing and device performance not verified. Build 001 establishes architecture only, not a functional film studio.
