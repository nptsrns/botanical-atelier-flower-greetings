import http from 'node:http'
import {readFileSync} from 'node:fs'
const photo=readFileSync(new URL('reference.png',import.meta.url))
const key=process.env.OPENAI_API_KEY
const origin=process.env.SITE_ORIGIN||'https://nptsrns.github.io'
const code=process.env.ACCESS_CODE
if(!key||!code||code.length<32)throw Error('Set OPENAI_API_KEY and a long random ACCESS_CODE')
let active=false
http.createServer(async(req,res)=>{
const end=(s,t,b)=>{res.writeHead(s,{'Content-Type':t,'Cache-Control':'no-store','X-Frame-Options':'DENY'});res.end(b)}
if(req.headers.origin!==origin)return end(403,'text/plain','Origin denied')
res.setHeader('Access-Control-Allow-Origin',origin)
res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization')
res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
if(req.method==='OPTIONS')return end(204,'text/plain','')
if(req.headers.authorization!=='Bearer '+code)return end(401,'text/plain','Denied')
if(req.url==='/status')return end(200,'application/json','{"enabled":true}')
if(req.method!=='POST'||req.url!=='/photo'||req.headers['content-type']!=='application/json'||active)return end(403,'text/plain','Unavailable')
active=true
try{
let body=''
req.setEncoding('utf8')
for await(const chunk of req){body+=chunk;if(body.length>4096)throw Error('Input too long')}
const {prompt}=JSON.parse(body); if(typeof prompt!=="string")throw Error("Missing prompt")
const request={model:process.env.IMAGE_MODEL||'gpt-image-2.6-flare',size:'1536x1024',images:[{image_url:'data:image/png;base64,'+photo.toString('base64')}],prompt}
const r=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(240000)})
if(!r.ok){console.error('Image API HTTP',r.status);return end(r.status,'text/plain','Image failed')}
const result=await r.json()
if(!r.ok)throw Error(result.error?.code||String(r.status))
end(200,'image/png',Buffer.from(result.data[0].b64_json,'base64'))
}catch(e){console.error(e.message);end(502,'text/plain','Image failed')}finally{active=false}
}).listen(Number(process.env.PORT||8735),'0.0.0.0')
