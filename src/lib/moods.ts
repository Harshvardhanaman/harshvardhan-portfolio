export type CinemaMoodId = "obsidian" | "graphite" | "navy";

export interface CinemaMood {
  id: CinemaMoodId;
  label: string;
  accentHex: string;
  glowColor: string;
  smokePalette: readonly [string, string, string];
}

export const CINEMA_MOODS: readonly CinemaMood[] = [
  {
    id: "obsidian",
    label: "Netflix Noir",
    accentHex: "#E50914",
    glowColor: "rgba(229, 9, 20, 0.24)",
    smokePalette: ["18, 18, 20", "46, 46, 52", "118, 16, 22"],
  },
  {
    id: "graphite",
    label: "Wayne Graphite",
    accentHex: "#E5E7EB",
    glowColor: "rgba(229, 231, 235, 0.18)",
    smokePalette: ["30, 34, 42", "66, 72, 84", "124, 132, 146"],
  },
  {
    id: "navy",
    label: "Gotham Midnight",
    accentHex: "#E50914",
    glowColor: "rgba(185, 28, 28, 0.24)",
    smokePalette: ["12, 20, 38", "30, 46, 74", "112, 22, 32"],
  },
] as const;

export const MOOD_STORAGE_KEY = "hv-knight-mood";
export const MOOD_CHANGE_EVENT = "hv:mood-change";

export interface MoodChangeDetail {
  nextMood: CinemaMood;
  originX: number;
  originY: number;
}

export function isValidMood(value: string | null): value is CinemaMoodId {
  return value === "obsidian" || value === "graphite" || value === "navy";
}

export function getMoodById(id: CinemaMoodId): CinemaMood {
  return CINEMA_MOODS.find((mood) => mood.id === id) ?? CINEMA_MOODS[0];
}

export function getNextMood(current: CinemaMoodId): CinemaMood {
  const index = CINEMA_MOODS.findIndex((mood) => mood.id === current);
  return CINEMA_MOODS[(index + 1) % CINEMA_MOODS.length];
}
