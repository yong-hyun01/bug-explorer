# Premium species artwork

- All 351 field-guide entries have a dedicated illustration. 344 individual 224×224 RGBA WebP files live under `art/species/`; the previous seven animated species remain in `hero/world-art.js`.
- Filenames are stable IDs from `species.js`. Replace the corresponding WebP and run `python build.py` to update the game. The build embeds the artwork in the portable HTML; no online asset API is required.
- The illustrations were generated in species-specific sheets and inspected before cropping, with dedicated repair sheets for backgrounds, clouds, and selected anatomy. They are game illustrations, not scientific reference photographs; the existing real photos, facts, IDs, localStorage key, habitat and collection logic are retained.
- Existing movement and collection code is used. New single-pose art uses continuous flight wing folding and body movement; the seven previous species retain their two real sprite poses. Dedicated articulated multi-pose crawling animations are a separate future art pass.
- `art/species-art-manifest.json` and `art/species-art-qa.json` preserve the mapping and validation results.
