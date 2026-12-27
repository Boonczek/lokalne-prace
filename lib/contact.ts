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
