const LETTER_OR_AT = /[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż@]/;

export function isPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || LETTER_OR_AT.test(trimmed)) {
    return false;
  }

  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

export function toTelHref(value: string): string {
  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return `tel:${hasPlus ? `+${digits}` : digits}`;
}

export function isEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function listingContactMessage(title: string): string {
  return `Dzień dobry, piszę w sprawie ogłoszenia ${title.trim()}`;
}

export function toNationalPhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function toSmsHref(value: string, message: string): string {
  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = toNationalPhoneDigits(trimmed);
  const number = hasPlus ? `+${digits}` : digits;
  return `sms:${number}?body=${encodeURIComponent(message)}`;
}

export function toWhatsAppNumber(value: string): string {
  let digits = toNationalPhoneDigits(value);

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("48") && digits.length >= 11) {
    return digits;
  }

  if (digits.length === 9) {
    return `48${digits}`;
  }

  return digits;
}

export function toWhatsAppHref(value: string, message: string): string {
  return `https://wa.me/${toWhatsAppNumber(value)}?text=${encodeURIComponent(message)}`;
}

export function toCopyablePhoneNumber(value: string): string {
  return value.trim();
}
