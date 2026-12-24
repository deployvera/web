import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  backupBadge, backupRows, bannerState, canSkipSnapshot, formatBytes, restoreConfirmed, restoreErrorKind, storedWhere, BACKED_UP_ENGINES,
} from '../../app/clientarea/databases/backup-view.ts';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('storage location is derived only from what the API reports', () => {
  assert.equal(storedWhere({ onServer: true, offsite: true }), 'both');
  assert.equal(storedWhere({ onServer: true, offsite: false }), 'server');
  assert.equal(storedWhere({ onServer: false, offsite: true }), 'offsite');
  assert.equal(storedWhere({ onServer: false, offsite: false }), 'none');
});

test('sizes are formatted honestly and unknown sizes stay unknown', () => {
  assert.equal(formatBytes(null), '—');
  assert.equal(formatBytes(undefined), '—');
  assert.equal(formatBytes(-1), '—');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(5 * 1048576), '5.0 MB');
  assert.equal(formatBytes(3 * 1073741824), '3.00 GB');
});

test('banner state covers ok, failing, stale, pending, unconfigured, legacy API and Redis', () => {
  const base = { schedules: [], executions: [], fetchedAt: 'x' };
  assert.equal(bannerState(undefined), null);
  assert.equal(bannerState({ ...base, supported: false, reason: 'redis_not_backed_up' }), null);
  assert.equal(bannerState({ ...base, state: 'ok' }), 'ok');
  assert.equal(bannerState({ ...base, state: 'failing' }), 'failing');
  assert.equal(bannerState({ ...base, state: 'stale' }), 'stale');
  assert.equal(bannerState({ ...base, state: 'pending' }), 'pending');
  assert.equal(bannerState({ ...base, state: 'not_configured' }), 'not_configured');
  assert.equal(bannerState(base), 'legacy', 'an API without the new fields is not reported as healthy');
});

test('rows come from backups; an old API never offers restore buttons', () => {
  const item = { id: 'a', status: 'success', createdAt: '2026-12-10T03:00:00Z', sizeBytes: 5, onServer: true, offsite: true, restorable: true };
  assert.deepEqual(backupRows({ schedules: [], executions: [], fetchedAt: 'x', backups: [item] }), [item]);
  const legacy = backupRows({ schedules: [], executions: [{ id: 'e', status: 'success', sizeBytes: 1, createdAt: null }], fetchedAt: 'x' });
  assert.equal(legacy.length, 1);
  assert.equal(legacy[0].restorable, false);
  assert.equal(legacy[0].onServer, undefined, 'legacy rows never claim a location');
  assert.equal(storedWhere(legacy[0]), 'unknown');
  assert.deepEqual(backupRows(undefined), []);
  assert.deepEqual(backupRows({ schedules: [], fetchedAt: 'x' }), [], 'missing executions does not throw');
  assert.deepEqual(backupRows({ schedules: [], executions: null, fetchedAt: 'x' }), []);
});

test('restore errors map to specific kinds and only snapshot problems allow skipping the snapshot', () => {
  assert.equal(restoreErrorKind('PRE_RESTORE_SNAPSHOT_FAILED'), 'snapshot');
  assert.equal(restoreErrorKind('PRE_RESTORE_SNAPSHOT_TIMEOUT'), 'snapshot');
  assert.equal(restoreErrorKind('PRE_RESTORE_SNAPSHOT_WOULD_EVICT'), 'evict');
  assert.equal(restoreErrorKind('RESTORE_IN_PROGRESS'), 'running');
  assert.equal(restoreErrorKind('BACKUP_NOT_RESTORABLE'), 'notRestorable');
  assert.equal(restoreErrorKind('BACKUP_NOT_FOUND'), 'notRestorable');
  assert.equal(restoreErrorKind('DATABASE_NOT_RUNNING'), 'notRunning');
  assert.equal(restoreErrorKind('SOMETHING_ELSE'), 'generic');
  assert.equal(restoreErrorKind(undefined), 'generic');
  assert.equal(canSkipSnapshot('snapshot'), true);
  assert.equal(canSkipSnapshot('evict'), true);
  for (const kind of ['running', 'notRestorable', 'notRunning', 'generic']) assert.equal(canSkipSnapshot(kind), false, kind);
});

test('restore needs the exact database name', () => {
  assert.equal(restoreConfirmed('main', 'main'), true);
  assert.equal(restoreConfirmed('Main', 'main'), false);
  assert.equal(restoreConfirmed('main ', 'main'), false);
  assert.equal(restoreConfirmed('', ''), false);
  assert.equal(restoreConfirmed('x', undefined), false);
});

test('only engines the API backs up get a backup list; Redis gets an explicit notice', () => {
  assert.deepEqual(BACKED_UP_ENGINES, ['POSTGRESQL', 'MYSQL', 'MONGODB']);
  const component = read('app/clientarea/databases/database-backups.tsx');
  assert.match(component, /isRedis\s*=\s*engine === "REDIS"/);
  assert.match(component, /copy\.redis/);
});

test('scheduled restore reuses re-auth, the database-name confirmation header and the exact request path', () => {
  const client = read('app/api/client.ts');
  assert.match(client, /managedBackupRestore: \(id: string, backupId: string\) => intent\("POST", `\/managed-databases\/\$\{id\}\/backups\/\$\{encodeURIComponent\(backupId\)\}\/restore`\)/);
  assert.match(client, /restoreManagedDatabaseFromBackup:[\s\S]*?\/backups\/\$\{encodeURIComponent\(backupId\)\}\/restore`,\s*\{ method: "POST"[^}]*accountReauthToken, headers: \{ "X-Confirm-Database": confirmName \}/);
  const component = read('app/clientarea/databases/database-backups.tsx');
  assert.match(component, /databaseReauthIntent\.managedBackupRestore\(id, target\?\.id \?\? ""\)/);
  assert.match(component, /disabled=\{!restoreConfirmed\(typed, name\)\}/);
  assert.ok(!/requestManagedDatabaseRestore/.test(component), 'no more support-ticket restore in the list');
  assert.match(component, /data-testid="last-success"/, 'last successful backup is rendered prominently');
});

test('public copy makes no off-server or encrypted-backup claim until the S3 target exists', () => {
  for (const file of ['app/data/offer-copy.ts', 'app/docs/facts.ts', 'app/publication/llms-live.txt', 'app/docs/content.ts', 'app/landing/motion-copy.ts']) {
    const text = read(file);
    assert.doesNotMatch(text, /30 days of history|30 günlük geçmiş|30 Tage Verlauf|30 jours d’historique|30 天历史/, file);
    assert.doesNotMatch(text, /backups?[^.\n]{0,80}encrypted storage|şifreli depoda tutulur/i, file);
  }
});

test('the API client no longer offers a way to turn the backup off or choose a weekly schedule', () => {
  const client = read('app/api/client.ts');
  assert.match(client, /enableManagedDatabaseBackup: \(databaseId: string\) =>/);
  assert.ok(!/frequency: "daily" \| "weekly"/.test(client));
});

test('card badge says backups are on, flags problems and never guesses for an unknown API', () => {
  assert.deepEqual(backupBadge('ok'), { tone: 'success', label: 'on' });
  assert.deepEqual(backupBadge('pending'), { tone: 'success', label: 'on' });
  assert.deepEqual(backupBadge('not_configured'), { tone: 'warning', label: 'settingUp' });
  assert.equal(backupBadge('failing')?.tone, 'danger');
  assert.equal(backupBadge('stale')?.tone, 'danger');
  assert.equal(backupBadge('legacy'), null);
  assert.equal(backupBadge(null), null);
});
