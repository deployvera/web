import test from 'node:test';
import assert from 'node:assert/strict';
import {queueRows,queueTime,attemptCancelled,attemptFailed,attemptActive} from '../../app/clientarea/deployments/queue-state.ts';
const row=(id,status,created_at,latest_build=null)=>({id,status,created_at,last_deployed_at:'2026-10-01',latest_build});
test('running jobs precede FIFO queued jobs; cancellation retains its own outcome/time',()=>{
 const cancelled=row('cancelled','LIVE','2026-10-01',{status:'cancelled-by-user',createdAt:'2026-10-28',finishedAt:'2026-10-28T10:00:00Z'});
 const jobs=[row('later','QUEUED','2026-10-27'),cancelled,row('running','BUILDING','2026-10-28'),row('earlier','QUEUED','2026-10-26')];
 assert.deepEqual(queueRows(jobs).map(x=>x.id),['running','earlier','later','cancelled']);
 assert.equal(attemptCancelled(cancelled),true);assert.equal(attemptActive(cancelled),false);
 assert.equal(queueTime({...cancelled,latest_build:{status:'cancelled',createdAt:null,finishedAt:null}}),null,'missing cancellation time must not fall back to the publication date');
 assert.equal(queueTime(cancelled),'2026-10-28T10:00:00Z');assert.equal(cancelled.last_deployed_at,'2026-10-01');
});

test('failed attempts never appear as active jobs or a new successful publication',()=>{const failed=row('failed','LIVE','2026-10-01',{status:'failed',commit:'1234567',createdAt:'2026-10-28',finishedAt:'2026-10-28T10:00:00Z'});assert.equal(attemptFailed(failed),true);assert.equal(attemptActive({...failed,status:'BUILDING'}),false);assert.equal(failed.last_deployed_at,'2026-10-01');});
