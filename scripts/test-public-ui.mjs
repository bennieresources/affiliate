import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.PUBLIC_UI_BASE_URL||'http://127.0.0.1:32189';
const local=!process.env.PUBLIC_UI_BASE_URL;
const child=local?spawn(process.execPath,['dist/server.cjs'],{env:{PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',PORT:'32189'},stdio:'inherit'}):null;
const routes=['/','/calculators','/tools','/stack-calculator','/pod-provider-cost-calculator','/etsy-vs-shopify-cost-calculator','/compare-tools','/reviews/printify','/printify','/guides','/print-on-demand/printify-review','/products','/products/etsy-pod-pricing','/products/pod-pinterest-system','/products/pod-launch-qa','/products/kdp-publishing-planner','/products/digital-product-launch-planner','/products/pod-margin-starter','/products/kdp-book-budget-starter','/products/digital-offer-starter','/products/creator-launch-bundle','/free-pod-resources','/toolkit','/hostinger','/pod-profit-calculator','/decisions','/services','/about','/ecommerce/etsy-pricing-strategy','/decisions/etsy-listing-conversion-audit','/decisions/pod-provider-order-cost','/decisions/kdp-advertising-budget','/decisions/hosting-renewal-budget','/decisions/crm-follow-up-economics','/resource-centre','/launch-kits','/launch-kits/print-on-demand','/launch-kits/ecommerce','/launch-kits/website','/launch-kits/kdp','/launch-kits/automation','/decisions/pod-sample-budget','/decisions/store-payment-fee-comparison','/decisions/domain-email-renewal-budget','/decisions/kdp-paperback-price-floor','/decisions/crm-messaging-budget','/ecommerce','/creator-tools','/website-tools','/print-on-demand','/compare','/contact','/affiliate-disclosure','/privacy','/terms','/cookie-policy','/sitemap','/case-studies/printify-desk-mat'];
const errors=[], failures=[];let browser;
try{
 if(local){let ready=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health',{signal:AbortSignal.timeout(1000)})).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready,'Local production server unavailable');}
 browser=await chromium.launch({headless:true});
 await mkdir('artifacts/public-ui',{recursive:true});
 for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce',acceptDownloads:true});
  // Tests do not grant tracking consent or contact external providers.
  await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
  const page=await context.newPage();page.on('pageerror',err=>errors.push(err.message));
  if(viewport.width===1440){
    await page.goto(base+'/',{waitUntil:'domcontentloaded'});
    await page.locator('#root h1').first().waitFor({state:'visible'});
    await page.evaluate(()=>{window.__spaNavigationTest='retained';});
    await page.locator('.editorial-cover-actions a[href="/free-pod-resources"]').click();
    await page.waitForURL('**/free-pod-resources');
    await page.locator('#root [data-page-content] h1').first().waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>window.__spaNavigationTest),'retained','Internal link reloaded the whole document');
    await page.goBack();
    await page.waitForURL(base+'/');
    assert.equal(await page.evaluate(()=>window.__spaNavigationTest),'retained','Back navigation reloaded the document');
  }
  for(const route of routes){
   try{
   const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});assert.equal(response?.status(),200,route);
   const h1=page.locator('#root h1').first();await h1.waitFor({state:'visible',timeout:15000});
   assert.ok((await h1.innerText()).trim().length>3,route+' missing heading');
   assert.equal(await page.locator('#root [role=alert]').filter({hasText:'Unable to load this page'}).count(),0,route+' route error');
   const overflow=await page.evaluate(()=>{const width=window.innerWidth,docWidth=document.documentElement.scrollWidth;if(docWidth<=width+2)return null;return {width,docWidth,elements:[...document.querySelectorAll('body *')].filter(el=>{const rect=el.getBoundingClientRect();return rect.width>0&&rect.right>width+2&&!el.closest('.workbook-sample-scroll,.market-table-wrap')&&getComputedStyle(el).position!=='fixed';}).slice(0,12).map(el=>({tag:el.tagName,class:typeof el.className==='string'?el.className.slice(0,160):'',right:Math.round(el.getBoundingClientRect().right),width:Math.round(el.getBoundingClientRect().width)}))};});
   assert.ok(!overflow,route+' horizontal viewport overflow at '+viewport.width+': '+JSON.stringify(overflow));
   assert.ok(await page.locator('link[rel=canonical]').count(),route+' canonical missing');
   if(route==='/print-on-demand/printify-review'||route==='/products'){
     const preloads=await page.locator('link[rel=modulepreload]').count();
     assert.ok(preloads>=2,route+' missing destination chunk preload');
   }
   // Force lazy-loaded content images to decode before screenshots. A fallback
   // must not turn a missing original asset into a passing release test.
   const brokenImages=await page.locator('#root img').evaluateAll(async images=>{
     const content=images.filter(img=>img.getClientRects().length>0 && !(img.width===1&&img.height===1));
     return (await Promise.all(content.map(async img=>{
       img.loading='eager';
       try { await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('decode timeout')),8000))]); } catch { return img.dataset.imageFailed||img.currentSrc||img.src||'(empty src)'; }
       return img.dataset.imageFailed||(!img.naturalWidth||!img.naturalHeight?(img.currentSrc||img.src||'(empty src)'):null);
     }))).filter(Boolean);
   });
   assert.deepEqual(brokenImages,[],route+' broken content images at '+viewport.width);
   if(route==='/print-on-demand/printify-review'){
     const hero=page.locator('.article-hero-media img');
     assert.equal(await hero.getAttribute('src'),'/images/editorial/printify-review-v2.svg');
     const visual=await hero.evaluate(img=>{const c=document.createElement('canvas');c.width=240;c.height=126;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,240,126);const d=ctx.getImageData(24,24,192,84).data;let low=255,high=0;const colors=new Set();for(let i=0;i<d.length;i+=4){const v=(d[i]+d[i+1]+d[i+2])/3;low=Math.min(low,v);high=Math.max(high,v);colors.add([d[i]>>4,d[i+1]>>4,d[i+2]>>4].join(','));}return {contrast:high-low,colors:colors.size};});
     assert.ok(visual.contrast>=100&&visual.colors>=8,'Printify hero is visually empty');
   }
   await page.screenshot({path:'artifacts/public-ui/'+viewport.width+'-'+(route==='/'?'home':route.slice(1).replaceAll('/','-'))+'.png',fullPage:true});
   {
    const contrast=await h1.evaluate(el=>{
     const lum=rgb=>{const s=rgb.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*s[0]+.7152*s[1]+.0722*s[2]};
     const parse=s=>s.match(/[\d.]+/g)?.map(Number)||[];
     const foreground=parse(getComputedStyle(el).color);let bg=[255,255,255];
     for(let n=el;n;n=n.parentElement){const c=parse(getComputedStyle(n).backgroundColor);if(c.length>=3&&(c.length===3||c[3]===1)){bg=c;break;}}
     const a=lum(foreground),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    });
    assert.ok(contrast>=4.5,route+' heading contrast '+contrast);
   }
   if(['/guides','/decisions','/ecommerce','/creator-tools','/website-tools'].includes(route)){
    const archive=page.locator('.rd-reading-archive');assert.ok(await archive.count(),route+' missing shared editorial archive');
    assert.ok(await archive.locator('.rd-reading-nav a[aria-current=page]').count(),route+' active section missing');
    const query=archive.getByRole('searchbox');await query.fill('zz-no-matching-guide-zz');assert.match(await archive.locator('.rd-list-heading [role=status]').innerText(),/^0 articles/);assert.ok(await archive.getByText('No matching articles',{exact:true}).isVisible());
    await archive.getByRole('button',{name:'Clear filters',exact:true}).click();assert.ok(await archive.locator('.rd-archive-feature').count(),route+' featured reading not restored');
    const topics=archive.locator('.rd-archive-topics button');if(await topics.count()>1){await topics.nth(1).click();assert.equal(await topics.nth(1).getAttribute('aria-pressed'),'true');assert.ok(await archive.locator('.rd-reading-row').count());await topics.first().click();}
    const more=archive.getByRole('button',{name:/Show \d+ more articles/});if(await more.count()){const count=await archive.locator('.rd-reading-row').count();await more.click();assert.ok(await archive.locator('.rd-reading-row').count()>count);}
   }
   if(['/hostinger','/printify','/reviews/printify'].includes(route)){assert.ok(await page.locator('.referral-resource-panel').count(),route+' companion kit missing');assert.ok(await page.getByText('The resources are free for everyone',{exact:false}).count(),route+' unconditional access disclosure missing');}
   if(route==='/products'){const filters=page.locator('.product-tier-tabs');await filters.getByRole('button',{name:'$9.99 starters',exact:true}).click();assert.equal(await page.locator('#digital-products article').count(),3);await filters.getByRole('button',{name:'All products',exact:true}).click();}
   if(route.startsWith('/products/')){
    assert.ok(await page.locator('.commercial-product-hero').count(),route+' editorial product layout missing');
    assert.ok(await page.locator('.workbook-sample tbody tr').count(),route+' real worksheet excerpt missing');
    const dashboardPreview=page.locator('img[src$="-dashboard.svg"]');await dashboardPreview.waitFor({state:'visible'});await dashboardPreview.evaluate(img=>img.decode());assert.ok(await dashboardPreview.evaluate(img=>img.naturalWidth===900));const preview=page.locator('.product-sample-download');assert.ok(await preview.isVisible());const cover=page.locator('.product-detail-cover');await cover.waitFor({state:'visible'});assert.ok(await cover.evaluate(img=>img.complete&&img.naturalWidth===900));
    const checkout=page.locator('.commercial-buy-button');await checkout.waitFor({state:'visible'});assert.ok(await checkout.isDisabled(),route+' credentials-free checkout must fail closed');
    const heading=await page.locator('.commercial-related h3').innerText();if(route.includes('kdp-')||route.includes('digital-')||route.includes('creator-launch'))assert.match(heading,/free launch kit/i);else assert.match(heading,/POD 32-sheet system/i);
   }
   if(route==='/resource-centre'){
    await page.getByRole('button',{name:'Hostinger',exact:true}).click();assert.match(await page.locator('.workbook-preview h2').innerText(),/36-Month Budget/i);
    assert.match(await page.locator('.workbook-result').innerText(),/312/);
    await page.getByLabel('Initial prepaid amount',{exact:true}).fill('100');assert.match(await page.locator('.workbook-result').innerText(),/376/);
    await page.getByRole('button',{name:'Reset example'}).click();assert.match(await page.locator('.workbook-result').innerText(),/312/);
    await page.getByRole('button',{name:'Review Log',exact:true}).click();assert.match(await page.locator('.workbook-sheet-preview').innerText(),/actual costs/);
    const remember=page.getByLabel('Remember my checklist on this device (optional)');await remember.check();await page.locator('.workbench-checklist input[type=checkbox]').first().check();assert.match(await page.locator('.workbench-checklist h2').innerText(),/1 \/ 4/);
    await page.reload();await page.getByRole('button',{name:'Hostinger',exact:true}).click();assert.ok(await page.locator('.workbench-checklist input[type=checkbox]').first().isChecked());await page.getByRole('button',{name:'Clear all saved progress'}).click();assert.equal(await page.evaluate(()=>localStorage.getItem('resource-desk-progress-v1')),null);
    const download=page.waitForEvent('download');await page.getByRole('link',{name:'Download Excel workbook',exact:true}).click();const exported=await download;assert.equal(exported.suggestedFilename(),'hostinger-implementation-workbook.xlsx');assert.equal(await exported.failure(),null);
    const file=await exported.path();const {readFile}=await import('node:fs/promises');assert.equal((await readFile(file)).subarray(0,2).toString(),'PK');
   }
   if(route==='/launch-kits'){
    const finder=page.locator('.launch-finder');
    await finder.getByLabel('Business goal',{exact:true}).selectOption('website');await finder.getByLabel('Current stage',{exact:true}).selectOption('operating');await finder.getByLabel('Monthly software budget (USD equivalent)',{exact:true}).selectOption('mid');await finder.getByRole('button',{name:'Find my launch path'}).click();
    assert.match(await finder.locator('.launch-finder-result').innerText(),/Small Business Website Launch Kit/);assert.match(await finder.locator('.launch-finder-result').innerText(),/actual costs and recent results/);assert.equal(await finder.getByRole('link',{name:'Open your launch plan'}).getAttribute('href'),'/launch-kits/website?stage=operating&budget=mid');
    assert.equal(await page.locator('.launch-library article').count(),5);
   }
   if(route.startsWith('/launch-kits/')){
    const cover=page.locator('.launch-workbook-figure img');await cover.waitFor({state:'visible'});assert.ok(await cover.evaluate(img=>img.complete&&img.naturalWidth===960),'Workbook cover failed to render');
    if(viewport.width===1440){const slug=route.split('/').pop();for(let i=1;i<=3;i++){const shape=await page.evaluate(async src=>{const img=new Image();await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(Error('First-party creative failed to load: '+src));img.src=src});const c=document.createElement('canvas');c.width=1000;c.height=1500;c.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));return {width:img.naturalWidth,height:img.naturalHeight,type:blob.type,bytes:blob.size};},'/marketing/launch-'+slug+'-'+i+'.svg');assert.equal(shape.width,1000);assert.equal(shape.height,1500);assert.equal(shape.type,'image/png');assert.ok(shape.bytes>1000&&shape.bytes<=512*1024,'Creative size outside hosting limit');}}

    const offer=page.locator('.launch-next-offer');assert.ok(await offer.isVisible(),route+' missing commercial next step');if(['/launch-kits/print-on-demand','/launch-kits/ecommerce','/launch-kits/kdp'].includes(route)){assert.ok(await offer.locator('.launch-offer-price').isVisible());assert.match(await offer.locator('a.editorial-button').getAttribute('href'),/^\/products\//);}else assert.match(await offer.locator('a.editorial-button').getAttribute('href'),/^\/services/);
    assert.ok(await page.locator('.launch-output output').isVisible());const initial=await page.locator('.launch-output output').innerText();
    const input=page.locator('.launch-model input').first();const original=await input.inputValue();await input.fill(String(Number(original)+10));assert.notEqual(await page.locator('.launch-output output').innerText(),initial,route+' live model not updated');await page.getByRole('button',{name:'Reset illustrative inputs'}).click();assert.equal(await page.locator('.launch-output output').innerText(),initial);
    await page.locator('.launch-readiness input[type=checkbox]').first().check();assert.match(await page.locator('.launch-readiness h2').innerText(),/1 \/ 4/);
    if(route==='/launch-kits/kdp'){const download=page.waitForEvent('download');await page.getByRole('link',{name:'Download free Excel kit',exact:true}).click();const exported=await download;assert.equal(exported.suggestedFilename(),'kdp-business-launch-kit.xlsx');assert.equal(await exported.failure(),null);}
   }
   if(route==='/calculators'){
    const range=page.locator('#monthly-preview');await range.focus();await range.press('End');
    assert.match(await page.locator('.decision-value').innerText(),/3,600/);
    const search=page.getByRole('searchbox',{name:'Find a calculator'});await search.fill('nonexistenttool123');assert.equal(await page.locator('.decision-card').count(),0);
    await page.getByRole('button',{name:'Clear search'}).click();assert.ok(await page.locator('.decision-card').count()>0);
   }
   if(route.startsWith('/decisions/')&&route!=='/decisions'){assert.ok(await page.locator('.editorial-next-steps a').count()>=3,route+' relevant resources missing');assert.ok(await page.locator('.buyer-sources a').count()>=2,route+' primary sources missing');assert.ok(await page.locator('.buyer-exercise').count(),route+' worked example missing');if(['/decisions/etsy-listing-conversion-audit','/decisions/pod-provider-order-cost','/decisions/kdp-advertising-budget','/decisions/hosting-renewal-budget','/decisions/crm-follow-up-economics'].includes(route))assert.ok(await page.locator('.editorial-example tbody tr').count()>=4,route+' original example table missing');}
   if(route==='/'){assert.ok(await page.locator('.editorial-cover-media img').isVisible(),'Editorial cover missing');assert.equal(await page.locator('.editorial-story-list article').count(),5,'Five editorial features required');assert.equal(await page.locator('#starter-kits article').count(),6,'Six companion kits required');const range=page.locator('#home-budget');await range.focus();await range.press('End');assert.match(await page.locator('.home-budget-total').innerText(),/4,800/);}
   if(route==='/pod-provider-cost-calculator'||route==='/etsy-vs-shopify-cost-calculator'){assert.ok(await page.getByText('Modeled monthly cost comparison').isVisible());const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV'}).click();assert.match((await dl).suggestedFilename(),/\.csv$/);}
   console.log('PASS '+viewport.width+' '+route);
   }catch(error){const message=viewport.width+' '+route+': '+String(error);failures.push(message);console.error('FAIL '+message);await page.screenshot({path:'artifacts/public-ui/failure-'+viewport.width+'-'+(route==='/'?'home':route.slice(1).replaceAll('/','-'))+'.png',fullPage:true,timeout:10000}).catch(()=>{});}
  }
  try{await page.goto(base+'/');await page.locator('#root h1').waitFor({state:'visible'});if(viewport.width<1280){const menu=page.locator('#mobile-menu-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'false');}await page.locator('.public-skip-link').focus();assert.ok(await page.locator('.public-skip-link').isVisible());await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main-content');
  }catch(error){const message=viewport.width+' navigation: '+String(error);failures.push(message);console.error('FAIL '+message);}
  await context.close();
 }
 assert.deepEqual([...failures,...errors.map(error=>'Uncaught browser exception: '+error)],[],'Public UI regressions');
 console.log('PASS public UI: '+routes.length+' routes at three widths, contrast, sliders, search, CSV, keyboard and screenshots.');
}finally{await browser?.close();child?.kill('SIGTERM');}
