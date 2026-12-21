export function logDownloadName(now = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `deployvera-log-${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}.log`;
}
