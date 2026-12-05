Object.assign(pages,{
 sim:['Симуляция','Подбор под режим','Выбери цель и пул. Посмотри, какие герои могут сыграть вместе и почему.'],
 tiers:['Тир-листы','Оценки редакций','Сравни героев и составы в конкретном режиме и проверь совпадения со своей коллекцией.'],
 banners:['Баннеры','Призыв героев','Проверь срок, состав призыва и потенциальную пользу героя для своего пула.'],
 library:['Библиотека','Полевой справочник','Алмазы, сюжетные задания и советы по развитию аккаунта.'],
 updates:['Обновления','Источники данных','Новые находки, последние проверки и состояние синхронизации.']
});
Object.assign(paths,{sim:'M3 19h18 M5 16v-4h3v4z M11 16V9h3v7z M17 16V4h3v12z',tiers:'M3 14h5v6H3z M9 5h6v15H9z M16 10h5v10h-5z',banners:'M5 21V3h14l-3 5 3 5H5',library:'M3 5c4-1 6 0 9 2 3-2 5-3 9-2v14c-3-1-6-1-9 1-3-2-6-2-9-1z M12 7v13',updates:'M6 17c0-6 2-6 2-9a4 4 0 0 1 8 0c0 3 2 3 2 9z M10 20h4'});
window.GC_FEED ||= {banners:[],guides:[],sources:[],news:[]};
window.GC_TIERS ||= {heroTiers:[],teamTiers:[],sources:[]};
window.GC_STORY ||= {index:[],chapters:{}};
const sourceLink=(url,title)=>/^https?:\/\//i.test(String(url||''))?link(url,title):'';
const packedDate=(value)=>{if(!value)return 'дата не указана';if(/^\d{4}-\d{2}$/.test(value))return value;const d=new Date(value);return Number.isFinite(+d)?d.toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'}):String(value)};
let libraryTab='guides',guideCategory='all',guideSearch='',storyType='main',storyGroup='',storyCh=0,onlyGems=false;
const libraryTabs={guides:'Гайды',diamonds:'Алмазы',story:'Мой сюжет'};
const tabs=(action,items,current)=>`<div class="seg wraptab">${Object.entries(items).map(([v,t])=>`<button data-act="${action}:${esc(v)}" aria-pressed="${v===current}" class="${v===current?'on':''}">${esc(t)}</button>`).join('')}</div>`;
function guideRows(){
 const ds=window.GC_FEED.guides||[];
 return ds.filter(g=>libraryTab!=='diamonds'||/алмаз|бриллиант|diamond/i.test([g.category,g.title,g.summary].join(' '))).filter(g=>guideCategory==='all'||g.category===guideCategory).filter(g=>clean([g.title,g.summary,g.category,...g.steps||[]].join(' ')).includes(clean(guideSearch)));
}
function guideListing(){
 const list=guideRows();
 return `<div class="spread resultline"><span class="over">Материалы · ${list.length}</span></div><div class="guidegrid">${list.map(g=>`<details class="guidecard"><summary><span class="over">${esc(g.category||'Справочник')}</span><strong>${esc(g.title)}</strong></summary><p>${esc(g.summary||'')}</p>${g.steps?.length?`<ol class="list">${g.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}<div class="sourcefoot">${sourceLink(g.sourceUrl,'Открыть источник')}<span>${g.updatedAt?'Дата материала или сверки · '+esc(packedDate(g.updatedAt)):''}</span></div></details>`).join('')||'<p class="note">По выбранным условиям материалов нет. Попробуй другое слово или категорию.</p>'}</div>`;
}
function storyPage(){
 const data=window.GC_STORY;
 if(!data.index?.length)return '<div class="panel">Список глав пока недоступен.</div>';
 const grp=data.index.find(x=>String(x.id)===String(storyGroup))||data.index[0];
 const chapter=grp.chapters.find(x=>x.id===Number(storyCh))||grp.chapters[0],entry=data.chapters[chapter.id],main=entry?.quests.filter(x=>x.type==='main')||[],idx=Math.min(state.chapterProgress?.[chapter.id]||0,main.length);
 const quests=(entry?.quests||[]).filter(x=>storyType==='main'?x.type==='main':x.type!=='main').filter(x=>!onlyGems||x.gems>0);
 return `<section class="panel"><div class="bar"><h2>Прогресс по главам</h2><span class="badge">${data.index.reduce((n,g)=>n+g.chapters.length,0)} глав в каталоге</span></div><div class="grid2"><label class="field">Линия сюжета ${select('storyGroup',Object.fromEntries(data.index.map(g=>[g.id,g.name])),grp.id)}</label><label class="field">Глава ${select('storyChapter',Object.fromEntries(grp.chapters.map(c=>[c.id,c.name])),chapter.id)}</label></div>
 ${entry?`<div class="tile mt"><label class="field">Последнее пройденное основное задание <select data-change="storyMark:${chapter.id}">${option(0,'Ещё не начинал',idx)}${main.map((q,i)=>option(i+1,q.name,idx)).join('')}</select></label><p class="sub">${idx<main.length?'Дальше · '+esc(main[idx].name):'Все основные задания этой главы отмечены.'}</p><progress value="${idx}" max="${main.length||1}" aria-label="Прогресс главы"></progress><p class="meta">По выбранной отметке пройдено ${idx} из ${main.length}. В оставшихся основных заданиях прямо указано алмазов · ${main.slice(idx).reduce((n,q)=>n+q.gems,0)}. Бонусы завершения главы и события считаются отдельно.</p></div>
 <div class="toolbar mt">${tabs('storyType',{main:'Основная линия',extra:'Другие задания с алмазами'},storyType)}<label><input type="checkbox" data-change="storyGems" ${onlyGems?'checked':''}> С алмазами</label></div>
 <div class="questlist">${quests.map(q=>`<div class="spread"><span>${esc(q.name)}</span><b>${q.gems?'◆ '+q.gems:'—'}</b></div>`).join('')||'<p class="sub">В этой выборке наград нет.</p>'}</div><div class="sourcefoot">${sourceLink('https://7dshub.com/api/story/'+chapter.id+'?lang=ru','Награды и названия RU')}<span>Сверено ${packedDate(entry.checkedAt)}</span></div>`:'<p class="note">Детали этой главы ещё не получены.</p>'}</section>`;
}
function libraryPage(){
 const categories=[...new Set((window.GC_FEED.guides||[]).map(g=>g.category).filter(Boolean))].sort();
 return `<div class="toolbar">${tabs('libTab',libraryTabs,libraryTab)}${btn('nav:guide','Сюжет или подземелье?','btn')}</div>${libraryTab==='story'?storyPage():`<section class="panel"><div class="bar"><div><h2>${libraryTab==='diamonds'?'Бесплатные алмазы':'Библиотека гайдов'}</h2><p class="sub">${libraryTab==='diamonds'?'Проверь разовые награды, регулярные занятия и ограниченные события. Точные награды заданий можно найти в разделе «Мой сюжет».':'Найди нужную механику и раскрой карточку для условий и источника.'}</p></div>${libraryTab==='diamonds'?btn('libTab:story','Алмазы в заданиях','linkbtn'):''}</div><div class="grid2"><label class="field">Искать <input data-search="guides" placeholder="Например, экипировка" value="${esc(guideSearch)}"></label><label class="field">Категория ${select('guideCategory',Object.fromEntries([['all','Все категории'],...categories.map(c=>[c,c])]),guideCategory)}</label></div><div id="guide-results">${guideListing()}</div></section>`}`;
}
actions.libTab=v=>{libraryTab=v;guideCategory='all';guideSearch='';render()};
changes.guideCategory=v=>{guideCategory=v;render()};changes.storyGroup=v=>{storyGroup=v;storyCh=0;render()};changes.storyChapter=v=>{storyCh=+v;render()};
changes.storyMark=(v,id)=>{(state.chapterProgress||={})[id]=+v;persist();render()};actions.storyType=v=>{storyType=v;render()};changes.storyGems=()=>{onlyGems=!onlyGems;render()};
let tierTab='heroes',tierMode='pvp',tierOwned=false,tierSearch='';
const heroIdOf=r=>Number(r.skinId||r.heroId);
function tierBody(){
 const t=window.GC_TIERS;
 if(tierTab==='teams'){
 const rows=(t.teamTiers||[]).filter(r=>clean([r.name,...(r.slots||[]).filter(Boolean).map(full)].join(' ')).includes(clean(tierSearch))).filter(r=>!tierOwned||(r.slots||[]).some(owned));
 return rows.length?`<div class="guidegrid mt">${rows.map(r=>{const ids=r.slots||[];return `<article class="tierteam"><div class="spread"><span class="tierbadge">Тир ${esc(String(r.tier).replace(/^tier\s*/i,''))}</span><span class="badge">${ids.filter(owned).length} из ${ids.length||4} в пуле</span></div><h3>${esc(r.name)}</h3><div class="teammini">${ids.map((id,i)=>card(id)?`<button data-act="hero:${id}" title="${esc(full(id))}">${img(id)}<small>${i===3?'Запас':'На поле'}</small><span>${esc(card(id).name)}</span></button>`:'<span class="meta">Версия уточняется</span>').join('')}</div><div class="sourcefoot">${ids.length===4&&ids.every(id=>card(id))&&!conflict(ids)?btn('tierTrial:'+r.id,'Примерить на стенде','linkbtn'):''}${sourceLink(r.sourceUrl,'PvP 3×3 · GameWith (JP)')}<span>${esc(packedDate(r.updatedAt))}</span></div></article>`}).join('')}</div>`:'<p class="note">Совпадений с фильтрами нет.</p>';
 }
 const rows=(t.heroTiers||[]).filter(r=>String(r.mode).toLowerCase()===tierMode&&card(heroIdOf(r))).filter(r=>(!tierOwned||owned(heroIdOf(r)))&&clean(full(heroIdOf(r))).includes(clean(tierSearch)));
 const order=['SSS','SS','S','A','B','C','D','E','F'];
 const grouped=new Map();for(const row of rows){const key=String(row.tier);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(row)}
 const ranked=new Set((t.heroTiers||[]).filter(r=>String(r.mode).toLowerCase()===tierMode).map(heroIdOf));
 const unranked=Object.values(heroes).filter(h=>!ranked.has(h.id)&&(!tierOwned||owned(h.id))&&clean(full(h.id)).includes(clean(tierSearch)));
 return `<p class="sub mt">Оценены версии героев · ${rows.length}. Без опубликованной оценки в этой выборке · ${unranked.length}.</p>${[...grouped].sort(([a],[b])=>(order.indexOf(a)<0?20:order.indexOf(a))-(order.indexOf(b)<0?20:order.indexOf(b))).map(([k,rs])=>`<details class="tiergroup" ${tierSearch||k===[...grouped.keys()][0]?'open':''}><summary><span class="tierbadge">${esc(k)}</span> ${rs.length} карточек</summary><div class="library mt">${rs.map(r=>pick(heroIdOf(r),'hero:'+heroIdOf(r),owned(heroIdOf(r))?'В коллекции':'')).join('')}</div><div class="sourcefoot">${sourceLink(rs[0].sourceUrl,'Источник оценки')}<span>Версия списка · ${esc(packedDate(rs[0].updatedAt))}</span></div></details>`).join('')}${unranked.length?`<details class="tiergroup"><summary>Без оценки · ${unranked.length}</summary><div class="library mt">${unranked.map(h=>pick(h.id,'hero:'+h.id)).join('')}</div></details>`:''}`;
}
function tierPage(){return `<section class="panel"><div class="bar">${tabs('tierTab',{heroes:'Герои',teams:'Команды'},tierTab)}${tierTab==='heroes'?tabs('tierMode',{pvp:'PvP',pve:'PvE'},tierMode):'<span class="badge">PvP · три участника на поле</span>'}</div><div class="toolbar"><input data-search="tiers" aria-label="Поиск по тир-листу" placeholder="Поиск по имени или составу" value="${esc(tierSearch)}"><label><input type="checkbox" data-change="tierOwned" ${tierOwned?'checked':''}> ${tierTab==='heroes'?'Только мои герои':'Есть герои из моей коллекции'}</label></div><p class="sub">${tierTab==='heroes'?'Редакционные оценки конкретных версий. Раскрой тир, чтобы увидеть портреты.':'Тир относится к архетипу. Карточки показывают примеры расстановки из рейтинга японской версии.'}</p>${tierVersion()}<div id="tier-results">${tierBody()}</div></section>`}
actions.tierTab=v=>{tierTab=v;tierSearch='';render()};actions.tierMode=v=>{tierMode=v;render()};changes.tierOwned=()=>{tierOwned=!tierOwned;render()};
document.addEventListener('input',e=>{if(e.target.dataset.search==='tiers'){tierSearch=e.target.value;$('#tier-results').innerHTML=tierBody()}if(e.target.dataset.search==='guides'){guideSearch=e.target.value;$('#guide-results').innerHTML=guideListing()}});

function tierVersion(){
 const source=window.GC_TIERS.sources?.find(x=>x.id===(tierTab==='heroes'?'stash':'gamewith'));
 if(!source)return '';
 const validity=source.status==='stale'?' · показана последняя доступная редакция':'';
 return `<p class="meta">${sourceLink(source.url,source.label)} · редакция ${esc(packedDate(source.updatedAt))} · сверено ${esc(packedDate(source.lastSuccess))}${validity}.</p>`;
}
const tierExample=id=>window.GC_TIERS.teamTiers.find(r=>r.id===id);
actions.tierTrial=id=>{
 const r=tierExample(id);if(!r)return;
 const missing=r.slots.filter(x=>!owned(x)).map(full);
 modal('Примерить в «'+teamLabel(state.side)+'»?',`<p>${esc(r.name)}. Герои займут позиции из гайда. Сравнение откроется для PvP без экипировки.</p><p class="sub">${missing.length?'Вне твоей коллекции · '+esc(missing.join(' / ')):'Все четверо уже есть в коллекции.'}</p><div class="controls mt">${btn('tierApply:'+id,'Примерить','primary')}${btn('close','Отмена')}</div>`);
};
actions.tierApply=id=>{
 const r=tierExample(id);if(!r||r.slots.length!==4||!r.slots.every(x=>card(x))||conflict(r.slots))return;
 active().team=r.slots.slice();delete active().links;active().associationGoal='pvp';active().preferredMode='pvp';state.mode='pvp';dismiss();navigate('bench');
};
