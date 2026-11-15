import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canSubmitUnlock,
  createUnlockRequests,
  normalizeUnlockCredential,
  unlockLeavesDialogOpen,
} from '../../app/api/admin-unlock-logic.ts';

test('authenticator codes lose whitespace but passwords are never altered', () => {
  assert.equal(normalizeUnlockCredential('123 456', false), '123456');
  assert.equal(normalizeUnlockCredential(' 12\t34 56\n', false), '123456');
  assert.equal(normalizeUnlockCredential(' pass word ', true), ' pass word ');
});

test('submit needs a six-character code (or any password) and no request in flight', () => {
  assert.equal(canSubmitUnlock('12345', false, false), false);
  assert.equal(canSubmitUnlock('123456', false, false), true);
  assert.equal(canSubmitUnlock('123456', false, true), false);
  assert.equal(canSubmitUnlock('', true, false), false);
  assert.equal(canSubmitUnlock('x', true, false), true);
});

test('concurrent unlock requests share one dialog and one answer', async () => {
  const requests = createUnlockRequests();
  let opened = 0;
  const first = requests.request(() => { opened += 1; });
  const second = requests.request(() => { opened += 1; });
  assert.equal(opened, 1);
  assert.equal(requests.isPending(), true);
  requests.settle(true);
  assert.deepEqual(await Promise.all([first, second]), [true, true]);
  assert.equal(requests.isPending(), false);
  const third = requests.request(() => { opened += 1; });
  assert.equal(opened, 2);
  requests.settle(false);
  assert.equal(await third, false);
});

test('settling with nothing pending is harmless', () => {
  const requests = createUnlockRequests();
  requests.settle(true);
  assert.equal(requests.isPending(), false);
});

test('only a lost session or a missing admin role closes the dialog on error', () => {
  assert.equal(unlockLeavesDialogOpen({ httpStatus: 400, code: 'MFA_INVALID' }), true);
  assert.equal(unlockLeavesDialogOpen({ httpStatus: 429, code: 'RATE_LIMITED' }), true);
  assert.equal(unlockLeavesDialogOpen({ httpStatus: 0, code: 'NETWORK' }), true);
  assert.equal(unlockLeavesDialogOpen({ httpStatus: 401, code: 'NO_SESSION' }), false);
  assert.equal(unlockLeavesDialogOpen({ httpStatus: 401 }), false);
  assert.equal(unlockLeavesDialogOpen({ httpStatus: 404 }), false);
  assert.equal(unlockLeavesDialogOpen(new Error('x')), true);
});
