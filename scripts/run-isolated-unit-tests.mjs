// CI-independent, isolated unit suite for Vercel builds.
// Never pass production database, payment, mail or partner credentials into test fixtures.
import {spawnSync} from 'node:child_process';
const env={...process.env,CI:'true'};
for(const key of Object.keys(env)){
  if(/^(DATABASE|POSTGRES|PGHOST|PGUSER|PGPASSWORD|PGDATABASE|NEON|FIREBASE|STRIPE|SMTP|AFFILIATE_|CRON_SECRET|GSC_|GOOGLE_CLIENT_|GOOGLE_PRIVATE_|GOOGLE_APPLICATION_CREDENTIALS|INDEXNOW_|OPENAI_)/.test(key)) delete env[key];
}
const suite=[
  'scripts/test-ai-budget.ts',
  'scripts/test-openai-draft.ts',
  'scripts/test-openai-research.ts',
  'scripts/test-offer-pages.ts',
  'scripts/test-clickbank-offers.ts',
  'scripts/test-promotion-studio.ts',
  'scripts/test-production-fixes.ts',
  'scripts/test-organic-engine.ts',
  'scripts/test-growth-intelligence.ts',
  'scripts/test-distribution-operations.ts',
  'scripts/test-affiliate-os.ts',
  'scripts/test-monetization-integrity.ts',
  'scripts/test-revenue-autopilot.ts',
  'scripts/test-digital-products.ts',
  'scripts/test-pod-profit-calculator.ts',
  'scripts/test-free-pod-kits.ts',
  'scripts/test-lead-delivery-automation.ts',
];
for(const test of suite){
  console.log('\n[isolated-ci] Running '+test);
  // Expected negative-security-test logs are test data, not deployment errors.
  // Keep their output for failures, but summarize only successful runs.
  const run=spawnSync(process.execPath,['--import','tsx',test],{
    env, encoding:'utf8', stdio:['ignore','pipe','pipe'],
    maxBuffer:8*1024*1024, timeout:90000
  });
  if(run.error || run.status!==0){
    if(run.stdout) process.stdout.write(run.stdout);
    if(run.stderr) process.stderr.write(run.stderr);
    if(run.error) console.error(run.error.message);
    console.error('[isolated-ci] FAILED '+test+' (exit '+String(run.status)+')');
    process.exit(1);
  }
  const testSummary=/TEST SUITE SUMMARY: (\d+) PASSED, 0 FAILED/.exec(run.stdout||'');
  console.log('[isolated-ci] '+test+' passed'+(testSummary?' ('+testSummary[1]+' assertions)':''));
}
const lint=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{env,stdio:'inherit',timeout:90000});
if(lint.error || lint.status!==0){console.error('[isolated-ci] TypeScript lint failed');process.exit(1)}
const contract=spawnSync(process.execPath,['scripts/test-release-contracts.mjs'],{env,stdio:'inherit',timeout:30000});
if(contract.error || contract.status!==0){console.error('[isolated-ci] Release contracts failed');process.exit(1)}
console.log('[isolated-ci] All regression and source contract gates passed.');
