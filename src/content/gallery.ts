import { portrait } from "./site";

export type GalleryPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Verified caption only. Never invent context (PRD §20.6). */
  caption?: string;
};

/**
 * Family-approved photographs. These move to the CMS media library in M2.
 * The client-supplied portrait plus the two family photographs placed in the
 * approved Figma home page (kente portrait and the garden photograph).
 */
export const galleryPhotos: GalleryPhoto[] = [
  {
    id: "kente",
    src: "/images/figma/comfort-kente.jpg",
    width: 960,
    height: 1280,
    alt: "Comfort Kwaw smiling outdoors, wearing kente and a beaded necklace.",
  },
  {
    id: "portrait",
    src: portrait.src,
    width: portrait.width,
    height: portrait.height,
    alt: portrait.alt,
  },
  {
    id: "garden",
    src: "/images/figma/comfort-couple-garden.jpg",
    width: 960,
    height: 1280,
    alt: "Comfort Kwaw in kente beside her husband in a summer garden.",
  },
];

/** The photograph the home page's "Remembering Comfort" section shows in the design. */
export const REMEMBERING_PHOTO_ID = "garden";
