# New York — after hours

Generated with the built-in `image_gen` tool on December 1, 2026. Existing Moss
art was supplied as image references, rather than described from memory.

Style reference: `public/assets/img/background-rooftop.webp` and
`public/assets/img/default-avatars.webp`. The first generated pub scene became
the lighting/palette reference for the remaining scenery; the first generated
avatar sheet became the reference for both additional sheets.

## Prompt set

Shared constraints: illustration-story; thick slightly wobbly black ink contours;
simple friendly cartoon faces; flat opaque color fills; subtle paper grain;
amber orange lamps, oxblood red, bottle green, midnight navy and warm cream.
Preserve the original reference stroke. No photorealism, painterly washes, 3D,
typography, logos or watermarks. Original anonymous neighbors, rather than actors.

- Pub: 3:1 Manhattan neighborhood pub seen from the sidewalk. Cutaway window,
  friends in burgundy booths, green woodwork, hanging amber lamps, red/green neon,
  brick brownstones, fire escapes, yellow taxi, cream instant photos pinned beside
  the bar. Quiet wall on the left for the existing welcome card.
- Rooftop: 3:1 brownstone rooftop at midnight. Water towers, distant skyline,
  orange string lights, diverse friends around a wooden table, older neighbors
  tending plants, a radio, cups and clipped instant photos. Quiet left wall.
- Diner: 3:1 late-night corner diner and record shop after rain. Green facade,
  amber pendants, burgundy booths, friends sharing fries and coffee, an older
  neighbor with a mobility aid, shopkeeper, taxi, flat puddle reflections and
  instant photos in the window. Preserve the same cartoon stroke.
- Portrait set 1: 4 columns × 2 rows; eight equal circular head-and-shoulder
  portraits on cream. Curly-haired brown-skinned man; East Asian woman with bob;
  Black woman with bun; freckled red-haired man; older silver-haired woman;
  South Asian man; woman in headscarf; Latino man with glasses.
- Portrait set 2: same geometry and reference style. Elderly Black man with cap;
  young adult with lavender buzzcut; older East Asian woman; Sikh man with turban;
  freckled woman with auburn curls; Black woman with braids and glasses; bald
  middle-aged man with earring; person with vitiligo and short curls.
- Portrait set 3: same geometry and reference style. East Asian man with ponytail;
  Black woman with natural afro and hearing aid; older man with white ponytail;
  South Asian woman with bindi; person with teal cropped hair; brown-skinned woman
  with wavy hair; Black man with locs; older Latina woman with gray curls.

Avatar prompts require identical circle positions, warm pub lighting, alternating
green/burgundy/orange backgrounds, small lamp/neon details, no extra portraits,
no labels, and all heads inside the circles. Source sheets are 2:1.

## Final self-hosted files

All paths below are relative to the repository root. Scenery is 1920 × 640;
sprite sheets are 1200 × 600 with eight 300px cells each, circularly clipped by Avatar CSS.
Each source cell's 6% outer paper margin was cropped before resampling and an
antialiased circular mask was applied; no artwork was repainted in processing.

- `public/assets/img/background-new-york-pub.webp`
- `public/assets/img/background-new-york-rooftop.webp`
- `public/assets/img/background-new-york-diner.webp`
- `public/assets/img/new-york-avatars.webp`
- `public/assets/img/new-york-avatars-2.webp`
- `public/assets/img/new-york-avatars-3.webp`

The fourth CSS sprite slot repeats the third sheet so existing deterministic
32-slot handle assignments remain valid. The New York picker exposes exactly
24 distinct portraits. Polaroid paper framing is CSS; the generated artwork
retains Moss's original cartoon medium.


## December 2 edge repair

The generated sheets retained cream paper around several discs. The outer paper
was filled with each portrait's own sampled background color using
`tools/fill-avatar-rims.py`, following the requested color-fill method. This is
pixel processing, with no new image generation or changes to the drawing style.
The same repair was applied to Everyday and Pride sheets. The final sprites are
opaque lossless WebP; `Avatar` supplies the circular clipping at every size.
Protected interior pixels are identical to the previous decoded assets. The
script skips sheets whose top rims are already filled.
