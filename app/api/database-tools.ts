/**
 * Yönetilen veritabanı kartlarında sunulan tarayıcı araçları. API ile aynı
 * kurallar: phpMyAdmin yalnız MySQL, Redis Commander yalnız Redis. Hesap
 * onayı (reauth) kapsamı istek yoluyla birebir aynı olmalı; ikisi de buradan
 * üretilir.
 */
export type DatabaseSessionTool = "adminer" | "phpmyadmin";
export type ManagedTool = DatabaseSessionTool | "mongo" | "redis";

const TOOLS_BY_ENGINE: Record<string, readonly ManagedTool[]> = {
  POSTGRESQL: ["adminer"],
  MYSQL: ["phpmyadmin", "adminer"],
  MONGODB: ["mongo"],
  REDIS: ["redis"],
};

export function managedDatabaseTools(engine: string): readonly ManagedTool[] {
  return TOOLS_BY_ENGINE[engine] ?? [];
}

export function managedToolSessionPath(databaseId: string, tool: ManagedTool): string {
  const base = `/managed-databases/${databaseId}`;
  if (tool === "mongo") return `${base}/mongo-session`;
  if (tool === "redis") return `${base}/redis-session`;
  return `${base}/session`;
}

/** Yalnız /session ucu araç seçer; diğer uçlara gövde gönderilmez. */
export function managedToolSessionBody(tool: ManagedTool): { tool: DatabaseSessionTool } | undefined {
  return tool === "adminer" || tool === "phpmyadmin" ? { tool } : undefined;
}

const ENGINE_LABELS: Record<string, string> = {
  POSTGRESQL: "PostgreSQL",
  MYSQL: "MySQL",
  MONGODB: "MongoDB",
  REDIS: "Redis",
};

export function managedEngineLabel(engine: string): string {
  return ENGINE_LABELS[engine] ?? engine;
}
