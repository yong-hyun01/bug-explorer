# Premium species artwork

- All 351 field-guide entries have a dedicated illustration. 344 individual 224×224 RGBA WebP files live under `art/species/`; the previous seven animated species remain in `hero/world-art.js`.
- Filenames are stable IDs from `species.js`. Replace the corresponding WebP and run `python build.py` to update the game. The build embeds the artwork in the portable HTML; no online asset API is required.
- The illustrations were generated in species-specific sheets and inspected before cropping, with dedicated repair sheets for backgrounds, clouds, and selected anatomy. They are game illustrations, not scientific reference photographs; the existing real photos, facts, IDs, localStorage key, habitat and collection logic are retained.
- Existing movement and collection code is used. New single-pose art uses continuous flight wing folding and body movement; the seven previous species retain their two real sprite poses. Dedicated articulated multi-pose crawling animations are a separate future art pass.
- `art/species-art-manifest.json` and `art/species-art-qa.json` preserve the mapping and validation results.

## Photo-inspired chocolate poodle explorer

- The explorer now uses 64 original photo-inspired illustrated frames in 8 atlases: walk, run, jump, catch, sky, deepsea, river and underground. Only the generated game illustration is included; the private reference photo is not included.
- Each atlas contains 8 224×224 RGBA WebP cells in a 4×2 arrangement. Original frame-selection logic and per-frame anchors are unchanged. The fallback canvas explorer uses a matching dark cocoa palette and drooping ears.
- Verified the offline HTML build, every atlas decode (896×448), region-specific animation selection, actual mobile touch movement, jump/catch, keyboard release, 320×568 / 390×844 / 844×390 layouts and zero runtime exceptions using `tools/joystick-smoke.cjs`.