import { AVAILABLE_LANGUAGES, DEFAULT_LANGUAGE } from "../constants";
import { LanguageCode } from "../enums";
import { LanguageOptions } from "../interfaces";

export const resolveLanguageOptions = (
  input?: LanguageOptions | LanguageCode | null
): LanguageOptions => {
  if (!input) {
    return DEFAULT_LANGUAGE;
  }

  if (typeof input === "object" && "code" in input) {
    return input as LanguageOptions;
  }

  const match = AVAILABLE_LANGUAGES.find(
    lang => lang.code === (input as LanguageCode)
  );

  return match ?? DEFAULT_LANGUAGE;
};
