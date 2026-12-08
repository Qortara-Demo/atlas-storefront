import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const assets=new Map([['/',['index.html','text/html']],['/app.mjs',['app.mjs','text/javascript']],['/cart.mjs',['cart.mjs','text/javascript']],['/style.css',['style.css','text/css']]]);
export function createStorefront(api='http://127.0.0.1:4100'){
 return createServer(async(req,res)=>{
  const send=(status,body,type='application/json')=>{res.writeHead(status,{'content-type':type+'; charset=utf-8','x-content-type-options':'nosniff','cache-control':'no-store','content-security-policy':"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(body);};
  if(req.method==='GET'&&assets.has(req.url)){const [f,t]=assets.get(req.url);return send(200,await readFile(new URL(f,import.meta.url)),t);}
  if((req.method==='GET'&&req.url==='/api/products')||(req.method==='POST'&&req.url==='/api/quotes')){
   try{let body;const chunks=[];let size=0;if(req.method==='POST'){for await(const chunk of req){size+=chunk.length;if(size>16384)return send(413,'{"error":"body too large"}');chunks.push(chunk);}body=Buffer.concat(chunks);}
    const response=await fetch(api+req.url.replace('/api/','/v1/'),{method:req.method,headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(3000),redirect:'error'});return send(response.status,await response.text());
   }catch{return send(503,'{"error":"catalog service unavailable"}');}
  }return send(404,'{"error":"not found"}');
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)createStorefront().listen(4200,'127.0.0.1',()=>console.log('Demo storefront http://127.0.0.1:4200'));
