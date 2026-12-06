// The pool is independent of ownership. Scores describe matching evidence for a goal.
const simGoals = {
  story: {name:'Сюжетные этапы', bench:'story', needs:['damage','heal'], advice:'Проверь обязательных героев на экране конкретного эпизода.'},
  farm: {name:'Фарм волн на авто', bench:'farm', needs:['aoe','damage'], advice:'Сравни время зачистки на одном этапе и при одинаковой еде.'},
  pvp: {name:'PvP без экипировки', bench:'pvp', needs:['damage','support'], advice:'Сравни со своим типичным соперником. Правило недели, первый ход и развитие героев могут изменить результат.'},
  elite: {name:'PvP с экипировкой', bench:'elite', needs:['damage','support'], advice:'Проверь боевую мощь и первый ход в игре с реальной экипировкой.'},
  ...Object.fromEntries(Object.entries(bossCatalog).map(([key,b])=>[key,{...b,name:bossGroups[b.group]+' · '+b.name,boss:true}]))
};
const simRoles = {damage:'атакующее умение',aoe:'атака по всем целям',heal:'лечение',stance:'стойка',cleanse:'снятие ослаблений',support:'защитная или поддерживающая функция'};
const simGoalsView=Object.fromEntries(Object.entries(simGoals).map(([k,v])=>[k,v.name]));
const simPositions={auto:'Любое место',main:'Только на поле',sub:'Только в запасе'};
let simLast=null, simTerm='', simPage=0, simFilters={race:'all',property:'all',skill:'all'}, simMembership='all';
function matchedPoolCards(){const marked=new Set(simPool());return filterCards(simCatalog(),{...simFilters,q:simTerm}).filter(id=>simMembership==='all'||(simMembership==='owned'?owned(id):marked.has(id)))}
const simCatalog=()=>Object.keys(heroes).map(Number);
function simIds(ids){return [...new Set((Array.isArray(ids)?ids:[]).map(Number).filter(x=>card(x)))];}
function simPool(){return simIds(Array.isArray(state.simPool)?state.simPool:state.owned);}
function simGoal(key){return Object.hasOwn(simGoals,key)?key:key==='beast'?'surtr':key==='raid'?'red':'story';}
function simGuides(key){
  const goal=simGoals[key];
  if(goal.boss)return bossGuides(key);
  if(goal.bench==='elite'||goal.bench==='pvp'){
    const meta=(window.GC_TIERS?.teamTiers||[]).filter(t=>t.mode==='pvp'&&t.slots?.length===4).map(t=>({
      id:t.id,name:t.name+' · тир '+t.tier+' (GameWith, Япония)',mode:goal.bench,slots:()=>t.slots,source:t.sourceUrl,tier:t.tier
    }));
    return [...meta,...presets.filter(p=>['elite','pvp'].includes(p.mode)&&p.source)];
  }
  return presets.filter(p=>p.mode==='story');
}
function simData(ids,key){
  const goal=simGoals[key], guides=simGuides(key).map(p=>({...p,ids:p.slots()}));
  const tierMode=['pvp','elite'].includes(goal.bench)?'pvp':'pve';
  const ratings=new Map((window.GC_TIERS?.heroTiers||[]).filter(r=>r.mode===tierMode).map(r=>[+r.skinId,r]));
  const table=new Map();
  for(const id of ids){
    const h=card(id), startingSkills=(h.skills||[]).filter(s=>s.slot!=='ULT'&&s.rank===1);
    const roles=new Set(startingSkills.flatMap(s=>s.roles||[]));
    // Use active skill text only for cards whose dataset lacks role annotations.
    if(!roles.size&&h.detailVerified)for(const skill of startingSkills){
      const t=clean(skill.text);
      if(/наносит.{0,65}урон|урон.{0,45}от атаки/.test(t))roles.add('damage');
      if(/наносит.{0,65}урон/.test(t)&&/всем врагам|по всем врагам/.test(t))roles.add('aoe');
      if(/восстанавливает.{0,45}оз.{0,45}союзник|восстанавливает.{0,40}союзник.{0,30}оз/.test(t))roles.add('heal');
    }
    if(['heal','cleanse','stance'].some(r=>roles.has(r)))roles.add('support');
    const cond=h.conditions||[];
    const knownRules=rules.filter(r=>ruleOwner(r)===id&&(!h.ruleOutdated||r.ownerId)&&(!r.modes||r.modes.includes(goal.bench)));
    const tier=ratings.get(id),influence=({SSS:3,SS:2,S:1,A:0.5})[tier?.tier]||0;
    table.set(id,{roles,cond,knownRules,tier,influence,level:Number(state.levels?.[id])||0});
  }
  return {goal,guides,table,key};
}
function simGuideMatch(team,ctx){
  const active=team.slice(0,modeSize(ctx.goal.bench));
  let best=null, bonus=0;
  for(const p of ctx.guides){
    const front=p.ids.slice(0,active.length);
    const n=active.filter(id=>id&&front.includes(id)).length+(active.length===3&&team[3]&&p.ids[3]===team[3]?1:0);
    // A personal template is a weaker signal than a published lineup for this mode.
    if(!n)continue;
    const weight=p.tier?({1:3.8,2:3.4,3:3}[p.tier]||3):p.source?3:1.2;
    const b=weight*n+(n===4?weight:0);
    if(b>bonus){best={p,n};bonus=b;}
  }
  return {best,bonus};
}
function simScore(team,ctx,explain=false){
  const {goal,table}=ctx, count=modeSize(goal.bench), front=team.slice(0,count).filter(Boolean);
  const ef=effects(team,goal.bench);
  const roles=new Set(front.flatMap(id=>[...table.get(id).roles]));
  if(ef.some(e=>e.rule.recipients==='matching'&&e.recipients.some(other=>other!==e.owner)))roles.add('support');
  const met=goal.needs.filter(r=>roles.has(r)), missing=goal.needs.filter(r=>!roles.has(r)).map(r=>simRoles[r]);
  const {best,bonus}=simGuideMatch(team,ctx);
  const sub=count===3?team[3]:null;
  // Avoid adding unlike percentages. Count the number of enabled source rules and allies
  // they reach, with a ceiling so heroes outside the manual calculation can still rank.
  const synergy=Math.min(11,ef.reduce((a,e)=>a+0.7+0.35*e.recipients.length+0.015*Math.min(e.amount,50),0));
  const reserveKnown=sub&&table.get(sub).cond.includes(2);
  const reserveEffect=sub&&ef.some(e=>e.owner===sub);
  const roleScore=met.reduce((s,r)=>s+(r===goal.needs[0]?7:4),0);
  const readiness=Math.min(2,front.reduce((s,id)=>s+table.get(id).level/150,0));
  const tierPoints=front.reduce((s,id)=>s+table.get(id).influence,0)*(goal.boss?0.36:0.65);
  const bossPicks=goal.recommended?front.filter(id=>goal.recommended.includes(id)).length:0;
  const score=Math.round((bossPicks+front.length*4+(sub?1:0)+roleScore+synergy+bonus+(reserveEffect?3:reserveKnown?0.7:0)+readiness+tierPoints)*10)/10;
  if(!explain)return score;
  const reasons=[];
  const citedGuide=best?.p||(goal.boss?ctx.guides[0]:null);
  const top=ef.slice().sort((a,b)=>b.recipients.length-a.recipients.length||b.amount-a.amount)[0];
  if(goal.boss&&goal.recommended?.length){const hits=front.filter(id=>goal.recommended.includes(id));if(hits.length)reasons.push('В гайде для этой битвы рекомендованы '+hits.map(full).join(' · ')+'.');}
  if(best)reasons.push('Совпадений по позиции поле/запас с ориентиром «'+best.p.name+'» — '+best.n+'.');
  else if(citedGuide)reasons.push('Участники гайда «'+citedGuide.name+'» отсутствуют на соответствующих позициях. Этот вариант требует проверки фаз в игре.');
  if(met.length)reasons.push('Подтверждённые функции на поле: '+met.map(r=>simRoles[r]).join(', ')+'.');
  const topTier=front.filter(id=>table.get(id).tier).sort((a,b)=>table.get(b).influence-table.get(a).influence)[0];
  if(topTier){const t=table.get(topTier).tier;reasons.push('Ориентир рейтинга '+t.mode.toUpperCase()+': '+full(topTier)+' — '+t.tier+' ('+t.updatedAt+').');}
  if(top){
    reasons.push(card(top.owner).name+' даёт «'+top.rule.label+'» +'+top.amount+'% ('+top.recipients.map(x=>card(x).name).join(', ')+').');}
  if(sub)reasons.push('В запасе '+full(sub)+'. '+(reserveEffect?'На старте подтверждён эффект для выбранной основы.':reserveKnown?'Метка способности допускает работу из запаса. Проверь условия в карточке.':'Запасной участник для выхода после потери героя. Стартовый бонус из запаса не подтверждён.'));
  return {team:team.slice(),score,missing,reasons,points:{slots:front.length*4+(sub?1:0),roles:roleScore,synergy,guide:bonus+bossPicks,reserve:reserveEffect?3:reserveKnown?0.7:0,levels:readiness,tier:tierPoints},source:citedGuide?.source||'',title:citedGuide?.name||goal.name,guide:citedGuide,tierSource:topTier?table.get(topTier).tier.sourceUrl:'',ruleSource:top?.rule.source||'',confirmedEffects:ef.length};
}
function simRank(pool,rawGoal,pin=0,position='auto',limit=3,frontRace=null){
  if(typeof syncDerivedRules==='function')syncDerivedRules();
  const key=simGoal(rawGoal),ids=simIds(pool),ctx=simData(ids,key),n=modeSize(ctx.goal.bench);
  const eligible=ids.filter(id=>bossEligible(key,id));
  if(!eligible.length||pin&&!eligible.includes(pin)||position==='sub'&&n===4)return [];
  function shortList(isReserve){
    function priority(id){
      const info=ctx.table.get(id),guideCount=ctx.guides.filter(p=>isReserve?p.ids[3]===id:p.ids.slice(0,n).includes(id)).length;
      const calc=info.knownRules.filter(r=>!isReserve||r.positions==='any').length;
      return 4*Math.min(guideCount,2)+Math.min(calc,2)*1.5+(isReserve?(info.cond.includes(2)?3:0):
        ctx.goal.needs.reduce((s,r)=>s+(info.roles.has(r)?2:0),0)+info.influence)+info.level/120;
    }
    const ranked=eligible.map(id=>[id,priority(id)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0]);
    // Include guide anchors and a few top candidates of every race, beyond the general shortlist.
    const extras=new Set([pin,...ctx.guides.flatMap(g=>g.ids)].filter(id=>id&&eligible.includes(id)));
    for(let k=1;k<=6;k++)for(const id of ranked.filter(id=>card(id).kind===k).slice(0,2))extras.add(id);
    return [...new Set([...ranked.slice(0,20),...extras])];
  }
  const frontIds=frontRace?eligible.filter(id=>tags(id).includes(frontRace)):shortList(false),subIds=n===3?shortList(true):[];
  if(frontRace&&(frontIds.length<n||pin&&position==='main'&&!frontIds.includes(pin)))return [];
  function beam(forcedSlot){
    if(frontRace&&forcedSlot>=0&&forcedSlot<n&&!frontIds.includes(pin))return [];
    let rows=[{team:[null,null,null,null],score:0}];
    for(let index=0;index<4;index++){
      const shortlist=index<n?frontIds:subIds, candidates=new Map();
      for(const row of rows){
        const options=index===forcedSlot?[pin]:shortlist.filter(id=>id!==pin);
        const optionsSafe=options.filter(id=>!row.team.includes(id)&&!conflict([...row.team.filter(Boolean),id]));
        // A locked hero may belong to a group that an earlier candidate has consumed.
        if(!optionsSafe.length&&(index===forcedSlot||frontRace&&index<n))continue;
        if(!optionsSafe.length)optionsSafe.push(null);
        for(const id of optionsSafe){
          const next=row.team.slice();next[index]=id;
          if(pin&&index<forcedSlot&&conflict([...next.filter(Boolean),pin]))continue;
          const sig=next.slice(0,n).filter(Boolean).sort((a,b)=>a-b).join(',')+'|'+(n===3?next[3]||'':'');
          if(!candidates.has(sig))candidates.set(sig,{team:next,score:simScore(next,ctx)});
        }
      }
      rows=[...candidates.values()].sort((a,b)=>b.score-a.score).slice(0,30);
    }
    return rows;
  }
  const forceOptions=!pin?[-1]:position==='sub'?[3]:position==='main'||n===4?[0]:[0,3];
  const ranked=forceOptions.flatMap(beam).map(item=>{
    const links=optimLinks(item.team,ids,key);
    return {...item,links,total:item.score+links.score};
  }).sort((a,b)=>b.total-a.total);
  const selected=[],sets=new Set();
  for(const item of ranked){
    const key=item.team.filter(Boolean).sort((a,b)=>a-b).join(',');
    if(sets.has(key))continue;
    sets.add(key);
    const result=simScore(item.team,ctx,true);
    selected.push({...result,teamScore:result.score,score:Math.round(item.total*100)/100,links:item.links});
    if(selected.length===limit)break;
  }
  return selected;
}
// A battle-triggered effect can matter even when the generic score prefers healing.
// Keep its lineup identifiable without inventing a numeric value for Bloodsoaked.
function simTeamOptions(s){
  if(bossCatalog[s.goal]?.paired)return bestBossPair(s);
  const results=simRank(s.pool,s.goal,s.pin,s.position);
  if(bossCatalog[s.goal])appendBossMatches(results,s);
  const ellie=331001,h=card(ellie);
  if(!s.pool.includes(ellie)||s.pin&&(s.pin!==ellie||s.position==='sub')||!h?.detailVerified||h.ruleOutdated||
     !h.passiveText?.includes('Если все участвующие в битве союзники принадлежат к расе богинь'))return results;
  const size=modeSize(simGoals[s.goal].bench);
  const match=r=>r.team.slice(0,size).includes(ellie)&&r.team.slice(0,size).every(id=>id&&tags(id).includes('goddess'));
  const already=results.find(match);
  if(already)already.conditionVariant=true;
  else{
    const candidate=simRank(s.pool,s.goal,ellie,'main',1,'goddess')[0];
    if(candidate){candidate.conditionVariant=true;results.push(candidate);results.sort((a,b)=>b.score-a.score);}
  }
  const tier=simData([ellie],s.goal).table.get(ellie).tier;
  for(const r of results){
    if(!r.team.slice(0,size).includes(ellie))continue;
    r.reasons.push(match(r)?'Все герои на поле принадлежат к расе богинь. Кровавая Элли может наложить «Окровавленность» талантом или умением.':'Для «Окровавленности» Кровавой Элли нужны богини на каждой боевой позиции.');
    r.reasons.push('Урон от «Окровавленности» и защита таланта в баллах подбора не учтены.');
    if(!tier)r.reasons.push('В текущем источнике тиров для этого режима у Кровавой Элли ещё нет оценки. Баллы за тир ей не начислены.');
  }
  return results;
}
let simBannerBaseline=null;
function bannerFit(heroId, mode, pool=state.owned){
  const id=Number(heroId),key=simGoal(mode),ids=simIds(pool),alreadyOwned=ids.includes(id);
  if(!card(id))return {valid:false,changed:false,alreadyOwned:false,mode:key,before:null,after:null,delta:0,reason:'Версия героя отсутствует в каталоге.'};
  const signature=simSignature({goal:key,pin:0,position:'auto',pool:ids});
  if(simBannerBaseline?.signature!==signature){
    simBannerBaseline={signature,teams:simRank(ids,key,0,'auto',30)};
  }
  const baselines=simBannerBaseline.teams,before=baselines[0]||null;
  if(alreadyOwned)return {valid:true,alreadyOwned,changed:false,mode:key,before,after:before,delta:0,reason:'Эта версия уже входит в выбранный пул.'};
  const enlarged=[...ids,id];
  let after=simRank(enlarged,key,id,'auto',1)[0]||null;
  for(const base of baselines){
    const links=optimLinks(base.team,enlarged,key);
    if(!links.ids.includes(id))continue;
    const score=Math.round((base.teamScore+links.score)*100)/100;
    if(!after||score>after.score)after={...base,links,score};
  }
  if(!after||before&&after.score<=before.score)return {valid:true,alreadyOwned,changed:false,mode:key,before,after:before,delta:0,reason:'Среди проверенных вариантов герой не повысил итоговую оценку ни в команде, ни в объединении.'};
  const delta=Math.round((after.score-(before?.score||0))*100)/100,index=after.team.indexOf(id);
  const linkIndex=after.links.ids.indexOf(id),asLink=linkIndex>=0;
  const placement=asLink?'подходит в объединение для '+full(after.team[linkIndex])+'. '+after.links.rows[linkIndex].reason:
    'занимает '+(index<modeSize(simGoals[key].bench)?'место на поле.':'место в запасе.');
  const reason=full(id)+' '+placement+' '+(before?'Прирост модельной оценки +'+delta.toLocaleString('ru')+'.':'До получения героя пул был пуст.');
  return {valid:true,alreadyOwned,changed:true,asLink,linkFor:asLink?after.team[linkIndex]:null,mode:key,before,after,delta,reason};
}

function simSettings(){
  const goal=simGoal(state.simGoal||state.mode),pool=simPool();
  const pin=pool.includes(+state.simPin)?+state.simPin:0;
  const position=pin&&Object.hasOwn(simPositions,state.simPosition)&&!(state.simPosition==='sub'&&(simGoals[goal].bench==='beast'||simGoals[goal].paired))?state.simPosition:'auto';
  return {goal,pool,pin,position};
}
function simSignature(s){
  return [s.goal,s.pin,s.position,s.pool.join(','),JSON.stringify(state.levels),associationBuildVersion(),window.GC_TIERS?.checkedAt||''].join('|');
}
function simPicker(){
  const selected=new Set(simPool()),matches=matchedPoolCards().sort((a,b)=>full(a).localeCompare(full(b),'ru'));
  const size=20,end=Math.max(0,Math.ceil(matches.length/size)-1);
  simPage=Math.min(simPage,end);
  const shown=matches.slice(simPage*size,simPage*size+size);
  return `<div class="spread"><b>В пуле: ${selected.size}</b><span class="meta">По поиску: ${matches.length}</span></div>
    <div class="controls mt">${btn('simBatch:include','Добавить найденных')}${btn('simBatch:exclude','Убрать найденных')}</div>
    <div class="library mt">${shown.map(id=>`<label class="pick"><input type="checkbox" data-change="simPick:${id}" ${selected.has(id)?'checked':''}>${img(id)}<span><b>${esc(card(id).name)}</b><small>${esc(separateTitle(card(id)))}</small><small>${owned(id)?'В моей коллекции':'Гипотетический участник'}</small></span></label>`).join('')||'<p class="sub">Нет совпадений.</p>'}</div>
    <div class="controls mt">${simPage>0?btn('simFlip:-1','Назад'):''}<span class="meta">Страница ${simPage+1} из ${end+1}</span>${simPage<end?btn('simFlip:1','Дальше'):''}</div>`;
}
function simRefreshPicker(){
  const list=$('#simPicker');if(list)list.innerHTML=simPicker();
}
actions.simEdit=()=>{
  simTerm='';simPage=0;simFilters=baseFilters();simMembership='all';
  modal('Пул для подбора',`<p class="sub">Включи любые версии из каталога, даже если их пока нет в коллекции. Выбор сохраняется в этом браузере.</p><div class="controls mt">${btn('simBatch:owned','Моя коллекция')}${btn('simBatch:all','Весь каталог')}${btn('simBatch:none','Снять все')}</div>
    <input class="search mt" data-search="simPool" aria-label="Поиск по каталогу" placeholder="Имя или титул героя">${filterFields(simFilters,'pool_')}<label class="field mt">Показать ${select('poolScope',{all:'Весь каталог',owned:'Мои герои',picked:'Отмеченные в пуле'},simMembership)}</label><div id="simPicker">${simPicker()}</div>
    <div class="controls mt">${btn('simDone','Готово','primary')}</div>`);
};
actions.simFlip=v=>{simPage=Math.max(0,simPage+Number(v));simRefreshPicker();};
function simSetPool(pool){
  state.simPool=simIds(pool);
  if(!state.simPool.includes(+state.simPin))state.simPin=0;
  simLast=null;persist();render();simRefreshPicker();
}
changes.simPick=(_,id)=>{
  const x=+id,ids=simPool();
  if(card(x))simSetPool(ids.includes(x)?ids.filter(i=>i!==x):[...ids,x]);
};
actions.simBatch=op=>{
  if(op==='owned'){state.simPool=null;simLast=null;persist();render();simRefreshPicker();return;}
  const all=simCatalog(),matching=matchedPoolCards();
  if(op==='all')simSetPool(all);
  if(op==='none')simSetPool([]);
  if(op==='include')simSetPool([...simPool(),...matching]);
  if(op==='exclude'){const excluded=new Set(matching);simSetPool(simPool().filter(id=>!excluded.has(id)));}
};
actions.simDone=()=>{dismiss();render();};
document.addEventListener('input',ev=>{
  if(ev.target.dataset.search==='simPool'){simTerm=ev.target.value;simPage=0;simRefreshPicker();}
});
changes.simGoal=value=>{state.simGoal=simGoal(value);if(simGoals[state.simGoal].bench==='beast'&&state.simPosition==='sub')state.simPosition='auto';simLast=null;persist();render();};
changes.simPin=value=>{state.simPin=+value||0;simLast=null;persist();render();};
changes.simPosition=value=>{if(Object.hasOwn(simPositions,value)){state.simPosition=value;simLast=null;persist();render();}};
actions.simRun=()=>{
  const s=simSettings(),signature=simSignature(s);
  simLast={signature,teams:simTeamOptions(s)};
  render();$('#simResults')?.scrollIntoView?.({behavior:'smooth',block:'start'});
};
actions.simApply=i=>{
  const s=simSettings(),result=simLast?.signature===simSignature(s)?simLast.teams[+i]:null;
  if(!result||conflict(result.team))return;
  modal('Примерить в «'+teamLabel(state.side)+'»?',`<p>Позиции и комплекты текущего состава будут заменены. Герои из временного пула сохранятся в этом составе как гипотетические.</p><div class="controls mt">${btn('simConfirm:'+i,'Примерить','primary')}${btn('close','Отмена')}</div>`);
};
actions.simConfirm=i=>{
  const s=simSettings(),r=simLast?.signature===simSignature(s)?simLast.teams[+i]:null;
  if(!r||conflict(r.team))return;
  storeTeam(state.side,{team:r.team.slice(),gear:{},links:r.links.ids.slice(),associationGoal:s.goal,preferredMode:simGoals[s.goal].bench});state.mode=simGoals[s.goal].bench;dismiss();navigate('bench');
};
function simResult(r,i,s){
  const goal=simGoals[s.goal],count=modeSize(goal.bench);
  function roleLine(id,slot){
    const h=card(id),onField=slot<count;
    if(!onField)return (h.conditions||[]).includes(2)?'Уникальная способность допускает запас.':'Резерв для выхода на поле.';
    const cards=(h.skills||[]).filter(k=>k.rank===1&&k.slot!=='ULT');
    const wanted=[...goal.needs,'heal','cleanse','stance','aoe','damage'];
    for(const role of wanted){
      const skill=cards.find(k=>k.roles?.includes(role));
      if(skill)return simRoles[role]+' · '+skill.name;
    }
    return (h.conditions||[]).includes(1)?'Для уникальной способности требуется выход на поле.':'Проверь действие умений на нужной фазе.';
  }
  return `<section class="panel"><div class="bar"><h3>${r.bossLabel?esc(r.bossLabel):r.conditionVariant?'Состав для «Окровавленности»':'Вариант '+(i+1)}</h3><span class="badge">${r.score.toLocaleString('ru')} балла</span></div>
   <div class="detailrow">${r.team.slice(0,goal.slots||4).map((id,j)=>id?`<div class="mini"><img alt="" src="${esc(card(id).image)}"><div><small>${j<count?'На поле · '+(j+1):'В запасе'}</small><br><b>${esc(full(id))}</b>${!owned(id)?' · <small>гипотетически</small>':''}<br><small>${esc(roleLine(id,j))}</small></div></div>`:`<p class="sub">${j<count?'На поле · '+(j+1):'В запасе'} · свободно</p>`).join('')}</div>
   <details class="details"><summary>Объединения · ${r.links.ids.filter(Boolean).length} из ${r.team.filter(Boolean).length}</summary>
   ${r.team.map((id,j)=>!id?'':r.links.rows[j]?`<p><b>${esc(full(id))} ← ${esc(full(r.links.ids[j]))}</b><br><span class="sub">${esc(r.links.rows[j].reason)}</span></p>`:`<p class="sub">${esc(full(id))} · свободно</p>`).join('')}
   <p class="meta">Состав · ${r.teamScore.toLocaleString('ru')} балла. Объединения · ${r.links.score.toLocaleString('ru',{maximumFractionDigits:2})}.</p></details>
   ${teamBreakdown(r,s,r.pairSide?null:simLast?.teams[i===0?1:0])}
   ${r.missing.length?`<p class="note">Требует проверки: ${esc(r.missing.join(', '))}. Эти функции не подтверждены для выбранной основы.</p>`:''}
   ${goal.boss&&r.guide?`<p class="sub">Из состава гайда не вошли: ${esc(r.guide.ids.filter(id=>id&&!r.team.includes(id)).map(full).join(' · ')||'все участники на месте')}.</p>` : ''}
   <p class="meta">${esc(goal.advice)}</p><div class="controls mt">${btn('simApply:'+i,'Примерить в «'+teamLabel(state.side)+'»','primary')}${r.source?link(r.source,'Гайд состава'):''}${r.tierSource?link(r.tierSource,'Тир-лист героев'):''}${r.ruleSource?link(r.ruleSource,'Карточка способности'):''}</div></section>`;
}
function generator(){
  const s=simSettings(),has=simLast?.signature===simSignature(s),size=modeSize(simGoals[s.goal].bench);
  const pool=s.pool.slice().sort((a,b)=>full(a).localeCompare(full(b),'ru'));
  return `<section class="panel"><div class="bar"><h2>Подобрать команду</h2><span class="badge">${bossCatalog[s.goal]?.slots===3?'3 на поле в каждом отряде':size===4?'4 на поле':'3 на поле и запас'}</span></div>
  <div class="grid2"><label class="field">Цель подбора ${goalSelect('simGoal',s.goal)}</label><div class="field"><b>Пул героев</b><div class="controls">${btn('simEdit','Выбрать героев')}<span class="sub">${s.pool.length} · ${Array.isArray(state.simPool)?'мой выбор':'моя коллекция'}</span></div></div></div>
  <div class="grid2 mt"><label class="field">Обязательный участник <select data-change="simPin">${option(0,'Любой из пула',s.pin)}${pool.map(id=>option(id,full(id),s.pin)).join('')}</select></label>
  ${s.pin?`<label class="field">Позиция выбранного героя ${select('simPosition',size===4||bossCatalog[s.goal]?.paired?{auto:'На поле'}:simPositions,size===4||bossCatalog[s.goal]?.paired?'auto':s.position)}</label>`:''}</div>
  <p class="sub">Приоритеты основы для этой цели · ${simGoals[s.goal].needs.map(role=>simRoles[role]).join(', ')}. При сравнении также учитываются опубликованные составы, тиры для режима, стартовые эффекты, уровни и объединения.</p>
  ${s.pool.length?btn('simRun','Подобрать варианты','primary'):'<p class="note">Добавь хотя бы одного героя в пул.</p>'}
  <details class="details"><summary>Как сравниваются варианты</summary><p class="sub">Модель даёт баллы за заполнение основы, нужные функции, совпадение позиций в гайде, охват союзников пассивными навыками и работу из запаса. Личный уровень немного влияет на равные варианты. Действия противника и вероятность победы модель не рассчитывает.</p>
  <p class="sub">Для каждого финального состава перебираются допустимые назначения объединений из всего выбранного пула. Максимизируется сумма баллов четырёх назначений. В неё входят переданные атака, оборона и ОЗ, «Узы судьбы», совместная атака и распознанные эффекты Милости и Единства. Фарм придаёт больший вес атаке, PvP — ОЗ, а у героя со стойкой выше вес обороны. Вес резерва — 55% в PvP и 35% в сюжете и фарме. В бою с четырьмя героями на поле все позиции имеют полный вес. Модель сохраняет собственную Милость и учитывает каждую одноимённую Милость один раз. Условные эффекты дают баллы за подходящую механику. Дополнительные взаимодействия нескольких эффектов Единства требуют проверки в бою.</p>
  <p class="sub">Без личного значения берётся максимум соответствующей характеристики из каталога. Неуказанный суперприем считается 1/6. Для личного прогноза укажи уровень суперприема и характеристики объединённых героев на стенде.</p>
  <div class="controls">${link(associationSources.formation,'Правила объединений')}${link(associationSources.grace,'Милости · Netmarble')}${link(associationSources.unity,'Единство · Netmarble')}</div>
  <p class="sub">Из большого каталога выбирается до 20 первых кандидатов на позицию по этим признакам, дополнительно — герои гайдов, представители каждой расы и обязательный участник. На каждом шаге остаются до 30 комбинаций. Поиск приближённый. Показывается до трёх рейтинговых вариантов. Для Кровавой Элли также проверяется основа из богинь. Герои с частично изученными способностями могут оказаться ниже.</p></details></section>
  ${bossReference(s)}<div id="simResults">${has?(simLast.teams.length?`<div class="grid2">${simLast.teams.map((r,i)=>simResult(r,i,s)).join('')}</div>`:`<p class="note">${bossCatalog[s.goal]?.paired?'Для двух отрядов нужны '+((bossCatalog[s.goal].slots||4)*2)+' совместимых героев из пула.':'Для этого пула и обязательной позиции состав не найден.'}</p>`):''}</div>`;
}

for(const key of ['race','property','skill'])changes['pool_'+key]=v=>{simFilters[key]=v;simPage=0;simRefreshPicker()};
changes.poolScope=v=>{simMembership=v;simPage=0;simRefreshPicker()};
