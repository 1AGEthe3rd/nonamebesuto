# Suite 2021 · Photo reconstruction checkpoint

This checkpoint continues the reusable property branch. Both the vacant viewer at `/suite-2021-vacant.html` and the playable NNB route at `/suite-2021-space.html` instantiate `suite-2021-property.mjs`. Start the preview with `PORT=3000 python server.py`. The vacant route has nine review viewpoints. To navigate in NNB, use WASD, drag the mouse to orbit, and press E near the heavy bag. The same controls and boxing implementation are retained from Build 001.

## Founder images and what they establish

| Supplied view | Used for | Remaining discrepancy |
| --- | --- | --- |
| LoopNet 5 and 12 | Opposing warehouse views. The raised concrete platform and its recessed pocket are on the wall opposite the framed reception-side partition. The photos show two glazed grids, timber overhead, linear light fixtures, ducts and worn concrete. | Storefront opening proportions, roof pitch, timber joinery, conduit routes, and wear patterns remain approximate. The platform position was corrected to abut the side wall. Its dimensions and pocket depth are estimates. |
| LoopNet 6, 7, and 8 | Carpet, hardwood, a plywood opening, painted and natural joists, visible duct joints, OSB stairwell walls and timber framing at the overlook. | The model expands the deck to 46 × 34 ft and introduces separate finish zones. The extent of the deck, threshold location and partition offsets remain estimated. The plan appears to show a deck occupying closer to half the footprint. |
| LoopNet 10 and 11 | Fixed timber counter and dark trim, two pendants, blue-gray walls, black baseboards, interior glazing, doorway, lowered ceiling, recessed fixtures and vent grilles. | Reception is accessible. The in-game offsets and adjoining circulation are provisional. The glazing and ceiling do not reproduce every frame, grille or fixture in the photos. |
| LoopNet 9 and CityFeet 16 and 17 | References for the concrete office, HVAC room and wood-ceiling room. | The photographs do not resolve which plan cells show each room or their door connections. These enclosed rooms were held back from the playable layout. |
| CityFeet 2 and 15 | The drawing establishes the deck beside an open volume and shows two possible stair connections. The ground-floor photo shows a wood flight at the end of the under-deck area. | The existing playable flight and landing remain a working interpretation. Neither its precise plan alignment nor a second flight is confirmed. The viewport comparison documents the difference between the rendered and photographed approach. |

The founder-provided screenshots show the same frames as the public gallery references used for comparison. Browser chrome, loose tables, ladders and stored items were ignored. The turquoise offices and mosaic restroom remain unassigned to Suite 2021. No office or restroom from that set was added. [LoopNet gallery](https://www.loopnet.com/Listing/2021-2033-NE-Martin-Luther-King-Jr-Blvd-Portland-OR/22588643/) · [CityFeet gallery and floor drawings](https://www.cityfeet.com/cont/listing/2021-2033-ne-martin-luther-king-jr-blvd-portland-or-97212/cs22588643)

## Geometry, materials and performance

- Local units are feet. The facade faces +Z, +X is right from the street looking inward, and the ground slab is Y=0. The 100 × 57.5 ft shell, 19 ft roof, deck extent, opening widths, and stair/landing geometry are estimates. The gallery plan dimensions are unreadable. The advertised 5,750 sq ft and the city record’s 3,492 sq ft compliance area are conflicting scopes and do not establish verified dimensions. [City compliance reference](https://www.portlandoregon.gov/bds/appeals/index.cfm?action=getfile&appeal_id=28139&file_id=36357)
- Concrete, oak, carpet and wood products use original procedural materials. The seed makes those materials reproducible in both previews. Gallery photos are used only for reference and comparison. The inherited Three.js dependency remains MIT licensed. [Three.js license](https://github.com/mrdoob/three.js/blob/r164/LICENSE)
- Opaque architectural boxes and cylindrical beams are batched by material and geometry. Their individual geometry remains available to camera obstruction checks. Lighting and overhead duct details are approximations. Scene lighting does not reproduce measured daylight or physical shadow behavior.

## Verification and next decision

Chromium rendered desktop views and a 390 × 844 emulated touch view. Regression covered storefront and reception entry, ascent and descent, platform and recess floor support, vacant module isolation, an out-of-range miss, a close-range hit and bag swing, and exit from training on desktop and touch. Node tests passed. Cloud software rendering is suitable for captures and functional checks. Physical device performance and camera feel still need hands-on verification.

A readable plan or marked-up walkthrough that connects the three photographed enclosed rooms and identifies both stair flights is the next evidence needed. That would let the next checkpoint correct the remaining deck and stair alignment, add verified rooms, and test camera clearance in those interiors.
