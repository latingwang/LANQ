import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createAppServer } from '../server.js';
import { mkdtemp, readFile,rm,mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const dir=await mkdtemp(path.join(os.tmpdir(),'pcdock-browser-'));
const out='browser-evidence';await mkdir(out,{recursive:true});
const server=createAppServer({dataDir:dir});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});const errors=[];let checks=0;
try{
 const pages=['index.html','brand.html','products.html','companion.html','scenes.html','support.html','business.html',...['pcdock3','pcdock4','pcdock5','glowmat','panels','constellation','backlight'].map(m=>'product.html?model='+m)];
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const context=await browser.newContext({viewport,deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  for(const route of pages){
   const response=await page.goto(origin+'/'+route);assert.equal(response.status(),200,route);
   if(route.startsWith('product.html?'))await page.locator('#model-image').waitFor({state:'visible'});
   const broken=await page.locator('img').evaluateAll(async imgs=>{const bad=[];for(const img of imgs){if(img.hidden)continue;try{await img.decode();if(img.naturalWidth<1)bad.push(img.src)}catch{bad.push(img.src)}}return bad});
   assert.deepEqual(broken,[],route+' image decode');checks++;
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,route+' horizontal overflow');checks++;
   const links=await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.href).filter(x=>x.startsWith(location.origin+'/')));
   for(const l of new Set(links)){const url=new URL(l);if(url.hash&&url.pathname===new URL(page.url()).pathname)continue;const resp=await context.request.get(url.origin+url.pathname+url.search);assert.equal(resp.status(),200,l)}
   checks++;
  }
  await page.goto(origin+'/brand.html');await page.locator('[data-lang=en]').click();await page.waitForFunction(()=>document.title==='PCDOCK Brand & Product Hub | LANQ'&&document.querySelector('[data-brand=title]').innerText.includes('Start with'));
  await page.locator('[data-lang=zh]').click();await page.waitForFunction(()=>document.title.includes('品牌与产品中心'));checks++;
  if(viewport.width<500){await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await page.locator('#mobile-nav a[href="products.html"]').click();assert.ok(page.url().endsWith('/products.html'));checks++}
  for(const model of ['glowmat','panels','constellation','backlight']){
   await page.goto(origin+'/product.html?model='+model);await page.locator('#model-guide').waitFor({state:'visible'});
   assert.equal(await page.locator('.detail-benefits article').count(),3,model);assert.equal(await page.locator('.detail-setup li').count(),3,model);assert.equal(await page.locator('.detail-faq details').count(),2,model);checks++;
   await page.locator('[data-lang=en]').click();await page.waitForFunction(()=>document.querySelector('.detail-setup h2').textContent==='Setup in three steps');await page.locator('[data-lang=zh]').click();checks++;
   if(model==='glowmat'){await page.getByRole('button',{name:'点亮效果'}).click();await page.waitForFunction(()=>document.querySelector('#model-image').src.endsWith('glowmat-lit.webp'));await page.locator('#model-image').evaluate(i=>i.decode());checks++}
  }
  for(const model of ['pcdock5','constructor','__proto__','not-real']){await page.goto(origin+'/product.html?model='+model);await page.waitForFunction(()=>document.querySelector('#model-purchase').hidden&&(document.querySelector('#model-image').naturalWidth>0||!document.querySelector('#model-error').hidden));assert.equal(await page.locator('#model-purchase').isVisible(),false,model);checks++}
  await page.goto(origin+'/product.html?model=constellation');await page.locator('#model-inquiry').click();await page.waitForURL('**/business.html?product=constellation');assert.match(await page.locator('#message').inputValue(),/星座灯/);checks++;
  await page.goto(origin+'/products.html');await page.screenshot({path:out+'/products-'+viewport.width+'.png',fullPage:true});
  await page.goto(origin+'/product.html?model=constellation');await page.locator('#model-guide').waitFor({state:'visible'});await page.screenshot({path:out+'/constellation-'+viewport.width+'.png',fullPage:true});
  await context.close();
 }
 const page=await browser.newPage();await page.goto(origin+'/business.html?product=backlight');
 await page.locator('#name').fill('Browser QA');await page.locator('#email').fill('browser-qa@example.invalid');await page.locator('#message').fill('Browser QA only: backlight configuration enquiry.');await page.locator('[name=consent]').check();
 const submitted=page.waitForResponse(r=>r.url().endsWith('/api/inquiries')&&r.request().method()==='POST');await page.locator('[type=submit]').click();assert.equal((await submitted).status(),201);await page.locator('#form-status.success').waitFor();const row=JSON.parse((await readFile(path.join(dir,'inquiries.jsonl'),'utf8')).trim());assert.equal(row.email,'browser-qa@example.invalid');assert.equal(row.consent,true);checks++;
 assert.deepEqual(errors,[],'browser errors');
 console.log('BROWSER PASS: '+checks+' checks; 14 routes × 2 viewports; local test inquiry persisted; no real customer data.');
}finally{await browser.close();await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
