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

test('blocked or quarantined deployments are never shown as queued (#1 Sırada)',async()=>{
 const {attemptBlocked,blockReasonFromError}=await import('../../app/clientarea/deployments/queue-state.ts');
 const now=Date.parse('2026-11-23T08:00:00Z');
 const base={status:'QUEUED',created_at:'2026-11-23T03:02:03Z',last_deployed_at:null,latest_build:null};
 // ilk derleme hiç Coolify işine dönüşmedi; saatlerce QUEUED.
 assert.equal(attemptBlocked(base,now),'notStarted');
 assert.equal(attemptActive(base),false,'stale first build is not waiting');
 assert.equal(attemptBlocked({...base,created_at:'2026-11-23T07:55:00Z'},now),null,'fresh first build still waits');
 assert.equal(attemptBlocked({...base,last_error:'DEPLOYMENT_POLICY_BLOCKED:ABUSE_PROXY_NAME_FREE_PLAN'},now),'security');
 assert.equal(attemptBlocked({...base,last_error:'OPEN_PROXY_TUNNEL'},now),'security');
 assert.equal(attemptBlocked({...base,created_at:'2026-11-23T07:59:00Z',quarantined_at:'2026-11-23T07:59:30Z'},now),'quarantine');
 assert.equal(blockReasonFromError('FIRST_BUILD_NOT_STARTED:DEPLOYMENT_SECURITY_SCAN_UNAVAILABLE'),'scan');
 assert.equal(blockReasonFromError('FIRST_BUILD_NOT_STARTED:'),'notStarted');
 assert.equal(blockReasonFromError('runtime_crash_loop'),null,'runtime faults keep their own label');
 assert.equal(blockReasonFromError('failed'),null);
 // Yayın geçmişi olan, yeniden dağıtımı bekleyen uygulama engelli sayılmaz.
 assert.equal(attemptBlocked({...base,last_deployed_at:'2026-10-01'},now),null);
 const rows=queueRows([{...base,id:'blocked'},{...base,id:'real',created_at:new Date().toISOString()}]);
 assert.deepEqual(rows.filter(attemptActive).map(r=>r.id),['real'],'blocked row does not take queue position');
});
