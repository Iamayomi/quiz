import { LanguageCode, LanguageName } from "@/common/enums";
import { LanguageOptions } from "../interfaces";

export const DEFAULT_LANGUAGE: LanguageOptions = {
  code: LanguageCode.EN,
  short: "EN",
  name: LanguageName.ENGLISH,
  native_name: "English",
  description: "Default Language",
};

export const AVAILABLE_LANGUAGES: LanguageOptions[] = [
  {
    code: LanguageCode.EN,
    short: "EN",
    name: LanguageName.ENGLISH,
    native_name: "English",
    description: "Default Language",
  },
  {
    code: LanguageCode.HA,
    short: "HA",
    name: LanguageName.HAUSA,
    native_name: "Harshen Hausa",
  },
  {
    code: LanguageCode.YO,
    short: "YO",
    name: LanguageName.YORUBA,
    native_name: "Èdè Yorùbá",
  },
  {
    code: LanguageCode.IG,
    short: "IG",
    name: LanguageName.IGBO,
    native_name: "Asụsụ Igbo",
  },
  {
    code: LanguageCode.PD,
    short: "PD",
    name: LanguageName.PIDGIN,
    native_name: "Nigerian Pidgin",
    is_default: false,
  },
  {
    code: LanguageCode.FR,
    short: "FR",
    name: LanguageName.FRENCH,
    native_name: "Français",
  },
];
