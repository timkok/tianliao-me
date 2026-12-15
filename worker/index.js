// Local simulator. No credentials, persistence, private handlers or deployment authority.
import {readFileSync as read,existsSync} from 'node:fs';
import path from 'node:path';
const dir=path.resolve('rendered');
const rows=JSON.parse(read(dir+'/collection.json'));
const paths=new Map(rows.map(x=>[x.id,x.reader]));
const open=new Set([...read(dir+'/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',txt:'text/plain',png:'image/png',pdf:'application/pdf',xml:'application/xml',webp:'image/webp',jpg:'image/jpeg',ico:'image/x-icon'};
export default {async fetch(request){
 const u=new URL(request.url), p=decodeURIComponent(u.pathname);
 const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"frame-ancestors 'none'",'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()'};
 if(!open.has(p)&&!['/robots.txt','/sitemap.xml'].includes(p))headers['X-Robots-Tag']='noindex, nofollow, noarchive';
 const missing=()=>new Response(read('not-found.generated.html'),{status:404,headers:{...headers,'Content-Type':'text/html;charset=utf-8'}});
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
 if(/^\/members(?:\/|$)/i.test(p))return new Response('Not included in the public export.',{status:403,headers});
 const alias=p.match(/^\/read\/([\w-]+)(?:\/(?:index\.html)?)?$/);
 if(alias&&paths.has(alias[1]))return new Response(null,{status:301,headers:{Location:paths.get(alias[1])+u.search}});
 // Legacy assets also distinguished D22 from d22 on the original host.
 const source=p.replace(/^\/(v2\/og|v3\/thumbs)\/d22\.(png|svg)$/, '/$1/collection-guide-source.$2');
 const f=path.resolve(dir,'.'+source+(p.endsWith('/')?'index.html':''));
 if(!f.startsWith(dir+path.sep)||p.includes('..'))return missing();
 if(p.endsWith('/index.html')&&existsSync(f))return new Response(null,{status:301,headers:{Location:p.slice(0,-10)+u.search}});
 if(!p.endsWith('/')&&existsSync(f+'/index.html'))return new Response(null,{status:301,headers:{Location:p+'/'+u.search}});
 const asset=/^\/data\/(weather|rates)\.json$/.test(p)?'public'+p:f;
 if(!existsSync(asset))return missing();
 const type=mime[path.extname(f).slice(1)]||'application/octet-stream';
 return new Response(request.method==='HEAD'?null:read(asset),{headers:{...headers,'Content-Type':type+(type.startsWith('text/')?'; charset=utf-8':'')}});
}};
