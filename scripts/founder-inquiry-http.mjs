import {createServer} from 'node:http';
import {founderInquiry} from '../.inquiry-test/question-led/founderInquiry.js';
import {pilotPack} from '../.inquiry-test/pedagogy.js';
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Founder Inquiry Lab</title><style>body{font:16px system-ui;max-width:720px;margin:32px auto;padding:16px}label,textarea,button{display:block;margin:12px 0}textarea{width:100%;box-sizing:border-box;padding:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#eee;padding:16px}button{padding:12px}</style><h1>Founder Inquiry Lab</h1><p>Local draft baseline. No approved knowledge release. Do not enter identifying child information.</p><form><label for="words">Child question</label><textarea id="words" required maxlength="2000"></textarea><label for="response">Optional response</label><textarea id="response" maxlength="2000"></textarea><button>Run actual engine</button></form><pre id="result" aria-live="polite"></pre><script>document.querySelector('form').onsubmit=async e=>{e.preventDefault();const result=document.querySelector('#result');try{const r=await fetch('/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({words:document.querySelector('#words').value,response:document.querySelector('#response').value})});result.textContent=JSON.stringify(await r.json(),null,2)}catch{result.textContent='Unable to run engine.'}};</script></html>`;
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.headers.host!=='127.0.0.1:4179'){res.writeHead(403).end();return}
 if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);return}
 if(req.method!=='POST'||req.url!=='/inquiry'||req.headers.origin!=='http://127.0.0.1:4179'||req.headers['content-type']!=='application/json'){res.writeHead(403).end();return}
 try{let body='';for await(const chunk of req){body+=chunk;if(body.length>16000){res.writeHead(413).end();return}}
 const {words,response=''}=JSON.parse(body);
 if(typeof words!=='string'||typeof response!=='string'||!words.trim()||words.length>2000||response.length>2000)throw Error('Invalid input');
 const output=founderInquiry({words,response,willing:true,asOf:new Date().toISOString().slice(0,10)},pilotPack);
 res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(output));
 }catch{res.writeHead(400,{'Content-Type':'application/json'}).end(JSON.stringify({error:'Unable to process inquiry'}))}
}).listen(4179,'127.0.0.1',()=>console.log('Local lab: http://127.0.0.1:4179'));
