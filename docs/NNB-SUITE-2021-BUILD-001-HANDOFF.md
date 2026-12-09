# Suite 2021 · Build 001 development checkpoint

The playable entry is `/suite-2021-space.html`. Start the static server with `PORT=3000 python server.py` and open that route. The normal entry loads Three.js 0.164.1 from jsDelivr. Use the existing `/` entry to review the older gym and HQ1 integration.

Development started from `4ae90a73de53b5438ae9e3e3709cf9a6edaf5412`, the head of [draft PR #9](https://github.com/1AGEthe3rd/nonamebesuto/pull/9). The isolated development branch is `feature/nnb-build-001-third-person`.

## Controls

| Action | Desktop | Touch | Standard gamepad |
| --- | --- | --- | --- |
| Move | WASD | Left stick | Left stick |
| Orbit camera | Drag scene with left mouse button | Right stick | Right stick |
| Sprint | Left Shift | B | Click left stick |
| Train or leave | E | X nearby, Exit in boxing | Right shoulder |
| Jab, cross, hook, uppercut | J, K, U, I | Named buttons | Face buttons A, B, X, Y in standard index order |
| Guard and slip | Hold Space or C | Hold Guard or Slip | Left shoulder or left trigger |
| Change stance | T between punches | | |
| Pause or resume | Escape | Pause icon and Resume | Start |

Analog movement supports walking and jogging. Keyboard movement uses the jog speed, Z walks and Shift sprints. Press V for the plan camera, G for the grid and R to reset. Developers can append `?tools=1` to expose the visualization toolbar.

The same movement and action logic handles all supported inputs. Exploration and boxing share the property, camera and player. Boxing uses animated glove contact during the active portion of each strike, a single buffered follow-up during recovery, and a damped bag suspended from one pivot.

## Reference evidence and geometry

- The three listing pages and both PDFs were reachable during the session. The CityFeet gallery contains 17 images, including a small first- and second-floor plan at image 2. The gallery thumbnail plan shows the relative split between the mezzanine and open volume and depicts more than one stair symbol. Its resolution does not establish dimensions, exact tenant boundaries or the status of each flight. [CityFeet listing and gallery](https://www.cityfeet.com/cont/listing/2021-2033-ne-martin-luther-king-jr-blvd-portland-or-97212/cs22588643)
- Gallery images 1 and 13 show the white facade, dark horizontal trim and a pair of large glazed grids. The playable frontage reflects those features with a passage at the 2021 entry and approximate apron. The neighboring units, street context and exact mullion sizing require further reconstruction. [LoopNet listing](https://www.loopnet.com/Listing/2021-2033-NE-Martin-Luther-King-Jr-Blvd-Portland-OR/22588643/)
- Gallery images 6, 11, 13, 14 and 15 show exposed timber, round ducts, pale walls, a wood counter and a low concrete feature. Those elements appear in the render, but the room divisions, reception ceiling, glazing, paint details and platform alignment remain approximate. Gallery images 7 and 9 show carpeting, close-spaced exposed joists and OSB. The provisional model uses those materials around one functional flight. [Showcase listing](https://www.showcase.com/2021-2033-ne-martin-luther-king-jr-blvd-portland-or-97212/22588643/)
- The flyer advertises 5,750 sq ft. The City document lists 3,492 sq ft within an energy-compliance scope and records skylights. Neither establishes the full playable shell dimensions. The 100 × 57.5 ft footprint, 19 ft roof height, 43 × 22 ft deck, stairs, door widths and modeled fixture positions are estimates inherited or adapted for gameplay. [Leasing flyer](https://images1.showcase.com/d2/i5XmP01d4LKOjgCZRl2y1DCPgR7DPJVDnjiOogXFvmU/document.pdf) · [City compliance document](https://www.portlandoregon.gov/bds/appeals/index.cfm?action=getfile&appeal_id=28139&file_id=36357)

A readable Suite 2021 floor plan or measured survey, ideally including both levels and stair sections, is required to confirm circulation, footprint, clearances and tenant boundaries. The owner’s original storefront and stair-landing photos would help resolve orientation.

## Assets and implementation limits

- The temporary character uses original articulated meshes and procedural poses. It needs a production-quality skinned character, authored clips, foot placement and animation polish. The bag, textures and synthesized impact sound are original procedural assets. The listing photographs are visual references and are not distributed with the build.
- The renderer uses the inherited [Three.js MIT-licensed dependency](https://github.com/mrdoob/three.js/blob/r164/LICENSE). The checkpoint adds no paid dependencies or assets.
- The camera uses obstruction probes against architecture meshes. Close obstructions shorten the boom and the camera eases out again. The collision model is a simplified static model with explicit floor and stair support. The stairs use a smooth traversable height function over rendered treads. Slips currently provide a lean pose. Footwork, impact tuning, and per-punch animation polish need playtesting.
- The older home entry, gym, integration routes and service configuration were outside this checkpoint’s edit scope.

## Next checkpoint

Obtain the readable architectural plan and validate exterior, circulation and clearances against it. Then refine character and stair animation and tune punch reach and recovery on a real phone and on a standard controller.

## Verification

- `node --test tests/*.test.mjs` covers existing venue behavior plus swept glove contact, punch buffering and stance mirroring. Module syntax and the Git diff were checked.
- Headless Chromium exercised the storefront entry, two-way stair traversal, glazing collision, deck support, wall and roof camera obstruction, desktop mouse orbit and keyboard movement, and a simulated standard gamepad. The normal HTTP entry loaded the CDN dependency and moved the player in real time.
- Rendered review used a 960 × 600 desktop viewport and a 390 × 844 touch viewport. Fixed simulation steps made the gameplay assertions repeatable while Chromium rendered with software graphics. Cloud software rendering was slow. Timing on a physical phone, controller behavior on real hardware, and production-device frame rate still need verification.
- Browser validation exercised all four strikes at close range. The desktop training sequence also checks that an out-of-range jab misses and the bag swings after a hit. Impact audio is synthesized in browser. Perceived sound quality and control feel need hands-on playtesting.
