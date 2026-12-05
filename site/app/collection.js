const raceLabels={1:'Демоны',2:'Великаны',3:'Люди',4:'Феи',5:'Богини',6:'Неизвестная раса'};
const propertyLabels={1:'Сила',2:'ОЗ',3:'Скорость',4:'Свет',5:'Тьма',6:'Свет и тьма'};
const skillLabels={aoe:'Урон по всем целям',heal:'Лечение',stance:'Стойка',cleanse:'Снятие ослаблений'};
const collectionSize=36;
let collectionPage=0;
function baseFilters(){return {race:'all',property:'all',skill:'all'}}
function collectionView(){
 const v=state.catalogView;
 if(!v||typeof v!=='object'||Array.isArray(v)||typeof v.q!=='string'||!['all','owned','missing'].includes(v.scope))state.catalogView={...baseFilters(),scope:window.GC_PUBLIC?'all':'owned',q:'',sort:'owned'};
 return state.catalogView;
}
function filterCards(ids,view){
 const terms=clean(view.q).trim().split(/\s+/).filter(Boolean);
 return ids.filter(id=>{
 const h=card(id);
 return h&&terms.every(t=>clean(full(id)).includes(t))&&(view.race==='all'||[h.kind,h.subKind].includes(+view.race))&&
 (view.property==='all'||h.attribute===+view.property||(h.attribute===6&&['4','5'].includes(view.property)))&&
 (view.skill==='all'||(h.roles||[]).includes(view.skill));
 });
}
function filterFields(view,prefix){
 return `<div class="catalogfilters">${[['race','Раса',raceLabels],['property','Свойство',propertyLabels],['skill','Эффект умения',skillLabels]].map(([k,name,values])=>`<label class="field">${name}${select(prefix+k,{all:'Все',...values},view[k])}</label>`).join('')}</div>`;
}
function collectionTabs(v){
 const total=Object.keys(heroes).length;
 return `<div class="seg wraptab" aria-label="Коллекция">${[['owned','Мои герои',state.owned.length],['all','Весь каталог',total],['missing','Не отмечены',total-state.owned.length]].map(([key,title,n])=>`<button data-act="collectionScope:${key}" aria-pressed="${v.scope===key}" class="${v.scope===key?'on':''}">${title} · ${n}</button>`).join('')}</div>`;
}
function collectionResults(){
 const v=collectionView(),ids=filterCards(Object.keys(heroes).map(Number),v).filter(id=>v.scope==='all'||(v.scope==='owned')===owned(id));
 const byName=(a,b)=>card(a).name.localeCompare(card(b).name,'ru')||full(a).localeCompare(full(b),'ru')||a-b;
 ids.sort((a,b)=>v.sort==='owned'?Number(owned(b))-Number(owned(a))||byName(a,b):v.sort==='name'?byName(a,b):v.sort==='level'?(state.levels[b]||0)-(state.levels[a]||0)||byName(a,b):String(card(b).releaseGlobal||'').localeCompare(String(card(a).releaseGlobal||''))||byName(a,b));
 const pagesCount=Math.max(1,Math.ceil(ids.length/collectionSize));collectionPage=Math.min(collectionPage,pagesCount-1);
 const first=collectionPage*collectionSize;
 return `<div class="spread resultline"><span class="over">Найдено · ${ids.length}</span>${ids.length?`<span class="meta">${first+1}–${Math.min(first+collectionSize,ids.length)}</span>`:''}</div><div class="collectiongrid">${ids.slice(first,first+collectionSize).map(id=>{
 const h=card(id),on=owned(id);
 return `<article class="collectcard ${on?'incollection':''}"><button type="button" class="pick" data-act="hero:${id}">${img(id)}<span><b>${esc(h.name)}</b><small>${esc(separateTitle(h))}</small><small>${esc(propertyLabels[h.attribute])}${state.levels[id]?' · ур. '+Number(state.levels[id]):''}</small>${on&&state.linkBuild?.[id]?'<small>Моя прокачка'+(state.linkBuild[id].ult?' · суперприём '+state.linkBuild[id].ult+'/6':'')+'</small>':''}</span></button><button type="button" class="membership" aria-pressed="${on}" aria-label="${esc((on?'Убрать из коллекции · ':'Добавить в коллекцию · ')+full(id))}" data-act="collect:${id}">${on?'✓ В коллекции':'+ Добавить'}</button></article>`;
 }).join('')}</div>${!ids.length?`<p class="note">${v.scope==='owned'&&!state.owned.length?'Коллекция пока пуста. Открой весь каталог и отметь своих героев.':'Совпадений нет. Измени условия поиска.'}</p>`:''}${pagesCount>1?`<div class="controls mt">${collectionPage?btn('collectionPage:-1','Назад'):''}<span class="meta">Страница ${collectionPage+1} из ${pagesCount}</span>${collectionPage+1<pagesCount?btn('collectionPage:1','Дальше'):''}</div>`:''}`;
}
function collectionMain(){
 const v=collectionView();
 return `<section class="panel"><div class="bar"><h2>Коллекция героев</h2><div class="controls">${btn('screenImport','Импорт со скриншотов')}${btn('statImport','Импорт прокачки')}${v.scope==='all'?'':btn('collectionScope:all','Добавить из каталога','primary')}</div></div>${collectionTabs(v)}<div class="catalogsearch"><label class="field">Имя или титул<input data-search="roster" type="search" value="${esc(v.q)}" placeholder="Например, Эсканор"></label><label class="field">Сортировка${select('collectionSort',{owned:'Мои сначала',new:'Новые сначала',name:'По имени',level:'По уровню'},v.sort)}</label></div>${filterFields(v,'collection_')}<div class="controls mt">${btn('resetCollection','Сбросить фильтры','linkbtn')}</div><div id="rosterlist" aria-live="polite">${collectionResults()}</div></section>`;
}
actions.collectionScope=value=>{collectionView().scope=value;collectionPage=0;persist();render()};
actions.collectionPage=n=>{collectionPage=Math.max(0,collectionPage+Number(n));render();$('#rosterlist')?.scrollIntoView({block:'start'})};
actions.resetCollection=()=>{Object.assign(collectionView(),baseFilters(),{q:''});collectionPage=0;persist();render()};
changes.collectionSort=v=>{collectionView().sort=v;collectionPage=0;persist();render()};
for(const key of Object.keys(baseFilters()))changes['collection_'+key]=v=>{collectionView()[key]=v;collectionPage=0;persist();render()};
document.addEventListener('input',e=>{if(e.target.dataset.search==='roster'){collectionView().q=e.target.value;collectionPage=0;persist();$('#rosterlist').innerHTML=collectionResults()}});
function updateOwnership(id){
 if(!card(id))return;
 if(owned(id)){
 state.owned=state.owned.filter(x=>x!==id);
 for(const key of teamKeys())for(let i=0;i<4;i++){const b=getTeam(key);if(b.team[i]===id)b.team[i]=null;if(b.links?.[i]===id)b.links[i]=null;}
 for(const k of Object.keys(state.resolved))if(state.resolved[k]===id)delete state.resolved[k];
 }else state.owned.push(id);
 simLast=null;bannerRuns.clear();persist();
}
function collectHero(id,fromModal=false){
 id=+id;if(!card(id))return;
 const used=owned(id)&&teamKeys().filter(k=>getTeam(k).team.includes(id)||getTeam(k).links?.includes(id));
 if(used?.length){
 modal('Убрать героя из коллекции?',`<p>${esc(full(id))} занимает место в сохранённых составах. Будут освобождены его позиции в этих командах.</p><p class="sub">${used.map(k=>esc(teamLabel(k))).join(', ')}</p>${btn('confirmRemove:'+id,'Убрать героя')} ${btn('close','Отмена')}`);return;
 }
 updateOwnership(id);render();if(fromModal)actions.hero(id);else {notify(owned(id)?'Добавлен в коллекцию':'Убран из коллекции');document.querySelector('[data-act="collect:'+id+'"]')?.focus({preventScroll:true})}
}
actions.collect=id=>collectHero(id);
actions.own=id=>collectHero(id,true);
actions.confirmRemove=id=>{if(owned(+id))updateOwnership(+id);dismiss();render()};
