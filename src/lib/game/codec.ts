/**
 * Light obfuscation for words travelling in API responses and duel links, so a
 * glance at the network tab or a shared URL does not spoil the answer.
 * This is NOT security: the browser must be able to decode it.
 */
const KEY = "parol!-it";

function toBase64Url(bytes: number[]): string {
  const bin = String.fromCharCode(...bytes);
  const b64 = typeof btoa === "function" ? btoa(bin) : Buffer.from(bin, "binary").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): number[] {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  return Array.from(bin, (c) => c.charCodeAt(0));
}

export function encodeText(text: string, salt = ""): string {
  const k = KEY + salt;
  const bytes = Array.from(new TextEncoder().encode(text));
  return toBase64Url(bytes.map((b, i) => b ^ k.charCodeAt(i % k.length)));
}

export function decodeText(code: string, salt = ""): string | null {
  try {
    const k = KEY + salt;
    const bytes = fromBase64Url(code).map((b, i) => b ^ k.charCodeAt(i % k.length));
    return new TextDecoder().decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
}
