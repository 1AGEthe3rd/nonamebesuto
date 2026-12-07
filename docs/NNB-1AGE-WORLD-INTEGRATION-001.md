# NNB in 1AGE World — Persistent Space Integration 001

## Product boundary

NNB (No Name Besuto) is a playable 1AGE game that occupies a 1AGE Space in HQ1. It is not a separate economy or a disconnected gym website. The NNB game experience, the Space property, the player identity, and the surrounding World are parts of one 1AGE ecosystem.

## Physical-space baseline

- Property reference: first-floor Suite 2021, 2021–2033 NE Martin Luther King Jr Blvd, Portland, Oregon.
- Advertised area: approximately 5,750 sq ft.
- Listing describes a warehouse/flex space with high ceilings, a mezzanine, roll-up garage door, new windows/HVAC, and a remodeled office/reception area.
- The current design shell uses a 100 ft × 57.5 ft footprint (5,750 sq ft) as an area-matched working model. The aspect ratio and 16 ft ceiling height are provisional estimates, not surveyed measurements.
- Do not treat the current shell as an architectural or construction drawing. Replace estimates when a verified floor plan or field measurements become available.
- Start with an empty interior. Gym equipment, rooms, branding, and activity zones are design choices to be made after the user can inspect the shell.

## Shared 1AGE state

1. **1AGE World** owns the persistent city/neighborhood context: parcels, streets, buildings, business presence, public spaces, events, and current world conditions.
2. **1AGE Space** represents the property/interior as a persistent buildable space: boundary geometry, dimensions, ownership or access rights, construction state, placed assets, and revision history.
3. **NNB** is the game/application hosted inside that Space. It reads the shared 1AGE identity, access, inventory, progression, and economy services rather than inventing a separate account or currency system.
4. **1AGE identity and economy** remain shared ecosystem services. NNB should not create an isolated NNB-only currency. Cash payments, redemption, and live money movement remain disabled until separately approved and implemented.

## Persistence and changing starts

- The world is persistent; it is not rebuilt from a blank template every time a player enters.
- The current HQ1/Space state is the source of truth. Construction, renovations, asset placement, business openings/closures, and public events update that shared state.
- Each player's entry can differ because the world has changed, their saved return point differs, and current events or access conditions differ. Do not randomly reset or shuffle the underlying property, ownership, or completed construction.
- New construction should be visible as it is built. Preserve prior revisions/history so changes are explainable and recoverable.
- Business lifecycle changes should affect the shared HQ1 environment, not just one player's private copy. A closed business can leave a vacant/under-renovation state; a new business can occupy and customize its space.
- NNB gameplay progression is player-specific, while the physical gym and HQ1 environment are shared persistent world state.

## Build sequence

1. Finish the empty, dimension-labelled Suite 2021 shell and let the user design its layout.
2. Replace estimated geometry with verified property measurements as available.
3. Add user-approved partitions, fixtures, gym equipment, lighting, and signage as editable Space assets.
4. Connect NNB gameplay to shared 1AGE identity, access, inventory, progression, and economy interfaces.
5. Connect construction and business lifecycle events to persistent HQ1 World state.
6. Test multi-player consistency: one player's completed world changes must be visible to other players without erasing their individual progression.

## Current implementation status

- The empty Suite 2021 design viewer is available as `suite-2021-space.html` in the NNB preview deployment.
- It currently provides a navigable 3D architectural shell, a top-down view, a floor grid, and area/dimension labels.
- The current shell is a design starting point, not yet the persistent 1AGE Space backend or a live economy integration.
- No production domain, production routing, payments, Cash redemption, or live economy settings were changed by this build.
