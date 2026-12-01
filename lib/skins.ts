/**
 * Skins.
 *
 * A skin is a palette plus the assets that go with it. It travels as a class
 * on the shell (see app/globals.css), so nothing inside a component has to
 * know which skin is on: the avatar sprite sheets are CSS variables, the home
 * scene uses the shared Scenery collection, and the rest is token overrides.
 *
 * Avatar paths live in CSS and scene collections in lib/backgrounds.ts. This is the
 * index a route or a menu can enumerate, not a second copy of the file list.
 *
 * The pride skin is the excuse for this file: it is the first second skin, and
 * it exists to show that a seasonal look does not need a seasonal branch.
 */
export type SkinId = "everyday" | "pride" | "new-york";

export interface Skin {
  id: SkinId;
  /** Class applied to the shell wrapper. */
  className: string;
  name: string;
  tagline: string;
}

export const skins: Skin[] = [
  {
    id: "everyday",
    className: "skin-everyday",
    name: "Everyday",
    tagline: "Warm ivory, forest ink, the four original scenes.",
  },
  {
    id: "new-york",
    className: "skin-new-york",
    name: "New York — after hours",
    tagline:
      "Amber lamps, neon nights, and a few instant memories. Same moss, another room.",
  },
  {
    id: "pride",
    className: "skin-pride",
    name: "June — the neon room",
    tagline:
      "Neon palette, twenty-four pride portraits, and two new scenes drawn for the month.",
  },
];

export function skinById(id: string | undefined): Skin {
  return skins.find((skin) => skin.id === id) || skins[0];
}
