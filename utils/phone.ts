/**
 * Normalizes a phone number to international E.164 format (`+<digits>`) for safe
 * `tel:` and WhatsApp links. Preserves existing international numbers instead of
 * assuming every number belongs to Rwanda, and converts valid local Rwandan
 * mobile numbers (`07XXXXXXXX` / `7XXXXXXXX`) to `+2507XXXXXXXX`.
 *
 * Returns `null` for missing, malformed, or out-of-range numbers so callers
 * never render broken call or WhatsApp actions.
 */
export function normalizePhoneNumber(raw?: string | null): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject unexpected letters or symbols before stripping formatting characters.
  if (!/^[+\d\s().-]+$/.test(trimmed)) return null;

  const hasPlusPrefix = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return null;

  // Preserve explicit international numbers with leading `+`.
  if (hasPlusPrefix) {
    if (trimmed.indexOf("+") !== trimmed.lastIndexOf("+")) return null;
    return digits.length >= 7 && digits.length <= 15 ? `+${digits}` : null;
  }

  // Handle `00` international dialing prefix (e.g. `00250788111222` or `00447700900123`).
  if (digits.startsWith("00")) {
    const intlDigits = digits.slice(2);
    return intlDigits.length >= 7 && intlDigits.length <= 15
      ? `+${intlDigits}`
      : null;
  }

  // Valid local Rwandan mobile number: `07XXXXXXXX` (10 digits) or `7XXXXXXXX` (9 digits).
  if (/^07\d{8}$/.test(digits)) {
    return `+250${digits.slice(1)}`;
  }
  if (/^7\d{8}$/.test(digits)) {
    return `+250${digits}`;
  }

  // Already includes Rwanda country code without `+` (`2507XXXXXXXX`).
  if (/^2507\d{8}$/.test(digits)) {
    return `+${digits}`;
  }

  // Accept other plausible international digit-only numbers without assuming Rwanda.
  return digits.length >= 10 && digits.length <= 15 ? `+${digits}` : null;
}

export function toTelHref(raw?: string | null): string | null {
  const normalized = normalizePhoneNumber(raw);
  return normalized ? `tel:${normalized}` : null;
}

export function toWhatsAppHref(
  raw?: string | null,
  message?: string,
): string | null {
  const normalized = normalizePhoneNumber(raw);
  if (!normalized) return null;
  const digits = normalized.slice(1);
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}
