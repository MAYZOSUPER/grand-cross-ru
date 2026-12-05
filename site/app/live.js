const serviceOrigin=location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)?location.origin:'http://127.0.0.1:48737';
let connection='checking',serverState=null,revisionToken='',liveHistory=[],inFlight=false,autoTimer;
let bannerFilter='open',bannerMode='pvp',bannerPool='owned',bannerRuns=new Map(),evaluationSerial=0;
const referencePassives=new Map(window.GC_RULE_REFERENCE||[]);
for(const r of rules.filter(r=>!r.ownerId)){const id=ruleOwner(r),h=card(id);if(h&&!referencePassives.has(id))referencePassives.set(id,JSON.stringify([h.passiveText,h.conditions]));}
function themeName(){return state.theme==='light'?'light':'dark'}
actions.theme=()=>{state.theme=themeName()==='light'?'dark':'light';persist();decorateLiveHeader()};
function decorateLiveHeader(){
 document.documentElement.dataset.theme=themeName();$('#theme-control').textContent=themeName()==='dark'?'Светлая тема':'Тёмная тема';
 const unread=liveHistory.filter(x=>x.date>(state.readUpdates||'')).length;
 $('#update-control').textContent=unread?'Обновления · '+unread:'Обновления';
 $('#update-control').classList.toggle('hasnew',unread>0);
}
function deadline(b,time=new Date()){
 if(b.poolKind==='ticket')return {expired:false,label:'По билету',date:'Срок окончания в источнике не указан. Доступность зависит от билета на аккаунте.'};
 if(b.end&&Number.isFinite(Date.parse(b.end))&&/T/.test(b.end)){
 const ms=Date.parse(b.end)-Number(time);const minutes=Math.max(0,Math.ceil(ms/60000)),days=Math.floor(minutes/1440),hours=Math.floor((minutes%1440)/60);
 return {expired:ms<=0,label:ms<=0?'Завершён':`Осталось ${days} д ${hours} ч ${minutes%60} мин`,date:new Date(b.end).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК'};
 }
 if(b.endDate&&/^\d{4}-\d{2}-\d{2}$/.test(b.endDate)){
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:b.endZone||'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(time);
 const delta=Math.round((Date.parse(b.endDate)-Date.parse(day))/86400000);
 return {expired:delta<0,label:delta<0?'Дата окончания прошла':delta===0?'Сегодня по календарю сервера':`До даты окончания · ${delta} д`,date:`${packedDate(b.endDate+'T12:00:00Z')} · ${b.endKind==='maintenance'?'до обслуживания':'по календарю сервера'}. Час не объявлен.`};
 }
 return {expired:false,label:'Срок уточняется',date:'Проверь время в объявлении.'};
}
function bannerMembers(b){return [...new Set([...(b.heroIds||[]),...(b.pool||[]).map(x=>x.skinId)].map(Number).filter(x=>card(x)))];}
function bannerPage(){
 const feed=window.GC_FEED, banners=(feed.banners||[]).map((b,i)=>({b,i,d:deadline(b)})).filter(({b,d})=>bannerFilter==='all'||(bannerFilter==='tickets'?b.poolKind==='ticket':b.poolKind!=='ticket'&&(bannerFilter==='past')===d.expired));
 const userIds=bannerPool==='owned'?state.owned:simPool();
 return `<div class="toolbar">${tabs('banFilter',{open:'События',tickets:'По билетам',past:'Завершённые',all:'Все'},bannerFilter)}<span class="meta">Global · проверка ${packedDate(feed.sources?.find(x=>x.id==='forum')?.lastSuccess||feed.checkedAt)}</span></div>
 <section class="panel"><div class="bar"><h2>Польза для моей команды</h2><span class="badge">${userIds.length} в пуле</span></div><div class="grid2"><label class="field">Цель ${select('banMode',simGoalsView,bannerMode)}</label><label class="field">С кем сравнить ${select('banPool',{owned:'Моя коллекция',simulation:'Пул из симуляции'},bannerPool)}</label></div><p class="sub">Сначала считается команда из твоего пула, затем — варианты после получения каждого сопоставленного героя. Версии сравниваются по одной. Дубликаты и улучшение суперприёма в эту оценку не входят.</p></section>
 ${banners.map(({b,i,d})=>{const ids=bannerMembers(b),recommend=bannerRuns.get(b.id),minutes=b.end||b.endDate;return `<section class="panel"><div class="bar"><span class="over">Global · ${b.poolKind==='custom'?'настраиваемый состав':'лотерея'}</span><span class="badge gold" data-clock="${i}">${esc(d.label)}</span></div><h2>${esc(b.title)}</h2>${(b.pool||[]).filter(x=>x.role==='featured'&&card(+x.skinId)).map(x=>`<div class="mt">${pick(+x.skinId,'hero:'+x.skinId,'Главный герой · '+(x.rate!=null?x.rate+'% по таблице':'см. условия'))}</div>`).join('')}${b.titleLanguage==='en'?'<p class="meta">Оригинальное название объявления Global</p>':''}<p class="sub">${esc(b.details||'')}</p><p class="meta mt">${esc(d.date)}</p><details class="details"><summary>Участники и условия · ${ids.length} сопоставлено</summary><p class="sub">${b.poolKind==='custom'?'Часть участников выбирает сам игрок. Итоговый состав и вероятности зависят от выбранной линии призыва.':b.poolComplete?'Состав опубликован источником.':'Показаны участники, которых удалось сверить. Полный состав указан в игре.'}</p><p class="meta">${esc(b.poolDetails||'')}</p><div class="library mt">${ids.map(id=>{const row=(b.pool||[]).find(x=>+x.skinId===id);return pick(id,'hero:'+id,[owned(id)?'В коллекции':'',row?.role==='selectable'?'Можно выбрать':'',row?.rate!=null?row.rate+'%':''].filter(Boolean).join(' · '))}).join('')}</div>${(b.pool||[]).some(x=>!card(+x.skinId))?`<p class="meta">Остальные записи без однозначного соответствия · ${(b.pool||[]).filter(x=>!card(+x.skinId)).length}. Оригинал по ссылке ниже.</p>`:''}${sourceLink(b.officialRatesUrl,'Таблица вероятностей Netmarble')}</details>
 ${!d.expired&&ids.length?`<div class="mt">${btn('banRank:'+i,'Сравнить героев для моего пула','primary')}</div>`:''}<div id="ban-rank-${i}">${recommend?.sig===bannerSignature()?renderBanRank(recommend):''}</div><div class="sourcefoot">${sourceLink(b.sourceUrl,'Официальное объявление')}<span>${minutes?'':'Срок не опубликован'}</span></div></section>`}).join('')||'<section class="panel">В этой выборке объявлений нет.</section>'}`;
}
function bannerSignature(){return [bannerMode,bannerPool,(bannerPool==='owned'?state.owned:simPool()).join(),JSON.stringify(state.levels),JSON.stringify(state.linkBuild),window.GC_CATALOG_META?.version,revisionToken].join('|')}
function renderBanRank(result){
 if(!result.items.length)return '<p class="note">Все сопоставленные версии уже входят в выбранный пул.</p>';
 function lineup(title,r){
   if(!r)return `<p class="sub">${title} · пустой пул</p>`;
   return `<details class="details"><summary>${title}</summary>${r.team.map((id,i)=>id?`<p class="sub"><b>${esc(full(id))}</b>${r.links?.ids[i]?' ← '+esc(full(r.links.ids[i])):''}</p>`:'').join('')}</details>`;
 }
 return `<h3 class="mt">Приоритет по модельной пользе</h3>${result.items.slice(0,5).map((r,i)=>`<details class="tiergroup" ${i===0?'open':''}><summary>${esc(full(r.heroId))} · ${r.delta>0?'+':''}${r.delta} балла</summary><p class="sub">${esc(r.reason)}</p><p class="sub">${r.delta>0?'Модель нашла улучшение.':'Текущая лучшая команда получила такую же или более высокую оценку.'}</p>${lineup('До получения',r.before)}${lineup('С новым героем',r.after)}${r.after?.source?sourceLink(r.after.source,'Гайд состава'):''}</details>`).join('')}<p class="meta mt">Сравнено доступных новых версий · ${result.items.length}. При равной оценке дополнительная трата алмазов не даёт подтверждённого преимущества в этой модели.</p>`;
}
actions.banFilter=v=>{bannerFilter=v;render()};changes.banMode=v=>{bannerMode=v;evaluationSerial++;render()};changes.banPool=v=>{bannerPool=v;evaluationSerial++;render()};
actions.banRank=async index=>{
 const b=window.GC_FEED.banners[+index];if(!b)return;
 const token=++evaluationSerial,pool=bannerPool==='owned'?state.owned:simPool(),sig=bannerSignature(),items=[],ids=bannerMembers(b).filter(x=>!pool.includes(x));
 for(let n=0;n<ids.length;n++){
 const box=$('#ban-rank-'+index);if(token!==evaluationSerial||state.page!=='banners'||!box)return;
 box.innerHTML=`<p class="sub">Сравниваю команды · ${n+1} из ${ids.length}</p>`;await new Promise(r=>setTimeout(r,0));
 const heroId=ids[n],r=bannerFit(heroId,bannerMode,pool);if(r.valid)items.push({...r,heroId});
 }
 if(token!==evaluationSerial||sig!==bannerSignature())return;
 items.sort((a,b)=>b.delta-a.delta||full(a.heroId).localeCompare(full(b.heroId),'ru'));
 bannerRuns.set(b.id,{sig,items});if(state.page==='banners')render();
};
function updatesPage(){
 const sources=[...(window.GC_FEED.sources||[]),...(window.GC_TIERS.sources||[])],meta=window.GC_CATALOG_META||{},story=window.GC_STORY;
 const status={ok:'Проверено',stale:'Сохранённая копия',error:'Источник недоступен',partial:'Частичные данные'};
 const jobs=Object.entries(serverState?.jobs||{}),labels={catalog:'Каталог героев',feed:'Баннеры и гайды',tiers:'Тир-листы',story:'Сюжет'};
 return `<section class="panel"><div class="bar"><h2>Автообновление</h2><span class="badge">${connection==='online'?(window.GC_PUBLIC?'GitHub Pages':serverState?.busy?'Идёт проверка':'Служба подключена'):connection==='checking'?'Подключение':'Локальный снимок'}</span></div><p class="sub">${window.GC_PUBLIC?'GitHub Actions проверяет источники по расписанию каждые три часа. Здесь можно получить последний опубликованный снимок.':connection==='online'?'Служба работает на этом компьютере. Новые объявления и гайды проверяются каждые 3 часа, тир-листы каждые 12 часов, каталог раз в сутки, сюжет каждые 2 дня. После перезапуска компьютера службу запускает ярлык сайта.':'Открой «Grand Cross — запуск.cmd» из папки сайта. Он запустит локальную службу обновлений. Сохранённые данные доступны и без неё.'}</p><div class="controls mt">${btn('syncNow','Проверить сейчас','primary')}${btn('sysNotify',state.systemNotices?'Выключить уведомления браузера':'Включить уведомления браузера')}</div><div class="detailrow">${jobs.map(([id,j])=>`<div class="spread"><b>${esc(labels[id]||id)}</b><span class="meta">${j.running?'Проверяется…':esc(j.warning||'Проверка завершена')} · ${esc(packedDate(j.attempt))}</span></div>`).join('')}</div></section>
 <div class="layout"><section class="panel"><div class="bar"><h2>Что изменилось</h2>${liveHistory.length?btn('readNews','Отметить прочитанным'):''}</div>${liveHistory.slice(0,40).map(x=>`<div class="effect"><span class="over">${esc(packedDate(x.date))}</span><h3>${esc(x.title)}</h3><p class="sub">${esc((x.names||[]).join(' · '))}</p>${sourceLink(x.sourceUrl,'Источник')}</div>`).join('')||'<p class="sub">Первый снимок принят за исходный. Здесь появятся отличия после следующих проверок.</p>'}
 <details class="details"><summary>Последние новости Global · ${(window.GC_FEED.news||[]).length}</summary>${(window.GC_FEED.news||[]).slice(0,15).map(x=>`<p class="sub">${sourceLink(x.sourceUrl,x.title)} · ${packedDate(x.publishedAt)}</p>`).join('')}</details></section><section class="panel"><h2>Источники и даты</h2>
 ${[...sources,{label:'Каталог и навыки RU',url:meta.source, status:meta.partial?'partial':'ok',lastSuccess:meta.checkedAt,warning:meta.partial?`Карточек без подтверждённых подробностей · ${meta.missingDetails||0}`:''},{label:'Сюжетные задания RU',url:story.source,status:story.failures?'partial':'ok',lastSuccess:story.checkedAt}].map(s=>`<div class="effect"><b>${sourceLink(s.url,s.label)||esc(s.label)}</b><p class="meta">${esc(status[s.status]||s.status)} · ${esc(packedDate(s.lastSuccess))}</p>${s.warning?`<p class="meta">${esc(s.warning)}</p>`:''}</div>`).join('')}</section></div>`;
}
function dbStore(mode,fn){
 return new Promise((resolve,reject)=>{
 if(!window.indexedDB){resolve(null);return}
 const req=indexedDB.open(window.GC_CACHE_DB||'gc-companion-data-v2',1);
 req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('snapshots'))req.result.createObjectStore('snapshots')};
 req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('snapshots',mode);const op=fn(tx.objectStore('snapshots'));tx.oncomplete=()=>{resolve(op.result);db.close()};tx.onabort=tx.onerror=()=>{reject(tx.error);db.close()}}
 });
}
function applyData(data,cached=false){
 if(!data?.catalog?.cards||!Array.isArray(data.feed?.banners)||!Array.isArray(data.tiers?.heroTiers))throw Error('Неполный ответ службы');
 for(const [key,h] of Object.entries(data.catalog.cards)){
 if(!h||+key!==h.id||!Number.isInteger(h.id)||typeof h.name!=='string')continue;
 const old=heroes[key];
 if(old?.associationSchema&&!h.associationSchema||cached&&old&&Date.parse(old.detailCheckedAt)>Date.parse(h.detailCheckedAt))continue;
 const image=window.GC_ICONS?.has(h.id)?'./assets/heroes/'+h.id+'.webp':old?.image?.startsWith('data:image/')?old.image:(/^https:\/\/cdn\.7dshub\.com\//.test(h.image)?h.image:`https://cdn.7dshub.com/images/item/${h.id}.png`);
 heroes[key]={...h,image,ruleOutdated:referencePassives.has(h.id)&&referencePassives.get(h.id)!==JSON.stringify([h.passiveText,h.conditions])};
 }
 if(typeof syncDerivedRules==='function')syncDerivedRules();
 const current=(incoming,existing)=>!cached||!(Date.parse(incoming?.checkedAt)<Date.parse(existing?.checkedAt));
 if(current(data.catalog.meta,window.GC_CATALOG_META))window.GC_CATALOG_META=data.catalog.meta;
 if(current(data.feed,window.GC_FEED))window.GC_FEED=data.feed;
 if(current(data.tiers,window.GC_TIERS))window.GC_TIERS=data.tiers;
 if(data.story?.index&&current(data.story,window.GC_STORY))window.GC_STORY=data.story;
 if(typeof benchLinkCache!=='undefined')benchLinkCache.clear();
 liveHistory=Array.isArray(data.history)?data.history:[];simLast=null;bannerRuns.clear();evaluationSerial++;
}
async function liveRequest(endpoint,options={}){const url=window.GC_PUBLIC?(endpoint==='/api/status'?'./data/status.json':'./data/snapshot.json'):serviceOrigin+endpoint;const r=await fetch(url,{cache:'no-store',...options,signal:AbortSignal.timeout(endpoint==='/api/data'?25000:5000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
function pendingCount(){return liveHistory.filter(x=>x.date>(state.readUpdates||'')).length}
function safeRefresh(){decorateLiveHeader();if(!$('#dialog').open&&!document.activeElement?.matches('input,select,textarea')&&!['journal'].includes(state.page))render()}
async function poll(manual=false){
 if(inFlight)return;inFlight=true;
 try{
 if(manual&&!window.GC_PUBLIC)await liveRequest('/api/refresh',{method:'POST'});
 const prevBusy=serverState?.busy,prevConn=connection,s=await liveRequest('/api/status');
 if(s.app!=='gc-companion')throw Error('Неизвестный ответ');
 connection='online';serverState=s;const stamp=s.session+':'+s.revision;
 if(stamp!==revisionToken){
 const data=await liveRequest('/api/data'),previous=liveHistory[0]?.id,previousSeen=state.notifiedChange||previous;
 applyData(data);revisionToken=stamp;if(window.GC_PUBLIC)data.publishedRevision=stamp;dbStore('readwrite',st=>st.put(data,'latest')).catch(()=>{});
 const newest=liveHistory[0];
 if(newest&&newest.id!==previousSeen){
 notify(newest.title);if(state.systemNotices&&typeof Notification!=='undefined'&&Notification.permission==='granted'){try{new Notification('Grand Cross · '+newest.title,{body:(newest.names||[]).slice(0,2).join(' · ')})}catch{}}
 state.notifiedChange=newest.id;persist();
 }safeRefresh();
 }else if(state.page==='updates'&&(manual||prevBusy!==s.busy||prevConn!==connection))safeRefresh();
 if(manual)notify(window.GC_PUBLIC?'Последняя публикация проверена':s.busy?'Проверка источников запущена':'Недавняя проверка уже записана');
 }catch{connection='offline';if(state.page==='updates')safeRefresh();if(manual)notify(window.GC_PUBLIC?'Снимок сейчас недоступен. Показаны сохранённые данные.':'Служба недоступна. Запусти сайт через файл .cmd.')}
 finally{inFlight=false;clearTimeout(autoTimer);autoTimer=setTimeout(()=>poll(),serverState?.busy&&connection==='online'?4500:60000)}
}
actions.syncNow=()=>poll(true);actions.readNews=()=>{state.readUpdates=new Date().toISOString();persist();render()};
actions.sysNotify=async()=>{if(state.systemNotices){state.systemNotices=false;persist();render();return}if(!('Notification'in window)){notify('Этот браузер поддерживает только уведомления внутри сайта.');return}try{state.systemNotices=await Notification.requestPermission()==='granted'}catch{state.systemNotices=false}persist();render();notify(state.systemNotices?'Уведомления включены, пока сайт открыт.':'Обновления доступны во вкладке сайта.')};
async function bootSite(){
 if(window.GC_BOOT){
 const {data,status}=window.GC_BOOT;applyData(data);
 if(status){connection='online';serverState=status;revisionToken=status.session+':'+status.revision;data.publishedRevision=revisionToken;dbStore('readwrite',s=>s.put(data,'latest')).catch(()=>{});}
 delete window.GC_BOOT;
 }else try{const saved=await dbStore('readonly',s=>s.get('latest'));if(saved)applyData(saved,true)}catch{}
 if(!validState(state))state=fresh();
 render();poll();
 setInterval(()=>{if(state.page==='banners')document.querySelectorAll('[data-clock]').forEach(el=>{const b=window.GC_FEED.banners[+el.dataset.clock];if(b)el.textContent=deadline(b).label})},60000);
}
