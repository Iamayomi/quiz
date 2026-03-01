import { AppearanceFontSize, AppearanceTheme } from "../enums";

export interface AppearanceDisplayOptions {
  show_subject_icons: boolean;
  show_progress_charts: boolean;
  show_notifications_badges: boolean;
}

export interface Appearance {
  theme: AppearanceTheme;
  colorScheme: string;
  fontSize: AppearanceFontSize;
  display_options: AppearanceDisplayOptions;
}
