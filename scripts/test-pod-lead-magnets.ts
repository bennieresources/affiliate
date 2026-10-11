import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FREE_KITS, FREE_KIT_IDS, FREE_KIT_SEQUENCES, isFreeKitId, buildFreeKitArchive } from '../server/podLeadMagnets.ts';

function readZipEntries(buffer: Buffer): Map<string, Buffer> {
  let offset = 0;
  const files = new Map<string, Buffer>();
  while (offset + 30 <= buffer.length && buffer.readUInt32LE(offset) === 0x04034b50) {
    assert.equal(buffer.readUInt16LE(offset + 8), 0, 'Use a standard stored ZIP entry');
    const size = buffer.readUInt32LE(offset + 18);
    const filenameBytes = buffer.readUInt16LE(offset + 26);
    const extraBytes = buffer.readUInt16LE(offset + 28);
    const name = buffer.subarray(offset + 30, offset + 30 + filenameBytes).toString('utf8');
    const start = offset + 30 + filenameBytes + extraBytes;
    assert.ok(start + size <= buffer.length, 'Archive entry must fit inside the ZIP');
    assert.ok(!files.has(name), 'ZIP must have unique entry paths');
    files.set(name, buffer.subarray(start, start + size));
    offset = start + size;
  }
  assert.equal(buffer.readUInt32LE(offset), 0x02014b50, 'Archive requires central directory');
  assert.equal(buffer.readUInt32LE(buffer.length - 22), 0x06054b50, 'Archive requires valid ZIP end');
  assert.equal(buffer.readUInt16LE(buffer.length - 12), files.size, 'All entries must be listed in directory');
  return files;
}

assert.equal(FREE_KIT_IDS.length, 3);
assert.equal(FREE_KIT_SEQUENCES.length, 3);
assert.equal(isFreeKitId('pod-profit-starter'), true);
assert.equal(isFreeKitId('pod-seven-day-launch'), true);
assert.equal(isFreeKitId('pod-pinterest-traffic'), true);
assert.equal(isFreeKitId('pod-operating-kit'), false);
assert.throws(() => buildFreeKitArchive('../unpaid'), /Unknown free/);

for (const id of FREE_KIT_IDS) {
  const kit = FREE_KITS[id];
  assert.ok(kit.title.length > 25);
  assert.ok(kit.subtitle.length > 40);
  assert.match(kit.fileName, /^free-pod-[a-z-]+\.zip$/);
  assert.ok(kit.guide.length > 2600, id + ' needs real educational guide text');
  assert.match(kit.guide, /not a sales guarantee/i);
  assert.match(kit.guide, /<!doctype html>/i);
  assert.equal(Object.keys(kit.csvFiles).length, 3, id + ' includes three worksheets');
  const archive = buildFreeKitArchive(id);
  const files = readZipEntries(archive);
  assert.equal(files.size, 5, id + ': ZIP = guide + xlsx + three CSVs');
  assert.ok(files.get('START-HERE.html')?.toString().includes('<h1>'), 'Free guide must have a meaningful main heading');
  assert.ok(files.get('free-starter-workbook.xlsx')?.length! > 3000, 'Must include native Excel workbook');
  const workbook = readZipEntries(files.get('free-starter-workbook.xlsx')!);
  const sheetNames = [...workbook.keys()].filter(name => /^xl\/worksheets\/sheet\d+\.xml$/.test(name));
  assert.equal(sheetNames.length, 3, id + ': workbook has 3 usable sheets');
  assert.ok(sheetNames.some(name => workbook.get(name)!.toString().includes('<f>')), 'Worksheet must contain formulas');
  for (const [filename, content] of Object.entries(kit.csvFiles)) {
    assert.equal(files.get(filename)?.toString('utf8'), content, 'Zip must deliver full editable CSV');
    assert.ok(content.startsWith('\uFEFF'), 'Excel-compatible UTF-8 CSV');
    assert.ok(content.includes('\r\n'));
  }
  const seq = FREE_KIT_SEQUENCES.find(item => item.id === kit.sequenceId);
  assert.ok(seq && seq.isActive);
  assert.equal(seq?.steps.length, 4, 'Day 0 delivery plus 3 optional educational follow-ups');
  assert.deepEqual(seq?.steps.map(step => step.delayDays), [0,2,4,7]);
  assert.match(seq?.steps[0].emailContent || '', /\{\{download_url\}\}/);
  assert.ok(seq?.steps.slice(1).some(step => /\/toolkit/.test(step.emailContent)));
  assert.ok(archive.length > 7500, 'Free download is substantive, not a one-page placeholder');
}
const pins = FREE_KITS['pod-pinterest-traffic'].csvFiles['01-ten-pin-content-frameworks.csv'];
assert.equal(pins.split('\r\n').filter(Boolean).length, 11, '10 real Pin concepts plus header');
const launch = FREE_KITS['pod-seven-day-launch'].csvFiles['01-seven-day-launch-action-plan.csv'];
assert.equal(launch.split('\r\n').filter(Boolean).length, 8, '7 real daily steps plus header');
const profit = FREE_KITS['pod-profit-starter'].csvFiles['03-three-product-examples.csv'];
assert.match(profit, /desk mat/i);
assert.match(profit, /mug/i);
assert.match(profit, /pouch/i);

const server = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
assert.match(server, /lead_download_tokens/, 'Download tokens must be server-issued');
assert.match(server, /createHash\('sha256'\)\.update\(token\)/, 'Store only token digest');
assert.match(server, /claim\.assetId !== assetId/, 'Cross-asset token reuse must fail');
assert.match(server, /claim\.expiresAt < Date\.now\(\)/, 'Expired grant must fail');
assert.match(server, /isFreeKitId\(resolvedLeadMagnet\)/, 'Submitter mints a token after lead creation');
assert.match(server, /marketingConsent && immediateDeliverySent/, 'Unconsented lead cannot enter nurture');
assert.match(server, /smtp.isConfigured && !isSuppressed/, 'Suppressed users can download inline without receiving email');
assert.match(server, /lData\.marketingConsent === false/, 'Scheduler must reject explicit opt-out');
assert.match(server, /FREE_KIT_SEQUENCES/, 'Fallback sequences load without Firestore seeding');
assert.match(server, /app\.get\(\['\/download\/:assetId', '\/api\/download\/:assetId'\]/, 'Vercel download rewrite must reach handler');

const view = readFileSync(new URL('../src/views/FreePODKitsView.tsx', import.meta.url), 'utf8');
assert.match(view, /marketingConsent: false/, 'Checkbox must not be preselected');
assert.match(view, /leadMagnetId: selected/, 'Chosen mini-kit sent to API');
assert.match(view, /No payment and no compulsory promotional subscription/, 'Honest user consent');
const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
assert.ok(config.rewrites.some((r: any) => r.source === '/download/:assetId' && r.destination === '/api/download/:assetId'));
const premium = readFileSync(new URL('../server/revenueAutopilot.ts', import.meta.url), 'utf8');
assert.doesNotMatch(premium, /FREE_KITS|buildFreeKitArchive/, 'Free asset registry must not leak premium entitlement logic');
console.log('3 value-rich free mini-kits tested: 3 XLSX worksheets each, 3 CSV files, detailed guides, tokens, consent and nurture.');
