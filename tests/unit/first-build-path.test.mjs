import test from 'node:test';
import assert from 'node:assert/strict';
import {deploymentDetailPath} from '../../app/clientarea/deployments/new/first-build.ts';

test('server-started first build opens the detail page without triggering a second build',()=>{
 assert.equal(deploymentDetailPath('dep-1',true),'/clientarea/deployments/dep-1');
});

test('a failed or unknown server start falls back to the client trigger',()=>{
 assert.equal(deploymentDetailPath('dep-1',false),'/clientarea/deployments/dep-1?deploy=1');
 assert.equal(deploymentDetailPath('dep-1',undefined),'/clientarea/deployments/dep-1?deploy=1','older API responses keep the old behaviour');
});
