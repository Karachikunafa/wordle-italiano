// Mirror of src/lib/game/codec.ts for Node scripts (keep the two in sync).
const KEY = "parol!-it";

export function decodeText(code, salt = "") {
  try {
    const k = KEY + salt;
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((code.length + 3) % 4);
    const bytes = [...Buffer.from(b64, "base64")].map((b, i) => b ^ k.charCodeAt(i % k.length));
    return new TextDecoder().decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
}
