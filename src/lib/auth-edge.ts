export const SESSION_COOKIE = "model_lab_session";
export const SESSION_VALUE = "unlocked";
export const SAMPLE_PASSWORD = "lab";

export function getAppPassword(): string {
  const fromEnv = process.env.APP_PASSWORD?.trim();
  return fromEnv && fromEnv.length > 0 ? fromEnv : SAMPLE_PASSWORD;
}

export function isUsingSamplePassword(): boolean {
  return !process.env.APP_PASSWORD?.trim();
}

export function signingKey(): string {
  return `model-lab:${getAppPassword()}`;
}

async function hmacHex(message: string, key: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message));
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function signSessionAsync(): Promise<string> {
  const sig = await hmacHex(SESSION_VALUE, signingKey());
  return `${SESSION_VALUE}.${sig}`;
}

export async function verifySessionTokenAsync(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  const expected = await signSessionAsync();
  if (token.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < token.length; i++) {
    mismatch |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}
