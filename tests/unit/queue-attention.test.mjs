import test from 'node:test';
import assert from 'node:assert/strict';
import {queueAttention,QUEUE_STUCK_MS,QUEUE_FAILURE_WINDOW_MS} from '../../app/clientarea/deployments/queue-state.ts';

const now=Date.now();
const iso=(ago)=>new Date(now-ago).toISOString();
const row=(status,build,created=iso(60_000))=>({status,created_at:created,last_deployed_at:iso(86_400_000),latest_build:build});

test('chip is hidden when nothing runs and no fresh failure',()=>{
  assert.equal(queueAttention([],now),null);
  assert.equal(queueAttention([row('LIVE',{status:'finished',createdAt:iso(120_000),finishedAt:iso(60_000)})],now),null);
  assert.equal(queueAttention([row('FAILED',{status:'failed',createdAt:iso(QUEUE_FAILURE_WINDOW_MS+120_000),finishedAt:iso(QUEUE_FAILURE_WINDOW_MS+60_000)})],now),null,'old failure stays quiet');
});

test('a running build is quiet, a long-running one turns amber',()=>{
  assert.deepEqual(queueAttention([row('BUILDING',{status:'in_progress',createdAt:iso(60_000)})],now),{active:1,failed:0,stuck:0,tone:'quiet'});
  assert.equal(queueAttention([row('BUILDING',{status:'in_progress',createdAt:iso(QUEUE_STUCK_MS+60_000)})],now).tone,'warn');
});

test('a fresh failure turns red until it is seen',()=>{
  const failed=row('LIVE',{status:'failed',createdAt:iso(120_000),finishedAt:iso(60_000)});
  assert.deepEqual(queueAttention([failed],now),{active:0,failed:1,stuck:0,tone:'bad'});
  assert.equal(queueAttention([failed],now,now-30_000),null,'seen after it failed');
});
