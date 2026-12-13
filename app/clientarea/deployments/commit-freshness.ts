export type CommitFreshness = "current" | "different" | "unknown";
export function compareCommits(
  latest?: string | null,
  deployed?: string | null,
): CommitFreshness {
  const a = latest?.trim().toLowerCase(),
    b = deployed?.trim().toLowerCase();
  if (!a || !b || !/^[a-f0-9]{7,40}$/.test(a) || !/^[a-f0-9]{7,40}$/.test(b))
    return "unknown";
  return a.startsWith(b) || b.startsWith(a) ? "current" : "different";
}
