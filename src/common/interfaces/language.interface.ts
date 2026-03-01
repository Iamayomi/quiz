import { LanguageCode } from "../enums";

export interface LanguageOptions {
  code: LanguageCode;
  short: string;
  name: string;
  native_name: string;
  description?: string;
  is_default?: boolean;
}
