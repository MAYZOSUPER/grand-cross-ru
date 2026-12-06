// Review association changes using the same legality, scoring and mode as the bench.
const importLinks=(()=>{
  let report=null;
  const section=()=>document.getElementById('importLinkReport');
  const same=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
  const total=plan=>plan.rows.reduce((sum,row)=>sum+(row?.score||0),0);
  const score=n=>roundBond(n).toLocaleString('ru');
  const plural=new Intl.PluralRules('ru');
  const points=n=>signed(n)+' '+({one:'балл',few:'балла',many:'баллов',other:'балла'}[plural.select(roundBond(n))]);
  function modeFor(key,build){
    return key!==state.side&&Object.hasOwn(modes,build.preferredMode)?build.preferredMode:state.mode;
  }
  function capture(){
    const snapshots=new Map();
    for(const key of teamKeys()){
      const build=getTeam(key);
      if(Array.isArray(build.links)||!build.team.some(Boolean))continue;
      const mode=modeFor(key,build),goal=benchLinkGoal(build,mode);
      snapshots.set(key,{team:build.team.slice(),goal,ids:selectedLinks(build,mode).ids.slice()});
    }
    return snapshots;
  }
  function withIds(team,ids,goal){
    return {ids,rows:ids.map((id,i)=>id?linkRow(team[i],id,goal,i,team,ids):null)};
  }
  // Prefer existing helpers when several legal assignments give the same total.
  function keepTies(team,pool,goal,before,best){
    const target=total(best),pins=before.map((id,i)=>best.ids[i]===id?id:undefined);
    for(const [i,id] of before.entries()){
      if(pins[i]!==undefined)continue;
      if(best.ids[i]===id){pins[i]=id;continue;}
      pins[i]=id;
      const alternative=optimLinks(team,pool,goal,pins);
      if(alternative&&Math.abs(total(alternative)-target)<1e-8)best=alternative;
      else pins[i]=undefined;
    }
    return best;
  }
  function recommend(key,previous){
    const build=getTeam(key),team=build?.team;
    if(!team?.some(Boolean))return null;
    const mode=modeFor(key,build),goal=benchLinkGoal(build,mode),pool=simPool();
    const current=selectedLinks(build,mode),auto=!Array.isArray(build.links);
    let before=current,after;
    if(auto){
      if(!previous||previous.goal!==goal||!same(previous.team,team)||same(current.ids,previous.ids))return null;
      before=withIds(team,previous.ids,goal);
      after=current;
    }else{
      after=optimLinks(team,pool,goal);
      if(roundBond(total(after)-total(before))<=0)return null;
      after=keepTies(team,pool,goal,before.ids,after);
    }
    const gain=roundBond(total(after)-total(before));
    if(gain<=0)return null;
    const slots=team.map((_,i)=>i).filter(i=>before.ids[i]!==after.ids[i]);
    const singles=new Map();
    if(!auto&&slots.length>1){
      for(const i of slots){
        if(!linkLegal(team,before.ids,i,after.ids[i]))continue;
        const ids=before.ids.slice();ids[i]=after.ids[i];
        const one=withIds(team,ids,goal),delta=roundBond(total(one)-total(before));
        const links=build.links.slice();links[i]=ids[i];
        if(delta>0&&same(selectedLinks({...build,links},mode).ids,ids))singles.set(i,{ids,delta,links});
      }
    }
    return {key,mode,goal,team:team.slice(),auto,before,after,slots,singles,gain};
  }
  function linkEffects(host,row){
    if(!row)return '';
    const effects=[];
    if(row.fate)effects.push(row.fate.text);
    if(row.coop)effects.push(coopLabel(host,row.fate));
    if(row.effect){
      const donor=card(row.id),name=(donor.grace||donor.unity)?.name||'';
      effects.push(row.effectCounted?row.effect.note:row.effect.points?name+' · повтор в составе':row.effect.note);
    }
    return effects.filter(Boolean).join(' · ');
  }
  function helper(row){
    return row?`<span class="mini">${img(row.id)}<span>${esc(full(row.id))}${owned(row.id)?'':'<small>Гипотетический участник</small>'}</span></span>`:'<span class="meta">Свободная ячейка</span>';
  }
  function flatBonus(rows,stat){
    return rows.reduce((sum,row)=>{
      if(!row)return sum;
      const fate=row.fate;
      const flat=fate?.unit==='points'&&fate.stat===stat&&!fate.conditions?.length&&Number.isFinite(fate.amount)?fate.amount:0;
      return sum+row.transfer[stat]+flat;
    },0);
  }
  function statDeltas(before,after){
    return `<div class="import-deltas">${associationStats.map(k=>{
      const delta=flatBonus(after,k)-flatBonus(before,k);
      return `<span>${linkStatNames[k]} <b>${signed(delta)}</b></span>`;
    }).join('')}</div>`;
  }
  function teamCard(r){
    const {team,key,before,after}=r;
    const effects=team.map((host,i)=>{
      const left=linkEffects(host,before.rows[i]),right=linkEffects(host,after.rows[i]);
      if(left===right)return '';
      return `<div class="effect"><b>${esc(full(host))}</b><p>Было · ${esc(left||(before.rows[i]?'Обычное объединение':'Свободная ячейка'))}</p><p>Стало · ${esc(right||(after.rows[i]?'Обычное объединение':'Свободная ячейка'))}</p></div>`;
    }).join('');
    const oldLabel=r.auto?'До импорта':r.applied?'До замены':'Сейчас';
    const newLabel=r.auto?'После импорта':r.applied?'Теперь':'Предложено';
    const rows=r.slots.map(i=>`<div class="import-swap"><strong>${esc(slotName(i,r.mode))} · ${esc(full(team[i]))}</strong>
      <div class="import-pair"><div><small>${oldLabel}</small>${helper(before.rows[i])}</div><span aria-hidden="true">→</span><div><small>${newLabel}</small>${helper(after.rows[i])}</div></div>
      ${r.slots.length>1?statDeltas([before.rows[i]],[after.rows[i]]):''}
      ${!r.applied&&r.singles.has(i)?btn('importLinkApply:'+key+':'+i,'Применить только здесь · '+points(r.singles.get(i).delta),'linkbtn'):''}</div>`).join('');
    const assumed=[...before.rows,...after.rows].some(row=>row?.approximate);
    const showEffects=effects&&associationStats.every(k=>flatBonus(after.rows,k)<=flatBonus(before.rows,k));
    const action=r.auto?'Закрепить эти объединения':r.slots.length>1?'Применить все замены в составе':before.ids[r.slots[0]]?'Применить замену':'Заполнить ячейку';
    return `<article class="import-team" data-import-team="${key}"><div class="spread"><h4>${esc(teamLabel(key))}</h4><b class="import-gain">${points(r.gain)}</b></div>
      <p class="meta">${esc(simGoals[r.goal].name)} · ${r.auto?'Автоподбор уже обновил ячейки':'Выбранные вручную ячейки'}</p>${rows}
      <small>По составу · передача характеристик и фиксированные бонусы связей</small>${statDeltas(before.rows,after.rows)}
      <p class="meta">Оценка объединений · ${score(total(before))} → ${score(total(after))}${assumed?' · при неполных данных используются справочные характеристики и допущения по рангу':''}.</p>
      ${effects?`<details class="details" ${showEffects?'open':''}><summary>Изменения особых связей и эффектов</summary>${effects}</details>`:''}
      ${r.applied?`<p class="import-applied" role="status">✓ ${r.auto?'Объединения закреплены':r.slots.length>1?'Замены применены':'Замена применена'}</p>`:btn('importLinkApply:'+key,action,r.auto?'btn':'primary')}</article>`;
  }
  function stamp(key){
    const build=getTeam(key);
    return JSON.stringify([build,build&&modeFor(key,build),state.simGoal,simPool(),state.owned,associationBuildVersion(),revisionToken]);
  }
  function reportStamp(){
    return JSON.stringify([teamKeys().map(key=>{
      const build=getTeam(key);
      return [key,build.team,build.links,build.associationGoal,modeFor(key,build),teamLabel(key)];
    }),state.simGoal,simPool(),state.owned,associationBuildVersion(),revisionToken]);
  }
  function scan(){
    const rows=[];
    let teams=0;
    for(const key of teamKeys()){
      if(!getTeam(key).team.some(Boolean))continue;
      teams++;
      const signature=stamp(key),saved=report.rows.find(row=>row.key===key&&row.signature===signature);
      const row=saved||recommend(key,report.before?.get(key));
      if(row){row.signature=signature;rows.push(row);}
    }
    report.rows=rows.sort((a,b)=>Number(a.auto)-Number(b.auto)||b.gain-a.gain);
    report.teams=teams;
    report.signature=reportStamp();
  }
  function draw(){
    const root=section();
    if(!root||!report)return;
    const {rows,teams}=report;
    const pool=new Set(simPool()),missing=report.changed.filter(id=>!pool.has(id));
    const empty=!teams?'На стенде пока нет составов с героями.':!pool.size?'Выбранный пул пуст.':'Для текущих героев на поле и в запасе модель не нашла более выгодных помощников.';
    const fieldIds=(report.changed.length?report.changed:state.owned).filter(owned);
    if(!fieldIds.includes(report.fieldHero))report.fieldHero=fieldIds[0];
    const trial=fieldIds.length?`<section class="tile mt"><h4>Проверить героя на поле</h4>
      <div class="grid2"><label class="field">Герой ${select('importFieldHero',Object.fromEntries(fieldIds.map(id=>[id,full(id)])),report.fieldHero)}</label>
      <label class="field">Цель подбора ${select('importFieldGoal',simGoalsView,report.fieldGoal)}</label></div>
      ${btn('importFieldRun',pool.has(report.fieldHero)?'Подобрать состав с героем на поле':'Добавить героя в выбранный пул и подобрать состав','primary')}</section>`:'';
    root.innerHTML=`<div class="bar"><h3>Объединения после импорта</h3>${report.inline?btn('importLinkHide','Скрыть','linkbtn'):''}</div>
      ${report.message?`<p class="note" role="status">${esc(report.message)}</p>`:''}
      ${teams?`<p class="meta">Проверено составов · ${teams}. Здесь сравниваются помощники в ячейках объединения. Перестановки на поле и в запасе проверяет подбор команды.</p>`:''}
      ${missing.length?`<details class="details"><summary>Вне выбранного пула · ${missing.length}</summary><p>${esc(missing.map(full).join(' · '))}</p>${btn('simEdit','Выбрать пул')}</details>`:''}
      ${rows.map(teamCard).join('')||`<p>${empty}</p>`}${trial}`;
  }
  function mountInline(){
    $('#modal #importLinkReport')?.remove();
    $('#view').insertAdjacentHTML('beforebegin','<section id="importLinkInline" class="panel"><div id="importLinkReport"></div></section>');
  }
  function show(before,changed=[],inline=false){
    document.getElementById('importLinkInline')?.remove();
    if(inline)mountInline();
    report={before,changed:changed.map(Number),rows:[],inline,page:state.page,message:'',fieldGoal:simGoal(state.simGoal||state.mode)};
    scan();draw();
    if(inline)section()?.scrollIntoView({block:'start'});
  }
  function hide(){document.getElementById('importLinkInline')?.remove();report=null;}
  function rendered(){
    if(!report)return;
    if(state.page!==report.page){hide();return;}
    if(!report.inline){
      if($('#dialog').open&&$('#modal #importLinkReport'))return;
      report.inline=true;mountInline();scan();draw();return;
    }
    if(section()&&report.signature!==reportStamp()){scan();draw();}
  }
  actions.importLinkHide=hide;
  changes.importFieldHero=value=>{if(report&&owned(+value)){report.fieldHero=+value;draw();}};
  changes.importFieldGoal=value=>{if(report&&Object.hasOwn(simGoals,value))report.fieldGoal=value;};
  actions.importFieldRun=()=>{
    if(!report||!section()||!owned(report.fieldHero))return;
    const id=report.fieldHero,next={...state,page:'sim',simGoal:report.fieldGoal,simPin:id,simPosition:'main'};
    if(!simPool().includes(id))next.simPool=[...simPool(),id];
    if(!persist(next))return;
    state=next;hide();dismiss();actions.simRun();
  };
  document.getElementById('dialog').addEventListener('close',()=>{if(!$('#dialog').open)rendered();});
  actions.importLinkApply=(key,slot)=>{
    if(!section()||!report)return;
    const row=report.rows.find(r=>r.key===key);
    if(!row||row.applied)return;
    try{
      const stored=localStorage.getItem(storageKey);
      if(stored!==lastStoredProfile){
        const latest=JSON.parse(stored);
        if(!latest||!validState(latest)){report.message='Сохранённый профиль изменился. Открой сайт заново для проверки.';draw();return;}
        state=latest;lastStoredProfile=stored;invalidateLinkProfiles();
        report.before=null;report.rows=[];report.message='Профиль обновлён в другой вкладке. Проверь новый расчёт.';scan();render();draw();return;
      }
    }catch{report.message='Не удалось прочитать сохранённый профиль. Попробуй ещё раз.';draw();return;}
    if(row.signature!==stamp(key)){
      report.message='Данные изменились. Проверь обновлённый расчёт.';scan();draw();return;
    }
    const plan=slot===undefined?row.after:row.singles.get(Number(slot)),build=getTeam(key),pool=simPool();
    if(!plan||plan.ids.some((id,i)=>id&&(!pool.includes(id)||!linkLegal(build.team,plan.ids,i,id))))return;
    const next={...state};
    if(extraKey(key))next.extraTeams={...state.extraTeams};
    storeTeam(key,{...build,links:(plan.links||plan.ids).slice()},next);
    if(!persist(next)){report.message='Не удалось сохранить замену. Проверь хранилище браузера и попробуй ещё раз.';draw();return;}
    state=next;benchLinkCache.clear();report.message='';
    if(slot===undefined){row.applied=true;row.signature=stamp(key);}
    else report.message='Ячейка изменена. Остальные предложения пересчитаны.';
    scan();render();draw();
  };
  return {capture,show,rendered};
})();
