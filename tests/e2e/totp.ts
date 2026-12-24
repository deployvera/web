import crypto from "node:crypto";

function decodeBase32(input: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const character of input.toUpperCase().replace(/=|\s/g, "")) {
    const value = alphabet.indexOf(character);
    if (value < 0) throw new Error("Geçersiz base32 TOTP anahtarı");
    bits += value.toString(2).padStart(5, "0");
  }

  const bytes = [];
  for (let offset = 0; offset + 8 <= bits.length; offset += 8) {
    bytes.push(Number.parseInt(bits.slice(offset, offset + 8), 2));
  }
  return Buffer.from(bytes);
}

export function totp(secret: string, now = Date.now()) {
  const counter = Math.floor(now / 30_000);
  const value = Buffer.alloc(8);
  value.writeBigUInt64BE(BigInt(counter));

  const digest = crypto.createHmac("sha1", decodeBase32(secret)).update(value).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

/** Replay koruması nedeniyle admin girişinde kullanılan zaman dilimini tekrar kullanma. */
export async function nextTotp(secret: string, previous: string) {
  const deadline = Date.now() + 35_000;
  while (Date.now() < deadline) {
    const code = totp(secret);
    if (code !== previous) return code;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Yeni TOTP zaman dilimi beklenirken süre doldu");
}
