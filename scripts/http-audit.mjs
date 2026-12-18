/* Run the same node:http parser and handler as npm run dev, on memory streams.
   This never opens a network port, follows off-site links or visits private URLs. */
import {createServer} from 'node:http';
import {Duplex} from 'node:stream';
import {serve} from './preview.mjs';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const rows=JSON.parse(read('rendered/collection.json')),map=JSON.parse(read('rendered/v3/map.json'));
const testQuery='?from=a%2Bb%20c&tag=%E5%8D%97%2F%E8%A1%8C&n=1&n=2';
const server=createServer(serve);
export function request(p){
 assert.ok(!/^\/members(\/|$)/i.test(p)&&!/[#\r\n]/.test(p));
 return new Promise((resolve,reject)=>{
  let data=[];
  const stream=new Duplex({read(){},write(buf,enc,next){data.push(buf);next()}});
  stream.on('error',reject);
  stream.on('finish',()=>{
   const wire=Buffer.concat(data),i=wire.indexOf('\r\n\r\n');
   const head=wire.subarray(0,i).toString(),body=wire.subarray(i+4);
   let [line,...headers]=head.split('\r\n');
   const h=Object.fromEntries(headers.map(s=>[s.slice(0,s.indexOf(':')).toLowerCase(),s.slice(s.indexOf(':')+1).trim()]));
   resolve({status:Number(line.split(' ')[1]),headers:h,head,body})
  });
  server.emit('connection',stream);
  stream.push('GET '+p+' HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n');
 });
}
const cleanField=v=>'"'+String(v).replaceAll('"','""')+'"';
export async function audit(out){
 let stats={articles:0,legacy:0,redirects:0,destinations:0,pages:0,indexable:0};
 let list=[['稳定ID','类型','旧路径与参数','301','Location','200','编码及参数逐字保持','跳数','锚点继承','环境']];
 const results={},heads=[];
 const slugs=rows.filter(x=>x.slug);
 assert.equal(new Set(slugs.map(x=>x.slug)).size,slugs.length);
 assert.ok(slugs.length>=114);
 assert.equal(rows.find(x=>x.id==='D07').reader,'/read/when-is-ai-good-enough/');
 assert.equal(rows.find(x=>x.id==='D22').reader,'/read/can-search-recover-earlier-findings/');
 assert.notEqual(rows.find(x=>x.id==='d22').reader,rows.find(x=>x.id==='D22').reader);
 for(const x of rows){
  assert.ok(x.reader.startsWith('/')&&!x.reader.startsWith('/members'));
  if(x.slug)stats.articles++;else stats.legacy++;
  for(const tail of ['/','','/index.html']){
   const old='/read/'+x.id+tail+testQuery,r=await request(old);
   assert.equal(r.status,301,old);stats.redirects++;
   const to=r.headers.location;assert.equal(to,x.reader+testQuery);
   const dest=await request(to);assert.equal(dest.status,200,to);stats.destinations++;
   assert.ok(!dest.headers.location&&dest.body.equals(read('rendered'+x.reader+'index.html')));
   list.push([x.id,x.slug?'英文 slug':'其他兼容路径',old,r.status,to,dest.status,'是',1,'浏览器未实测','本地内存 HTTP/1.1']);
   if(out)heads.push('GET '+old+'\n'+r.head+'\n\nGET '+to+'\n'+dest.head+'\n');
  }
 }
 const a=JSON.parse(read('search-approvals.json')),allowed=new Set(['/','/research/','/research/homicide/','/about/','/work/',...rows.filter(r=>a.includes(r.id)).map(r=>r.reader)]);
 for(const {path:p} of map){
  const r=await request(p);stats.pages++;
  assert.equal(r.status,200,p);
  assert.ok(!r.headers.location);
  assert.equal(r.headers['x-content-type-options'],'nosniff');
  assert.equal(r.headers['x-frame-options'],'DENY');
  assert.equal(r.headers['referrer-policy'],'no-referrer');
  assert.equal(r.headers['x-robots-tag']?.replaceAll(' ',''),allowed.has(p)?undefined:'noindex,nofollow,noarchive',p);
  if(allowed.has(p))stats.indexable++;
  results[p]={status:r.status,headers:r.headers};
  if(out)heads.push('GET '+p+'\n'+r.head+'\n');
 }
 for(const p of ['/v2/og/d22.png','/v2/og/D22.png','/v3/thumbs/d22.svg','/v3/thumbs/D22.svg','/robots.txt','/sitemap.xml','/lab/','/data/weather.json','/data/rates.json'])assert.equal((await request(p)).status,200,p);
 if(out){
  mkdirSync(out,{recursive:true});
  write(out+'/redirects.csv','\ufeff'+list.map(r=>r.map(cleanField).join(',')).join('\n')+'\n');
  write(out+'/local-headers.json',JSON.stringify(results,null,2));
  write(out+'/http-local.txt',heads.join('\n'));
  write(out+'/route-counts.json',JSON.stringify(stats,null,2))
 }
 return stats
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(await audit(process.env.TL_QA||'qa-preview'));
