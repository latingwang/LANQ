import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir,readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
test('all WebP files have complete RIFF containers and the restored mat matches the source conversion',async()=>{
 const dir=new URL('../assets/',import.meta.url);
 const names=(await readdir(dir)).filter(n=>n.endsWith('.webp'));
 assert.ok(names.length>=9,'expected WebP image assets');
 for(const name of names){
  const b=await readFile(new URL(name,dir));
  assert.ok(b.length>=20,name);
  assert.equal(b.toString('ascii',0,4),'RIFF',name);
  assert.equal(b.toString('ascii',8,12),'WEBP',name);
  assert.equal(b.readUInt32LE(4)+8,b.length,name+' RIFF size');
 }
 const mat=await readFile(new URL('glowmat-product.webp',dir));
 assert.equal(createHash('sha256').update(mat).digest('hex'),'d8f200ab22d8d883f76b940faa9dbf71ed5a6fd72bbd2a64ad78b62a1eb0419c');
});
