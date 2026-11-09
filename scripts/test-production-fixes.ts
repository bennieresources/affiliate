import fs from 'fs';
import path from 'path';
import { validateProductionSecret, validateProductionAffiliateUrl, resolveOutboundClick } from '../server/affiliateEngine';
import { clickbankOfferDestinations } from '../server/clickbankOfferDestinations';
import { normalizeNetworkPayload, processConversion } from '../server/conversionEngine';
import { commissionDocumentId } from '../server/monetizationIntegrity';
import { programsRegistry } from '../src/config/programsConfig';

// Mock in-memory Neon Postgres
class MockNeonStore {
  collections: Record<string, Record<string, any>> = {};

  constructor(initialData?: Record<string, Record<string, any>>) {
    if (initialData) {
      this.collections = JSON.parse(JSON.stringify(initialData));
    }
  }

  collection(name: string) {
    if (!this.collections[name]) {
      this.collections[name] = {};
    }
    const coll = this.collections[name];

    return {
      doc: (id: string) => ({
        id,
        get: async () => ({
          exists: Boolean(coll[id]),
          id,
          data: () => coll[id] || null
        }),
        set: async (data: any, options?: { merge?: boolean }) => {
          if (options?.merge && coll[id]) {
            coll[id] = { ...coll[id], ...data };
          } else {
            coll[id] = { ...data };
          }
        },
        update: async (data: any) => {
          if (!coll[id]) {
            coll[id] = {};
          }
          coll[id] = { ...coll[id], ...data };
        },
        delete: async () => {
          delete coll[id];
        }
      }),
      where: (field: string, op: string, val: any) => ({
        get: async () => {
          const docs = Object.entries(coll)
            .filter(([_, data]) => {
              if (op === '==') return data[field] === val;
              if (op === '<=') return data[field] <= val;
              return false;
            })
            .map(([id, data]) => ({
              id,
              data: () => data,
              ref: { delete: async () => { delete coll[id]; } }
            }));
          return {
            empty: docs.length === 0,
            docs,
            forEach: (cb: (doc: any) => void) => docs.forEach(cb)
          };
        }
      }),
      add: async (data: any) => {
        const id = `mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        coll[id] = { ...data };
        return { id };
      }
    };
  }

  runTransaction = async (updateFunction: (transaction: any) => Promise<any>) => {
    const transaction = {
      get: async (docRef: any) => docRef.get(),
      set: (docRef: any, data: any) => docRef.set(data),
      update: (docRef: any, data: any) => docRef.update(data),
      delete: (docRef: any) => docRef.delete()
    };
    return await updateFunction(transaction);
  };
}

const mockFieldValue = {
  serverTimestamp: () => new Date().toISOString(),
  increment: (n: number) => n
};

async function runTestSuite() {
  console.log('================================================================');
  console.log('STARTING COMPREHENSIVE PRODUCTION READINESS TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName} ${detail ? `(${detail})` : ''}`);
      failed++;
    }
  }

  // --- SECTION 1: Production Secret Validation ---
  console.log('[SECTION 1: Production Secret Validation]');

  const testSecretKeys = [
    'SMTP_PASS',
    'SCHEDULER_SECRET',
    'IMPACT_WEBHOOK_SECRET',
    'SHAREASALE_TOKEN',
    'CJ_WEBHOOK_SECRET',
    'CONVERSION_WEBHOOK_SECRET',
    'EMAIL_WEBHOOK_SECRET',
    'SMTP_HOST',
    'SMTP_USER',
    'PUBLIC_URL'
  ];

  // 1a. Missing / Empty checks
  for (const key of testSecretKeys) {
    const resEmpty = validateProductionSecret(key, '');
    assert(!resEmpty.valid, `validateProductionSecret rejects empty ${key}`, resEmpty.reason);

    const resNull = validateProductionSecret(key, null);
    assert(!resNull.valid, `validateProductionSecret rejects null ${key}`, resNull.reason);

    const resSpaces = validateProductionSecret(key, '   ');
    assert(!resSpaces.valid, `validateProductionSecret rejects whitespace ${key}`, resSpaces.reason);
  }

  // 1b. Forbidden placeholder patterns
  const placeholderValues = [
    { input: 'your_smtp_pass_123', pattern: 'your_' },
    { input: 'my_secret_token_987', pattern: 'my_' },
    { input: 'replace_me_secret_pass', pattern: 'replace_me' },
    { input: 'REPLACE_ME_NOW_999', pattern: 'replace_me' },
    { input: 'changeme_production_key', pattern: 'changeme' },
    { input: 'CHANGEME_NOW_PROD', pattern: 'changeme' },
    { input: 'example_secret_key_123', pattern: 'example' },
    { input: 'dummy_value_password', pattern: 'dummy' },
    { input: 'test_secret_pass_456', pattern: 'test' },
    { input: 'placeholder_token_abc', pattern: 'placeholder' },
    { input: 'INSERT_PASSWORD_HERE_NOW', pattern: 'insert_' },
    { input: 'todo_fix_this_key', pattern: 'todo' },
    { input: 'sample_key_production', pattern: 'sample' }
  ];

  for (const item of placeholderValues) {
    const res = validateProductionSecret('TEST_KEY', item.input);
    assert(!res.valid, `validateProductionSecret rejects placeholder value "${item.input}"`, res.reason);
    // Ensure full secret value is not leaked in reason
    assert(!res.reason?.includes(item.input), `Secret input "${item.input}" is not leaked in error message`);
  }

  // 1c. Real / Strong Production Secrets are Accepted
  const strongValidSecrets = [
    'prod_sk_live_98a7sd8f7a8sdf78a7sdf87asdf87as',
    'K98f_!mN2$pQ8vL#xZ1',
    'webhook_sec_live_58c2e91244fae8992019c01726a4b12',
    'smtp.sendgrid.net',
    'apikey',
    'SG.98a7sdf78asdf78asdf87asdf',
    'https://resources.bennietay.com'
  ];

  for (const secret of strongValidSecrets) {
    const res = validateProductionSecret('VALID_KEY', secret);
    assert(res.valid, `validateProductionSecret accepts strong valid production secret`);
  }

  // --- SECTION 2: Production Affiliate URL Validation ---
  console.log('\n[SECTION 2: Production Affiliate URL Validation]');

  const invalidAffiliateUrls = [
    '',
    '   ',
    'https://printify.com', // naked merchant homepage
    'https://www.printify.com',
    'http://shopify.com',
    'https://shopify.com/',
    'https://printify.sjv.io/c/12345/YOUR_IMPACT_ID', // placeholder
    'https://shopify.pxf.io/c/123/REPLACE_ME',
    'https://leadpages.com/MY_TAG',
    'https://example.com/printful', // test domain
    'http://localhost:3000/go/bluehost', // localhost
    'https://custom-domain.com/todo/link',
    'https://test.com/link',
    'https://placeholder.com/affiliate',
    'not_a_url'
  ];

  for (const badUrl of invalidAffiliateUrls) {
    const val = validateProductionAffiliateUrl(badUrl, 'printify');
    assert(!val.valid, `validateProductionAffiliateUrl rejects "${badUrl}" (${val.reason})`);
  }

  const validAffiliateUrls = [
    'https://printify.sjv.io/c/4928192/12345/6789',
    'https://shopify.pxf.io/c/987654/54321/1122',
    'https://www.shareasale.com/r.cfm?b=12345&u=67890&m=54321',
    'https://www.anrdoezrs.net/click-998877-11223344',
    'https://leadpages.pxf.io/c/554433/332211/4455'
  ];

  for (const goodUrl of validAffiliateUrls) {
    const val = validateProductionAffiliateUrl(goodUrl, 'printify');
    assert(val.valid, `validateProductionAffiliateUrl accepts valid affiliate tracking URL "${goodUrl}"`);
  }

  for (const [slug, hopLink] of Object.entries(clickbankOfferDestinations)) {
    assert(validateProductionAffiliateUrl(hopLink, slug).valid, `ClickBank HopLink validates for ${slug}`);
    const result = await resolveOutboundClick(slug, {}, {}, new MockNeonStore(), mockFieldValue);
    const attributedHopLink = new URL(result.redirectUrl);
    assert(attributedHopLink.hostname === new URL(hopLink).hostname && /^[A-Za-z0-9_]{1,100}$/.test(attributedHopLink.searchParams.get('tid') || ''), `ClickBank ${slug} preserves HopLink routing and adds a safe TID`);
    assert(result.network === 'clickbank', `ClickBank ${slug} is tracked under the ClickBank network`);
  }

  const importedClickBankUrl = 'https://hop.clickbank.net/?affiliate=bennietay&vendor=FMENGINE';
  const importedClickBankDb = new MockNeonStore({
    admin_settings: {
      public: {
        tools: {
          'faceless-media-engine': { name: 'Faceless Media Engine', network: 'custom', affiliateUrl: importedClickBankUrl }
        },
        settings: { affiliateUrls: {} }
      }
    }
  });
  const importedClickBank = await resolveOutboundClick('faceless-media-engine', {}, {}, importedClickBankDb, mockFieldValue);
  const importedUrl = new URL(importedClickBank.redirectUrl);
  assert(importedClickBank.network === 'clickbank', 'Admin-imported ClickBank offer is detected by HopLink host');
  assert(importedUrl.searchParams.get('affiliate') === 'bennietay' && importedUrl.searchParams.get('vendor') === 'FMENGINE' && Boolean(importedUrl.searchParams.get('tid')), 'Admin-imported ClickBank HopLink preserves routing and adds TID');

  const clickBankPayload = normalizeNetworkPayload('custom', {}, {
    event_id: 'cb-event-001', tid: 'clk_faceless_media_engine_123_abcd',
    affiliate_earnings: '19.95', currency: 'USD', event_type: 'SALE', vendor: 'FMENGINE'
  });
  assert(clickBankPayload.transactionId === 'cb-event-001', 'ClickBank postback event ID is used for idempotency');
  assert(clickBankPayload.clickId === 'clk_faceless_media_engine_123_abcd', 'ClickBank TID maps back to click attribution');
  assert(clickBankPayload.amount === 19.95 && clickBankPayload.status === 'approved', 'ClickBank sale amount and status are normalized');
  const clickBankRefund = normalizeNetworkPayload('custom', {}, {
    event_id: 'cb-refund-001', tid: 'clk_test_123', affiliate_earnings: '-19.95', event_type: 'REFUND'
  });
  assert(clickBankRefund.amount === 19.95 && clickBankRefund.status === 'reversed', 'ClickBank refunds become nonnegative reversal events');

  // --- SECTION 3: Neon Postgres Affiliate URL Override Validation & Hierarchy ---
  console.log('\n[SECTION 3: Neon Postgres Affiliate URL Override Validation & Hierarchy]');

  // Setup environment variable
  const originalEnv = { ...process.env };
  process.env.AFFILIATE_PRINTIFY = 'https://printify.sjv.io/c/4928192/12345/6789'; // Valid env URL

  // A configured, validated affiliate destination works without an internal approval record.
  const configured = await resolveOutboundClick('printify', {}, {}, new MockNeonStore(), mockFieldValue);
  assert(configured.isAffiliate === true && Boolean(configured.clickId), 'Configured affiliate link does not require an internal approval record');
  assert(configured.redirectUrl === process.env.AFFILIATE_PRINTIFY, 'Configured PartnerStack link is preserved without internal approval or extra parameters');

  // 3a. Valid Neon Postgres Override is Accepted and Used Over Env URL
  const mockDbWithValidOverride = new MockNeonStore({
    admin_settings: {
      public: {
        tools: {
          printify: {
            // Synthetic test approval; never used in production or partner settings.
            approvalStatus: "approved", approvalEvidence: { source: "network_dashboard", reference: "test-approval-reference", verifiedAt: "2026-01-01T00:00:00.000Z", reverifyAt: "2030-01-01T00:00:00.000Z", verifiedBy: "test@example.invalid" },
            affiliateUrl: 'https://printify.sjv.io/c/8888888/99999/0000' // Different valid affiliate URL
          }
        }
      }
    }
  });

  const resValidOverride = await resolveOutboundClick(
    'printify',
    {},
    {},
    mockDbWithValidOverride,
    mockFieldValue
  );
  assert(resValidOverride.isAffiliate === true, 'Valid Neon Postgres override: isAffiliate is true');
  assert(
    resValidOverride.redirectUrl.startsWith('https://printify.sjv.io/c/8888888/99999/0000'),
    'Valid Neon Postgres override: used override destination URL over environment URL'
  );

  // 3b. Invalid Neon Postgres Override (e.g. naked homepage) is Ignored -> Falls back to Valid Env URL
  const mockDbWithNakedOverride = new MockNeonStore({
    admin_settings: {
      public: {
        tools: {
          printify: {
            // Synthetic test approval; never used in production or partner settings.
            approvalStatus: "approved", approvalEvidence: { source: "network_dashboard", reference: "test-approval-reference", verifiedAt: "2026-01-01T00:00:00.000Z", reverifyAt: "2030-01-01T00:00:00.000Z", verifiedBy: "test@example.invalid" },
            affiliateUrl: 'https://printify.com' // Naked homepage (invalid)
          }
        }
      }
    }
  });

  const resNakedOverride = await resolveOutboundClick(
    'printify',
    {},
    {},
    mockDbWithNakedOverride,
    mockFieldValue
  );
  assert(resNakedOverride.isAffiliate === true, 'Invalid Neon Postgres override (naked homepage): falls back to env URL');
  assert(
    resNakedOverride.redirectUrl.startsWith('https://printify.sjv.io/c/4928192/12345/6789'),
    'Invalid Neon Postgres override (naked homepage): correctly used valid env URL instead of naked homepage'
  );

  // 3c. Invalid Neon Postgres Override (placeholder) is Ignored -> Falls back to Valid Env URL
  const mockDbWithPlaceholderOverride = new MockNeonStore({
    admin_settings: {
      public: {
        tools: {
          printify: {
            // Synthetic test approval; never used in production or partner settings.
            approvalStatus: "approved", approvalEvidence: { source: "network_dashboard", reference: "test-approval-reference", verifiedAt: "2026-01-01T00:00:00.000Z", reverifyAt: "2030-01-01T00:00:00.000Z", verifiedBy: "test@example.invalid" },
            affiliateUrl: 'https://printify.sjv.io/c/12345/YOUR_AFFILIATE_ID' // Placeholder (invalid)
          }
        }
      }
    }
  });

  const resPlaceholderOverride = await resolveOutboundClick(
    'printify',
    {},
    {},
    mockDbWithPlaceholderOverride,
    mockFieldValue
  );
  assert(resPlaceholderOverride.isAffiliate === true, 'Invalid Neon Postgres override (placeholder): falls back to env URL');
  assert(
    resPlaceholderOverride.redirectUrl.startsWith('https://printify.sjv.io/c/4928192/12345/6789'),
    'Invalid Neon Postgres override (placeholder): correctly used valid env URL'
  );

  // 3d. Neither Override nor Env URL is Valid -> Safe Internal Fallback to /tools
  delete process.env.AFFILIATE_PRINTIFY;
  const resNeitherValid = await resolveOutboundClick(
    'printify',
    {},
    {},
    mockDbWithNakedOverride,
    mockFieldValue
  );
  assert(resNeitherValid.isAffiliate === false, 'Neither valid: isAffiliate is false');
  assert(resNeitherValid.redirectUrl === '/tools', 'Neither valid: redirects safely to /tools');
  assert(resNeitherValid.clickId === '', 'Neither valid: clickId is empty');

  process.env.AFFILIATE_PRINTFUL = 'https://www.printful.com/a/bennietay';
  const printfulRes = await resolveOutboundClick('printful', {}, {}, new MockNeonStore(), mockFieldValue);
  assert(printfulRes.isAffiliate === true, 'Printful affiliate dashboard link works without internal approval');
  assert(printfulRes.redirectUrl === process.env.AFFILIATE_PRINTFUL, 'Printful referral URL is preserved without Impact sub-ID parameters');
  assert(printfulRes.network === 'custom', 'Printful direct affiliate program is not mislabeled as Impact');

  process.env.AFFILIATE_BLUEHOST = 'https://bluehost.sjv.io/LPb7BY';
  const bluehostRes = await resolveOutboundClick('bluehost', {}, {}, new MockNeonStore(), mockFieldValue);
  assert(bluehostRes.network === 'impact', 'Bluehost tracking domain is classified as Impact');
  assert(new URL(bluehostRes.redirectUrl).searchParams.has('subId1'), 'Bluehost uses Impact Sub ID tracking');
  assert(!new URL(bluehostRes.redirectUrl).searchParams.has('sid'), 'Bluehost does not receive the CJ sid parameter');

  process.env.AFFILIATE_NAMECHEAP = 'https://namecheap.pxf.io/DV90Pd';
  const namecheapRes = await resolveOutboundClick('namecheap', {}, {}, new MockNeonStore(), mockFieldValue);
  assert(namecheapRes.network === 'impact', 'Namecheap tracking domain is classified as Impact');
  assert(new URL(namecheapRes.redirectUrl).searchParams.has('subId1'), 'Namecheap uses Impact Sub ID tracking');
  assert(!new URL(namecheapRes.redirectUrl).searchParams.has('sid'), 'Namecheap does not receive the CJ sid parameter');

  // Restore env
  process.env = originalEnv;

  // --- SECTION 4: Unknown Program & Arbitrary Redirect Protection ---
  console.log('\n[SECTION 4: Unknown Program & Arbitrary Redirect Protection]');

  const unknownSlugs = ['random-slug', 'evil-domain', 'https://google.com', '../secret', 'malicious'];
  for (const slug of unknownSlugs) {
    const resUnknown = await resolveOutboundClick(slug, {}, {}, new MockNeonStore(), mockFieldValue);
    assert(resUnknown.redirectUrl === '/tools', `Unknown slug "${slug}" redirects safely to /tools`);
    assert(resUnknown.isAffiliate === false, `Unknown slug "${slug}" isAffiliate is false`);
    assert(resUnknown.clickId === '', `Unknown slug "${slug}" clickId is empty`);
  }

  // --- SECTION 5: End-to-End Tracking, Idempotent Conversions, and Reversals ---
  console.log('\n[SECTION 5: End-to-End Tracking, Idempotent Conversions, and Reversals]');

  const e2eDb = new MockNeonStore({
    admin_settings: { public: { tools: { printify: {
      approvalStatus: "approved",
      approvalEvidence: { source: "network_dashboard", reference: "test-approval-reference", verifiedAt: "2026-01-01T00:00:00.000Z", reverifyAt: "2030-01-01T00:00:00.000Z", verifiedBy: "test@example.invalid" }
    } } } },
  });
  process.env.AFFILIATE_PRINTIFY = 'https://try.printify.com/rvg5asmgejpt';

  // 5a. Lead signup
  const leadId = `lead_${Date.now()}`;
  await e2eDb.collection('leads').doc(leadId).set({
    email: 'creator@example.com',
    name: 'Taylor Jordan',
    leadMagnetId: 'printify-pod-checklist',
    status: 'active',
    score: 10,
    affiliateClicks: 0,
    conversionsCount: 0,
    totalCommission: 0,
    createdAt: new Date().toISOString()
  });

  // 5b. Outbound click resolution
  const clickRes = await resolveOutboundClick(
    'printify',
    { pos: 'hero_cta', src: 'printify_review', lead_id: leadId },
    { 'x-forwarded-for': '198.51.100.24' },
    e2eDb,
    mockFieldValue
  );

  assert(clickRes.isAffiliate === true, 'Outbound click resolved as affiliate');
  assert(Boolean(clickRes.clickId), 'Generated immutable clickId');
  assert(clickRes.redirectUrl === process.env.AFFILIATE_PRINTIFY, 'PartnerStack referral URL is preserved without unsupported tracking parameters');
  assert(clickRes.network === 'partnerstack', 'PartnerStack network is recorded despite stale persisted metadata');

  const recordedClick = e2eDb.collections['tracking_clicks']?.[clickRes.clickId];
  assert(Boolean(recordedClick), 'Click record stored in tracking_clicks');
  assert(recordedClick?.leadId === leadId, 'Click record linked to leadId');
  assert(recordedClick?.ctaPosition === 'hero_cta', 'Click placement recorded as hero_cta');

  // 5c. Conversion webhook processing
  const convPayload = {
    network: 'impact' as const,
    transactionId: 'TX-VERIFY-001',
    clickId: clickRes.clickId,
    leadId: leadId,
    programSlug: 'printify',
    amount: 55.00,
    currency: 'USD',
    status: 'approved' as const,
    rawPayload: {}
  };

  const convResult1 = await processConversion(convPayload, e2eDb);
  assert(convResult1.success === true, 'Conversion webhook processed successfully');
  assert(convResult1.isDuplicate === false, 'First conversion execution isDuplicate: false');

  const commRecord = e2eDb.collections['commissions']?.[commissionDocumentId('impact', 'TX-VERIFY-001')];
  assert(Boolean(commRecord), 'Commission record created in Neon Postgres');
  assert(commRecord?.amount === 55.00, 'Commission amount is 55.00');

  const leadAfterConv = e2eDb.collections['leads']?.[leadId];
  assert(leadAfterConv?.totalCommission === 55.00, 'Lead totalCommission updated to 55.00');
  assert(leadAfterConv?.conversionsCount === 1, 'Lead conversionsCount updated to 1');

  // 5d. Duplicate Conversion Webhook (Idempotency)
  const convResult2 = await processConversion(convPayload, e2eDb);
  assert(convResult2.success === true, 'Duplicate conversion processed');
  assert(convResult2.isDuplicate === true, 'Duplicate conversion detected isDuplicate: true');

  const leadAfterDup = e2eDb.collections['leads']?.[leadId];
  assert(leadAfterDup?.totalCommission === 55.00, 'Lead totalCommission not double-counted');
  assert(leadAfterDup?.conversionsCount === 1, 'Lead conversionsCount not double-counted');

  // 5e. Reversal Accounting
  const revPayload = {
    ...convPayload,
    status: 'reversed' as const
  };
  const revResult = await processConversion(revPayload, e2eDb);
  assert(revResult.success === true, 'Reversal processed successfully');

  const leadAfterRev = e2eDb.collections['leads']?.[leadId];
  assert(leadAfterRev?.totalCommission === 0, 'Lead totalCommission accurately reduced to 0 upon reversal');
  assert(leadAfterRev?.conversionsCount === 0, 'Lead conversionsCount accurately reduced to 0 upon reversal');

  // --- SECTION 6: Check for Raw Affiliate URLs in Public Frontend Code ---
  console.log('\n[SECTION 6: Verifying Public Frontend Has No Raw Affiliate URLs]');
  const distDir = path.join(process.cwd(), 'dist');
  let rawAffiliateFoundInDist = false;

  const forbiddenRawPatterns = [
    'printify.sjv.io',
    'shopify.pxf.io',
    'leadpages.pxf.io',
    'shareasale.com/r.cfm',
    'anrdoezrs.net/click'
  ];

  if (fs.existsSync(distDir)) {
    function checkDirForRawUrls(dirPath: string) {
      const files = fs.readdirSync(dirPath);
      for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          checkDirForRawUrls(fullPath);
        } else if (file.endsWith('.js') || file.endsWith('.html') || file.endsWith('.json')) {
          // Skip node_modules or server bundle if inside dist/server.cjs
          if (file === 'server.cjs' || file === 'server.cjs.map') continue;
          const content = fs.readFileSync(fullPath, 'utf8');
          for (const pat of forbiddenRawPatterns) {
            if (content.includes(pat)) {
              console.error(`Found raw affiliate pattern "${pat}" in frontend asset: ${fullPath}`);
              rawAffiliateFoundInDist = true;
            }
          }
        }
      }
    }
    checkDirForRawUrls(distDir);
  }

  assert(!rawAffiliateFoundInDist, 'No raw affiliate destination URLs exposed in public frontend assets');

  console.log('\n================================================================');
  console.log(`TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test suite encountered an unhandled error:', err);
  process.exit(1);
});
