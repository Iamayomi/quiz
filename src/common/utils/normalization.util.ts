export class NormalizationUtil {
  static normalizeEmail(email?: string | null): string | undefined {
    if (!email) return undefined;

    const trimmed = email.trim();
    if (!trimmed) return undefined;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return undefined;
    }

    return trimmed.toLowerCase();
  }

  /**
   * Normalizes Nigerian phone numbers into E.164 format
   * (best-effort without bringing in libphonenumber for this service).
   * Other country formats fall back to stripping separators.
   */
  static normalizePhone(phone?: string | null): string | undefined {
    if (!phone) {
      return undefined;
    }

    const cleaned = phone.trim();
    if (!cleaned) {
      return undefined;
    }

    // Remove every character except digits and leading +
    const sanitized = cleaned.replace(/[^\d+]/g, '');
    if (!sanitized) {
      return undefined;
    }

    // Already in E.164 format
    if (sanitized.startsWith('+')) {
      return sanitized;
    }

    // Handle Nigerian specific formats
    if (sanitized.startsWith('234')) {
      return `+${sanitized}`;
    }

    if (sanitized.startsWith('0') && sanitized.length === 11) {
      return `+234${sanitized.substring(1)}`;
    }

    if (/^\d{10}$/.test(sanitized)) {
      return `+234${sanitized}`;
    }

    // Fall back to prefixing with +
    return `+${sanitized}`;
  }
}
