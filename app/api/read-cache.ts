// Browser-memory only. No storage, service worker or shared server cache.
const entries = new Map<string, { expires: number; value?: unknown; pending?: Promise<unknown> }>();

export function clearReadCache() { entries.clear(); }

export async function cachedRead<T>(key: string, ttl: number, fetcher: () => Promise<T>): Promise<T> {
  const previous = entries.get(key);
  if (previous?.pending) return previous.pending as Promise<T>;
  if (previous && previous.expires > Date.now()) return previous.value as T;
  if (entries.size >= 64) entries.delete(entries.keys().next().value!);
  const entry: { expires: number; value?: T; pending?: Promise<T> } = { expires: 0 };
  entries.set(key, entry);
  entry.pending = fetcher().then(value => {
    // A mutation/logout may have invalidated this request while in flight.
    if (entries.get(key) === entry) {
      entry.value = value;
      entry.expires = Date.now() + ttl;
      entry.pending = undefined;
    }
    return value;
  }, error => {
    if (entries.get(key) === entry) entries.delete(key);
    throw error;
  });
  return entry.pending;
}

export function readCacheTtl(path: string, authenticated: boolean) {
  const endpoint = path.split("?", 1)[0];
  if (!authenticated && endpoint === "/plans") return 30_000;
  // Excludes credentials, account security, runtime status, logs and admin APIs.
  if (authenticated && ["/services", "/invoices", "/domains", "/tickets"].includes(endpoint)) return 10_000;
  return 0;
}
