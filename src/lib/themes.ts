export type ThemeId = "circuit" | "sakura" | "olive" | "famicom" | "violet";

export type ThemeOption = {
  id: ThemeId;
  name: string;
  description: string;
  swatches: string[];
};

export const THEME_STORAGE_KEY = "gogba-theme";
export const DEFAULT_THEME: ThemeId = "circuit";

export const themes: ThemeOption[] = [
  {
    id: "circuit",
    name: "Circuit",
    description: "Dark glass, mint grid, arcade workbench.",
    swatches: ["#0b0f12", "#11171b", "#66e0b5", "#f0d36b"],
  },
  {
    id: "sakura",
    name: "Sakura",
    description: "Soft handheld pink with crisp teal controls.",
    swatches: ["#fff6f7", "#f8dfe7", "#e85d8f", "#168c8c"],
  },
  {
    id: "olive",
    name: "Olive",
    description: "DMG-inspired green shell and LCD contrast.",
    swatches: ["#12160d", "#27351d", "#a8c66c", "#e0d56a"],
  },
  {
    id: "famicom",
    name: "Famicom",
    description: "Warm ivory panels, red accents, blue status.",
    swatches: ["#f7f0df", "#d8d0bc", "#b83336", "#245a8f"],
  },
  {
    id: "violet",
    name: "Violet",
    description: "Late-night neon violet with amber highlights.",
    swatches: ["#0d0b18", "#18132a", "#9b7cff", "#ffbf69"],
  },
];

export function isThemeId(value: string | null): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}
