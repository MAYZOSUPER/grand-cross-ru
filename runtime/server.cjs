'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),zlib=require('node:zlib');
const {refreshStory}=require('./story-sync.cjs');
const {refreshCatalog}=require('./catalog-sync.cjs'),{refreshFeed}=require('./feed-sync.cjs'),{refreshTiers}=require('./tiers-sync.cjs');
const root=__dirname, cache=path.join(root,'cache'),port=Number(process.env.GRAND_CROSS_PORT||48737),htmlPath=fs.existsSync(path.resolve(root,'../Grand Cross.html'))?path.resolve(root,'../Grand Cross.html'):path.resolve(root,'../../outputs/Grand Cross.html');
fs.mkdirSync(cache,{recursive:true});
function read(f,fallback){try{return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}catch{return fallback}}
function atomic(f,data){const tmp=f+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data));fs.renameSync(tmp,f)}
const now=()=>new Date().toISOString();
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,20);
function layer(k){
 const stored=read(path.join(cache,k+'.json'),null),packaged=read(path.join(root,k+'-snapshot.json'),null);
 if(!stored||!packaged)return stored||packaged;
 const date=x=>Date.parse(x.checkedAt||x.meta?.checkedAt)||0;
 return date(packaged)>date(stored)?packaged:stored;
}
let catalog=layer('catalog'),feed=layer('feed'),tiers=layer('tiers'),story=layer('story');
// A newer bundled catalogue may contain fields the existing disk cache never stored.
if(catalog?.cards&&Object.values(catalog.cards).some(c=>!c.associationSchema)){
 const packaged=read(path.join(root,'catalog-snapshot.json'),null);
 if(packaged?.cards&&Object.values(packaged.cards).some(c=>c.associationSchema)){
   for(const [id,card] of Object.entries(packaged.cards))if(!catalog.cards[id]?.associationSchema)catalog.cards[id]=card;
   catalog.meta={...catalog.meta,version:hash([catalog.meta.version,packaged.meta.version])};
 }
}
if(!catalog?.cards||!feed||!tiers)throw Error('Missing local data snapshot');
let history=read(path.join(cache,'updates.json'),[]),jobs=read(path.join(cache,'jobs.json'),{}),busy=null,revision=0,responseMemo;
const syncVersion=hash(['catalog','feed','story','tiers'].map(k=>fs.readFileSync(path.join(root,k+'-sync.cjs'),'utf8')));
if(syncVersion!==read(path.join(cache,'version.json'),null)){jobs={};atomic(path.join(cache,'version.json'),syncVersion)}
for(const key of Object.keys(jobs))if(jobs[key].running)delete jobs[key];
const lastTry={};const period={catalog:24*3600000,feed:3*3600000,tiers:12*3600000,story:48*3600000};
function fmtName(value){return value.title||value.name||value.id}
function stable(record){const {checkedAt,lastSuccess,updatedAt,seenAt,contentHash,...rest}=record;return rest}
function changeset(type,oldData,newData){
 const previous=new Map((oldData||[]).map(x=>[x.id,x]));
 const added=[],altered=[];
 for(const x of newData||[]){const old=previous.get(x.id);if(!old)added.push(x);else if(hash(stable(x))!==hash(stable(old)))altered.push(x)}
 const noun={banners:'Баннеры',guides:'Гайды',news:'Новости',teamTiers:'Тир-лист команд',heroTiers:'Тир-лист героев',cards:'Каталог'}[type];
 for(const [rows,action] of [[added,'Добавлено'],[altered,'Изменено']]){
 if(!rows.length)continue;
 const date=now(),names=rows.slice(0,5).map(x=>String(fmtName(x))),title=`${noun} · ${action.toLocaleLowerCase('ru')} ${rows.length}`;
 history.unshift({id:hash([date,type,action,names]),date,title,names,type,sourceUrl:rows[0].sourceUrl||rows[0].source||''});
 }
}
function commit(k,previous,next){
 if(k==='catalog'){
 if(!next?.cards||Object.keys(next.cards).length<Math.min(100,Object.keys(previous.cards).length))throw Error('Получен неполный каталог');
 const shape=c=>({id:c.id,name:[c.title,c.name].filter(Boolean).join(' '),passive:c.passiveText||c.short,skills:c.skills,roles:c.roles,kind:c.kind,jobs:c.jobs,source:c.source,fates:c.fates,grace:c.grace,unity:c.unity,coopSkills:c.coopSkills,maxStats:c.maxStats,maxGearStats:c.maxGearStats});
 changeset('cards',Object.values(previous.cards).map(shape),Object.values(next.cards).map(shape));
 }else if(k==='story'){
 if(!next?.index?.length)throw Error('Не удалось получить историю');
 changeset('guides',Object.values(previous.chapters||{}).map(c=>({id:c.id,name:c.group+' · '+c.name,quests:c.quests})),Object.values(next.chapters).map(c=>({id:c.id,name:c.group+' · '+c.name,quests:c.quests})));
 }else{
 const fields=k==='feed'?['banners','guides','news']:['heroTiers','teamTiers'];
 if(fields.some(field=>!Array.isArray(next?.[field])&&(field!=='news')))throw Error('Источник вернул неполные данные');
 for(const field of fields)changeset(field,previous[field],next[field]);
 }
 atomic(path.join(cache,k+'.json'),next);
 if(k==='catalog')catalog=next;else if(k==='feed')feed=next;else if(k==='tiers')tiers=next;else story=next;
 history=history.slice(0,200);atomic(path.join(cache,'updates.json'),history);revision++;responseMemo=null;
}
async function run(k){
 lastTry[k]=Date.now();jobs[k]={...(jobs[k]||{}),attempt:now(),running:true};
 try{
 const prev=({catalog,feed,tiers,story})[k];
 const next=k==='catalog'?await refreshCatalog(prev):k==='feed'?await refreshFeed({previous:prev,catalog}):k==='tiers'?await refreshTiers({previous:prev,catalog}):await refreshStory(prev);
 commit(k,prev,next);
 const statuses=(next.sources||[]).map(x=>x.status);
 const warn=next.meta?.partial||next.failures||statuses.some(x=>x==='error'||x==='stale'||x==='partial')?'Часть источников недоступна · сохранены последние данные.':'';
 jobs[k]={attempt:jobs[k].attempt,completed:now(),running:false,warning:warn};
 }catch(e){jobs[k]={...jobs[k],running:false,warning:String(e?.message||e).slice(0,240)}}
 atomic(path.join(cache,'jobs.json'),jobs);
}
function refresh(force=false){
 if(busy)return busy;const t=Date.now(),due=Object.keys(period).filter(k=>force||t-(Date.parse(jobs[k]?.attempt)||0)>(jobs[k]?.warning?Math.min(period[k],3600000):period[k]));
 if(!due.length)return Promise.resolve();
 busy=Promise.allSettled(due.map(run)).finally(()=>{busy=null});return busy;
}
const session=crypto.randomUUID();
function payload(){if(responseMemo)return responseMemo;const blob=JSON.stringify({catalog,feed,tiers,story,history});responseMemo=zlib.gzipSync(blob,{level:3});return responseMemo}
const server=http.createServer((req,res)=>{
 const validHosts=[`127.0.0.1:${port}`,`localhost:${port}`];
 if(!validHosts.includes(req.headers.host))return res.writeHead(403).end();
 const origin=req.headers.origin;if(origin&&origin!=='null'&&!validHosts.some(h=>origin==='http://'+h))return res.writeHead(403).end();
 if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Private-Network','true')}
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type');return res.writeHead(204).end()}
 const url=new URL(req.url,`http://127.0.0.1:${port}`),file=url.pathname;
 const json=v=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(v))};
 if(file==='/api/status')return json({app:'gc-companion',session,revision,busy:!!busy,jobs,historyCount:history.length,intervals:period});
 if(file==='/api/data'){res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Content-Encoding','gzip');return res.end(payload())}
 if(file==='/api/refresh'&&req.method==='POST'){
 if(!busy&&Date.now()-Math.max(0,...Object.values(lastTry))>30000)refresh(true);
 return json({busy:!!busy,jobs});
 }
 if((file==='/'||file==='/Grand%20Cross.html')&&req.method==='GET'){
 res.setHeader('Content-Type','text/html; charset=utf-8');return fs.createReadStream(htmlPath).on('error',()=>res.destroy()).pipe(res);
 }
 res.writeHead(404).end();
});
server.on('error',e=>{console.error(e.message);process.exit(1)});
server.listen(port,'127.0.0.1',()=>{console.log('Grand Cross · http://127.0.0.1:'+port);if(!process.env.GRAND_CROSS_SKIP_INITIAL)setTimeout(()=>refresh(),1800);setInterval(()=>refresh(),15*60*1000).unref()});
