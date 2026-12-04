# NNB Art Direction 001 — Anime / Underground Boxing

Status: implementation branch preview, not merged or published.

## Intent

Apply the NNB visual identity to the existing NNB boxing-gym experience. The existing gym layout, room geometry, ring, bags, locker row, weigh-in placeholder, entry/exit behavior, camera controls and training interaction remain in place.

## Visual language

- Palette: black `#0b0b0b`, charcoal `#161616`, ink `#1c1c18`, forest `#2a462b`, olive `#565f3a`, sage `#687050`, khaki `#9a8b64`, electric lime `#7cff00`.
- Materials: cel-shaded/toon response and flatter surfaces, with the lime reserved for important NNB accents.
- Lighting: darker contrast, olive/khaki rim light and restrained lime accents.
- Interface: squared technical panels, condensed/monospaced labels, restrained Japanese/technical editorial character.
- Character identity: future NNB mascot and gear can follow the supplied anonymous tactical-vest reference; this build does not invent or replace a player character.

## Scope and preservation

This treatment is imported and applied only by the `nonamebesuto` project. It does not edit `1age-world-web`, the shared Godot world project, HQ1 geometry, or other 1AGE projects. The gym's current geometry and gameplay interactions are retained. No production deployment, merge, domain/DNS change, wallet, payment, Cash or redemption change is included.

## Review checklist

- Unit-test palette mapping.
- Confirm the existing heavy-bag round, ring marker, locker marker and HQ1 exit code paths remain untouched.
- Preview at desktop and mobile sizes.
- Inspect actual rendered lighting/materials before merge; this branch is a first art-direction pass and should be tuned from a live render.
