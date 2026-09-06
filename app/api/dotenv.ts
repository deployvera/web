/**
 * `.env` metnini ayrıştırır.
 *
 * Kullanıcının sürükleyip bıraktığı dosya tarayıcıda çözülüyor; sunucuya
 * yalnızca ad/değer çiftleri gidiyor. Böylece dosya yükleme uç noktası,
 * boyut sınırı ve geçici dosya temizliği gibi bir yığın iş gerekmiyor.
 *
 * Desteklenen biçim, dotenv'in kendi kurallarının pratikte kullanılan alt
 * kümesi: yorumlar, `export` öneki, tek/çift tırnak, tırnak içindeki
 * kaçış dizileri ve çok satırlı değerler.
 */

export type ParsedEnv = { key: string; value: string };

export type ParseResult = {
  vars: ParsedEnv[];
  /** Anlaşılamayan satırlar — kullanıcıya hangi satırın atlandığını söylüyoruz. */
  invalid: Array<{ line: number; text: string }>;
};

const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function parseDotenv(source: string): ParseResult {
  const vars: ParsedEnv[] = [];
  const invalid: ParseResult["invalid"] = [];

  const lines = source.replace(/\r\n?/g, "\n").split("\n");

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index];
    const line = raw.trim();

    if (!line || line.startsWith("#")) continue;

    const withoutExport = line.startsWith("export ") ? line.slice(7).trim() : line;
    const equals = withoutExport.indexOf("=");
    if (equals === -1) {
      invalid.push({ line: index + 1, text: line.slice(0, 60) });
      continue;
    }

    const key = withoutExport.slice(0, equals).trim();
    if (!KEY_PATTERN.test(key)) {
      invalid.push({ line: index + 1, text: line.slice(0, 60) });
      continue;
    }

    let rest = withoutExport.slice(equals + 1).trim();
    let value: string;

    const quote = rest[0];
    if (quote === '"' || quote === "'") {
      // Tırnak kapanana kadar sonraki satırları da topla (çok satırlı değer).
      let body = rest.slice(1);
      let closed = body.includes(quote);

      while (!closed && index + 1 < lines.length) {
        index += 1;
        body += `\n${lines[index]}`;
        closed = lines[index].includes(quote);
      }

      const end = body.lastIndexOf(quote);
      value = end === -1 ? body : body.slice(0, end);

      // Kaçış dizileri yalnızca çift tırnakta çözülür — dotenv de böyle yapar.
      if (quote === '"') {
        value = value.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t").replace(/\\"/g, '"');
      }
    } else {
      // Tırnaksız değerde satır sonundaki yorum değerin parçası değildir.
      const comment = rest.indexOf(" #");
      value = (comment === -1 ? rest : rest.slice(0, comment)).trim();
    }

    vars.push({ key, value });
  }

  return { vars, invalid };
}
