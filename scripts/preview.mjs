import service from '../worker/index.js';
export async function serve(req,res) {
 try{
  const r=await service.fetch(new Request(new URL(req.url,'http://127.0.0.1'),{method:req.method}));
  const body=Buffer.from(await r.arrayBuffer());
  res.writeHead(r.status,{...Object.fromEntries(r.headers),'content-length':body.length});
  res.end(body)
 }catch{res.writeHead(400);res.end()}
}
