import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FREE_POD_KITS, FREE_POD_NURTURE_SEQUENCES, freePodKitFiles, getFreePodKitArchive, isFreePodKit } from '../server/freePodKits.ts';

const ids=Object.keys(FREE_POD_KITS);
assert.deepEqual(ids,['pod-profit-starter-kit','pod-7-day-launch-plan','pod-pinterest-traffic-kit']);
assert.deepEqual(FREE_POD_NURTURE_SEQUENCES.map(s=>s.id),['software-stack-welcome','pod-profit-starter-nurture','pod-7-day-launch-nurture','pod-pinterest-starter-nurture']);
assert.equal(isFreePodKit(ids[0]),true);
assert.equal(isFreePodKit('complete-pod-operating-kit.zip'),false);
assert.equal(isFreePodKit('constructor'),false);
assert.equal(isFreePodKit('__proto__'),false);

function unpack(zip:Buffer):Map<string,Buffer>{
  const files=new Map<string,Buffer>();
  let pos=0;
  while(pos+30<=zip.length && zip.readUInt32LE(pos)===0x04034b50){
    assert.equal(zip.readUInt16LE(pos+8),0);
    const n=zip.readUInt16LE(pos+26),extra=zip.readUInt16LE(pos+28),length=zip.readUInt32LE(pos+18);
    const name=zip.subarray(pos+30,pos+30+n).toString('utf8');
    const start=pos+30+n+extra;
    assert.ok(start+length<=zip.length);
    assert.ok(!files.has(name));
    files.set(name,zip.subarray(start,start+length));
    pos=start+length;
  }
  assert.equal(zip.readUInt32LE(pos),0x02014b50,'Central directory missing');
  assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50,'ZIP end missing');
  assert.equal(zip.readUInt16LE(zip.length-22+10),files.size);
  return files;
}

for(const id of ids){
  if(!isFreePodKit(id))throw Error('Not a canonical kit');
  const config=FREE_POD_KITS[id];
  assert.ok(config.title.includes('Free '));
  const assets=freePodKitFiles(id);
  assert.equal(Object.keys(assets).length,5,'Guide, three CSVs and one editable workbook');
  assert.match(String(assets['START-HERE.html']),/https:\/\/resources\.bennietay\.com\/toolkit/);
  assert.match(String(assets['START-HERE.html']),/no purchase is necessary/i);
  const files=unpack(getFreePodKitArchive(id));
  assert.equal(files.size,5);
  assert.equal(files.get('editable-workbook.xlsx')?.subarray(0,2).toString(),'PK');
  const sheetArchive=unpack(files.get('editable-workbook.xlsx')!);
  assert.equal([...sheetArchive.keys()].filter(key=>/^xl\/worksheets\/sheet\d+\.xml$/.test(key)).length,3);
  assert.ok([...sheetArchive.entries()].some(([name, xml]) =>
    /^xl\/worksheets\/sheet\d+\.xml$/.test(name) && /<f>/.test(xml.toString())),
    'Each mini-kit workbook has at least one genuine spreadsheet formula.');
  for(const [name,content] of Object.entries(assets)){
    if(name==='editable-workbook.xlsx')continue;
    assert.equal(files.get(name)?.toString(),content);
  }
}
const launch=freePodKitFiles('pod-7-day-launch-plan');
assert.equal(String(launch['35-point-launch-qa.csv']).split('\r\n').filter(Boolean).length,36);
assert.equal(String(launch['7-day-action-plan.csv']).split('\r\n').filter(Boolean).length,8);
const pinterest=freePodKitFiles('pod-pinterest-traffic-kit');
assert.equal(String(pinterest['12-pinterest-content-angles.csv']).split('\r\n').filter(Boolean).length,13);
assert.equal(String(pinterest['7-day-publishing-calendar.csv']).split('\r\n').filter(Boolean).length,8);
assert.match(String(pinterest['pinterest-traffic-tracker.csv']),/Paid sales/);
const margin=freePodKitFiles('pod-profit-starter-kit');
assert.match(String(margin['profit-calculator.csv']),/Contribution margin/);
assert.match(String(margin['price-stress-test.csv']),/Discounted price/);
assert.match(String(margin['cost-evidence-checklist.csv']),/Refund reserve/);

for(const seq of FREE_POD_NURTURE_SEQUENCES){
  assert.equal(seq.steps.length,3);
  assert.deepEqual(seq.steps.map(x=>x.delayDays),seq.id==='software-stack-welcome'?[1,4,9]:[1,3,6]);
  for(const email of seq.steps){
    assert.match(email.emailContent, /\{\{unsubscribe_url\}\}/);
    assert.match(email.emailContent, seq.id==='software-stack-welcome'?/software|CRM|funnel|trial|decision|workflow/i:/free|pricing|pinterest|POD|sample/i);
  }
}
const server=readFileSync(new URL('../server.ts',import.meta.url),'utf8');
assert.match(server,/lead_asset_grants/);
assert.match(server,/crypto\.randomBytes\(24\)/);
assert.match(server,/crypto\.createHash\('sha256'\)/);
assert.match(server,/expiresAt:/);
assert.match(server,/isFreePodKit\(assetId\)/);
assert.match(server,/isFreePodKit\(resolvedLeadMagnet\)/);
assert.match(server,/!isFreePodKit\(resolvedLeadMagnet\)/);
assert.match(server,/marketingConsent && !isFreePodKit/);
assert.match(server,/FREE_POD_NURTURE_SEQUENCES/);
const client=readFileSync(new URL('../src/components/common/PODLeadMagnetFunnel.tsx',import.meta.url),'utf8');
for(const id of ids)assert.match(client,new RegExp(id));
assert.match(client,/LeadMagnetCTA/);
console.log('Free POD lead magnets passed: 3 substantive kits × 5 actual files, Excel formulas, 35 QA steps, 12 Pin ideas, 4 opt-in sequences (3 POD, 1 software) and grant controls.');



// Standalone acquisition page and working serverless download rewrite.
const funnelView = readFileSync(new URL('../src/views/FreePODKitsView.tsx', import.meta.url), 'utf8');
for (const id of ids) assert.ok(funnelView.includes(id), 'Landing page must use canonical free kit IDs: ' + id);
assert.match(funnelView, /marketingConsent: false/, 'Marketing checkbox must start unchecked');
assert.match(funnelView, /leadMagnetId: selected/, 'Chosen resource ID must be submitted, not a fixed default');
assert.match(funnelView, /No payment and no compulsory promotional subscription/);
const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
assert.match(appSource, /path === '\/free-pod-resources'/, 'Free resource page must be routable');
const rewriteConfig = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
assert.ok(rewriteConfig.rewrites.some((r: any) =>
  r.source === '/download/:assetId' && r.destination === '/api/__dispatch?__api_route=download/:assetId'),
  'Vercel must send free asset URLs to the authenticated Express download handler');
assert.match(server, /app\.get\(\['\/download\/:assetId', '\/api\/download\/:assetId'\]/);
assert.match(server, /res\.type\('application\/zip'\)\.send\(kit\)/);
console.log('Canonical free POD landing page IDs, optional consent and Vercel download routing passed.');
