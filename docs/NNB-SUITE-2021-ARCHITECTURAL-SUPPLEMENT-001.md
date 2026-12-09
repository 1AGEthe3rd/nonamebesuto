# Suite 2021 · Architectural Supplement 001

This file records the layer split. The founder photographs were received for the [photo reconstruction checkpoint](NNB-SUITE-2021-PHOTO-RECONSTRUCTION.md). Its evidence and discrepancy notes supersede the earlier photo status below.

The vacant preview at `/suite-2021-vacant.html` and NNB at `/suite-2021-space.html` call the same property factory in `suite-2021-property.mjs`. Start the existing Python preview server with `PORT=3000 python server.py`. The vacant preview has fixed review viewpoints and loads the architectural scene only. The NNB route owns the character, controls, boxing, heavy bag and its provisional mounting hardware. Other 1AGE repositories are outside this checkpoint.

## Property interface

`createSuite2021Property(THREE, options)` gives each consumer an independent scene built from the same architecture, finishes, original fixtures and lighting. The factory supplies geometry for the camera obstruction check and `walkableFloor(x, z, support, radius, height)` for stair transitions, raised surfaces and wall clearance. Consumers can add their own objects or attach the scene to future world infrastructure. The function requires a browser canvas for procedural materials and accepts the consumer’s texture anisotropy limit. The suite number on the facade is architectural signage.

Local units are feet, `+Y` is up, `+Z` points toward the facade, and `+X` is right when looking inward from the street. The main ground slab is `Y=0`. The footprint, roof height, deck envelope, platform, wall thicknesses, and doorway sizes remain estimates. The advertised 5,750 sq ft is leasing data. The 3,492 sq ft figure in the city compliance record has a different stated scope. The gallery plan image is too small to establish dimensioned room and stair relationships. [Listing gallery](https://www.cityfeet.com/cont/listing/2021-2033-ne-martin-luther-king-jr-blvd-portland-or-97212/cs22588643) · [City compliance reference](https://www.portlandoregon.gov/bds/appeals/index.cfm?action=getfile&appeal_id=28139&file_id=36357)

## Visual discrepancies and remaining geometry

| Area | What the public photos support | Differences remaining in the model |
| --- | --- | --- |
| Frontage and garage | Light facade with navy trim, glazed door and adjacent grids | The model simplifies exterior context, glazing divisions, door hardware and proportions. The entry passage remains open for play. |
| Warehouse, opposing angles | The fixed counter and raised platform sit on opposing sides. The counter is on the right facing inward and the platform on the left, with the view reversed facing outward. The space has timber, linear lighting, ducts and worn concrete. | Counter and platform sizes and positions remain estimated. Rear doorways, partitions, two-tone paint, structural joinery and the concrete wear pattern require further reference alignment. |
| Mezzanine | Brown carpet, exposed timber and ducts, with OSB around the stair opening | The temporary deck envelope and rail locations are unchanged from the gameplay checkpoint. Diagonal braces, steel connections, conduit, ceiling finish variation, and stair alignment still need confirmation and detail. |
| Reception, lobby and offices | The public leasing flyer supports the existing counter and pendant lighting. The supplement describes turquoise planks, white-painted brick and ceiling height changes in the office suite. | The vacant render shows the existing simplified reception model. The lobby and linked office rooms, stripe, thresholds, recessed ceiling fixtures and ventilation details require the founder’s photographs and corroborating placement. |
| Restroom | The supplement describes circular mosaic tile, a floating sink, exposed plumbing, mirror, vanity lighting and a visible toilet. | Restroom count and placement are unverified. No restroom interior or corridor collision has been added. |

The founder’s named image set `IMG_2208.jpeg` through `IMG_2217.jpeg` was pending during this checkpoint. The rendered comparisons use the public gallery and the leasing reference. The photos are reference material and are not textures or geometry in the scene. [Leasing flyer](https://images1.showcase.com/d2/i5XmP01d4LKOjgCZRl2y1DCPgR7DPJVDnjiOogXFvmU/document.pdf)

Confirm office and restroom placement against a readable plan or additional walkthrough reference before adding room connections. Capture the founder’s ten viewpoints after their image set is available, then verify thresholds and third-person camera clearance in the new confined rooms.

## Verification

The browser rendered five vacant viewpoints and the NNB configuration. The vacant page loaded the shared property module without requesting the player controls, boxing or character modules. A fixed-step Chromium regression crossed the storefront threshold, ascended and descended the stairs, confirmed a missed jab outside range and bag motion after contact, and exited back into exploration. The existing Node tests also passed. The new vacant viewer is a photographic review route with preset viewpoints. Free movement through the base remains available in the NNB route for the currently modeled areas.
