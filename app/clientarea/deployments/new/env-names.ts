/**
 * Pure helpers for the "add the variable names found in the repository" action.
 *
 * Only NAMES come from the repository (values are never read by the API), so the
 * lines added here are always `NAME=` with an empty value for the user to fill in.
 * No imports on purpose: the unit tests run this file directly under Node.
 */

/** Same limits the API enforces on the initial environment (initial-env.js). */
const MAX_ENV_ENTRIES = 200;
const MAX_ENV_TEXT_LENGTH = 65536;
/** The port is configured on its own field, and these prefixes are owned by the platform (the API rejects them). */
const SKIPPED_NAMES: ReadonlySet<string> = new Set(["PORT"]);
const RESERVED_PREFIX = /^(?:COOLIFY_|NIXPACKS_|DEPLOYVERA_)/i;
const ASSIGNMENT = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/;

/**
 * Names that already look assigned in the textarea. A line-start scan is a superset of what the
 * dotenv parser counts (it may also see inside a multi-line value), which only ever skips a name.
 */
function assignedNames(text: string): Set<string> {
  const names = new Set<string>();
  for (const line of text.split(/\r\n|\r|\n/)) {
    const match = ASSIGNMENT.exec(line);
    if (match) names.add(match[1]);
  }
  return names;
}

/** Detected names that are not yet in the textarea and are allowed there. */
export function addableEnvNames(names: readonly string[], currentText: string): string[] {
  const present = assignedNames(currentText);
  return [...new Set(names)].filter((name) => !SKIPPED_NAMES.has(name) && !RESERVED_PREFIX.test(name) && !present.has(name));
}

/** Appends `NAME=` lines for the addable names; never changes or removes what the user typed. */
export function appendEnvNames(currentText: string, names: readonly string[]): { text: string; added: string[] } {
  const room = Math.max(0, MAX_ENV_ENTRIES - assignedNames(currentText).size);
  const added: string[] = [];
  let text = currentText;
  for (const name of addableEnvNames(names, currentText).slice(0, room)) {
    const separator = text === "" || /[\r\n]$/.test(text) ? "" : "\n";
    const next = `${text}${separator}${name}=\n`;
    if (next.length > MAX_ENV_TEXT_LENGTH) break;
    text = next;
    added.push(name);
  }
  return { text, added };
}

/** Names of parsed variables whose value is empty (they would be deployed empty). */
export function emptyEnvNames(vars: ReadonlyArray<{ key: string; value: string }>): string[] {
  return vars.filter((entry) => entry.value === "").map((entry) => entry.key);
}
