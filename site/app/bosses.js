pages.bosses=['Боссы','Составы сообщества','Выбери бой и сравни составы из гайдов со своим пулом.'];
paths.bosses='M12 3l8 3v6c0 5-5 8-8 10-3-2-8-5-8-10V6z M8 13l3 3 5-7';
let bossSelection=Object.hasOwn(bossCatalog,state.bossTarget)?state.bossTarget:'surtr';
const requestedBoss=new URLSearchParams(location.search).get('boss');
if(requestedBoss==='list'||Object.hasOwn(bossCatalog,requestedBoss)){
  if(requestedBoss!=='list')bossSelection=requestedBoss;
  state.page='bosses';
}
let bossCategory=bossCatalog[bossSelection].group;
function goalSelect(field,current){
  const options=Object.keys(simGoals).filter(key=>!bossCatalog[key]).map(k=>option(k,simGoals[k].name,current)).join('');
  return '<select data-change="'+field+'">'+options+Object.entries(bossGroups).map(([group,label])=>
    '<optgroup label="'+esc(label)+'">'+Object.entries(bossCatalog).filter(([,b])=>b.group===group).map(([k,b])=>option(k,b.name,current)).join('')+'</optgroup>').join('')+'</select>';
}
function bossEligible(key,id){
  const boss=bossCatalog[key],hero=card(id);
  if(boss?.excludedJob&&hero?.jobs?.includes(boss.excludedJob))return false;
  return !boss?.attr||[boss.attr,4,5,6].includes(hero?.attribute);
}
function bossGuides(key){
  return bossCatalog[key].teams.map((t,i)=>({id:key+'-'+i,name:bossCatalog[key].name+' · '+t.label,source:t.source,slots:()=>t.ids}));
}
function bossFit(t,pool){
  return t.ids.filter(id=>id&&pool.includes(id)).length;
}
function bossGuideOrder(key,pool){
  return bossCatalog[key].teams.map((t,i)=>({t,i,fit:bossFit(t,pool)})).sort((a,b)=>b.fit-a.fit||a.i-b.i);
}
// Keep the guide positions that the player can fill. Rank replacements with the same
// mode-specific score and association pool as a normal simulation.
function adaptBossGuide(key,t,pool,excluded=[],locked=null){
  const ids=simIds(pool),eligible=ids.filter(id=>bossEligible(key,id)&&!excluded.includes(id));
  const ctx=simData(ids,key);
  ctx.guides=[{ids:t.ids,name:t.label,source:t.source}];
  const team=t.ids.map(id=>eligible.includes(id)&&(!locked||!conflict([id,locked.id]))?id:null);
  if(locked){
    if(!eligible.includes(locked.id))return null;
    team[locked.slot]=locked.id;
  }
  if(!eligible.length||conflict(team))return null;
  for(let pos=0;pos<(bossCatalog[key].slots||4);pos++){
    if(team[pos])continue;
    let best=null,score=-Infinity;
    for(const id of eligible){
      if(team.includes(id)||conflict([...team,id]))continue;
      const attempt=team.slice();attempt[pos]=id;
      const value=simScore(attempt,ctx);
      if(value>score){best=id;score=value;}
    }
    team[pos]=best;
  }
  const r=simScore(team,ctx,true),links=bossCatalog[key].paired?null:optimLinks(team,ids,key);
  const changes=t.ids.map((id,i)=>id&&id!==team[i]?full(id)+' → '+(team[i]?full(team[i]):'свободное место'):'').filter(Boolean);
  const kept=t.ids.filter((id,i)=>id&&id===team[i]).length;
  const described=t.ids.filter(Boolean).length;
  r.reasons.unshift('На позициях из источника '+kept+' из '+described+'.'+(changes.length?' Замены по модели из твоего пула: '+changes.join(' · ')+'.':''));
  if(kept<described)r.reasons.push('Проверь в гайде, выполняют ли замены задачу исходных героев на нужной фазе.');
  if(t.note)r.reasons.push(t.note);
  return {...r,source:t.source,guide:{ids:t.ids},title:t.label,bossLabel:(kept===described?'По гайду':'Адаптация гайда')+' · '+t.by+(t.side?' · отряд '+t.side:''),teamScore:r.score,score:Math.round((r.score+(links?.score||0))*100)/100,links};
}
function appendBossMatches(results,s){
  if(s.pin||bossCatalog[s.goal].paired)return;
  const guide=bossGuideOrder(s.goal,s.pool)[0];
  if(!guide?.fit)return;
  const row=adaptBossGuide(s.goal,guide.t,s.pool);
  if(!row)return;
  const count=modeSize(simGoals[s.goal].bench),same=results.find(r=>r.team.slice(0,count).every(id=>row.team.slice(0,count).includes(id))&&(count===4||r.team[3]===row.team[3]));
  if(same){same.bossLabel=row.bossLabel;same.reasons.unshift(row.reasons[0]);}
  else {results.push(row);results.sort((a,b)=>b.score-a.score);}
}
function formBossPair(key,templates,pool,lock=null){
  const [first,second]=templates.slice().sort((a,b)=>a.side.localeCompare(b.side));
  if(!first||!second)return [];
  const keep=second.ids.filter((id,i)=>pool.includes(id)&&(!lock||(lock.side!=='B'||i!==lock.slot)&&id!==lock.id));
  if(lock?.side==='B')keep.push(lock.id);
  const a=adaptBossGuide(key,first,pool,keep,lock?.side==='A'?lock:null);
  const b=adaptBossGuide(key,second,pool,a?.team.filter(Boolean)||[],lock?.side==='B'?lock:null);
  if(!a||!b||[a,b].some(x=>x.team.filter(Boolean).length!==(bossCatalog[key].slots||4)))return [];
  const donors=pool.filter(id=>!a.team.includes(id)&&!b.team.includes(id));
  function allocate(first,second){
    const left=optimLinks(first.team,donors,key);
    const used=new Set();
    for(const id of left.ids.filter(Boolean)){
      const h=card(id);
      for(const type of ['grace','unity'])if(h[type])used.add(associationEffectKey(h[type],type));
    }
    const remaining=donors.filter(id=>!left.ids.includes(id)&&['grace','unity'].every(type=>!card(id)[type]||!used.has(associationEffectKey(card(id)[type],type))));
    return [left,optimLinks(second.team,remaining,key)];
  }
  const forward=allocate(a,b),reverse=allocate(b,a).reverse();
  const best=forward[0].score+forward[1].score>=reverse[0].score+reverse[1].score?forward:reverse;
  [a,b].forEach((r,i)=>{r.links=best[i];r.score=Math.round((r.teamScore+r.links.score)*100)/100;});
  a.pairSide='A';b.pairSide='B';return [a,b];
}
function bestBossPair(s){
  const slots=bossCatalog[s.goal].slots||4;
  if(s.pool.length<slots*2||s.pin&&(!s.pool.includes(s.pin)||s.position==='sub'))return [];
  const groups=new Map();
  for(const t of bossCatalog[s.goal].teams){
    if(!groups.has(t.pair))groups.set(t.pair,[]);
    groups.get(t.pair).push(t);
  }
  const pairs=[...groups.values()].filter(pair=>pair.length===2).sort((a,b)=>
    b.reduce((n,t)=>n+bossFit(t,s.pool),0)-a.reduce((n,t)=>n+bossFit(t,s.pool),0));
  for(const pair of pairs){
    const result=formBossPair(s.goal,pair,s.pool);
    if(result.length&&(!s.pin||result.some(r=>r.team.includes(s.pin))))return result;
    if(!s.pin)continue;
    const positions=pair.flatMap(t=>t.ids.slice(0,slots).map((id,slot)=>({id:s.pin,side:t.side,slot,
      rank:id===s.pin?0:conflict([id,s.pin])?1:!s.pool.includes(id)?2:3}))).sort((a,b)=>a.rank-b.rank);
    for(const pos of positions){
      const forced=formBossPair(s.goal,pair,s.pool,pos);
      if(forced.length)return forced;
    }
  }
  return [];
}
function bossCalendar(b){
  if(!b.calendar)return b.rotation?'Сезонная ротация':'';
  const day=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'});
  if(b.opensAt&&Date.now()<Date.parse(b.opensAt))return 'Открытие по объявлению · '+new Date(b.opensAt).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК';
  if(day<b.start)return 'По объявлению откроется '+packedDate(b.start);
  if(day>b.end)return 'Архив декабрьской ротации 2026';
  return 'До обслуживания Global '+packedDate(b.end)+' по календарю сервера';
}
function bossTemplate(key,t,i,pool){
  const b=bossCatalog[key],fit=bossFit(t,pool),required=t.ids.filter(Boolean).length;
  const date=' · '+packedDate(t.date);
  return `<article class="tile"><div class="spread"><b>${esc(t.label)}${t.side?' · отряд '+t.side:''}</b><span class="badge">В пуле ${fit} из ${required}</span></div>
    <p class="meta">${esc([t.stage,t.by].filter(Boolean).join(' · '))}${esc(date)}</p>
    <div class="detailrow">${t.ids.slice(0,b.slots||4).map((id,j)=>id?`<div class="mini">${img(id)}<div><small>${j<modeSize(b.bench)?'На поле':'В запасе'}</small><br><b>${esc(full(id))}</b><br><small>${pool.includes(id)?'✓ В пуле':'Нет в выбранном пуле'}</small></div></div>`:'<p class="meta">Запас в источнике не указан</p>').join('')}</div>
    ${t.note?`<p class="sub">${esc(t.note)}</p>`:''}<div class="controls">${sourceLink(t.source,'Открыть источник')}${t.screen?sourceLink(t.screen,'Скриншот отряда'):''}${pool.length?btn('bossAdapt:'+key+':'+i,b.paired?'Подобрать оба отряда из пула':'Подобрать по этой сборке'):''}</div></article>`;
}
function bossReference(s,expanded=false){
  const b=bossCatalog[s.goal];if(!b)return '';
  const ordered=bossGuideOrder(s.goal,s.pool);
  const posts=(window.GC_FEED?.guides||[]).filter(g=>g.sourceId==='bossPlayers'&&g.bossTargets?.includes(s.goal));
  if(b.paired)ordered.sort((a,b)=>a.t.pair-b.t.pair||a.t.side.localeCompare(b.t.side));
  const status=bossCalendar(b),label=b.paired?'Отряды A и B, в каждом на поле '+(b.slots||4)+' героя.':modeSize(b.bench)===4?'Четыре героя на поле.':'Три героя на поле и один в запасе.';
  return `<details class="panel bossref" ${expanded?'open':''}><summary><b>Составы сообщества · ${ordered.length}</b></summary>
    <p class="sub">${esc(b.name)} · ${label} ${esc(status)}</p><p class="sub">${esc(b.advice)}</p>
    ${b.originalName?`<p class="meta">Имя в английской версии · ${esc(b.originalName)}. ${b.nameProof?sourceLink(b.nameProof.url,b.nameProof.label):'Русское имя босса пока не подтверждено.'}</p>`:''}
    ${b.stageProof?`<p class="meta">Этап в русской версии · ${esc(b.stageProof.name)}. ${sourceLink(b.stageProof.url,'Экран выбора команды · RU')}</p>`:''}
    ${b.attr?`<p class="note">На «Адской» подбор учитывает допустимые атрибуты бойцов. Герои в объединении выбираются из всего пула.</p>`:''}
    ${b.recommended?.length?`<p class="sub">Герои, которых рекомендует гайд: ${esc(b.recommended.map(full).join(' · '))}.</p>`:''}
    <div class="bosslist">${ordered.map(({t,i})=>bossTemplate(s.goal,t,i,s.pool)).join('')||'<p class="note">В проверенном источнике пока нет полного состава с установленными версиями героев. Доступен подбор по ролям.</p>'}</div>
    <div class="controls">${sourceLink(b.source,'Правила и гайд боя')}${b.playerGuide?sourceLink(b.playerGuide,'Прохождение игрока · Global'):''}${b.calendar?sourceLink(b.calendar,'Расписание Global · Netmarble'):''}</div>
    ${posts.length?`<details class="details"><summary>Ещё прохождения игроков Global · ${posts.length}</summary><ul class="list">${posts.map(g=>`<li>${sourceLink(g.sourceUrl,g.title)} · ${esc(packedDate(g.updatedAt))}</li>`).join('')}</ul></details>`:''}</details>`;
}
function bossPage(){
  const group=bossGroups[bossCategory]?bossCategory:'beasts';
  const entries=Object.entries(bossCatalog).filter(([,b])=>b.group===group);
  if(!entries.some(([k])=>k===bossSelection))bossSelection=entries[0][0];
  const b=bossCatalog[bossSelection],pool=simPool();
  return `<section class="panel"><div class="grid2"><label class="field">Активность ${select('bossGroup',bossGroups,group)}</label><label class="field">Босс и сложность ${select('bossTarget',Object.fromEntries(entries.map(([k,b])=>[k,b.name])),bossSelection)}</label></div>
    <div class="controls mt">${btn('bossRun:'+bossSelection,'Подобрать из выбранного пула','primary')}${btn('simEdit','Выбрать пул')}<span class="meta">Героев в пуле · ${pool.length}</span></div></section>
    ${bossReference({goal:bossSelection,pool},true)}`;
}
changes.bossGroup=k=>{if(bossGroups[k]){bossCategory=k;bossSelection=Object.keys(bossCatalog).find(id=>bossCatalog[id].group===k);state.bossTarget=bossSelection;persist();render();}};
changes.bossTarget=k=>{if(bossCatalog[k]){bossSelection=k;state.bossTarget=k;persist();render();}};
function showBossSimulation(key,teams){
  const next={...state,page:'sim',simGoal:key,simPin:0,simPosition:'auto'};
  if(!persist(next))return;
  state=next;dismiss();
  if(!teams){actions.simRun();return;}
  simLast={signature:simSignature(simSettings()),teams};
  render();$('#simResults')?.scrollIntoView({block:'start'});
}
actions.bossRun=key=>{if(bossCatalog[key])showBossSimulation(key,null);};
actions.bossAdapt=(key,index)=>{
  const b=bossCatalog[key],t=b?.teams[Number(index)],pool=simPool();if(!t||!pool.length)return;
  if(!b.paired){const r=adaptBossGuide(key,t,pool);if(r)showBossSimulation(key,[r]);else notify('В пуле нет бойцов с подходящим атрибутом.');return;}
  const result=formBossPair(key,b.teams.filter(x=>x.pair===t.pair),pool);
  if(!result.length){notify('Для двух полных отрядов нужны '+((b.slots||4)*2)+' совместимых героев из пула.');return;}
  showBossSimulation(key,result);
};
