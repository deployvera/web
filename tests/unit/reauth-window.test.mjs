import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearReauthWindow, hasReauthWindowFor, isWindowIntent, openReauthWindow, reauthWindowSecondsLeft,
} from '../../app/api/reauth-window.ts';

const logs = { method: 'GET', path: '/deployments/d1/logs' };

test('window covers logs and env intents', () => {
  for (const [method, path] of [
    ['GET', '/deployments/a/builds/b'], ['GET', '/deployments/a/envs'], ['POST', '/deployments/a/envs'],
    ['POST', '/deployments/a/envs/bulk'], ['DELETE', '/deployments/a/envs/k'], ['GET', '/managed-databases/a/logs'],
  ]) assert.equal(isWindowIntent({ method, path }), true, `${method} ${path}`);
});

test('high-risk intents never use the window', () => {
  for (const [method, path] of [
    ['POST', '/mfa/setup'], ['PATCH', '/me'], ['POST', '/me/access-tokens'], ['POST', '/assistant-tokens'],
    ['DELETE', '/deployments/a'], ['POST', '/services/a/cancel'], ['DELETE', '/services/a'],
    ['POST', '/deployments/a/workspace'], ['POST', '/database-connections/a/session'], ['GET', '/managed-databases/a/dump'],
  ]) assert.equal(isWindowIntent({ method, path }), false, `${method} ${path}`);
});

test('window opens, counts down and expires', () => {
  clearReauthWindow();
  assert.equal(hasReauthWindowFor(logs), false);
  const now = Date.now();
  openReauthWindow({ expiresAt: now + 300_000 });
  assert.equal(hasReauthWindowFor(logs, now), true);
  assert.equal(hasReauthWindowFor({ method: 'DELETE', path: '/deployments/d1' }, now), false);
  assert.equal(reauthWindowSecondsLeft(now + 100_000), 200);
  assert.equal(hasReauthWindowFor(logs, now + 300_001), false);
  clearReauthWindow();
  assert.equal(hasReauthWindowFor(logs, now), false);
});
