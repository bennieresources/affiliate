import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.PUBLIC_UI_BASE_URL||'http://127.0.0.1:32189';
const local=!process.env.PUBLIC_UI_BASE_URL;
const child=local?spawn(process.execPath,['dist/server.cjs'],{env:{PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',PORT:'32189'},stdio:'inherit'}):null;
const routes=['/','/calculators','/tools','/stack-calculator','/pod-provider-cost-calculator','/etsy-vs-shopify-cost-calculator','/compare-tools','/reviews/printify','/printify','/guides','/print-on-demand/printify-review','/products','/products/etsy-pod-pricing','/free-pod-resources','/toolkit','/hostinger','/pod-profit-calculator','/decisions','/services'];
const errors=[];let browser;
try{
 if(local){let ready=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health',{signal:AbortSignal.timeout(1000)})).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready,'Local production server unavailable');}
 browser=await chromium.launch({headless:true});
 await mkdir('artifacts/public-ui',{recursive:true});
 for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce',acceptDownloads:true});
  // Tests do not grant tracking consent or contact external providers.
  await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
  const page=await context.newPage();page.on('pageerror',err=>errors.push(err.message));
  for(const route of routes){
   const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});assert.equal(response?.status(),200,route);
   const h1=page.locator('#root h1').first();await h1.waitFor({state:'visible',timeout:15000});
   assert.ok((await h1.innerText()).trim().length>3,route+' missing heading');
   assert.equal(await page.locator('#root [role=alert]').filter({hasText:'Unable to load this page'}).count(),0,route+' route error');
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
   assert.ok(!overflow,route+' horizontal viewport overflow at '+viewport.width);
   assert.ok(await page.locator('link[rel=canonical]').count(),route+' canonical missing');
   await page.screenshot({path:'artifacts/public-ui/'+viewport.width+'-'+(route==='/'?'home':route.slice(1).replaceAll('/','-'))+'.png',fullPage:true});
   if(['/calculators','/free-pod-resources','/toolkit','/products','/products/etsy-pod-pricing'].includes(route)){
    const contrast=await h1.evaluate(el=>{
     const lum=rgb=>{const s=rgb.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*s[0]+.7152*s[1]+.0722*s[2]};
     const parse=s=>s.match(/[\d.]+/g)?.map(Number)||[];
     const foreground=parse(getComputedStyle(el).color);let bg=[255,255,255];
     for(let n=el;n;n=n.parentElement){const c=parse(getComputedStyle(n).backgroundColor);if(c.length>=3&&(c.length===3||c[3]===1)){bg=c;break;}}
     const a=lum(foreground),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    });
    assert.ok(contrast>=4.5,route+' heading contrast '+contrast);
   }
   if(route==='/calculators'){
    const range=page.locator('#monthly-preview');await range.focus();await range.press('End');
    assert.match(await page.locator('.decision-value').innerText(),/3,600/);
    const search=page.getByRole('searchbox',{name:'Find a calculator'});await search.fill('nonexistenttool123');assert.equal(await page.locator('.decision-card').count(),0);
    await page.getByRole('button',{name:'Clear search'}).click();assert.ok(await page.locator('.decision-card').count()>0);
   }
   if(route==='/'){const range=page.locator('#home-budget');await range.focus();await range.press('End');assert.match(await page.locator('.home-budget-total').innerText(),/4,800/);}
   if(route==='/pod-provider-cost-calculator'||route==='/etsy-vs-shopify-cost-calculator'){assert.ok(await page.getByText('Modeled monthly cost comparison').isVisible());const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV'}).click();assert.match((await dl).suggestedFilename(),/\.csv$/);}
  }
  await page.goto(base+'/');await page.locator('#root h1').waitFor({state:'visible'});if(viewport.width<1280){const menu=page.locator('#mobile-menu-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'false');}await page.locator('.public-skip-link').focus();assert.ok(await page.locator('.public-skip-link').isVisible());await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main-content');
  await context.close();
 }
 assert.deepEqual(errors,[],'Uncaught browser exceptions');
 console.log('PASS public UI: '+routes.length+' routes at three widths, contrast, sliders, search, CSV, keyboard and screenshots.');
}finally{await browser?.close();child?.kill('SIGTERM');}
