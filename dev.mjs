import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {POST, MAX_BODY} from './api/stylist.mjs';
const root=resolve('public'),port=Number(process.env.PORT||3000);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://'+(req.headers.host||'localhost:'+port));
    if(url.pathname==='/api/stylist'){
      if(req.method!=='POST'){res.writeHead(405);return res.end('Method not allowed')}
      const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>MAX_BODY){res.writeHead(413);return res.end('Too large')}chunks.push(chunk)}
      const r=await POST(new Request(url,{method:'POST',headers:req.headers,body:Buffer.concat(chunks)}));
      res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(Buffer.from(await r.arrayBuffer()));
    }
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
    const file=resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+sep)){res.writeHead(403);return res.end()}
    const content=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:content);
  }catch{res.writeHead(404);res.end('Not found')}
}).listen(port,()=>console.log('KATTAPAI running at http://localhost:'+port));
