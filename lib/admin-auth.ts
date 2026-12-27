import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "lp_admin";

export function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password ? password : null;
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(getAdminPassword());
}

function adminSessionValue(password: string): string {
  return createHmac("sha256", password).update("lokalne-prace-admin").digest("hex");
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function passwordMatches(candidate: string): boolean {
  const password = getAdminPassword();
  if (!password) {
    return false;
  }

  return safeEqual(candidate, password);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const password = getAdminPassword();
  if (!password) {
    return false;
  }

  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!value) {
    return false;
  }

  return safeEqual(value, adminSessionValue(password));
}

export async function setAdminSession(): Promise<void> {
  const password = getAdminPassword();
  if (!password) {
    return;
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, adminSessionValue(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export function getCleanupSecret(): string | null {
  const secret = process.env.CLEANUP_SECRET?.trim();
  return secret ? secret : null;
}

export function cleanupSecretMatches(candidate: string | null): boolean {
  const secret = getCleanupSecret();
  if (!secret || !candidate) {
    return false;
  }

  return safeEqual(candidate, secret);
}
