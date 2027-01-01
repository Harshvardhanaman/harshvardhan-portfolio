export type CinemaMoodId = "gotham" | "plum" | "forest";

export interface CinemaMood {
  id: CinemaMoodId;
  label: string;
  accentHex: string;
  glowColor: string;
  smokePalette: readonly [string, string, string];
}

export const CINEMA_MOODS: readonly CinemaMood[] = [
  {
    id: "gotham",
    label: "Gotham Night",
    accentHex: "#D4AF37",
    glowColor: "rgba(212, 175, 55, 0.22)",
    smokePalette: ["26, 30, 38", "68, 76, 90", "130, 114, 72"],
  },
  {
    id: "plum",
    label: "Royal Plum & Gold",
    accentHex: "#E2B954",
    glowColor: "rgba(226, 185, 84, 0.22)",
    smokePalette: ["38, 22, 54", "82, 48, 108", "168, 134, 68"],
  },
  {
    id: "forest",
    label: "Sovereign Emerald & Coral",
    accentHex: "#EE765F",
    glowColor: "rgba(238, 118, 95, 0.22)",
    smokePalette: ["14, 42, 32", "32, 76, 58", "196, 104, 86"],
  },
] as const;

export const MOOD_STORAGE_KEY = "hv-royal-mood-v2";
export const MOOD_CHANGE_EVENT = "hv:mood-change";

export interface MoodChangeDetail {
  nextMood: CinemaMood;
  originX: number;
  originY: number;
}

export function isValidMood(value: string | null): value is CinemaMoodId {
  return value === "gotham" || value === "plum" || value === "forest";
}

export function getMoodById(id: CinemaMoodId): CinemaMood {
  return CINEMA_MOODS.find((mood) => mood.id === id) ?? CINEMA_MOODS[0];
}

export function getNextMood(current: CinemaMoodId): CinemaMood {
  const index = CINEMA_MOODS.findIndex((mood) => mood.id === current);
  return CINEMA_MOODS[(index + 1) % CINEMA_MOODS.length];
}
