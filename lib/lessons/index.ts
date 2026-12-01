import type { Lesson } from "@/lib/catalog";
import { CITIZENSHIP } from "@/lib/lessons/citizenship";
import { GRAMMAR } from "@/lib/lessons/grammar";
import { MATH } from "@/lib/lessons/math";
import { READING } from "@/lib/lessons/reading";
import { SPELLING } from "@/lib/lessons/spelling";

export const CORE_LESSONS: Lesson[] = [...READING, ...SPELLING, ...GRAMMAR, ...MATH, ...CITIZENSHIP].map(
  (lesson) => ({
    ...lesson,
    videoId: lesson.videoId ?? "",
    videoTitle: lesson.videoTitle ?? "",
    videoCredit: lesson.videoCredit ?? "",
  }),
);

/** Parent scripts for the first eight lessons on the shelf. */
export const FIRST_SHELF_STEPS: Record<string, { materials: string[]; teach: string[] }> = {
  "READ-K-U1-L03": {
    materials: ["A paper with a large L", "A lamp, a leaf, or a lemon to hold"],
    teach: [
      "Hold up the leaf. Say leaf, then just /l/. The tongue touches behind the top teeth.",
      "Say six words. The child taps the table only on /l/ words.",
      "Trace a large L together, then a small l.",
      "Build lap, lip, log with letter tiles. Read each one back.",
    ],
  },
  "MATH-G2-U3-L01": {
    materials: ["A real snack: a sandwich, a tortilla, or a cookie", "A table knife", "Paper circles"],
    teach: [
      "Cut the snack into two pieces that are not equal. Ask if that is fair. Then cut two equal halves.",
      "Fold a paper circle in half, then in half again. Name the pieces fourths.",
      "Ask which piece is bigger, a half or a fourth, and prove it by laying them on top of each other.",
      "Share the snack in fair fourths. Eat the lesson.",
    ],
  },
  "MATH-G3-U1-L02": {
    materials: ["Paper strips for tens", "Small squares for ones"],
    teach: [
      "Build 37 with three ten-strips and seven ones. Say it: three tens, seven ones.",
      "Write it in a place-value chart. Swap to 73. Talk about why the same digits made a different number.",
      "Trade ten ones for one ten-strip. That is regrouping.",
      "The child builds three numbers you call out, then writes them.",
    ],
  },
  "MATH-G3-U2-L04": {
    materials: ["Paper strips", "Pencil"],
    teach: [
      "Fold a strip into four equal parts. Shade one. That is one fourth: 1/4.",
      "The bottom number counts the equal parts. The top counts the shaded ones.",
      "Compare 1/2 and 1/4 by laying strips side by side.",
      "The child shades and writes three fractions on fresh strips.",
    ],
  },
  "SCI-G5-U2-L01": {
    materials: ["A potted plant or a tree outside", "A clear cup of water", "A hand lens if you have one"],
    teach: [
      "Look at one leaf closely. Name what a plant needs: light, water, air.",
      "The leaf is a kitchen: it uses sunlight, water, and carbon dioxide to make sugar, and gives off oxygen.",
      "Put a leaf in a clear cup of water in the sun for an hour. Look for tiny bubbles.",
      "Draw and label the leaf and what goes in and out.",
    ],
  },
  "HIST-G6-U1-L02": {
    materials: ["A map of the world or a globe", "Notebook"],
    teach: [
      "Find the Nile, the Tigris and Euphrates, the Indus, and the Yellow River on a map.",
      "Ask why the first cities grew by rivers: water, farming, travel, trade.",
      "Talk about what rivers required of people: shared rules, fair dealing, records.",
      "Retell the story at dinner, in your own words.",
    ],
  },
  "WRITE-G4-U2-L02": {
    materials: ["Writing paper or a card", "An envelope and a stamp"],
    teach: [
      "Pick a real person who did something kind. Name what they did.",
      "Lay out the parts: greeting, what they did, why it mattered, closing.",
      "Write a draft, read it aloud, fix one thing.",
      "Copy it neatly and mail it or hand it over this week.",
    ],
  },
  "CIV-G5-U1-L02": {
    materials: ["Two columns on paper: Needs and Wants", "A real grocery list"],
    teach: [
      "Sort a list of items into needs and wants together.",
      "Talk through one real family choice this week: what comes first, what waits.",
      "Ask how a neighbor’s need could be noticed without showing off.",
      "Write the three sentences from the worksheet.",
    ],
  },
};
