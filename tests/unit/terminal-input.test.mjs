import assert from 'node:assert/strict';
import test from 'node:test';
import {createTerminalInputQueue} from '../../app/clientarea/deployments/terminal-input.ts';
test('terminal HTTP input is serialized and Unicode-safe within the byte limit',async()=>{
 let inflight=0,peak=0;const pieces=[];
 const send=createTerminalInputQueue(async text=>{peak=Math.max(peak,++inflight);assert.ok(Buffer.byteLength(text)<=8192);await new Promise(r=>setTimeout(r,1));pieces.push(text);inflight--;});
 const text='x'.repeat(2047)+'🦋'+'y'.repeat(4096);
 await Promise.all([send('first'),send(text),send('last')]);assert.equal(peak,1);assert.equal(pieces.join(''),'first'+text+'last');
});
test('disconnected terminal drops queued input before dispatch',async()=>{
 let active=true,release;const sent=[];
 const queue=createTerminalInputQueue(async text=>{sent.push(text);await new Promise(r=>release=r);},()=>active);
 const first=queue('first');await new Promise(r=>setTimeout(r,0));const second=queue('never-run');active=false;release();await Promise.all([first,second]);assert.deepEqual(sent,['first']);
});
