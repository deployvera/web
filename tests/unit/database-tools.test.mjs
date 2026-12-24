import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { managedDatabaseTools, managedEngineLabel, managedToolSessionBody, managedToolSessionPath } from '../../app/api/database-tools.ts';

test('MySQL offers phpMyAdmin and Adminer; phpMyAdmin is never offered for other engines', () => {
  assert.deepEqual(managedDatabaseTools('MYSQL'), ['phpmyadmin', 'adminer']);
  assert.deepEqual(managedDatabaseTools('POSTGRESQL'), ['adminer']);
  assert.deepEqual(managedDatabaseTools('MONGODB'), ['mongo']);
  assert.deepEqual(managedDatabaseTools('REDIS'), ['redis']);
  assert.deepEqual(managedDatabaseTools('UNKNOWN'), []);
});

test('each tool opens its own session endpoint and only /session carries a tool choice', () => {
  assert.equal(managedToolSessionPath('db1', 'adminer'), '/managed-databases/db1/session');
  assert.equal(managedToolSessionPath('db1', 'phpmyadmin'), '/managed-databases/db1/session');
  assert.equal(managedToolSessionPath('db1', 'mongo'), '/managed-databases/db1/mongo-session');
  assert.equal(managedToolSessionPath('db1', 'redis'), '/managed-databases/db1/redis-session');
  assert.deepEqual(managedToolSessionBody('phpmyadmin'), { tool: 'phpmyadmin' });
  assert.deepEqual(managedToolSessionBody('adminer'), { tool: 'adminer' });
  assert.equal(managedToolSessionBody('redis'), undefined);
});

test('reauth intents and session requests use the same path, so the scoped grant matches', () => {
  const client = readFileSync(new URL('../../app/api/client.ts', import.meta.url), 'utf8');
  assert.match(client, /managedSession: \(id: string\) => intent\("POST", managedToolSessionPath\(id, "adminer"\)\)/);
  assert.match(client, /managedRedisSession: \(id: string\) => intent\("POST", managedToolSessionPath\(id, "redis"\)\)/);
  assert.match(client, /openManagedDatabaseSession:[\s\S]*?managedToolSessionPath\(databaseId, tool\),\s*\{ method: "POST"[^}]*body: managedToolSessionBody\(tool\) \}/);
  assert.match(client, /openManagedRedisSession:[\s\S]*?managedToolSessionPath\(databaseId, "redis"\)/);
});

test('engine labels cover every managed engine and fall back to the raw value', () => {
  assert.equal(managedEngineLabel('POSTGRESQL'), 'PostgreSQL');
  assert.equal(managedEngineLabel('MYSQL'), 'MySQL');
  assert.equal(managedEngineLabel('MONGODB'), 'MongoDB');
  assert.equal(managedEngineLabel('REDIS'), 'Redis');
  assert.equal(managedEngineLabel('OTHER'), 'OTHER');
});

test('database page and service detail share one tool launcher instead of duplicating the flow', () => {
  for (const file of ['../../app/clientarea/databases/databases.tsx', '../../app/clientarea/services/service-databases.tsx']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    if (file.endsWith('databases.tsx') && !file.includes('service-')) assert.match(source, /ManagedToolButtons/);
    assert.match(source, /useDatabaseToolLauncher/);
    assert.doesNotMatch(source, /openManagedDatabaseSession|openManagedMongoSession|openManagedRedisSession/);
  }
});
