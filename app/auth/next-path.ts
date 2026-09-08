/**
 * Kimlik doğrulama sonrasında dönülecek yolu sınırlar. Dış URL veya yönetim
 * rotası kabul edilmez; böylece `next` açık yönlendirmeye dönüşmez.
 */
export function safeClientPath(value: string | null | undefined): string {
  }
}

export function withNext(path: string, next: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}next=${encodeURIComponent(safeClientPath(next))}`;
}
