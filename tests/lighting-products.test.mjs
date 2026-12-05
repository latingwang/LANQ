import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(new URL('..',import.meta.url).pathname);
test('four lighting ecosystem products have independent cards and detail routes',async()=>{
 const products=await readFile(path.join(root,'products.html'),'utf8');
 assert.match(products,/position:absolute;right:10px;bottom:8px/);
 const brand=await readFile(path.join(root,'brand.html'),'utf8');
 const home=await readFile(path.join(root,'index.html'),'utf8');
 const data=JSON.parse(await readFile(path.join(root,'data/products.json'),'utf8'));
 const js=await readFile(path.join(root,'product.js'),'utf8');
 const ids=['glowmat','panels','constellation','backlight'];
 for(const id of ids){
  assert.match(products,new RegExp('product\\.html\\?model='+id),`products page missing ${id}`);
  assert.match(brand,new RegExp('product\\.html\\?model='+id),`brand page missing ${id}`);
  assert.ok(data[id],`data/products.json missing ${id}`);
  assert.ok(js.includes(id+':{'),`product.js missing ${id}`);
  await access(path.join(root,data[id].image));
 }
 assert.match(products,/id="lighting-ecosystem"/);
 assert.match(brand,/lighting-ecosystem-scene\.webp/);
 assert.match(home,/lighting-ecosystem-scene\.webp/);
 await access(path.join(root,'assets/glowmat-lit.webp'));
 await access(path.join(root,'assets/panels-product.webp'));
 await access(path.join(root,'assets/constellation-product.webp'));
 await access(path.join(root,'assets/backlight-product.webp'));
 await access(path.join(root,'assets/lighting-ecosystem-scene.webp'));
});
test('product copy preserves key physical and compatibility constraints',async()=>{
 const js=await readFile(path.join(root,'product.js'),'utf8');
 assert.match(js,/整面均匀发光/);
 assert.match(js,/截角三角模块/);
 assert.match(js,/IN → OUT/);
 assert.match(js,/上、左、右三边/);
 assert.match(js,/不是四边灯带/);
});
