import assert from 'node:assert/strict';
import test from 'node:test';
import { isTailnetToken as isTailnetSession } from '../../app/api/tailnet-token.ts';

const token = (payload) => `${Buffer.from(JSON.stringify(payload)).toString('base64url')}.signature`;

test('tailnet token skips reauth prompts, others do not', () => {
  assert.equal(isTailnetSession(token({ sub: 'u', amr: 'tailscale' })), true);
  assert.equal(isTailnetSession(token({ sub: 'u', amr: 'password' })), false);
  assert.equal(isTailnetSession(token({ sub: 'u' })), false);
  assert.equal(isTailnetSession(null), false);
  assert.equal(isTailnetSession('not-a-token'), false);
});
