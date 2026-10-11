const LOOPBACK_HOSTS = ["localhost", "127.0.0.1", "[::1]"];
const LOOPBACK_BINDINGS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
const HOSTNAME = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function parseAllowedHosts(raw: string | undefined) {
  if (!raw?.trim()) return [];
  const hosts = raw.split(",").map((host) => host.trim()).filter(Boolean);
  for (const host of hosts) {
    if (host === "*" || host.includes("://") || host.includes("/") || (!HOSTNAME.test(host) && !IPV4.test(host))) {
      throw new Error(`DEV_SERVER_ALLOWED_HOSTS contains an invalid hostname: ${host}`);
    }
  }
  return [...new Set(hosts)];
}

export function resolveDevServerSecurity(
  env: Record<string, string | undefined>,
  useApiProxy: boolean,
) {
  if (useApiProxy) {
    return { host: "127.0.0.1", allowedHosts: [...LOOPBACK_HOSTS] };
  }

  const host = env.DEV_SERVER_HOST?.trim() || "127.0.0.1";
  const remoteAllowedHosts = parseAllowedHosts(env.DEV_SERVER_ALLOWED_HOSTS);
  if (!LOOPBACK_BINDINGS.has(host) && remoteAllowedHosts.length === 0) {
    throw new Error("Remote development requires DEV_SERVER_ALLOWED_HOSTS with exact hostnames or IP addresses");
  }

  return {
    host,
    allowedHosts: [...new Set([...LOOPBACK_HOSTS, ...remoteAllowedHosts])],
  };
}
