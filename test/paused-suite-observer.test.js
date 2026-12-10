import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../workers/suite-observer/worker.mjs';

test('paused scheduled and manual scans do not access storage or other sites', async () => {
  const pending = [];
  await worker.scheduled({}, {}, {waitUntil(job) { pending.push(job); }});
  assert.deepEqual(await Promise.all(pending), [{ok:false, reason:'monitoring_paused'}]);
  const request = new Request('https://observer.test/run', {
    method:'POST', headers:{Authorization:'Bearer example'}
  });
  const result = await worker.fetch(request, {RUN_TOKEN:'example'});
  assert.equal((await result.json()).reason, 'monitoring_paused');
});
