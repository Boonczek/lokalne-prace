export const LISTING_TTL_DAYS = 14;

export function listingExpiresAt(refreshedAt: string): Date | null {
  const refreshed = new Date(refreshedAt);
  if (Number.isNaN(refreshed.getTime())) {
    return null;
  }

  return new Date(refreshed.getTime() + LISTING_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export function isListingExpired(refreshedAt: string, now = new Date()): boolean {
  const expiresAt = listingExpiresAt(refreshedAt);
  if (!expiresAt) {
    return true;
  }

  return expiresAt.getTime() <= now.getTime();
}

export function listingCutoffIso(now = new Date()): string {
  return new Date(now.getTime() - LISTING_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
}
