export function formatJobDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function warsawDayNumber(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);

  return Date.UTC(year, month - 1, day) / 86_400_000;
}

export function formatRelativeJobDate(isoDate: string, now: Date): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const daysAgo = Math.round(warsawDayNumber(now) - warsawDayNumber(date));

  if (daysAgo <= 0) {
    return "Dzisiaj";
  }

  if (daysAgo === 1) {
    return "Wczoraj";
  }

  return `${daysAgo} dni temu`;
}

const NUMERIC_PRICE_PATTERN = /^\d+(?:[.,]\d+)?$/;

export function formatJobPrice(price: string): string {
  const trimmed = price.trim();
  if (!trimmed) {
    return trimmed;
  }

  if (/zł/i.test(trimmed)) {
    return trimmed;
  }

  if (NUMERIC_PRICE_PATTERN.test(trimmed)) {
    return `${trimmed} zł`;
  }

  return trimmed;
}

export function excerpt(text: string, maxLength = 140): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trimEnd()}…`;
}
