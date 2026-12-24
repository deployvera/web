import { parse } from "yaml";
import type {
  ComposeAnalysis,
  ComposeEngine,
  ComposeIssue,
  ComposeServiceKind,
  ComposeServiceResult,
  ComposeSeverity,
} from "./compose-types";

/**
 * Pure Compose analyser: no DOM, no network, no storage. It runs in the
 * browser and in unit tests. Rules are deliberately conservative: when a
 * construct cannot be judged, it becomes a warning instead of being accepted.
 */
export const MAX_COMPOSE_BYTES = 200 * 1024;
const MAX_ALIAS_COUNT = 50;

type Dict = Readonly<Record<string, unknown>>;
type Params = Readonly<Record<string, string | number>>;

const ENGINES: ReadonlyMap<string, ComposeEngine> = new Map([
  ["postgres", "postgresql"],
  ["postgresql", "postgresql"],
  ["mysql", "mysql"],
  ["mongo", "mongodb"],
  ["mongodb", "mongodb"],
  ["redis", "redis"],
]);
// Same names the panel shows: CONNECTION_FACTS in clientarea/databases/connection-help.tsx.
const CONNECTION_VARIABLES: Readonly<Record<ComposeEngine, string>> = {
  postgresql: "DATABASE_URL",
  mysql: "DATABASE_URL",
  mongodb: "DATABASE_URL",
  redis: "REDIS_URL",
};
const HOST_NAMESPACES = ["pid", "ipc", "uts", "userns_mode", "cgroup"] as const;
const BUILD_OPTIONS = ["args", "target", "secrets", "ssh", "additional_contexts"] as const;
const UNSUPPORTED_SERVICE_FEATURES = ["extends", "configs", "secrets"] as const;
const UNCONFINED = /^(?:seccomp|apparmor|systempaths|label)[:=](?:unconfined|disable)$/i;
const HOST_PATH = /^(?:[A-Za-z]:[\\/]|\/|\.{1,2}(?:[\\/]|$)|~)/;
const WINDOWS_DRIVE = /^[A-Za-z]:[\\/]/;
const ANONYMOUS_VOLUME = "(anonymous)";

const isDict = (value: unknown): value is Dict =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Own properties only, so `toString` or `__proto__` can never be read as an option. */
const read = (source: Dict, key: string): unknown => (Object.hasOwn(source, key) ? source[key] : undefined);

const isTrue = (value: unknown) => value === true || (typeof value === "string" && /^(?:true|yes|on)$/i.test(value.trim()));

function present(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (isDict(value)) return Object.keys(value).length > 0;
  if (typeof value === "string") return value.trim() !== "";
  return value === true || (typeof value === "number" && value !== 0);
}

const toList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(String) : isDict(value) ? Object.keys(value) : typeof value === "string" ? [value] : [];

const issue = (severity: ComposeSeverity, code: string, service?: string, params?: Params): ComposeIssue => ({
  severity,
  code,
  ...(service === undefined ? {} : { service }),
  ...(params === undefined ? {} : { params }),
});

interface Classification {
  readonly kind: ComposeServiceKind;
  readonly engine?: ComposeEngine;
  readonly image?: string;
}

function imageParts(image: string): { name: string; tag?: string } {
  const noDigest = image.split("@", 1)[0];
  const last = noDigest.slice(noDigest.lastIndexOf("/") + 1);
  const colon = last.indexOf(":");
  return colon < 0 ? { name: last.toLowerCase() } : { name: last.slice(0, colon).toLowerCase(), tag: last.slice(colon + 1) };
}

function classify(body: unknown): Classification {
  if (!isDict(body)) return { kind: "unsupported" };
  if (present(read(body, "build"))) return { kind: "application" };
  const image = read(body, "image");
  if (typeof image !== "string" || image.trim() === "") return { kind: "unsupported" };
  const engine = ENGINES.get(imageParts(image.trim()).name);
  return engine ? { kind: "database", engine, image: image.trim() } : { kind: "unsupported", image: image.trim() };
}

function sourceIssues(name: string, body: Dict, kind: ComposeServiceKind, found: Classification): ComposeIssue[] {
  if (kind === "application") return buildIssues(name, read(body, "build"));
  if (kind === "database") {
    const { tag } = imageParts(found.image ?? "");
    return tag ? [issue("info", "database_version", name, { version: tag })] : [];
  }
  if (found.image) return [issue("warning", "image_only", name, { image: found.image })];
  return present(read(body, "extends")) ? [] : [issue("warning", "no_source", name)];
}

function buildIssues(name: string, build: unknown): ComposeIssue[] {
  const options = isDict(build) ? build : {};
  const context = typeof build === "string" ? build.trim() : String(read(options, "context") ?? ".").trim();
  const dockerfile = String(read(options, "dockerfile") ?? "Dockerfile").trim();
  const wrongContext = !["", ".", "./"].includes(context);
  const wrongDockerfile = !["Dockerfile", "./Dockerfile"].includes(dockerfile);
  return [
    ...(wrongContext || wrongDockerfile
      ? [issue("warning", "build_location", name, { ...(wrongContext ? { context } : {}), ...(wrongDockerfile ? { dockerfile } : {}) })]
      : []),
    ...BUILD_OPTIONS.filter((option) => present(read(options, option))).map((option) =>
      issue("warning", "build_option", name, { option }),
    ),
  ];
}

/** Options that cannot run on a shared server. For databases the managed engine replaces them, so they only warn. */
function runtimeIssues(name: string, body: Dict, kind: ComposeServiceKind): ComposeIssue[] {
  const found: Array<{ option: string; code: string; params?: Params }> = [
    ...(isTrue(read(body, "privileged")) ? [{ option: "privileged", code: "privileged" }] : []),
    ...(read(body, "network_mode") === "host" ? [{ option: "network_mode", code: "host_network" }] : []),
    ...HOST_NAMESPACES.filter((option) => read(body, option) === "host").map((option) => ({
      option,
      code: "host_namespace",
      params: { option },
    })),
    ...(present(read(body, "cap_add"))
      ? [{ option: "cap_add", code: "cap_add", params: { capabilities: toList(read(body, "cap_add")).join(", ") } }]
      : []),
    ...(present(read(body, "devices")) ? [{ option: "devices", code: "devices" }] : []),
    ...toList(read(body, "security_opt"))
      .filter((entry) => UNCONFINED.test(entry.trim()))
      .map((entry) => ({ option: "security_opt", code: "unconfined_security", params: { option: entry.trim() } })),
  ];
  if (kind === "database") {
    return found.map(({ option }) => issue("warning", "database_runtime_option", name, { option }));
  }
  const mode = read(body, "network_mode");
  const otherMode =
    typeof mode === "string" && mode !== "host" && !["", "bridge", "default"].includes(mode.trim())
      ? [issue("warning", "network_mode_other", name, { mode: mode.trim() })]
      : [];
  return [...found.map(({ code, params }) => issue("blocker", code, name, params)), ...otherMode];
}

interface VolumeRef {
  readonly kind: "bind" | "named" | "anonymous" | "variable" | "docker_socket" | "tmpfs";
  readonly source?: string;
  readonly target?: string;
}

function refFromSource(source: string, target?: string): VolumeRef {
  const kind = source.includes("docker.sock")
    ? "docker_socket"
    : HOST_PATH.test(source)
      ? "bind"
      : source.startsWith("$")
        ? "variable"
        : "named";
  return { kind, source, ...(target === undefined ? {} : { target }) };
}

function volumeRef(entry: unknown): VolumeRef | null {
  if (isDict(entry)) {
    const type = String(read(entry, "type") ?? "");
    const source = read(entry, "source");
    const target = read(entry, "target");
    const targetText = typeof target === "string" ? target : undefined;
    if (type === "tmpfs") return { kind: "tmpfs" };
    if (typeof source !== "string" || source === "") return type === "volume" || type === "" ? { kind: "anonymous", target: targetText } : null;
    const ref = refFromSource(source, targetText);
    return type === "bind" && ref.kind === "named" ? { ...ref, kind: "bind" } : ref;
  }
  if (typeof entry !== "string" || entry.trim() === "") return null;
  const text = entry.trim();
  const separator = text.indexOf(":", WINDOWS_DRIVE.test(text) ? 2 : 0);
  if (separator < 0) return WINDOWS_DRIVE.test(text) ? refFromSource(text) : { kind: "anonymous", target: text };
  return refFromSource(text.slice(0, separator), text.slice(separator + 1).split(":", 1)[0]);
}

/** A named volume can hide a host directory through driver_opts (`o: bind`). */
function hiddenHostPath(topVolumes: Dict, name: string): string | null {
  const definition = read(topVolumes, name);
  const options = isDict(definition) ? read(definition, "driver_opts") : undefined;
  if (!isDict(options)) return null;
  const device = String(read(options, "device") ?? "");
  return /\bbind\b/.test(String(read(options, "o") ?? "")) || HOST_PATH.test(device) ? device || name : null;
}

function volumeIssues(name: string, body: Dict, kind: ComposeServiceKind, topVolumes: Dict): ComposeIssue[] {
  const refs = (Array.isArray(read(body, "volumes")) ? (read(body, "volumes") as unknown[]) : [])
    .map(volumeRef)
    .filter((ref): ref is VolumeRef => ref !== null && ref.kind !== "tmpfs");
  return refs.map((ref) => {
    const label = ref.source ?? ANONYMOUS_VOLUME;
    const withTarget = (extra: Record<string, string>): Params => ({ ...extra, ...(ref.target ? { target: ref.target } : {}) });
    if (kind === "database") return issue("warning", "database_data", name, withTarget({ volume: label }));
    if (ref.kind === "docker_socket") return issue("blocker", "docker_socket", name, { source: label });
    if (ref.kind === "bind") return issue("blocker", "host_mount", name, { source: label });
    if (ref.kind === "variable") return issue("warning", "volume_variable", name, { source: label });
    const hidden = ref.source === undefined ? null : hiddenHostPath(topVolumes, ref.source);
    return hidden === null
      ? issue("warning", "named_volume", name, withTarget({ volume: label }))
      : issue("blocker", "host_mount", name, { source: hidden });
  });
}

function containerPorts(value: unknown): string[] {
  const entries = Array.isArray(value) ? value : [];
  const ports = entries.flatMap((entry): string[] => {
    if (isDict(entry)) return read(entry, "target") === undefined ? [] : [String(read(entry, "target"))];
    if (typeof entry !== "string" && typeof entry !== "number") return [];
    const text = String(entry).split("/", 1)[0];
    return [text.slice(text.lastIndexOf(":") + 1)];
  });
  return ports.filter((port, index) => ports.indexOf(port) === index);
}

function portInfo(name: string, body: Dict): { port: number | undefined; issues: ComposeIssue[] } {
  const published = containerPorts(read(body, "ports"));
  const ports = published.length > 0 ? published : containerPorts(read(body, "expose"));
  const single = ports.length === 1 && /^\d+$/.test(ports[0]);
  if (single) return { port: Number(ports[0]), issues: [] };
  const many = ports.length > 1 || (ports.length === 1 && ports[0].includes("-"));
  return { port: undefined, issues: many ? [issue("warning", "multiple_ports", name, { ports: ports.join(", ") })] : [] };
}

function envEntries(environment: unknown): Array<[string, string]> {
  if (Array.isArray(environment)) {
    return environment
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry): [string, string] => {
        const at = entry.indexOf("=");
        return at < 0 ? [entry, ""] : [entry.slice(0, at), entry.slice(at + 1)];
      });
  }
  return isDict(environment)
    ? Object.entries(environment).map(([key, value]): [string, string] => [key, value == null ? "" : String(value)])
    : [];
}

function hostnameIssues(name: string, body: Dict, kinds: ReadonlyMap<string, ComposeServiceKind>): ComposeIssue[] {
  const entries = envEntries(read(body, "environment"));
  const found = [...kinds.entries()]
    .filter(([other]) => other !== name)
    .flatMap(([other, target]) => {
      const escaped = other.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(?:^|://|@)${escaped}(?::\\d+|[/?]|$)`);
      return entries.filter(([, value]) => pattern.test(value.trim())).map(([variable]) => ({ host: other, variable, target }));
    });
  return found.map((params) => issue("info", "service_hostname", name, params));
}

function applicationIssues(name: string, body: Dict, kinds: ReadonlyMap<string, ComposeServiceKind>): ComposeIssue[] {
  const deploy = read(body, "deploy");
  const replicas = isDict(deploy) ? Number(read(deploy, "replicas")) : 0;
  const labels = toList(read(body, "labels"));
  const flags: Array<[boolean, ComposeSeverity, string, Params?]> = [
    [replicas > 1, "warning", "replicas", { count: replicas }],
    ...(["command", "entrypoint"] as const).map((option): [boolean, ComposeSeverity, string, Params] => [
      present(read(body, option)),
      "warning",
      "command_override",
      { option },
    ]),
    [present(read(body, "extra_hosts")), "warning", "extra_hosts"],
    [present(read(body, "links")), "warning", "links"],
    [present(read(body, "depends_on")), "info", "depends_on"],
    [present(read(body, "env_file")), "info", "env_file"],
    [present(read(body, "environment")), "info", "environment"],
    [present(read(body, "healthcheck")), "info", "healthcheck"],
    [present(read(body, "restart")), "info", "restart"],
    [
      (isDict(deploy) && present(read(deploy, "resources"))) || ["mem_limit", "cpus"].some((key) => present(read(body, key))),
      "info",
      "resources",
    ],
    [labels.some((label) => label.toLowerCase().includes("traefik.")), "info", "reverse_proxy_labels"],
  ];
  return [
    ...flags.filter(([active]) => active).map(([, severity, code, params]) => issue(severity, code, name, params)),
    ...hostnameIssues(name, body, kinds),
  ];
}

function analyzeService(
  name: string,
  body: unknown,
  kinds: ReadonlyMap<string, ComposeServiceKind>,
  topVolumes: Dict,
): ComposeServiceResult {
  const found = classify(body);
  if (!isDict(body)) return { name, kind: found.kind, issues: [issue("warning", "no_source", name)] };
  const port = found.kind === "application" ? portInfo(name, body) : { port: undefined, issues: [] as ComposeIssue[] };
  const issues = [
    ...sourceIssues(name, body, found.kind, found),
    ...UNSUPPORTED_SERVICE_FEATURES.filter((feature) => present(read(body, feature))).map((feature) =>
      issue("warning", "unsupported_feature", name, { feature }),
    ),
    ...(present(read(body, "profiles")) ? [issue("warning", "profiles", name, { profiles: toList(read(body, "profiles")).join(", ") })] : []),
    ...runtimeIssues(name, body, found.kind),
    ...(found.kind === "database"
      ? (["command", "entrypoint"] as const)
          .filter((option) => present(read(body, option)))
          .map((option) => issue("warning", "database_runtime_option", name, { option }))
      : []),
    ...volumeIssues(name, body, found.kind, topVolumes),
    ...(found.kind === "application" ? [...port.issues, ...applicationIssues(name, body, kinds)] : []),
  ];
  return {
    name,
    kind: found.kind,
    ...(found.engine ? { engine: found.engine, connectionVariable: CONNECTION_VARIABLES[found.engine] } : {}),
    ...(port.port === undefined ? {} : { port: port.port }),
    issues,
  };
}

function parseCompose(text: string): unknown {
  // `error` keeps warnings out of the console but still throws on invalid YAML.
  return parse(text, { maxAliasCount: MAX_ALIAS_COUNT, merge: true, logLevel: "error" });
}

export function analyzeCompose(text: string): ComposeAnalysis {
  if (text.length > MAX_COMPOSE_BYTES || new TextEncoder().encode(text).length > MAX_COMPOSE_BYTES) {
    return { ok: false, error: "too_large" };
  }
  if (text.trim() === "") return { ok: false, error: "empty" };
  let document: unknown;
  try {
    document = parseCompose(text);
  } catch {
    return { ok: false, error: "invalid_yaml" };
  }
  if (document === null || document === undefined) return { ok: false, error: "empty" };
  const services = isDict(document) ? read(document, "services") : undefined;
  if (!isDict(document) || !isDict(services) || Object.keys(services).length === 0) {
    return { ok: false, error: "not_compose" };
  }
  const entries = Object.entries(services);
  const kinds = new Map(entries.map(([name, body]) => [name, classify(body).kind]));
  const topVolumes = isDict(read(document, "volumes")) ? (read(document, "volumes") as Dict) : {};
  const results = entries.map(([name, body]) => analyzeService(name, body, kinds, topVolumes));
  const projectIssues = present(read(document, "include")) ? [issue("warning", "unsupported_feature", undefined, { feature: "include" })] : [];
  const count = (kind: ComposeServiceKind) => results.filter((item) => item.kind === kind).length;
  return {
    ok: true,
    services: results,
    issues: [...projectIssues, ...results.flatMap((item) => item.issues)],
    counts: { applications: count("application"), databases: count("database"), unsupported: count("unsupported") },
  };
}
