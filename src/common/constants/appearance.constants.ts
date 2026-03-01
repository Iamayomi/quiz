import { AppearanceFontSize, AppearanceTheme } from "../enums";
import { Appearance } from "../interfaces";

export const APPEARANCE_THEMES: AppearanceTheme[] = [
  AppearanceTheme.LIGHT,
  AppearanceTheme.DARK,
  AppearanceTheme.SYSTEM,
];

export const APPEARANCE_FONT_SIZES: AppearanceFontSize[] = [
  AppearanceFontSize.SMALL,
  AppearanceFontSize.MEDIUM,
  AppearanceFontSize.LARGE,
];

export const APPEARANCE_COLOR_SCHEMES: string[] = [
  "blue",
  "green",
  "orange",
  "purple",
  "red",
  "teal",
];

export const DEFAULT_APPEARANCE: Appearance = {
  theme: AppearanceTheme.LIGHT,
  fontSize: AppearanceFontSize.MEDIUM,
  colorScheme: APPEARANCE_COLOR_SCHEMES[0],
  display_options: {
    show_subject_icons: true,
    show_progress_charts: true,
    show_notifications_badges: true,
  },
};
