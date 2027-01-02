// node up.mjs <up|deploy> <commit> <base> <count> <msg> files...
import fs from 'fs';import crypto from 'crypto';import {createRequire} from 'module';
const [,,mode,commit,base,count,msg,...F]=process.argv,R='/home/claude/r41-site/public/';const {blake3}=await import('/root/b3/node/node_modules/@noble/hashes/blake3.js');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(R+f)).digest('hex'),key=f=>Buffer.from(blake3(new TextEncoder().encode(fs.readFileSync(R+f).toString('base64')+f.split('.').pop()))).toString('hex').slice(0,32);
const L=F.map(f=>[f,sha(f),key(f)]);
console.log(`async () => {
const enc=new TextEncoder(),hx=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const P=\`/accounts/\${accountId}/pages/projects/roosevelt41\`,base="${base}",F=${JSON.stringify(L)};
let first=true;const get=async(f,s)=>{if(!first)await new Promise(r=>setTimeout(r,10500));first=false;const t=(await cloudflare.request({method:"POST",path:\`/accounts/\${accountId}/browser-rendering/content\`,body:{url:"https://raw.githubusercontent.com/tsao66/r41-site/${commit}/public/"+f}})).result;
const v=t.slice(t.indexOf('>',t.indexOf('<pre'))+1,t.lastIndexOf('</pre>')).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\\u00a0').replace(/&amp;/g,'&');
for(const c of [v,v+'\\n','\\n'+v])if(await hx(c)===s)return c;throw new Error('sha '+f+' '+v.length+' '+t.slice(0,150))};
const headers={Authorization:"Bearer "+(await cloudflare.request({method:"GET",path:P+"/upload-token"})).result.jwt},hashes=F.map(x=>x[2]);
`+(mode==='up'?`const up=[];for(const [f,s,key] of F){const u=enc.encode(await get(f,s));let b='';for(let k=0;k<u.length;k+=0x6000)b+=btoa(String.fromCharCode(...u.subarray(k,k+0x6000)));up.push({key,value:b,metadata:{contentType:f.endsWith('.js')?'application/javascript':'text/plain'},base64:true})}
await cloudflare.request({method:"POST",path:"/pages/assets/upload",headers,body:up});await cloudflare.request({method:"POST",path:"/pages/assets/upsert-hashes",headers,body:{hashes}});
return (await cloudflare.request({method:"POST",path:"/pages/assets/check-missing",headers,body:{hashes}})).result;
}`:`const miss=(await cloudflare.request({method:"POST",path:"/pages/assets/check-missing",headers,body:{hashes}})).result;if(miss.length)throw new Error('missing '+miss);
const w=await get("_worker.js","${sha('_worker.js')}"),routes=await get("_routes.json","${sha('_routes.json')}");
const latest=(await cloudflare.request({method:"GET",path:P+"/deployments",query:{per_page:1,env:"production"}})).result[0].id;if(latest!==base)throw new Error('newer deploy '+latest);
const files={...(await cloudflare.request({method:"GET",path:P+"/deployments/"+base})).result.files};if(Object.keys(files).length!==${count}||files["/gold.html"]||!files["/top100.html"]||!files["/all60-data/rows.json"]||!files["/R41-v0.7.2-BETA.zip"])throw new Error('manifest '+Object.keys(files).length);
for(const [f,,k] of F)files['/'+f]=k;
const f=new FormData();f.append("manifest",JSON.stringify(files));f.append("branch","main");f.append("commit_message",${JSON.stringify(msg)});
f.append("_worker.js",new Blob([w],{type:"application/javascript"}),"_worker.js");f.append("_routes.json",new Blob([routes],{type:"application/json"}),"_routes.json");
const D=(await cloudflare.request({method:"POST",path:P+"/deployments",body:f})).result;return {id:D.id,env:D.environment,fn:D.uses_functions,stage:D.latest_stage,n:Object.keys(files).length};
}`));
