// The admin (a parent) and the children's codes - all on this phone (localStorage), never sent anywhere.
// Family-level protection only: someone who knows code can read or clear the phone's storage.
// Passwords and codes are kept as salted SHA-256 hashes, never as they were typed.

const ADMIN = "my-english-admin";

export type Secret = { salt: string; hash: string };
type AdminRecord = { password: Secret; recovery: Secret };

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(text: string): Promise<string> {
  if (crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // no WebCrypto (a page on plain http): a simple hash - this is family-level protection anyway
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return "fnv" + h.toString(16);
}

export async function makeSecret(value: string): Promise<Secret> {
  const salt = randomHex(16);
  return { salt, hash: await sha256(salt + ":" + value) };
}

export const checkSecret = async (value: string, s: Secret) => (await sha256(s.salt + ":" + value)) === s.hash;

// ---------- the admin ----------
function loadAdmin(): AdminRecord | null {
  try {
    return JSON.parse(localStorage.getItem(ADMIN) ?? "null") as AdminRecord | null;
  } catch {
    return null;
  }
}

export const hasAdmin = () => loadAdmin() !== null;

/** A recovery code to write down: 8 letters/digits, easy to read (no 0/O, 1/I). */
export function newRecoveryCode(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(8));
  const code = Array.from(r, (b) => abc[b % abc.length]).join("");
  return code.slice(0, 4) + "-" + code.slice(4);
}
const normCode = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function setAdmin(password: string, recoveryCode: string) {
  const rec: AdminRecord = { password: await makeSecret(password), recovery: await makeSecret(normCode(recoveryCode)) };
  localStorage.setItem(ADMIN, JSON.stringify(rec));
}

export async function changeAdminPassword(password: string) {
  const rec = loadAdmin();
  if (!rec) return;
  rec.password = await makeSecret(password);
  localStorage.setItem(ADMIN, JSON.stringify(rec));
}

export async function checkAdmin(password: string) {
  const rec = loadAdmin();
  return !!rec && checkSecret(password, rec.password);
}

export async function checkRecovery(code: string) {
  const rec = loadAdmin();
  return !!rec && checkSecret(normCode(code), rec.recovery);
}
