import type { PublicMemory } from "@/lib/cms";
import { galleryPhotos } from "./gallery";

/**
 * PLACEHOLDER TRIBUTES, not real messages. The client asked to show them on
 * the live site until real tributes come in; each card carries a "Sample" tag
 * (MemoryCard) so visitors can tell them apart.
 *  - shown by default everywhere, after any real (approved) tributes;
 *  - hidden in CI, so the tests see only real data;
 *  - SHOW_SAMPLE_MEMORIES=0 hides them, SHOW_SAMPLE_MEMORIES=1 forces them on.
 * Delete this file and its one use in `getApprovedMemories` once real tributes are in.
 */
export function showSampleMemories(env: Record<string, string | undefined> = process.env): boolean {
  if (env.SHOW_SAMPLE_MEMORIES === "1") return true;
  if (env.SHOW_SAMPLE_MEMORIES === "0") return false;
  return !env.CI;
}

/** True for a placeholder tribute (their ids cannot clash with database ids). */
export const isSampleMemory = (id: string) => id.startsWith("sample-");

const photo = (id: string) => {
  const p = galleryPhotos.find((g) => g.id === id);
  return p ? { src: p.src, width: p.width, height: p.height, alt: p.alt } : null;
};

export const sampleMemories: PublicMemory[] = [
  {
    id: "sample-1",
    message:
      "Mrs Kwaw taught me to read with patience I have never forgotten. She stayed after class until every one of us understood, and she always ended with a smile.",
    name: "Ama",
    relationship: "Former student",
    country: "Ghana",
    photo: photo("kente"),
  },
  {
    id: "sample-2",
    message:
      "Her door was always open and there was always food on the table. She made everyone feel like family, whoever they were.",
    name: "Kwesi",
    relationship: "Neighbour",
    country: "Ghana",
    photo: photo("garden"),
  },
  {
    id: "sample-3",
    message:
      "She believed in me before I believed in myself. The scholarship in her name will open doors for many more children, just as she opened them for me.",
    name: "Efua",
    relationship: "Former student",
    country: "United Kingdom",
    photo: photo("portrait"),
  },
  {
    id: "sample-4",
    message:
      "We taught side by side for twelve years. Comfort was the calm in every storm, and the first to celebrate someone else's success.",
    name: "Grace",
    relationship: "Colleague",
    country: "Ghana",
    photo: null,
  },
  {
    id: "sample-5",
    message: "Thank you for your kindness, your wisdom and your laughter. You are deeply missed.",
    name: "Yaw",
    relationship: "Family friend",
    country: "United States",
    photo: null,
  },
  {
    id: "sample-6",
    message:
      "Every Sunday she asked about my studies and reminded me to keep going. I finished my degree last year, and I know she would have been proud.",
    name: "Abena",
    relationship: "Niece",
    country: "Canada",
    photo: null,
  },
];
