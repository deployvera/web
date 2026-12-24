import test from 'node:test';
import assert from 'node:assert/strict';
import {blockExplanation,isLocked} from '../../app/clientarea/deployments/block-reason.ts';
const at='2026-12-24T05:26:31Z';
test('a quarantined deployment names the rule that stopped it, in every language',()=>{
 const tunnel=blockExplanation({quarantined_at:at,last_error:'DEPLOYMENT_POLICY_BLOCKED:ABUSE_TUNNEL_CLIENT_DOWNLOAD'});
 assert.equal(tunnel.locked,true);
 for(const lang of ['tr','en','de','fr','zh'])assert.match(tunnel.reason[lang],/cloudflared/);
});
test('missing or unlisted rules fall back to the general reason',()=>{
 const none=blockExplanation({quarantined_at:at,last_error:null});
 assert.equal(none.locked,true);assert.match(none.reason.en,/acceptable use policy/);
 for(const last_error of ['DEPLOYMENT_POLICY_BLOCKED:','DEPLOYMENT_POLICY_BLOCKED:ABUSE_C2_BOTNET','DEPLOYMENT_POLICY_BLOCKED'])assert.deepEqual(blockExplanation({last_error}),{locked:false,reason:none.reason});
});
test('only states the API refuses to start are locked',()=>{
 assert.equal(isLocked({last_error:'RUNTIME_PROXY_TUNNEL'}),true);
 for(const last_error of [null,'runtime_crash_loop','failed','FIRST_BUILD_NOT_STARTED:']){assert.equal(isLocked({last_error}),false);assert.equal(blockExplanation({last_error}),null);}
});
