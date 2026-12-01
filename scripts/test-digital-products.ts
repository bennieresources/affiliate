import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIGITAL_PRODUCTS, getDigitalProduct, getDigitalProductBySlug } from '../src/data/digitalProducts.ts';
import { getMiniProductFiles } from '../server/miniProductAssets.ts';
import { REVENUE_PRODUCT, getPurchasedProduct, isToolkitPayment } from '../server/revenueAutopilot.ts';

function zipEntries(buffer: Buffer): Map<string,Buffer> {
 const files=new Map<string,Buffer>();let offset=0;
 while(offset+30<buffer.length && buffer.readUInt32LE(offset)===0x04034b50) {
  assert.equal(buffer.readUInt16LE(offset+8),0);
  const size=buffer.readUInt32LE(offset+18),nameSize=buffer.readUInt16LE(offset+26),extraSize=buffer.readUInt16LE(offset+28);
  const name=buffer.subarray(offset+30,offset+30+nameSize).toString('utf8');
  const start=offset+30+nameSize+extraSize;
  assert.ok(start+size<=buffer.length,'ZIP entry inside archive');
  assert.ok(!files.has(name),'No duplicate ZIP filenames');
  files.set(name,buffer.subarray(start,start+size));
  offset=start+size;
 }
 assert.equal(buffer.readUInt32LE(offset),0x02014b50,'ZIP has central directory');
 return files;
}
assert.equal(DIGITAL_PRODUCTS.length,9);
assert.deepEqual(DIGITAL_PRODUCTS.map(p=>p.priceCents),[2900,3900,4900,1900,1900,999,999,999,3200]);
const ids=new Set<string>();
for(const product of DIGITAL_PRODUCTS){
 assert.ok(!ids.has(product.id));ids.add(product.id);
 assert.equal(getDigitalProduct(product.id),product);
 assert.equal(getDigitalProductBySlug(product.slug),product);
 const kit=getMiniProductFiles(product.id);
 assert.equal(kit.fileNames.length,product.sheets+5);
 const archive=zipEntries(kit.bundle);
 assert.ok(archive.has(kit.workbookName));
 assert.ok(archive.has('START-HERE.html'));assert.ok(archive.has(kit.cleanName));assert.ok(archive.has(kit.pdfName));assert.equal(kit.manualPdf.subarray(0,8).toString(),'%PDF-1.4');assert.ok(kit.manualPdf.toString().includes('%%EOF'));
 assert.equal(archive.size,product.sheets+4);
 const xlsx=zipEntries(kit.workbook);
 const sheets=[...xlsx.keys()].filter(name=>/^xl\/worksheets\/sheet[0-9]+\.xml$/.test(name));
 assert.equal(sheets.length,product.sheets,product.name+' sheet count');assert.equal([...zipEntries(kit.cleanWorkbook).keys()].filter(name=>/^xl\/worksheets\/sheet[0-9]+\.xml$/.test(name)).length,product.sheets);assert.ok([...xlsx.keys()].some(name=>/^xl\/charts\/chart\d+\.xml$/.test(name)));
 assert.ok(sheets.some(name=>xlsx.get(name)!.toString().includes('<f>')),'Formula-based worksheets');
 for(const [file,content] of Object.entries(kit.files)) {
  assert.ok(archive.has(file),'All files included in the bundle');
  assert.ok(content.length>100);
  if(file.endsWith('.csv'))assert.ok(content.includes('\r\n'));
 }
 const paid={id:'cs_test_'+'a'.repeat(24),mode:'payment',status:'complete',payment_status:'paid',metadata:{productId:product.id},currency:'usd',amount_total:product.priceCents,payment_intent:{latest_charge:{refunded:false,disputed:false,amount_refunded:0}}};
 assert.equal(getPurchasedProduct(paid)?.id,product.id);
 assert.equal(getPurchasedProduct({...paid,amount_total:product.priceCents-1}),null,'Underpayment cannot qualify');
 assert.equal(getPurchasedProduct({...paid,payment_status:'unpaid'}),null,'No unpaid download');
 assert.equal(getPurchasedProduct({...paid,currency:'myr'}),null,'Incorrect currency');
 assert.equal(getPurchasedProduct({...paid,payment_intent:{latest_charge:{refunded:true}}}),null,'No refunded access');
 assert.equal(getPurchasedProduct({...paid,payment_intent:{latest_charge:{disputed:true}}}),null,'No disputed access');
 assert.equal(isToolkitPayment(paid),false,'Mini purchase is not flagship entitlement');
}
const flagship={mode:'payment',status:'complete',payment_status:'paid',metadata:{productId:REVENUE_PRODUCT.id},currency:'usd',amount_total:7900,payment_intent:{latest_charge:{refunded:false,disputed:false,amount_refunded:0}}};
assert.equal(getPurchasedProduct(flagship)?.id,REVENUE_PRODUCT.id);
assert.equal(getPurchasedProduct({...flagship,amount_total:2900}),null);
assert.equal(getPurchasedProduct({...flagship,metadata:{productId:'unknown'}}),null);
assert.equal(getPurchasedProduct({...flagship,metadata:{productId:'etsy-pod-pricing-pack'},amount_total:2900})?.id,'etsy-pod-pricing-pack','Only the explicit purchased SKU must be returned');
assert.equal(getMiniProductFiles('pod-first-launch-qa-pack').files['01-35-launch-quality-checks.csv'].split('\r\n').filter(Boolean).length,36);
assert.equal(getMiniProductFiles('pod-pinterest-conversion-pack').files['01-24-buyer-intent-pin-briefs.csv'].split('\r\n').filter(Boolean).length,25);
const api=readFileSync('server.ts','utf8');
assert.match(api,/product\.id !== REVENUE_PRODUCT\.id/,'Cross-product download restriction');
assert.match(api,/purchased\.archiveName/,'Mini ZIP download');
assert.match(api,/getPurchasedProduct\(session\)/,'Server session proof');
console.log('Digital products: nine authentic packs, Excel formulas, protected ZIP files, verified SKU entitlements and refund guards passed.');
