const emptyLinkSlots=()=>[null,null,null,null];
const benchLinkCache=new Map();
const linkStatNames={atk:'Атака',def:'Оборона',hp:'ОЗ'};
function benchLinkGoal(build,mode){
 const goal=build.associationGoal||state.simGoal;
 return simGoals[goal]?.bench===mode?goal:mode==='beast'?'surtr':mode==='raid'?'red':mode;
}
function selectedLinks(build,mode=state.mode){
 const pool=simPool(),goal=benchLinkGoal(build,mode),team=build.team;
 const key=JSON.stringify([team,build.links,goal,pool,state.linkBuild,window.GC_CATALOG_META?.version]);
 if(benchLinkCache.has(key))return benchLinkCache.get(key);
 let result;
 if(!Array.isArray(build.links))result=optimLinks(team,pool,goal);
 else{
 const ids=emptyLinkSlots(),rows=emptyLinkSlots();
 for(const [i,id] of build.links.entries()){
 if(!id||!pool.includes(id)||!team[i]||!linkLegal(team,ids,i,id))continue;
 ids[i]=id;
 }
 for(const [i,id] of ids.entries())if(id)rows[i]=linkRow(team[i],id,goal,i,team,ids);
 result={ids,rows};
 }
 if(benchLinkCache.size>20)benchLinkCache.clear();
 benchLinkCache.set(key,result);return result;
}
function linkSlotChip(i,team,plan){
 const id=plan.ids[i];
 const bonds=team[i]?simPool().map(d=>({id:d,f:specialBond(card(team[i]),card(d))})).filter(x=>x.f):[];
 const example=bonds.find(x=>x.id===id)||bonds[0];
 const hint=example?`<small class="bond-hint">Особые связи · ${bonds.length}</small><small>${esc(full(example.id))} · ${esc(example.f.text)} · ${esc(coopLabel(team[i],example.f))}${bonds.length>1?' · ещё '+(bonds.length-1):''}</small>`:team[i]?`<small>${card(team[i])?.associationSchema?'Особых связей в пуле нет':'Данные об особых связях уточняются'}</small>`:'';
 return `<button class="linkslot" data-act="linkPick:${i}" ${team[i]?'':'disabled'} aria-label="${esc('Объединение · '+slotName(i)+' · '+(id?full(id):'выбрать героя'))}">
 ${id?img(id):'<span class="emptylink">+</span>'}<span><small>Объединение</small><b>${id?esc(card(id).name):'Свободно'}</b>${hint}</span></button>`;
}
function coopLabel(hostId,fate){
 const skill=fate?.canCoop&&card(hostId)?.coopSkills?.[0];
 return fate?.canCoop?(skill?.name||'Совместная атака · название уточняется'):'Без совместной атаки';
}
function linkTools(){
 return `<div class="linktools"><div class="controls">${btn('linkAuto','Подобрать объединения','linkbtn')}${btn('simEdit','Выбрать пул')}</div><span class="meta">${Array.isArray(active().links)?'Выбранные ячейки':'Автоподбор'} · в пуле ${simPool().length}</span></div>`;
}
function linkProfileButton(id){return btn('linkStats:'+id,'Параметры объединения','linkbtn')}
function linkDetailPanel(){
 const team=active().team,plan=selectedLinks(active());
 return `<section class="panel"><div class="bar"><h2>Эффект объединения</h2><span class="badge">${plan.ids.filter(Boolean).length} из ${team.filter(Boolean).length}</span></div>
 ${team.map((host,i)=>{if(!host)return '';const id=plan.ids[i],r=plan.rows[i];if(!id)return `<p class="sub">${esc(card(host).name)} · ячейка свободна.</p>`;
 const coop=r?.coop&&card(host).coopSkills?.[0];
 return `<details class="effect"><summary><b>${esc(card(host).name)}</b> ← ${esc(card(id).name)}</summary><p class="sub">${esc(r?.reason||'Подобран из выбранного пула.')}</p>${coop?`<p class="sub"><b>${esc(coop.name)}</b> · ${esc(coop.text)}</p>`:''}<div class="controls">${linkProfileButton(id)}${sourceLink(card(host).source,'Карточка получателя')}${sourceLink(card(id).source,'Карточка помощника')}</div></details>`}).join('')}
 <p class="meta mt">Ячейки открываются на 10-м ранге аккаунта. Для точного переноса введи характеристики помощника из игры для нужного режима и уровень его суперприема. Без них используются справочные характеристики и допущения модели.</p>${sourceLink('https://guide.netmarble.com/nanagb/3570','Формирование команды · Netmarble')}</section>`;
}
function linkDifferences(a,b,mode){
 const l=selectedLinks(a,mode),r=selectedLinks(b,mode),out=[];
 for(const host of new Set([...a.team,...b.team].filter(Boolean))){
 const ai=a.team.indexOf(host),bi=b.team.indexOf(host),left=l.ids[ai]||null,right=r.ids[bi]||null;
 if(left===right)continue;
 const old=l.rows[ai],next=r.rows[bi];
 out.push(`<details class="effect"><summary><b>${esc(full(host))}</b> · ${esc(full(left))} → ${esc(full(right))}</summary>
 ${old?`<p class="sub">${esc(teamLabel(comparisonPair()[0]))} · ${esc(old.reason)}</p>`:''}${next?`<p class="sub">${esc(teamLabel(comparisonPair()[1]))} · ${esc(next.reason)}</p>`:''}${linkDelta(old,next)}</details>`);
 }
 return out.length?`<h3 class="mt">Изменения объединений</h3>${out.join('')}`:'';
}
function linkDelta(left,right){
 const a=left?.transfer||{},b=right?.transfer||{};
 const chips=Object.keys(linkStatNames).map(k=>{
 const delta=(b[k]||0)-(a[k]||0);return delta?`<span class="badge">${linkStatNames[k]} ${delta>0?'+':''}${Number(delta.toFixed(1)).toLocaleString('ru')}</span>`:'';
 }).join(' ');
 return chips.trim()?`<div class="meta">Изменение передаваемых характеристик</div><div class="controls">${chips}</div>`:'';
}
let linkPickerSlot=0,linkQuery='',linkLimit=32;
function linkList(){
 const team=active().team,ids=selectedLinks(active()).ids,slot=linkPickerSlot,goal=benchLinkGoal(active(),state.mode);
 const specials=[];
 const ordered=simPool().filter(id=>clean(full(id)).includes(clean(linkQuery))).map(id=>{
 const available=linkLegal(team,ids,slot,id),preview=ids.slice();preview[slot]=id;
 const r=available?linkRow(team[slot],id,goal,slot,team,preview):null;
 const fate=specialBond(card(team[slot]),card(id));
 if(fate){specials.push({id,fate,available,r});return null;}
 return {id,available,r};
 }).filter(Boolean).sort((a,b)=>Number(b.available)-Number(a.available)||(b.r?.score||0)-(a.r?.score||0)||full(a.id).localeCompare(full(b.id),'ru'));
 const specialRows=specials.sort((a,b)=>Number(b.id===ids[slot])-Number(a.id===ids[slot])||full(a.id).localeCompare(full(b.id),'ru')).map(({id,fate,available})=>{
 const where=bondLocation(team,ids,slot,id),selected=id===ids[slot];
 return `<article class="bond-option" data-bond="${id}"><div class="mini">${img(id)}<div><b>${esc(full(id))}</b><small>${esc(selected?'В этой ячейке':where.label)}</small></div></div>
 <div class="bond-benefit"><b>${esc(fate.text)}</b><small>${esc(coopLabel(team[slot],fate))}</small></div>
 <div class="controls">${available&&!selected?btn('linkAssign:'+slot+':'+id,'Поставить в ячейку'):''}${!selected&&where.field!==slot?btn('bondCompare:'+slot+':'+id,available?'Сравнить эффект':'Рассчитать перестановку','linkbtn'):''}</div></article>`;
 }).join('');
 return `<h3 class="mt">Особые связи из пула · ${specials.length}</h3>${specialRows||'<p class="sub">Подходящих особых связей по этому выбору нет.</p>'}
 <h3 class="mt">Остальные герои</h3><div class="library choose">${ordered.slice(0,linkLimit).map(({id,available,r})=>{
 const where=bondLocation(team,ids,slot,id);
 return pick(id,(available?'linkAssign:':'bondCompare:')+slot+':'+id,available?r?.reason:where.label+(where.field!==slot?' · Рассчитать перестановку':''),where.field===slot);
 }).join('')||'<p class="sub">Других подходящих героев по этому выбору нет.</p>'}</div>
 ${ordered.length>linkLimit?btn('linkMore','Показать ещё'):''}`;
}
actions.linkPick=i=>{
 const slot=+i;if(!active().team[slot])return;
 bondReview=null;
 linkPickerSlot=slot;linkQuery='';linkLimit=32;const id=selectedLinks(active()).ids[slot];
 modal('Объединение · '+full(active().team[slot]),`<div class="controls">${id?linkProfileButton(id):''}${btn('linkClear:'+slot,'Освободить ячейку')}</div><input class="search mt" data-search="linkPool" aria-label="Поиск по пулу объединений" placeholder="Имя или титул"><div id="linklist">${linkList()}</div>`);
};
document.addEventListener('input',e=>{if(e.target.dataset.search==='linkPool'){linkQuery=e.target.value;linkLimit=32;$('#linklist').innerHTML=linkList()}});
actions.linkMore=()=>{linkLimit+=32;$('#linklist').innerHTML=linkList()};
actions.linkAssign=(slot,id)=>{
 slot=+slot;id=+id;const b=active(),plan=selectedLinks(b);
 if(!simPool().includes(id)||!linkLegal(b.team,plan.ids,slot,id))return;
 b.links=plan.ids.slice();b.links[slot]=id;dismiss();persist();render();
};
actions.linkClear=i=>{const b=active();b.links=selectedLinks(b).ids.slice();b.links[+i]=null;dismiss();persist();render()};
actions.linkAuto=()=>{delete active().links;persist();render();notify('Объединения подобраны из выбранного пула')};
function validLinkProfile(p){
 if(p===undefined)return true;
 const good=n=>Number.isSafeInteger(n)&&n>=1&&n<=10000000;
 return !!p&&typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([id,x])=>card(id)&&x&&typeof x==='object'&&(!('ult'in x)||Number.isInteger(x.ult)&&x.ult>=1&&x.ult<=6)&&['base','gear'].every(k=>x[k]===undefined||x[k]&&typeof x[k]==='object'&&!Array.isArray(x[k])&&Object.keys(x[k]).length>0&&Object.entries(x[k]).every(([f,v])=>Object.hasOwn(linkStatNames,f)&&good(v))));
}
actions.linkStats=s=>{
 const id=+s,h=card(id);if(!h)return;const value=state.linkBuild?.[id]||{};
 const fields=(k,label)=>`<fieldset class="linkfieldset"><legend>${label}</legend><div class="threefields">${Object.entries(linkStatNames).map(([field,name])=>`<label class="field">${name}<input name="${k}-${field}" type="number" step="1" min="1" max="10000000" placeholder="Из игры" value="${esc(value[k]?.[field]||'')}"></label>`).join('')}</div></fieldset>`;
 modal('Параметры объединения',`<div class="mini">${img(id)}<b>${esc(full(id))}</b></div><form id="linkform" data-id="${id}" class="mt"><label class="field">Уровень суперприема <select name="ult">${option(0,'Не указан',value.ult||0)}${[1,2,3,4,5,6].map(n=>option(n,n+'/6',value.ult||0)).join('')}</select></label>${fields('base','Без экипировки · обычный PvP')}${fields('gear','С экипировкой · остальные режимы')}<p class="meta">Для заполненных полей используются твои значения. Для пустых полей стенд берёт характеристики каталога.</p><div class="controls"><button type="submit" class="primary">Сохранить</button>${btn('close','Закрыть без изменений')}</div></form>${owned(id)?btn('statImport:'+id,'Импорт прокачки со скриншота','linkbtn'):''}`);
};
document.addEventListener('submit',e=>{
 if(e.target.id!=='linkform')return;e.preventDefault();
 const f=new FormData(e.target),id=Number(e.target.dataset.id),data={};
 if(Number(f.get('ult')))data.ult=Number(f.get('ult'));
 for(const k of ['base','gear']){
 const keys=Object.keys(linkStatNames),values=keys.map(field=>String(f.get(k+'-'+field)||'').trim());
 if(values.every(x=>x===''))continue;
 data[k]=Object.fromEntries(keys.map((field,i)=>[field,values[i]]).filter(([,v])=>v!=='').map(([field,v])=>[field,Number(v)]));
 }
 if(!validLinkProfile({[id]:data}))return;
 saveLinkProfile(id,data);dismiss();render();if(saveOK)notify('Параметры сохранены');
});
function saveLinkProfile(id,data){
 state.linkBuild||={};if(Object.keys(data).length)state.linkBuild[id]=data;else delete state.linkBuild[id];
 invalidateLinkProfiles();persist();
}
function invalidateLinkProfiles(){
 benchLinkCache.clear();associationCache.clear();simLast=null;bannerRuns.clear();evaluationSerial++;
}
function commitLinkProfiles(profiles){
 if(!Object.keys(profiles).length||!validLinkProfile(profiles))return false;
 const next={...state,owned:[...new Set([...state.owned,...Object.keys(profiles).map(Number)])],linkBuild:{...state.linkBuild,...profiles}};
 if(!persist(next))return false;
 state=next;invalidateLinkProfiles();return true;
}
