import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.js';
import { mkdtemp,rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
test('static routes restrict internal source and reject malformed JSON objects',async(t)=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'pcdock-gate-'));
 const server=createAppServer({dataDir:dir});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true})});
 const base='http://127.0.0.1:'+server.address().port;
 for(const route of ['/brand.html','/brand.js','/product-guide.js','/data/products.json','/assets/glowmat-product.webp'])assert.equal((await fetch(base+route)).status,200,route);
 for(const route of ['/server.js','/package.json','/README.md','/.git/config','/tests/api.test.mjs','/LIGHTING-PRODUCTS-TRUTH.md'])assert.equal((await fetch(base+route)).status,404,route);
 for(const payload of ['null','[]','1']){const r=await fetch(base+'/api/inquiries',{method:'POST',headers:{'content-type':'application/json'},body:payload});assert.equal(r.status,400,payload)}
});
