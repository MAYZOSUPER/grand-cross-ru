const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s??'').toLocaleLowerCase('ru').replace(/ё/g,'е');
const link=(url,label)=>`<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const btn=(action,label,cls='btn')=>`<button type="button" class="${cls}" data-act="${esc(action)}">${esc(label)}</button>`;
const option=(v,t,selected)=>`<option value="${esc(v)}"${v==selected?' selected':''}>${esc(t)}</option>`;
const select=(key,obj,value)=>`<select data-change="${key}">${Object.entries(obj).map(([v,t])=>option(v,t,value)).join('')}</select>`;
const img=id=>`<img alt="" loading="lazy" src="${esc(card(id).image)}">`;
const pages={bench:['Стенд команд','Мастерская составов','Меняй героев и позиции. Сравни условия и бонусы двух составов.'],builds:['Сборки','Библиотека составов','Подбери состав по доступным героям, цели и позиции в бою.'],roster:['Мои герои','Коллекция','Русские имена, игровые портреты и версии героев твоего аккаунта.'],guide:['Путеводитель','Маршрут развития','Выбери, что происходит в бою, чтобы определить следующее улучшение.'],journal:['Журнал боёв','Практика','Записывай попытки на одном этапе и сравнивай результат двух сборок.']};
const paths={bench:'M3 5h7v7H3z M14 5h7v7h-7z M3 16h18v3H3z',builds:'M12 3 2 8l10 5 10-5z M3 12l9 5 9-5 M3 16l9 5 9-5',roster:'M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20v-3a6 6 0 0 1 12 0v3z M16 6a3 3 0 0 1 0 6 M18 14a5 5 0 0 1 3 5',guide:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15 M15 6v15',journal:'M5 3h12l3 3v15H5z M8 9h8 M8 13h8 M8 17h5'};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const storageKey=window.GC_PUBLIC?'gc-grand-cross-ru:'+new URL('./',location.href).pathname:'gc-personal-lab-ru-v1';
let state=fresh(),saveOK=true,lastStoredProfile=null;
try{lastStoredProfile=localStorage.getItem(storageKey);const saved=JSON.parse(lastStoredProfile);if(saved?.v===1&&Array.isArray(saved.A?.team)&&Array.isArray(saved.B?.team)&&Array.isArray(saved.owned))state={...state,...saved};}catch{}
const active=()=>getTeam(state.side),owned=id=>state.owned.includes(id),slotName=(i,mode=state.mode)=>i<modeSize(mode)?`MAIN · ${i+1}`:'SUB · запас';
const actions={},changes={};let dialogContext=null,stimer,buildFilter='all';
function notify(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(stimer);stimer=setTimeout(()=>e.classList.remove('show'),3500)}
function persist(snapshot=state){try{const serialized=JSON.stringify(snapshot);localStorage.setItem(storageKey,serialized);lastStoredProfile=serialized;saveOK=true}catch{saveOK=false;notify('Браузер заблокировал сохранение. Можно выгрузить копию в «Мои герои».')}return saveOK}
function navigate(page){state.page=page;persist();render();window.scrollTo(0,0)}
function modal(title,body){$('#modal').innerHTML=`<div class="bar"><h2>${esc(title)}</h2>${btn('close','Закрыть')}</div>${body}`;if(!$('#dialog').open)$('#dialog').showModal()}
function dismiss(){if($('#dialog').open)$('#dialog').close();dialogContext=null}
function render(){
 $('#view').removeAttribute('aria-busy');
 const page=pages[state.page]?state.page:'bench',p=pages[page];
 $('#nav').innerHTML=['bench','sim','bosses','roster','builds','tiers','banners','library','guide','journal'].map(k=>[k,pages[k]]).map(([k,v])=>`<button class="navbtn ${k===page?'active':''}" data-act="nav:${k}" ${k===page?'aria-current="page"':''}>${icon(k)}${v[0]}</button>`).join('');
 $('#kicker').textContent=p[1];$('#page-title').textContent=p[0];$('#subtitle').textContent=p[2];
 $('#view').innerHTML=({bench,builds,roster,guide,journal,sim:generator,bosses:bossPage,tiers:tierPage,banners:bannerPage,library:libraryPage,updates:updatesPage})[page]();
 if(typeof decorateLiveHeader==='function')decorateLiveHeader();
 if(typeof importLinks!=='undefined')importLinks.rendered();
 if(!saveOK)$('#view').insertAdjacentHTML('afterbegin','<p class="note">Браузер не сохраняет профиль между запусками.</p>');
}
function pick(id,action,detail='',disabled=false){const h=card(id);return `<button class="pick ${owned(id)?'markedhero':''}" data-owned="${owned(id)}" data-act="${esc(action)}" ${disabled?'disabled':''}>${img(id)}<span><b>${esc(h.name)}</b>${owned(id)?'<small class="ownedmark">✓ В коллекции</small>':''}<small>${esc(separateTitle(h))}</small>${detail?`<small>${esc(detail)}</small>`:''}</span></button>`}
function slots(team){const links=selectedLinks(active());return `<div class="slots">${team.map((id,i)=>`<div class="heropair"><button class="slot ${i===3&&modeSize(state.mode)===3?'reserve':''}" data-act="slot:${i}" aria-label="${esc(slotName(i)+' · '+full(id)+' · выбрать героя')}"><span class="slotpos">${slotName(i)}</span><span class="slotArt">${id?img(id):'<span class="empty">+</span>'}</span><b class="slotname">${id?esc(card(id).name):'Выбрать героя'}</b><span class="slottitle">${id?esc(separateTitle(card(id))):'Свободная позиция'}</span></button>${linkSlotChip(i,team,links)}</div>`).join('')}</div>`}
function toolbar(){return `<div class="toolbar"><div class="controls"><span class="over">Редактировать</span>${teamControls()}</div><label class="controls">Режим ${select('mode',modes,state.mode)}</label></div>`}
function effectsPanel(){
 const team=active().team,ef=effects(team,state.mode);
 return `<section class="panel"><div class="bar"><h2>Бонусы в бою</h2><span class="badge">${esc(teamLabel(state.side))}</span></div><p class="sub">На старте · с открытыми пассивными навыками</p>${ef.map(e=>`<div class="effect"><div class="spread"><strong>${esc(e.rule.label)}</strong><span class="value">+${e.amount}%</span></div><details><summary class="meta">${esc(card(e.owner).passive)} · ${e.recipients.length} получ.</summary><p class="sub">${e.recipients.map(id=>esc(full(id))).join(' · ')}</p><p class="sub">${esc(e.rule.note)}</p>${link(e.rule.source,'Карточка героя')}</details></div>`).join('')||'<p class="note">Для текущих позиций нет рассчитанных стартовых бонусов. Условия навыков можно посмотреть в карточках.</p>'}
 ${team.filter(Boolean).filter(id=>!ef.some(e=>e.owner===id)).map(id=>`<details class="details"><summary>${esc(card(id).passive||card(id).name)}</summary><p class="sub">${esc(full(id))}. ${slotRole(id)} ${esc(card(id).short||'Условия см. в карточке.')}</p>${link(card(id).source,'Полная карточка')}</details>`).join('')}
 <p class="meta mt">Показаны отдельные эффекты с известными условиями. Итоговый урон, случайные срабатывания и реликвии проверяются в бою.</p></section>`;
}
function diffPanel(){
 const pair=comparisonPair(),a=getTeam(pair[0]),b=getTeam(pair[1]),rows=compare(a.team,b.team,state.mode),gear=gearDiff(a,b,state.mode);
 const changes=a.team.flatMap((id,i)=>id===b.team[i]?[]:[`<div class="sub"><b>${slotName(i)}</b> · ${esc(full(id))} → ${esc(full(b.team[i]))}</div>`]);
 const cell=(who,what,before,after,source='')=>`<tr><td><b>${esc(who)}</b><br><span class="meta">${esc(what)}</span>${source?`<br><span class="meta">${esc(source)}</span>`:''}</td><td>${before}%</td><td>${after}%</td><td class="${after>before?'change':'minus'}">${after>before?'+':''}${after-before} п. п.</td></tr>`;
 return `<section class="panel"><div class="bar"><h2>Что изменилось</h2></div>${compareControls()}${changes.join('')}${rows.length||gear.length?`<div class="tabl"><table><thead><tr><th>Получатель и эффект</th><th>${esc(teamLabel(pair[0]))}</th><th>${esc(teamLabel(pair[1]))}</th><th>Разница</th></tr></thead><tbody>${rows.map(r=>cell(full(r.id),r.rule.label,r.before,r.after,card(r.owner).passive)).join('')}${gear.map(r=>cell(full(r.id),r.name+' · комплект',r.before,r.after)).join('')}</tbody></table></div>`:`<p class="sub">${changes.length?'Рассчитанные бонусы совпали. Изменения навыков и порядка карт можно проверить в журнале.':'Составы дают одинаковые рассчитанные бонусы. Замени героя или комплект в одном из вариантов.'}</p>`}${linkDifferences(a,b,state.mode)}</section>`;
}
function equipPanel(){
 const ids=active().team.filter(Boolean),isPvp=state.mode==='pvp';
 return `<section class="panel"><div class="bar"><h2>Экипировка</h2><span class="badge">${esc(teamLabel(state.side))}</span></div>${isPvp?'<p class="note">В выбранном PvP характеристики от экипировки выключены.</p>':'<p class="sub">Выбирай полный комплект для сравнения. В расчёт входят бонусы набора. Основные и дополнительные характеристики отдельных вещей вносят свой вклад в игре.</p>'}<div class="detailrow">${ids.map(id=>`<div class="spread"><label for="g${id}">${esc(card(id).name)}</label><select id="g${id}" data-change="gear:${id}" ${isPvp?'disabled':''}>${Object.entries(gearPacks).map(([k,v])=>option(k,v.label,active().gear[id]||'none')).join('')}</select></div>`).join('')}</div><div class="mt">${btn('nav:guide','Подобрать экипировку','linkbtn')}</div></section>`;
}
function bench(){
 return `${toolbar()}<div class="layout"><div><section class="panel"><div class="bar"><h2>Боевой состав</h2><span class="badge gold">${modeSize(state.mode)===4?'4 на поле':'3 на поле + запас'}</span></div>${btn('benchSuggest','Подобрать из выбранного пула','primary benchfind')}${slots(active().team)}${linkTools()}<div class="line"></div><div class="spread"><span class="meta">${active().team.some(id=>id&&!owned(id))?'Гипотетический состав · есть герои вне коллекции.':'Нажми на позицию для замены.'}</span>${btn('copy','Копировать в другой состав')}</div></section>${benchRationale()}${diffPanel()}${equipPanel()}</div><div>${linkDetailPanel()}${effectsPanel()}<section class="panel"><h3>Подбор из коллекции</h3><p class="sub">Выбери режим и сравни варианты, которые можно собрать из твоих героев.</p><div class="mt">${btn('nav:sim','Подобрать команду','primary')} ${btn('nav:builds','Готовые сборки')}</div></section></div></div>`;
}
function slotRole(id){
 const p=card(id).conditions||[];
 if(p.includes(2))return 'Пассивный навык допускает позицию в запасе. Учитывай его условие.';
 if(p.includes(1))return 'Для действия пассивного навыка герою нужно выйти на поле.';
 return 'Позицию и условия действия проверь в описании навыка.';
}
function openSlot(index){
 dialogContext={type:'slot',index,filters:baseFilters()};modal('Выбрать героя · '+slotName(index),`<p class="sub">Герой из другого слота поменяется местами с выбранным. Версии одного персонажа и участники дуэта проверяются на совпадение.</p><input class="search mt" data-search="slot" placeholder="Поиск по имени или титулу" aria-label="Поиск героя">${filterFields(dialogContext.filters,'slot_')}<div id="options" class="library choose"></div><div class="mt">${btn('clear:'+index,'Освободить позицию')}</div>`);fillOptions('');
}
function fillOptions(q){const i=dialogContext.index,team=active().team;
 $('#options').innerHTML=filterCards(simPool(),{...dialogContext.filters,q}).map(id=>{
 const c=trySlot(team,i,id),why=c.reason?'Конфликт состава · '+c.reason:(team.includes(id)?(team[i]===id?'Уже на этой позиции':'Обмен позициями'):(card(id).conditions.includes(2)?'Навык действует и из запаса':(i>=modeSize(state.mode)&&card(id).conditions.includes(1)?'Навык ждёт выхода на поле':'Можно поставить')));
 return pick(id,'place:'+i+':'+id,why,Boolean(c.reason));
 }).join('')||'<p class="sub">Совпадений нет.</p>';
}
actions.nav=k=>{dismiss();navigate(k)};actions.side=k=>{state.side=k;persist();render()};
actions.slot=i=>openSlot(Number(i));actions.close=dismiss;
actions.place=(i,id)=>{i=Number(i);id=Number(id);if(!simPool().includes(id)){notify('Сначала добавь героя в выбранный пул.');return}const t=trySlot(active().team,i,id);if(t.reason){notify('Конфликт состава · '+t.reason);return}active().team=t.next;dismiss();persist();render()};
actions.clear=i=>{active().team[+i]=null;dismiss();persist();render()};
changes.mode=(v)=>{if(!Object.hasOwn(modes,v))return;state.mode=v;active().preferredMode=v;persist();render()};changes.gear=(v,id)=>{if(gearPacks[v])active().gear[id]=v;persist();render()};

for(const key of ['race','property','skill'])changes['slot_'+key]=v=>{if(dialogContext?.type==='slot'){dialogContext.filters[key]=v;fillOptions($('#modal [data-search="slot"]').value)}};
