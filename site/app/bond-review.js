// Compare a pinned association against the same formation with its best available helper.
let bondReview=null;
const roundBond=n=>Math.round((n+Number.EPSILON)*100)/100;

function bondLocation(team,ids,slot,id){
  const matches=other=>card(other)&&associationIsSame(card(other),card(id));
  const field=team.findIndex(matches),link=ids.findIndex((other,i)=>i!==slot&&matches(other));
  let label='Свободен в выбранном пуле';
  if(field===slot)label='Совпадает с героем этой боевой позиции';
  else if(field>=0)label=slotName(field)+' · '+full(team[field]);
  else if(link>=0)label='В объединении у '+full(team[link]);
  return {field,link,label};
}

function bondSignature(){
  return JSON.stringify([state.side,active(),state.mode,simPool(),state.levels,state.simGoal,associationBuildVersion(),revisionToken,window.GC_TIERS?.checkedAt]);
}

function bondPins(q,team,donor){
  const pins=Array(4).fill(undefined);
  if(q.manual){
    q.beforeLinks.ids.forEach((id,i)=>{
      if(i===q.slot)return;
      if(!id){pins[i]=null;return;}
      if(donor&&associationIsSame(card(id),card(donor)))return;
      if(linkLegal(team,[],i,id))pins[i]=id;
    });
  }
  if(donor)pins[q.slot]=donor;
  return pins;
}

function bondStrength(team,ctx,links){
  return roundBond(simScore(team,ctx)+links.rows.reduce((sum,row)=>sum+(row?.score||0),0));
}

function bondVariant(q,replacement){
  const team=q.team.slice();
  if(q.field>=0)team[q.field]=replacement;
  if(conflict(team)||!linkLegal(team,[],q.slot,q.donor))return null;
  const links=optimLinks(team,q.pool,q.goal,bondPins(q,team,q.donor));
  if(!links||links.ids[q.slot]!==q.donor)return null;
  return {team,links,replacement,total:bondStrength(team,q.context,links)};
}

function bondActive(q){return bondReview===q&&$('#dialog').open&&!!$('#bondReview');}

actions.bondCompare=async(slotArg,idArg)=>{
  const slot=Number(slotArg),donor=Number(idArg),build=active(),team=build.team.slice(),pool=simPool();
  if(!team[slot]||!pool.includes(donor))return;
  const goal=simGoal(benchLinkGoal(build,state.mode)),beforeLinks=selectedLinks(build);
  const {field}=bondLocation(team,beforeLinks.ids,slot,donor);
  if(field===slot)return;
  const q={slot,donor,team,pool,field,goal,beforeLinks,manual:Array.isArray(build.links),signature:bondSignature(),options:[],index:0};
  bondReview=q;
  const leave=btn('linkPick:'+slot,'← К выбору объединения');
  modal('Сравнение объединений',leave+'<div id="bondReview" aria-live="polite"><p class="sub">Сравниваем составы и объединения…</p></div>');
  try{
    await new Promise(resolve=>setTimeout(resolve,16));
    if(!bondActive(q))return;
    q.context=simData(simIds([...q.team,...pool]),goal);
    q.current=bondStrength(team,q.context,beforeLinks);
    q.keep=optimLinks(team,pool,goal,bondPins(q,team,null));
    q.keepScore=bondStrength(team,q.context,q.keep);
    const candidates=field<0?[null]:pool.filter(id=>!team.includes(id)&&!associationIsSame(card(id),card(donor)));
    let lastYield=performance.now();
    for(const [index,id] of candidates.entries()){
      const option=bondVariant(q,id);
      if(option)q.options.push(option);
      if(performance.now()-lastYield>=40){
        $('#bondReview').innerHTML=`<p class="sub">Проверяем замены из пула · ${index+1} из ${candidates.length}</p>`;
        await new Promise(resolve=>setTimeout(resolve,12));
        if(!bondActive(q))return;
        lastYield=performance.now();
      }
    }
    q.options.sort((a,b)=>b.total-a.total||full(a.replacement).localeCompare(full(b.replacement),'ru')||a.replacement-b.replacement);
    if(bondActive(q))renderBondReview(q);
  }catch(e){
    if(bondActive(q))$('#bondReview').innerHTML='<p class="note">Не удалось рассчитать перестановку. Открой выбор объединения и повтори попытку.</p>';
    console.error('Association comparison failed',e);
  }
};

function bondLinkSummary(host,row){
  if(!host||!row)return 'Ячейка свободна';
  return full(row.id)+' · '+(row.fate?row.fate.text+' · '+coopLabel(host,row.fate):'обычное объединение');
}

function bondLinkChanges(q,v){
  return q.team.map((host,i)=>{
    const a=q.beforeLinks.rows[i],b=v.links.rows[i];
    if(!v.team[i]||host===v.team[i]&&a?.id===b?.id&&a?.effectCounted===b?.effectCounted&&a?.reason===b?.reason)return '';
    return `<div class="effect"><b>${esc(slotName(i))} · ${esc(full(v.team[i]))}</b><p class="meta">Было · ${esc(bondLinkSummary(host,a))}</p><p class="sub">Станет · ${esc(bondLinkSummary(v.team[i],b))}</p>${linkDelta(a,b)}${b?.effect?`<p class="meta">${esc(b.reason)}</p>`:''}</div>`;
  }).join('');
}

function bondPassiveChanges(q,v){
  const rows=compare(q.team,v.team,simGoals[q.goal].bench);
  if(!rows.length)return '<p class="meta">Состав получателей и величина известных стартовых усилений сохраняются.</p>';
  const groups=new Map();
  for(const r of rows){
    const key=JSON.stringify([r.owner,r.rule.label,r.before,r.after]);
    if(!groups.has(key))groups.set(key,{...r,who:[]});
    groups.get(key).who.push(full(r.id));
  }
  return [...groups.values()].map(g=>`<div class="effect"><b>${esc(full(g.owner))} · ${esc(g.rule.label)}</b><p class="sub">${g.before}% → ${g.after}% · ${esc(g.who.join(', '))}</p></div>`).join('');
}

function bondTeamReasons(q,v){
  const before=simScore(q.team,q.context,true),after=simScore(v.team,q.context,true);
  const labels={roles:'Нужные роли на поле',synergy:'Стартовые усиления',guide:'Совпадение с готовой сборкой',reserve:'Работа из запаса',levels:'Указанные уровни',tier:'Тиры для режима',slots:'Заполнение состава'};
  const entries=Object.entries(labels).map(([k,name])=>[name,after.points[k]-before.points[k]]);
  const linkTotal=plan=>plan.rows.reduce((sum,row)=>sum+(row?.score||0),0);
  entries.push(['Все объединения',linkTotal(v.links)-linkTotal(q.beforeLinks)]);
  return entries.filter(([,n])=>roundBond(n)!==0).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([name,n])=>`<span class="badge">${name} ${signed(n)}</span>`).join(' ');
}

function renderBondReview(q){
  const host=q.team[q.slot],target=full(host),fate=specialBond(card(host),card(q.donor));
  const identification=`<div class="bond-pair"><div class="mini">${img(host)}<div><small>Получатель</small><b>${esc(target)}</b></div></div><div class="mini">${img(q.donor)}<div><small>В ячейку объединения</small><b>${esc(full(q.donor))}</b></div></div></div>
    <p class="bond-bonus">${esc(fate?fate.text+' · '+coopLabel(host,fate):'Обычное объединение')}</p>`;
  const field=q.field;
  const fieldText=field>=0?`<p class="sub">Освобождается ${esc(slotName(field))} · ${esc(full(q.team[field]))}.</p>`:'';
  if(!q.options.length){
    $('#bondReview').innerHTML=identification+fieldText+'<p class="note">В выбранном пуле нет допустимой замены на освободившуюся позицию. Оставь текущую команду или расширь пул.</p>';return;
  }
  const v=q.options[q.index],difference=roundBond(v.total-q.keepScore),fromCurrent=roundBond(v.total-q.current);
  let verdict=!difference?'По оценке модели варианты равноценны':Math.abs(difference)<0.1?'Оценки расстановок почти равны':difference>0?'По оценке модели перестановка выгоднее':'По оценке модели выгоднее сохранить текущую расстановку';
  if(field<0&&q.keep.ids[q.slot]===q.donor&&!difference)verdict='Этот помощник входит в лучший вариант для текущего отряда';
  let isolated='';
  q.other=null;
  if(field>=0){
    q.other=optimLinks(v.team,q.pool,q.goal,bondPins(q,v.team,null),{slot:q.slot,id:q.donor});
    const otherScore=bondStrength(v.team,q.context,q.other),bondGain=roundBond(v.total-otherScore);
    if(difference>=0.1&&Math.abs(bondGain)<0.1)verdict='Замена в отряде выгодна. У двух вариантов объединения близкие оценки';
    else if(bondGain<=-0.1&&difference>0)verdict='Замена в отряде выгодна. Другой помощник даёт ещё больше баллов';
    const alternative=bondLinkSummary(host,q.other.rows[q.slot]);
    isolated=`<div class="effect"><b>Сколько даёт выбор помощника</b><p class="sub">Тот же отряд с другим вариантом объединения для ${esc(card(host).name)} · ${otherScore.toLocaleString('ru')} балла. ${esc(alternative)}.</p><p class="meta">Выбор помощника «${esc(full(q.donor))}» меняет оценку на ${signed(bondGain)} балла при той же расстановке.</p>${bondGain<0&&q.other.ids[q.slot]?btn('bondApply:other','Применить с другим помощником'):''}</div>`;
  }
  const selector=field>=0?`<div class="mini mt">${img(v.replacement)}<div><small>${q.index===0?'Лучшая замена из пула':'Выбранная замена'} · ${esc(slotName(field))}</small><b>${esc(full(v.replacement))}</b></div></div><label class="field mt">Сравнить замены · ${q.options.length}<select data-change="bondReplacement">${q.options.map((o,i)=>option(i,`${full(o.replacement)} · ${o.total.toLocaleString('ru')}`,q.index)).join('')}</select></label>`:'';
  const sameOther=q.keep.ids.some((id,i)=>i!==q.slot&&id!==q.beforeLinks.ids[i]);
  const keepPlan=sameOther?`<details class="details"><summary>Объединения в варианте без перестановки</summary>${q.team.map((id,i)=>id?`<p class="meta">${esc(full(id))} ← ${esc(bondLinkSummary(id,q.keep.rows[i]))}</p>`:'').join('')}</details>`:'';
  const reasonChips=bondTeamReasons(q,v);
  const displaced=q.field>=0?`<h3 class="mt">Что изменится на поле</h3>${bondPassiveChanges(q,v)}`:'';
  const uncertainty=[...q.beforeLinks.rows,...q.keep.rows,...v.links.rows].some(row=>row?.approximate);
  $('#bondReview').innerHTML=identification+fieldText+selector+`<div class="bond-verdict"><b>${verdict}</b><p class="sub">${esc(simGoals[q.goal].name)} · разница ${signed(difference)} балла относительно лучшего объединения для прежней расстановки.</p>
    <div class="spread"><span>Текущий состав и его ячейки</span><b>${q.current.toLocaleString('ru')}</b></div>
    <div class="spread"><span>Прежний состав · лучший доступный помощник</span><b>${q.keepScore.toLocaleString('ru')}</b></div>
    <p class="meta">Для ${esc(card(host).name)} · ${esc(bondLinkSummary(host,q.keep.rows[q.slot]))}</p>${keepPlan}
    <div class="spread"><span>С выбранным объединением</span><b>${v.total.toLocaleString('ru')}</b></div></div>
    <p class="sub">Изменение относительно твоего текущего варианта · ${signed(fromCurrent)} балла.</p>
    ${reasonChips?`<div class="controls">${reasonChips}</div>`:''}${isolated}${displaced}
    <details class="details mt"><summary>Что изменится в ячейках объединения</summary>${bondLinkChanges(q,v)||'<p class="meta">Текущие ячейки уже совпадают с расчётом.</p>'}</details>
    <p class="meta mt">${q.manual?'Расчёт сохраняет остальные выбранные ячейки, пока их герои доступны. ':'Остальные ячейки объединения подбираются из пула для каждого варианта. '}Баллы оценивают роли, стартовые усиления, тиры и объединения для выбранного режима.${uncertainty?' Для части помощников использованы характеристики каталога или уровень суперприёма 1/6.':''}</p>
    <div class="controls mt">${btn('bondApply',field>=0?'Применить перестановку':'Применить объединение','primary')}${btn('linkPick:'+q.slot,'Вернуться к выбору')}</div>`;
}
changes.bondReplacement=value=>{
  const q=bondReview,i=Number(value);
  if(q&&bondActive(q)&&Number.isInteger(i)&&q.options[i]){q.index=i;renderBondReview(q);$('#bondReview select')?.focus({preventScroll:true});}
};
actions.bondApply=kind=>{
  const q=bondReview,v=q?.options[q.index];
  if(!q||!v||!bondActive(q))return;
  if(q.signature!==bondSignature()){
    if(active().team[q.slot]===q.team[q.slot]&&simPool().includes(q.donor))actions.bondCompare(q.slot,q.donor);
    else{bondReview=null;dismiss();render();}
    notify('Данные состава изменились. Проверь обновлённый вариант.');return;
  }
  const plan=kind==='other'?q.other:v.links;
  if(!plan||(kind==='other'?plan.ids[q.slot]===q.donor:plan.ids[q.slot]!==q.donor)||conflict(v.team)||plan.ids.some((id,i)=>id&&(!q.pool.includes(id)||!linkLegal(v.team,plan.ids,i,id))))return;
  storeTeam(state.side,{...active(),team:v.team.slice(),links:plan.ids.slice()});
  bondReview=null;dismiss();persist();render();notify('Состав и объединения сохранены');
};
document.getElementById('dialog').addEventListener('close',()=>{if(!$('#dialog').open)bondReview=null;});
