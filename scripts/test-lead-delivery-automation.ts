import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FREE_POD_KITS } from '../server/freePodKits.ts';
import {
  deliveryJobId, enqueueLeadKitDelivery, makeDeliveryMessage,
  processLeadKitDelivery, processLeadKitQueue, getLeadDeliveryHealth, nextLeadStepInterval,
} from '../server/leadDeliveryQueue.ts';

const store = new Map<string, Map<string, any>>();
const events: any[] = [];
function rows(name: string) { if (!store.has(name)) store.set(name, new Map()); return store.get(name)!; }
function document(collection: string, id: string) {
  const ref = {
    id,
    get: async () => ({ exists: rows(collection).has(id), data: () => rows(collection).get(id), ref }),
    set: async (data: any, opts?: any) => rows(collection).set(id, opts?.merge ? { ...rows(collection).get(id), ...data } : data),
    update: async (data: any) => {
      if (!rows(collection).has(id)) throw Error('update missing');
      rows(collection).set(id, { ...rows(collection).get(id), ...data });
    },
    create: async (data: any) => {
      if (rows(collection).has(id)) throw Object.assign(Error('exists'), { code: 6 });
      rows(collection).set(id, data);
    },
  };
  return ref;
}
const db = {
  collection(name: string) {
    return {
      doc: (id: string) => document(name, id),
      add: async (data: any) => { events.push({ collection: name, data }); return document(name, String(events.length)); },
      where: (field: string, op: string, expected: any) => {
        assert.equal(op, '==');
        return { limit: (n: number) => ({ get: async () => {
          const selected = [...rows(name)].filter(([, data]) => data[field] === expected).slice(0,n)
            .map(([id, data]) => ({ id, data: () => data, ref: document(name, id) }));
          return { size: selected.length, docs: selected, empty: !selected.length };
        } }) };
      },
    };
  },
  runTransaction: async (callback: (tx: any) => Promise<any>) => callback({
    get: (ref: any) => ref.get(),
    update: (ref: any, data: any) => ref.update(data),
  }),
};

await document('leads', 'lead_one').set({
  name: '<script>alert(1)</script>', email: 'buyer@example.com',
  downloads: Object.keys(FREE_POD_KITS),
});
const asset = 'pod-profit-starter-kit';
const now = Date.UTC(2026, 9, 11, 10);
const job = await enqueueLeadKitDelivery(db, 'lead_one', asset, now);
assert.equal(job, deliveryJobId('lead_one', asset, new Date(now).toISOString()));
assert.equal(await enqueueLeadKitDelivery(db, 'lead_one', asset, now), job);
assert.equal(rows('lead_delivery_jobs').size, 1, 'duplicate signup does not create duplicate email jobs');
let clock = now, calls = 0;
const config = { isConfigured: true, host: 'smtp.example.test', port: 465, secure: true,
  user: 'support@example.test', pass: 'test-only', from: 'Testing <support@example.test>' };
const emails: any[] = [];
const deps = {
  now: () => clock,
  smtp: async () => config,
  send: async (_cfg: any, msg: any) => { calls++; emails.push(msg); },
  origin: 'https://resources.bennietay.com',
};
const missing = await processLeadKitDelivery(db, job, { ...deps, smtp: async () => ({ ...config, isConfigured: false }) });
assert.equal(missing.outcome, 'waiting_for_smtp');
assert.equal(rows('lead_delivery_jobs').get(job).attempts, 0);
const failed = await processLeadKitDelivery(db, job, {
  ...deps, send: async () => { throw Object.assign(new Error('smtp password test-only'), { code: 'EAUTH' }); },
});
assert.equal(failed.outcome, 'retry_scheduled');
assert.equal(rows('lead_delivery_jobs').get(job).attempts, 1);
assert.equal(rows('lead_delivery_jobs').get(job).lastErrorCode, 'EAUTH');
assert.ok(!JSON.stringify(rows('lead_delivery_jobs').get(job)).includes('smtp password'));
assert.equal((await processLeadKitDelivery(db, job, deps)).outcome, 'not_due');
clock += 16 * 60_000;
const sent = await processLeadKitDelivery(db, job, deps);
assert.equal(sent.outcome, 'sent');
assert.equal(calls, 1);
assert.equal(rows('lead_delivery_jobs').get(job).status, 'sent');
assert.equal((await processLeadKitDelivery(db, job, deps)).outcome, 'not_due');
assert.ok(emails[0].html.includes('script'), 'Name content may be retained as harmless text');
assert.ok(!emails[0].html.includes('<script>'));
assert.ok(emails[0].html.includes('/download/pod-profit-starter-kit?grant='));
assert.equal(emails[0].to, 'buyer@example.com');
assert.equal((emails[0].html.match(/https:\/\/resources\.bennietay\.com\/download\//g)||[]).length, 1);
assert.equal(rows('lead_asset_grants').size, 2, 'failed send and successful retry generate unique grants; queue stores neither');
assert.ok(!JSON.stringify(rows('lead_delivery_jobs').get(job)).includes('grant='));
assert.ok(events.some(x => x.collection === 'lead_delivery_events' && x.data.event === 'sent'));

await document('leads', 'suppressed_lead').set({ email: 'suppressed@example.com', downloads: [asset] });
await document('suppressions', 'suppressed@example.com').set({ createdAt: 'test' });
const suppressedJob = await enqueueLeadKitDelivery(db, 'suppressed_lead', asset, clock);
assert.equal((await processLeadKitDelivery(db, suppressedJob, deps)).outcome, 'suppressed');
assert.equal(rows('lead_delivery_jobs').get(suppressedJob).status, 'suppressed');

await document('leads', 'failing_lead').set({ email: 'fails@example.com', downloads: [asset] });
const doomed = await enqueueLeadKitDelivery(db, 'failing_lead', asset, clock);
for (let attempt = 1; attempt <= 5; attempt++) {
  const result = await processLeadKitDelivery(db, doomed, {
    ...deps, send: async () => { throw new Error('down'); },
  });
  assert.equal(result.outcome, attempt === 5 ? 'failed' : 'retry_scheduled');
  clock = Date.parse(rows('lead_delivery_jobs').get(doomed).nextAttemptAt) + 60_000;
}
assert.equal(rows('lead_delivery_jobs').get(doomed).status, 'failed');
assert.equal(rows('lead_delivery_jobs').get(doomed).attempts, 5);

await document('leads', 'cron_lead').set({ email: 'cron@example.com', downloads: [asset] });
await enqueueLeadKitDelivery(db, 'cron_lead', asset, clock);
const cron = await processLeadKitQueue(db, deps, 8);
assert.equal(cron.sent, 1);
const health = await getLeadDeliveryHealth(db, { smtp: deps.smtp });
assert.equal(health.smtpConfigured, true);
assert.equal(health.counts.sent, 2);
assert.equal(health.counts.failed, 1);
assert.equal(health.counts.suppressed, 1);
assert.equal(nextLeadStepInterval('pod-profit-starter-nurture', 1, 3), 2);
assert.equal(nextLeadStepInterval('pod-pinterest-starter-nurture', 3, 6), 3);
assert.equal(nextLeadStepInterval('custom_sequence', 1, 3), 3);

const email = makeDeliveryMessage({email:'buyer@example.com',name:'<h1>buyer</h1>',assetId:asset,grant:'b'.repeat(48)},job);
assert.ok(!email.html.includes('<h1>buyer'));
assert.ok(email.text.includes('resource you asked for'));
assert.ok(!email.html.includes('Subscribe now'));

const server = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
const landing = readFileSync(new URL('../src/views/FreePODKitsView.tsx', import.meta.url),'utf8');
assert.match(landing, /'Content-Type': 'application\/json'/);
assert.doesNotMatch(landing, /Contwelvet|contwelvet/);
assert.match(landing,/expires after 30 days/);
assert.match(server,/await enqueueLeadKitDelivery\(db, leadId, resolvedLeadMagnet\)/);
assert.match(server,/await processLeadKitDelivery\(db, jobId, leadDeliveryDeps\)/);
assert.match(server,/await processLeadKitQueue\(db, leadDeliveryDeps, 8\)/);
assert.match(server,/app\.get\('\/api\/lead-delivery\/status', requireDb/);
assert.match(server,/app\.post\('\/api\/lead-delivery\/retry', requireDb/);
assert.match(server,/marketingConsent && !isFreePodKit/);
console.log('Lead magnet delivery automation passed: queue creation, SMTP gating, exponential retry, grant security, suppression, no duplicates, cron processing, status and consent.');
