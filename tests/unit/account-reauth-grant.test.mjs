import assert from 'node:assert/strict';
import test from 'node:test';
import { applyAccountReauthGrant } from '../../app/api/account-reauth-grant.ts';

test('admin reauth response also stores the management unlock', () => {
  const calls = [];
  const grant = { token: 't', expiresInSeconds: 300, mfaRequired: true, adminUnlock: { token: 'u', expiresInSeconds: 1800 } };
  assert.equal(applyAccountReauthGrant(grant, (token, seconds) => calls.push([token, seconds])), grant);
  assert.deepEqual(calls, [['u', 1800]]);
});

test('customer reauth response leaves the unlock untouched', () => {
  const calls = [];
  applyAccountReauthGrant({ token: 't', expiresInSeconds: 300, mfaRequired: false }, (...args) => calls.push(args));
  assert.deepEqual(calls, []);
});

test('malformed unlock payload is ignored', () => {
  const calls = [];
  applyAccountReauthGrant({ token: 't', expiresInSeconds: 300, mfaRequired: true, adminUnlock: { token: '', expiresInSeconds: 0 } }, (...args) => calls.push(args));
  assert.deepEqual(calls, []);
});
