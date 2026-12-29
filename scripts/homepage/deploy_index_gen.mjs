// Homepage-only deploy. usage: node deploy_index_gen.mjs <repo dir> <commit holding the NEW public/index.html> <base deployment id> <expected file count> <OLD live index.html> <message> > call.js
// Run call.js in the Cloudflare connector's execute: reads the new index, _worker.js and _routes.json from GitHub raw at that commit, checks sha256, uploads the index, deploys on the base's manifest.
import fs from 'fs';import crypto from 'crypto';import {createRequire} from 'module';
const {blake3}=await import(process.env.HOME+'/w/node_modules/@noble/hashes/blake3.js');
const [,,repo,commit,base,count,oldf,msg]=process.argv,R=repo+'/public/',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const key=(b,e)=>Buffer.from(blake3(new TextEncoder().encode(b.toString('base64')+e))).toString('hex').slice(0,32);
const n=fs.readFileSync(R+'index.html'),o=fs.readFileSync(oldf),[w,r]=['_worker.js','_routes.json'].map(f=>sha(fs.readFileSync(R+f)));
console.log(`async () => {
const enc=new TextEncoder(),hx=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const P=\`/accounts/\${accountId}/pages/projects/roosevelt41\`,base="${base}";
let first=true;const get=async(f,s)=>{if(!first)await new Promise(r=>setTimeout(r,11000));first=false;const t=(await cloudflare.request({method:"POST",path:\`/accounts/\${accountId}/browser-rendering/content\`,body:{url:"https://raw.githubusercontent.com/tsao66/r41-site/${commit}/public/"+f}})).result;
const v=t.slice(t.indexOf('>',t.indexOf('<pre'))+1,t.lastIndexOf('</pre>')).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\\u00a0').replace(/&amp;/g,'&');
for(const c of [v,v+'\\n','\\n'+v])if(await hx(c)===s)return c;throw new Error('sha '+f+' '+v.length+' '+t.slice(0,150))};
const latest=(await cloudflare.request({method:"GET",path:P+"/deployments",query:{per_page:1,env:"production"}})).result[0].id;if(latest!==base)throw new Error('newer deploy '+latest);
const files={...(await cloudflare.request({method:"GET",path:P+"/deployments/"+base})).result.files};if(Object.keys(files).length!==${count}||files["/index.html"]!=="${key(o,'html')}")throw new Error('manifest '+Object.keys(files).length+files["/index.html"]);
const x=await get("index.html","${sha(n)}"),w=await get("_worker.js","${w}"),routes=await get("_routes.json","${r}"),key="${key(n,'html')}";
const u=enc.encode(x);let bs='';for(let k=0;k<u.length;k+=0x6000)bs+=btoa(String.fromCharCode(...u.subarray(k,k+0x6000)));
const headers={Authorization:"Bearer "+(await cloudflare.request({method:"GET",path:P+"/upload-token"})).result.jwt};
await cloudflare.request({method:"POST",path:"/pages/assets/upload",headers,body:[{key,value:bs,metadata:{contentType:"text/html"},base64:true}]});
await cloudflare.request({method:"POST",path:"/pages/assets/upsert-hashes",headers,body:{hashes:[key]}});
const miss=(await cloudflare.request({method:"POST",path:"/pages/assets/check-missing",headers,body:{hashes:Object.values(files).concat(key)}})).result;if(miss.length)throw new Error('missing '+miss);
files["/index.html"]=key;const f=new FormData();f.append("manifest",JSON.stringify(files));f.append("branch","main");f.append("commit_message",${JSON.stringify(msg)});
f.append("_worker.js",new Blob([w],{type:"application/javascript"}),"_worker.js");f.append("_routes.json",new Blob([routes],{type:"application/json"}),"_routes.json");
const D=(await cloudflare.request({method:"POST",path:P+"/deployments",body:f})).result;return {id:D.id,env:D.environment,fn:D.uses_functions,stage:D.latest_stage,n:Object.keys(files).length};
}`);
