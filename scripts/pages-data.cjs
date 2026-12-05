'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { createHash, randomUUID } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');

const isObject = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const layers = {
  catalog: x => isObject(x?.cards) && Object.keys(x.cards).length > 0 && isObject(x.meta),
  feed: x => Array.isArray(x?.banners) && Array.isArray(x?.guides) && Array.isArray(x?.sources),
  tiers: x => Array.isArray(x?.heroTiers) && Array.isArray(x?.teamTiers) && Array.isArray(x?.sources),
  story: x => Array.isArray(x?.index) && x.index.length > 0 && isObject(x.chapters),
  updates: Array.isArray
};
async function readJson(file) {
  try { return JSON.parse((await fs.readFile(file,'utf8')).replace(/^\uFEFF/,'')); }
  catch(error) {
    if(error.code==='ENOENT'||error instanceof SyntaxError)return undefined;
    throw error;
  }
}
async function atomic(file,text) {
  const tmp=file+'.'+randomUUID()+'.tmp';
  try { await fs.writeFile(tmp,text,{flag:'wx'}); await fs.rename(tmp,file); }
  finally { await fs.rm(tmp,{force:true}); }
}
function validate(data) {
  for(const [name,check] of Object.entries(layers)){
    if(!check(data?.[name==='updates'?'history':name]))throw Error('Invalid public data layer: '+name);
  }
}
async function publicReplica(base) {
  const url=new URL('data/snapshot.json',base.replace(/\/?$/,'/'));
  if(url.protocol!=='https:'||url.username||url.password)throw Error('Published snapshot must use HTTPS.');
  const res=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(60000)});
  if(res.status===404)return null; // First publication.
  if(!res.ok)throw Error('Unable to read the last Pages publication: HTTP '+res.status);
  const data=await res.json();validate(data);return data;
}
async function prepareCache(runtime,previousBase) {
  const cache=path.join(runtime,'cache');
  await fs.mkdir(cache,{recursive:true});
  const missing=[];
  for(const [name,check] of Object.entries(layers)){
    if(!check(await readJson(path.join(cache,name+'.json'))))missing.push(name);
  }
  if(!missing.length)return;
  // An evicted Actions cache is normal. Continue the public history from the deployed site.
  // Only the five server layers are restored. An inaccessible prior deployment is retried
  // by a later workflow instead of publishing an older history over it.
  const replica=previousBase?await publicReplica(previousBase):null;
  for(const name of missing){
    const data=replica?.[name==='updates'?'history':name]??
      (name==='updates'?[]:await readJson(path.join(runtime,name+'-snapshot.json')));
    if(!layers[name](data))throw Error('Missing public bootstrap layer: '+name);
    await atomic(path.join(cache,name+'.json'),JSON.stringify(data));
  }
}
async function freePort(){
  const socket=net.createServer();
  socket.listen(0,'127.0.0.1');await once(socket,'listening');
  const {port}=socket.address();
  await new Promise((resolve,reject)=>socket.close(e=>e?reject(e):resolve()));
  return port;
}
async function generate({root=path.resolve(__dirname,'..'),snapshotOnly=false,force=false,previousBase=''}={}) {
  const runtime=path.join(root,'runtime'),out=path.join(root,'site','data');
  await prepareCache(runtime,snapshotOnly?'':previousBase);
  const port=await freePort(),base='http://127.0.0.1:'+port,env={...process.env,GRAND_CROSS_PORT:String(port)};
  if(snapshotOnly||force)env.GRAND_CROSS_SKIP_INITIAL='1';
  else delete env.GRAND_CROSS_SKIP_INITIAL;
  const child=spawn(process.execPath,[path.join(runtime,'server.cjs')],{cwd:runtime,env,stdio:['ignore','pipe','inherit'],windowsHide:true});
  let startup='';
  const ready=new Promise((resolve,reject)=>{
    child.stdout.on('data',chunk=>{
      startup=(startup+chunk.toString()).slice(-2000);
      if(startup.includes(base))resolve();
    });
    child.once('error',reject);child.once('exit',(code,signal)=>reject(Error('Runtime exited: '+(signal||code))));
  });
  const closed=new Promise(resolve=>child.once('close',resolve));
  async function local(endpoint,method='GET'){
    const res=await fetch(base+endpoint,{method,signal:AbortSignal.timeout(60000)});
    if(!res.ok)throw Error('Local runtime '+endpoint+': HTTP '+res.status);
    return res.json();
  }
  try {
    let timer;
    try { await Promise.race([ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Runtime startup timed out')),20000);})]); }
    finally {clearTimeout(timer);}
    if(force&&!snapshotOnly)await local('/api/refresh','POST');
    // The local service starts its due jobs 1.8 s after it begins listening. A first
    // status read can respond while the jobs are still queued on that startup timer.
    else if(!snapshotOnly)await delay(2200);
    const deadline=Date.now()+25*60000;
    let status=await local('/api/status');
    while(status.busy){
      if(Date.now()>deadline)throw Error('Source update timed out. Keeping the last Pages deployment.');
      await delay(800);status=await local('/api/status');
    }
    if(status.app!=='gc-companion'||!isObject(status.jobs))throw Error('Unexpected public status shape');
    const data=await local('/api/data');validate(data);
    if(data.history.length!==status.historyCount)throw Error('Public history differs from status');
    const body=JSON.stringify(data);
    const publicStatus={...status,session:'pages-'+createHash('sha256').update(body).digest('hex').slice(0,20)};
    await fs.mkdir(out,{recursive:true});
    await atomic(path.join(out,'snapshot.json'),body);
    await atomic(path.join(out,'status.json'),JSON.stringify(publicStatus));
    const warnings=Object.entries(status.jobs).filter(([,job])=>job.warning).map(([k])=>k);
    console.log(`Public snapshot: ${Object.keys(data.catalog.cards).length} cards, ${data.history.length} changes, ${warnings.length?'source warnings: '+warnings.join(', '):'no job warnings'}.`);
    return publicStatus;
  } finally {
    if(child.exitCode===null&&child.signalCode===null)child.kill();
    await closed;
  }
}
module.exports={generate};
if(require.main===module){
  const args=process.argv.slice(2);
  if(args.some(x=>!['--snapshot-only','--force'].includes(x))||args.length>1){
    console.error('Usage: node scripts/pages-data.cjs [--snapshot-only | --force]');process.exitCode=2;
  }else generate({snapshotOnly:args.includes('--snapshot-only'),force:args.includes('--force'),
    previousBase:process.env.PAGES_PREVIOUS_BASE||''}).catch(e=>{console.error(e.message);process.exitCode=1;});
}
