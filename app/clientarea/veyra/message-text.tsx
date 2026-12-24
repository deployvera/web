import { formatSafeText } from "./model";

/**
 * Mesaj metnini güvenli biçimde basar: satır sonları ve `kod` parçaları dışında hiçbir biçimlendirme yok.
 * Değerler React metin düğümü olarak basılır (kaçışlama React'te); HTML/Markdown asla yorumlanmaz ve
 * bu klasörde ham HTML enjeksiyonu kullanılmaz (tests/unit/veyra-chat.test.mjs bunu denetler).
 */
export function MessageText({ text }: { text: string }) {
  const lines = formatSafeText(text);
  return (
    <>
      {lines.map((line, lineIndex) => (
        // Satır dizinleri sabit sırada büyür (yalnızca sona eklenir), bu yüzden anahtar olarak güvenlidir.
        <span key={lineIndex} className="block min-h-[1lh] whitespace-pre-wrap break-words">
          {line.map((part, partIndex) =>
            part.code ? (
              <code key={partIndex} className="rounded-md bg-panel-hover px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
                {part.value}
              </code>
            ) : (
              part.value
            ),
          )}
        </span>
      ))}
    </>
  );
}
