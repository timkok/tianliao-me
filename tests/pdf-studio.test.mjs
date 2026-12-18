import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {crc32} from 'node:zlib';

const ctx=vm.createContext({setTimeout,clearTimeout,Blob,TextEncoder,Uint8Array,ArrayBuffer});
const read=name=>readFileSync('public/pdf/'+name,'utf8');
vm.runInContext(read('vendor/pdf-lib.min.js'),ctx);
const studio=vm.runInContext(read('studio.js')+'\nStudio',ctx);
const {PDFDocument}=ctx.PDFLib;
const noop=()=>{};
async function fixture(widths){
 const doc=await PDFDocument.create();
 for(const width of widths)doc.addPage().setSize(width,450);
 return {doc};
}
async function signature(blob){
 const doc=await PDFDocument.load(await blob.arrayBuffer());
 return Array.from(doc.getPages(),p=>[p.getWidth(),p.getRotation().angle]);
}
test('ranges, multiple files, rotation and independent page copies',async()=>{
 for(const invalid of ['0','-1','2-1','4','1,,3','9999999999'])assert.throws(()=>studio.pages(invalid,3));
 const a=await fixture([200,220,240]),b=await fixture([310]);
 a.range='3,1-2';
 const merged=await studio.exportFiles([b,a],'merge',{},noop);
 assert.deepEqual(await signature(merged.blob),[[310,0],[240,0],[200,0],[220,0]]);
 a.range='';
 a.order=[{index:2,turns:1},{index:2,turns:0},{index:0,turns:3}];
 const edit=await studio.exportFiles([a],'edit',{},noop);
 assert.deepEqual(await signature(edit.blob),[[240,90],[240,0],[200,270]]);
 await assert.rejects(studio.exportFiles([b],'merge',{},()=>{throw Error('cancel')}),/cancel/);
});
test('split archive directory, checksums and short last part',async()=>{
 const a=await fixture([110,120,130,140,150]);
 a.range='1,3-4';
 const result=await studio.exportFiles([a],'split',{chunk:2},noop);
 const buf=Buffer.from(await result.blob.arrayBuffer());
 let pos=buf.length-22;
 assert.equal(buf.readUInt32LE(pos),0x06054b50);
 assert.equal(buf.readUInt16LE(pos+10),2);
 pos=buf.readUInt32LE(pos+16);
 for(const expected of [[[110,0],[130,0]],[[140,0]]]){
  assert.equal(buf.readUInt32LE(pos),0x02014b50);
  const n=buf.readUInt16LE(pos+28),start=buf.readUInt32LE(pos+42)+30+n;
  const data=buf.subarray(start,start+buf.readUInt32LE(pos+24));
  assert.equal(crc32(data),buf.readUInt32LE(pos+16));
  assert.deepEqual(await signature(new Blob([data])),expected);
  pos+=46+n;
 }
 assert.equal(pos,buf.length-22);
});
