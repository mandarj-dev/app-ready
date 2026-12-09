import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  getAppPassword,
  isPasswordConfigured,
  SESSION_COOKIE,
  signSessionAsync,
  verifySessionTokenAsync,
} from "@/lib/auth-edge";

export {
  getAppPassword,
  isPasswordConfigured,
  SESSION_COOKIE,
};

export async function signSession(): Promise<string> {
  return signSessionAsync();
}

export async function isUnlocked(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionTokenAsync(jar.get(SESSION_COOKIE)?.value);
}

export function passwordsMatch(input: string): boolean {
  const expected = getAppPassword();
  if (!expected) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    timingSafeEqual(b, b);
    return false;
  }
  return timingSafeEqual(a, b);
}
