/**
 * Şifre gücü tahmini ve güçlü şifre üretimi.
 *
 * Tahmin bir YAKLAŞIMDIR, kesin bir ölçü değil. "Büyük harf + rakam var mı"
 * diye bakan denetimler kötüdür: `Parola1!` hepsini geçer ama gerçekte
 * zayıftır. Burada uzunluk ve karakter çeşitliliğinden entropi hesaplanıp
 * yaygın kalıplar (tekrar, ardışık dizi, klavye sırası, bilinen şifreler)
 * ceza olarak düşülüyor — bu, gerçek kırılma maliyetine daha yakın.
 *
 * Kütüphane (zxcvbn) daha isabetli olurdu ama birkaç yüz kilobayt sözlük
 * taşıyor; giriş ekranının açılış süresine değmedi.
 */

export type Strength = {
  /** 0–4: çok zayıf → çok güçlü. */
  score: 0 | 1 | 2 | 3 | 4;
  entropyBits: number;
  /** Kullanıcıya gösterilecek en önemli sorun (çeviri anahtarı). */
  issue: "short" | "common" | "repeat" | "sequence" | "classes" | null;
};

/** En çok kullanılan şifrelerin küçük bir listesi ve Türkçe yaygınları. */
const COMMON = new Set([
  "123456", "password", "123456789", "12345678", "qwerty", "111111", "1234567",
  "sifre", "parola", "qwerty123", "iloveyou", "admin", "welcome", "monkey",
  "1234567890", "abc123", "123123", "qazwsx", "asdasd", "galatasaray",
  "fenerbahce", "besiktas", "trabzonspor", "istanbul", "ankara", "turkiye",
  "password1", "sifre123", "parola123", "deneme123",
]);

const CLASSES: Array<[RegExp, number]> = [
  [/[a-z]/, 26],
  [/[A-Z]/, 26],
  [/[0-9]/, 10],
  [/[^a-zA-Z0-9]/, 33],
];

/** Aynı karakterin üç ya da daha fazla tekrarı: "aaa", "111". */
const hasRepeat = (value: string) => /(.)\1{2,}/.test(value);

/** Ardışık dizi: "abcd", "1234", "wxyz" ya da tersi. */
function hasSequence(value: string) {
  const lower = value.toLowerCase();
  for (let i = 0; i + 3 < lower.length + 1; i += 1) {
    const slice = lower.slice(i, i + 4);
    if (slice.length < 4) break;

    let ascending = true;
    let descending = true;
    for (let k = 1; k < slice.length; k += 1) {
      const delta = slice.charCodeAt(k) - slice.charCodeAt(k - 1);
      if (delta !== 1) ascending = false;
      if (delta !== -1) descending = false;
    }
    if (ascending || descending) return true;
  }
  return false;
}

const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"];

function hasKeyboardRun(value: string) {
  const lower = value.toLowerCase();
  return KEYBOARD_ROWS.some((row) => {
    for (let i = 0; i + 4 <= row.length; i += 1) {
      if (lower.includes(row.slice(i, i + 4))) return true;
    }
    return false;
  });
}

export function estimateStrength(password: string): Strength {
  if (!password) return { score: 0, entropyBits: 0, issue: "short" };

  const alphabet = CLASSES.reduce(
    (total, [pattern, size]) => (pattern.test(password) ? total + size : total),
    0,
  );
  const classCount = CLASSES.filter(([pattern]) => pattern.test(password)).length;

  // Kaba entropi: log2(alfabe) × uzunluk.
  let bits = password.length * Math.log2(Math.max(alphabet, 2));

  let issue: Strength["issue"] = null;

  // Yaygın şifreler sözlükte; uzunluğu ne olursa olsun neredeyse bedava.
  const normalized = password.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (COMMON.has(normalized)) {
    bits = Math.min(bits, 12);
    issue = "common";
  } else if (hasKeyboardRun(password) || hasSequence(password)) {
    // Ardışık dizi arama uzayını çok küçültüyor.
    bits *= 0.55;
    issue = "sequence";
  } else if (hasRepeat(password)) {
    bits *= 0.7;
    issue = "repeat";
  } else if (password.length < 12) {
    issue = "short";
  } else if (classCount < 3) {
    issue = "classes";
  }

  // Eşikler kaba kuvvet maliyetine göre: 28 bit dakikalar, 60 bit yıllar.
  const score = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;

  return { score: score as Strength["score"], entropyBits: Math.round(bits), issue };
}

/**
 * Güçlü şifre üretir.
 *
 * `crypto.getRandomValues` kullanılıyor; `Math.random()` tahmin edilebilir
 * ve şifre üretiminde kullanılmamalı. Karışabilen karakterler (0/O, 1/l/I)
 * çıkarıldı: kullanıcı şifreyi bir yere not edip yanlış okumasın.
 */
const POOL = {
  lower: "abcdefghijkmnpqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digit: "23456789",
  symbol: "!@#$%^&*-_=+?",
};

function pick(source: string, count: number) {
  const values = new Uint32Array(count);
  crypto.getRandomValues(values);
  // Modulo sapmasını önemsemeyecek kadar küçük havuzlar; yine de
  // reddetme örneklemesiyle eşit dağılım sağlıyoruz.
  return Array.from(values, (value, index) => {
    let v = value;
    const limit = Math.floor(0xffffffff / source.length) * source.length;
    while (v >= limit) {
      const retry = new Uint32Array(1);
      crypto.getRandomValues(retry);
      v = retry[0];
    }
    void index;
    return source[v % source.length];
  });
}

export function generatePassword(length = 20): string {
  // Her sınıftan en az bir karakter garantili; kalanı karışık havuzdan.
  const required = [
    ...pick(POOL.lower, 1),
    ...pick(POOL.upper, 1),
    ...pick(POOL.digit, 1),
    ...pick(POOL.symbol, 1),
  ];
  const all = POOL.lower + POOL.upper + POOL.digit + POOL.symbol;
  const rest = pick(all, Math.max(0, length - required.length));

  // Zorunlu karakterler hep baştaysa desen oluşur; karıştırıyoruz.
  const chars = [...required, ...rest];
  const order = new Uint32Array(chars.length);
  crypto.getRandomValues(order);
  return chars
    .map((char, index) => ({ char, key: order[index] }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.char)
    .join("");
}
