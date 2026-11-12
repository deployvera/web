import assert from 'node:assert/strict';
import test from 'node:test';
import { createAdminSecurity } from '../../app/api/admin-security.ts';

/** Aynı origin'deki sekmeleri taklit eden küçük yayın kanalı. */
function hub() {
  const channels = new Set();
  const make = () => {
    const channel = {
      onmessage: null,
      postMessage(data) {
        for (const other of channels) {
          if (other !== channel) queueMicrotask(() => other.onmessage?.({ data: structuredClone(data) }));
        }
      },
    };
    channels.add(channel);
    return channel;
  };
  return make;
}
const memoryStorage = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) };
};
const tab = (make, now = () => Date.now()) => createAdminSecurity({ channel: make(), storage: memoryStorage(), now });
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

test('a tab without an unlock never wipes the unlock of its sibling tabs', async () => {
  const make = hub();
  const a = tab(make);
  const b = tab(make);
  a.setUnlock('token-a', 1800);
  await flush();
  // Sidebar ticks every second in every tab; B has no unlock of its own.
  for (let i = 0; i < 5; i += 1) { b.unlockMillisRemaining(); b.hasUnlock(); b.headerUnlock(); }
  await flush();
  assert.equal(a.hasUnlock(), true);
  assert.equal(a.headerUnlock()?.token, 'token-a');
});

test('a freshly opened tab adopts the unlock of an open sibling tab', async () => {
  const make = hub();
  const a = tab(make);
  a.setUnlock('token-a', 1800);
  const b = tab(make);
  await b.syncFromPeers(20);
  assert.equal(b.headerUnlock()?.token, 'token-a');
});

test('explicit clear (logout / lock now) still propagates to every tab', async () => {
  const make = hub();
  const a = tab(make);
  const b = tab(make);
  a.setUnlock('token-a', 1800);
  await flush();
  assert.equal(b.hasUnlock(), true);
  b.clear();
  await flush();
  assert.equal(a.hasUnlock(), false);
});

test('a rejected unlock only clears peers when the rejected token is the current one', async () => {
  const make = hub();
  const a = tab(make);
  const b = tab(make);
  a.setUnlock('token-new', 1800);
  await flush();
  b.rejectUnlock(undefined); // request was sent without a token
  b.rejectUnlock('token-old'); // stale token from before a re-unlock
  await flush();
  assert.equal(a.hasUnlock(), true);
  assert.equal(b.hasUnlock(), true);
  b.rejectUnlock('token-new'); // server says the live token is dead
  await flush();
  assert.equal(a.hasUnlock(), false);
});

test('consuming a reauth proof does not clear a different proof held by a sibling', async () => {
  const make = hub();
  const a = tab(make);
  const b = tab(make);
  a.setReauth('proof-a', 300, { method: 'POST', path: '/admin/x' });
  await flush();
  b.setReauth('proof-b', 300, { method: 'POST', path: '/admin/y' });
  await flush();
  a.consumeReauth('proof-a'); // already replaced by proof-b everywhere
  await flush();
  assert.equal(b.hasValidReauth({ method: 'POST', path: '/admin/y' }), true);
});

test('expired unlock is dropped locally without a broadcast', async () => {
  const make = hub();
  let now = 1_000_000;
  const a = tab(make, () => now);
  const b = tab(make, () => now);
  a.setUnlock('token-a', 10);
  await flush();
  now += 11_000;
  assert.equal(a.unlockMillisRemaining(), 0);
  a.setUnlock('token-fresh', 1800);
  await flush();
  b.unlockMillisRemaining(); // B still holds the expired copy; dropping it must stay local
  await flush();
  assert.equal(a.headerUnlock()?.token, 'token-fresh');
});

test('subscribers hear a local unlock, a peer unlock and a lock, but not a no-op', async () => {
  const make = hub();
  const a = tab(make);
  const b = tab(make);
  const events = [];
  const stop = b.subscribe((event) => events.push(event));
  a.setUnlock('token-a', 1800);
  await flush();
  assert.deepEqual(events, ['unlocked']);
  b.rejectUnlock(undefined); // nothing sent, nothing changes
  b.rejectUnlock('stale');
  assert.deepEqual(events, ['unlocked']);
  a.clear();
  await flush();
  assert.deepEqual(events, ['unlocked', 'locked']);
  b.setUnlock('token-b', 1800);
  assert.deepEqual(events, ['unlocked', 'locked', 'unlocked']);
  stop();
  b.clear();
  assert.deepEqual(events, ['unlocked', 'locked', 'unlocked']);
});

test('a rejected unlock attempt never touches the unlock held by this or a sibling tab', async () => {
  const make = hub();
  const a = tab(make);
  const b = tab(make);
  a.setUnlock('token-a', 1800);
  await flush();
  const seen = [];
  a.subscribe((event) => seen.push(event));
  // A failed /admin/unlock call goes out without X-Admin-Unlock, so the client
  // reports `undefined` as the sent token.
  a.rejectUnlock(undefined);
  await flush();
  assert.deepEqual(seen, []);
  assert.equal(a.hasUnlock(), true);
  assert.equal(b.hasUnlock(), true);
});
