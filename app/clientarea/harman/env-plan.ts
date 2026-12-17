/**
 * Decides, per environment variable NAME found in the repository's env example file,
 * what the one-step create flow does with it. Only names come from the API; values never do.
 * No imports on purpose: the unit tests run this file directly under Node.
 */

export type EnvAction =
  | { name: string; kind: "generate"; format: "hex" | "laravel" }
  | { name: string; kind: "database"; engine: "POSTGRESQL" | "MONGODB" }
  | { name: string; kind: "fixed"; value: string }
  | { name: string; kind: "ask" };

/** Platform-owned: the port has its own field and these prefixes are rejected by the API. */
const SKIP = /^(?:PORT|HOST|HOSTNAME)$|^(?:COOLIFY_|NIXPACKS_|DEPLOYVERA_)/i;
/** Keys issued by a third party: a random value would only break the app, so the user is asked. */
const THIRD_PARTY = /^(?:STRIPE|OPENAI|ANTHROPIC|AWS|GOOGLE|GCP|AZURE|GITHUB|GITLAB|TWILIO|SENDGRID|MAILGUN|RESEND|POSTMARK|SMTP|MAIL|SUPABASE|FIREBASE|CLOUDINARY|PUSHER|SENTRY|SLACK|DISCORD|TELEGRAM|PADDLE|IYZICO|PAYPAL|CLERK|AUTH0|ALGOLIA|MAPBOX|S3|R2|CLOUDFLARE|VERCEL|NOTION|HUBSPOT|SHOPIFY|META|FACEBOOK|TWITTER|X|LINKEDIN|GROQ|MISTRAL|COHERE|REPLICATE|HUGGINGFACE|HF|ELEVENLABS|DEEPGRAM|PINECONE|UPSTASH|NEON|PLANETSCALE|TURSO|LEMONSQUEEZY|POSTHOG|MIXPANEL|SEGMENT|AMPLITUDE|VAPI|WHATSAPP)_/i;
const ISSUED = /(?:API_KEY|ACCESS_KEY|ACCESS_KEY_ID|PUBLISHABLE_KEY|PUBLIC_KEY|CLIENT_ID|CLIENT_SECRET|WEBHOOK_SECRET|_TOKEN|_DSN)$/i;
/** Secrets the app only needs to be random and stable: generated once, never shown again. */
const GENERATE = /^(?:JWT_|SESSION_|COOKIE_)|(?:_SECRET|_SECRET_KEY|_SALT|_PEPPER|ENCRYPTION_KEY|SIGNING_KEY|_HASH_KEY)$|^(?:SECRET|SECRET_KEY|SECRET_KEY_BASE|AUTH_SECRET|NEXTAUTH_SECRET|BETTER_AUTH_SECRET|PAYLOAD_SECRET|APP_SECRET|DJANGO_SECRET_KEY|FLASK_SECRET_KEY|ENCRYPTION_KEY|N8N_ENCRYPTION_KEY)$/i;
/** Passwords of services the platform runs for the app (its own database or cache). */
const OWNED_PASSWORD = /^(?:DB|DATABASE|POSTGRES|POSTGRESQL|PG|MYSQL|MARIADB|MONGO|MONGODB|REDIS)_?PASSWORD$/i;
const POSTGRES_URL = /^(?:DATABASE_URL|POSTGRES_URL|POSTGRESQL_URL|POSTGRES_PRISMA_URL|PG_URL|DB_URL)$/i;
const MONGO_URL = /^(?:MONGODB_URI|MONGODB_URL|MONGO_URI|MONGO_URL)$/i;
const FIXED: Readonly<Record<string, string>> = { NODE_ENV: "production", APP_ENV: "production", RAILS_ENV: "production", FLASK_ENV: "production", APP_DEBUG: "false", DEBUG: "false" };

export function classifyEnvName(name: string): EnvAction | null {
  const upper = name.toUpperCase();
  if (SKIP.test(name)) return null;
  if (upper in FIXED) return { name, kind: "fixed", value: FIXED[upper] };
  if (POSTGRES_URL.test(name)) return { name, kind: "database", engine: "POSTGRESQL" };
  if (MONGO_URL.test(name)) return { name, kind: "database", engine: "MONGODB" };
  if (THIRD_PARTY.test(name) || ISSUED.test(name)) return { name, kind: "ask" };
  if (upper === "APP_KEY") return { name, kind: "generate", format: "laravel" };
  if (GENERATE.test(name) || OWNED_PASSWORD.test(name)) return { name, kind: "generate", format: "hex" };
  return { name, kind: "ask" };
}

export function planEnv(names: readonly string[]): EnvAction[] {
  const seen = new Set<string>();
  const plan: EnvAction[] = [];
  for (const name of names) {
    if (seen.has(name)) continue;
    seen.add(name);
    const action = classifyEnvName(name);
    if (action) plan.push(action);
  }
  // Only one managed database is offered; further URL names are asked like any other value.
  const first = plan.find((action) => action.kind === "database");
  return plan.map((action) => (action.kind === "database" && action !== first ? { name: action.name, kind: "ask" } : action));
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

/** 32 random bytes from the platform CSPRNG; Laravel's APP_KEY wants its own `base64:` form. */
export function generateSecret(format: "hex" | "laravel", random: (bytes: Uint8Array) => Uint8Array = (bytes) => crypto.getRandomValues(bytes)): string {
  const bytes = random(new Uint8Array(32));
  return format === "laravel" ? `base64:${toBase64(bytes)}` : toHex(bytes);
}

/** Normalises a pasted address: bare `github.com/a/b` gets https, a trailing `.git` or slash is kept as typed. */
export function normaliseRepoUrl(input: string): string {
  const value = input.trim();
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value.replace(/^\/+/, "")}`;
}

/** Which connected provider can read the repository; anything else is read as a public repository. */
export function sourceForUrl(url: string, connected: { github: boolean; gitlab: boolean }): "github" | "gitlab" | "public" {
  let host = "";
  try { host = new URL(url).hostname.toLowerCase(); } catch { return "public"; }
  if (connected.github && host === "github.com") return "github";
  if (connected.gitlab && host === "gitlab.com") return "gitlab";
  return "public";
}

/** Project name the API accepts: lowercase letters, digits and dashes. */
export function projectNameFrom(repoUrl: string): string {
  const segment = repoUrl.trim().replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop() ?? "";
  return segment.replace(/\.git$/i, "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "proje";
}
