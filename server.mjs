import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const root=new URL('./public/',import.meta.url);
const files=new Map([['/','index.html'],['/index.html','index.html'],['/app.js','app.js'],['/engine.js','engine.js'],['/ssb.js','ssb.js'],['/evaluation.js','evaluation.js'],['/ssb-engine.js','ssb-engine.js'],['/style.css','style.css'],['/cognitive.js','cognitive.js'],['/cognitive-engine.js','cognitive-engine.js'],['/extra.js','extra.js'],['/extra-engine.js','extra-engine.js'],['/word-audio.js','word-audio.js'],['/motor.js','motor.js'],['/motor-engine.js','motor-engine.js']]);
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
const path=files.get(new URL(req.url,'http://localhost').pathname);
if(!path){res.writeHead(404);res.end('Not found');return;}
try{const body=await readFile(new URL(path,root));res.writeHead(200,{'Content-Type':types[path.split('.').pop()],'Cache-Control':'no-store'});res.end(body)}catch{res.writeHead(500);res.end('Unavailable')}
});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>{const url='http://127.0.0.1:'+server.address().port;console.log('Aptitude Lab: '+url);if(process.platform==='win32'&&process.argv.includes('--open'))spawn('cmd.exe',['/c','start','',url],{detached:true,stdio:'ignore'}).unref();});
