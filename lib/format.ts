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
