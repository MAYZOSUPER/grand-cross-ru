// The same team restrictions and score apply to manual picks and automatic assignments.
const associationSources={
  formation:'https://gamewith.jp/7taizai/article/show/152607',
  grace:'https://7taizai.netmarble.jp/notice/view/11284/',
  unity:'https://7taizai.netmarble.jp/notice/view/13141/',
  duplicateEffects:'https://www.reddit.com/r/SDSGrandCross/comments/1sog0fh/rsdsgrandcross_basic_questions_advice_and_general/'
};
const associationStats=['atk','def','hp'];
const associationCache=new Map();
let associationVersion='';
function associationBuildVersion(){
  return [window.GC_CATALOG_META?.version||'',JSON.stringify(state.linkBuild||{})].join('|');
}
function associationIsSame(a,b){
  if(a.id===b.id||a.heroId&&a.heroId===b.heroId)return true;
  // Category distinguishes (for example) Holy Knight Jericho from Guardian Jericho.
  // It also handles localized names with spelling variations.
  if(a.categoryGroupId&&b.categoryGroupId)return a.categoryGroupId===b.categoryGroupId;
  return String(a.name).toLowerCase()===String(b.name).toLowerCase();
}
function linkLegal(team,ids,slot,candidateId){
  if(!Number.isInteger(slot)||slot<0||slot>=4)return false;
  if(!candidateId)return true;
  const donor=card(+candidateId);
  if(!donor||!card(team?.[slot]))return false;
  return ![...team,...(ids||[]).filter((_,i)=>i!==slot)].some(id=>card(id)&&associationIsSame(card(id),donor));
}
function associationMode(goal){
  if(typeof bossCatalog!=='undefined'&&Object.hasOwn(bossCatalog,goal))return bossCatalog[goal].bench;
  if(['beast','surtr','eikthyrnir'].includes(goal))return 'beast';
  return ['pvp','elite','farm','raid'].includes(goal)?goal:'story';
}
function associationWeights(host,mode,slot){
  const attack=(host.skills||[]).some(s=>s.rank===1&&s.slot!=='ULT'&&s.roles?.includes('damage'));
  const tank=(host.skills||[]).some(s=>s.rank===1&&s.slot!=='ULT'&&s.roles?.includes('stance'));
  const pvp=mode==='elite'||mode==='pvp';
  return {atk:(mode==='farm'?1.9:mode==='beast'?1.35:1.15)*(attack?1:0.6),
    def:tank?1.35:mode==='farm'?0.45:0.8,hp:pvp?1.45:mode==='farm'?0.55:1,
    slot:slot===3&&mode!=='beast'?(pvp?0.55:0.35):1,pvp};
}
function associationFateScore(fate,w){
  if(!fate||!Number.isFinite(fate.amount))return 0;
  const {stat,amount}=fate;
  if(fate.unit==='points')return amount*({atk:w.atk/350,def:w.def/300,hp:w.hp/4000}[stat]||0);
  if(fate.unit!=='%')return 0;
  if(['critPer','critAtkPer','fixedAtkPer'].includes(stat))return w.atk*amount/16;
  if(['critDefPer','critResPer','fixedDefPer'].includes(stat))return w.def*amount/16;
  if(['hpStealPer','hpRecoveryPer','hpRegenPer'].includes(stat))return w.hp*amount/22;
  return 0;
}
function associationEffectKey(effect,type){
  // Different Tarmiels and even Mael / Escanor can share the same Grace name.
  return type==='grace'?'grace:'+effect.name:'unity:'+effect.id;
}
function associationEffect(host,donor,ult,w){
  const type=donor.grace?'grace':donor.unity?'unity':'';
  if(!type)return null;
  const e=donor[type],text=e.text||'',key=associationEffectKey(e,type);
  if(host[type])return {key,points:0,note:e.name+' · у получателя уже есть '+(type==='grace'?'собственная Милость.':'собственное Единство.')};
  if(type==='unity'){
    if(!Array.isArray(e.recipientGroups))return {key,points:0,note:e.name+' · назначение эффекта требует проверки в карточке.'};
    if(e.recipientGroups.length&&!e.recipientGroups.some(group=>tags(host.id).includes(group)))
      return {key,points:0,note:e.name+' · получатель не подходит под условия.'};
    const level=e.levels?.find(row=>+row.rank===ult);
    if(!level||level.unit!=='%'||!Number.isFinite(level.amount))return {key,points:0,note:e.name+' · коэффициент этого ранга не подтверждён.'};
    const stat=({attackRelated:['связанные с атакой характеристики',w.atk/5],
      critDefPer:['оборона от критического удара',w.def/18],critResPer:['сопротивление критическому удару',w.def/18],
      hpRelated:['связанные с ОЗ характеристики',w.hp/7]})[e.scaledStat];
    if(!stat)return {key,points:0,note:e.name+' · условия нужно проверить в карточке.'};
    const penalty=e.fixedModifiers?.find(m=>m.stat==='defenseRelated'&&m.unit==='%')?.amount||0;
    const extra=penalty?', связанные с обороной характеристики '+(penalty>0?'+':'')+penalty+'%':'';
    const points=level.amount*stat[1]+w.def*penalty/5;
    return {key,points,note:e.name+' · '+stat[0]+' +'+level.amount+'%'+extra+'.',source:e.levelSource||donor.source};
  }
  // Conditional Graces add a suitability signal, never guaranteed healing or attack.
  const rules={
    700340:[/урон на (\d+)%/i,m=>w.atk*m[1]/6],
    700557:[/оборону от критического удара на (\d+)%/i,m=>(w.hp+w.def)*m[1]/12],
    700288:[/восстанавливает (\d+)% от полученного урона/i,m=>w.hp*m[1]/12],
    700197:[/равное (\d+)% от обороны/i,m=>w.def*m[1]/90],
    700198:[/игнорирует (\d+)% обороны/i,m=>w.atk*m[1]/30],
    700195:[/окаменения, заморозки и оглушения/i,()=>w.pvp?1.5:0.35],
    700252:[/атаку героя на (\d+)% за/i,m=>w.atk*m[1]/4],
    700274:[/критический удар на (\d+)%/i,m=>w.pvp?w.def*m[1]/3:w.def*m[1]/7]
  };
  const rule=rules[e.id],match=rule&&text.match(rule[0]);
  return {key,points:match?rule[1](match):0,note:e.name+' · '+text.replace(/\s+/g,' '),source:donor.source};
}
function specialBond(host,donor){
  if(!host||!donor)return null;
  const fates=host.fates||[];
  return fates.find(f=>+f.partnerId===donor.id)||fates.find(f=>donor.heroId&&+f.partnerHeroId===donor.heroId)||null;
}
function associationBaseRow(receiverId,candidateId,mode,slot){
  const host=card(receiverId),donor=card(candidateId);
  if(!host||!donor)return null;
  const build=state.linkBuild?.[candidateId]||{},validUlt=Number.isInteger(+build.ult)&&+build.ult>=1&&+build.ult<=6;
  const ult=validUlt?+build.ult:1,pct=ult+4,ung=mode==='pvp';
  const manual=build[ung?'base':'gear']||{},reference=donor[ung?'maxStats':'maxGearStats']||{};
  const w=associationWeights(host,mode,slot),transfer={},fromReference=[],missing=[];
  for(const name of associationStats){
    const actual=Number(manual[name]),ref=Number(reference[name]);
    let value=0;
    if(Number.isFinite(actual)&&actual>0)value=actual;
    else if(Number.isFinite(ref)&&ref>0){value=ref;fromReference.push(name);}
    else missing.push(name);
    transfer[name]=Math.floor((value*pct+1e-8)/100);
  }
  const fate=specialBond(host,donor);
  const coop=!!(fate?.canCoop&&host.coopSkills?.length);
  const statScore=transfer.atk*w.atk/350+transfer.def*w.def/300+transfer.hp*w.hp/4000;
  const base=(statScore+associationFateScore(fate,w)+(coop?0.65:0))*w.slot;
  const e=associationEffect(host,donor,ult,w);
  if(e)e.points*=w.slot;
  return {id:donor.id,receiverId:host.id,transfer,fate,coop,ult,rate:pct,baseScore:base,effect:e,
    approximate:!validUlt||!!(fromReference.length||missing.length),ultAssumed:!validUlt,fromReference,missing,
    source:host.source,donorSource:donor.source,mode,slot};
}
function associationNative(team){
  const used=new Set();
  for(const id of team||[]){const h=card(id);if(h)for(const type of ['grace','unity'])if(h[type])used.add(associationEffectKey(h[type],type));}
  return used;
}
function associationValue(row,used){return row.baseScore+(row.effect&&!used.has(row.effect.key)?row.effect.points:0);}
function associationExplain(row,used){
  if(!row)return null;
  const t=row.transfer,e=row.effect,blocked=e&&used.has(e.key),parts=[
    'Атака +'+t.atk+', оборона +'+t.def+', ОЗ +'+t.hp+' ('+row.rate+'%, суперприем '+row.ult+'/6'+(row.ultAssumed?' принят для расчёта':'')+').'
  ];
  if(row.fromReference.length)parts.push('Для '+row.fromReference.map(k=>({atk:'атаки',def:'обороны',hp:'ОЗ'})[k]).join(', ')+' взят максимум каталога '+(row.mode==='pvp'?'без экипировки.':'с экипировкой.'));
  const personal=associationStats.filter(k=>!row.fromReference.includes(k)&&!row.missing.includes(k));
  if(personal.length)parts.push('Из твоего профиля · '+personal.map(k=>({atk:'атака',def:'оборона',hp:'ОЗ'})[k]).join(', ')+'.');
  if(row.missing.length)parts.push('Для части характеристик нет исходных значений.');
  if(row.fate)parts.push('Узы судьбы · '+row.fate.text+'.');
  if(row.coop)parts.push('Доступна совместная атака.');
  if(e)parts.push(blocked?'Повторяющийся эффект «'+(card(row.id).grace||card(row.id).unity).name+'» дополнительных баллов не даёт.':e.note);
  return {...row,score:associationValue(row,used),reason:parts.join(' '),effectCounted:!!(e&&!blocked&&e.points)};
}
function linkRow(receiverId,candidateId,goal,slot=0,team=[receiverId],ids=[]){
  const mode=associationMode(goal),used=associationNative(team);
  for(let i=0;i<slot;i++){
    const h=card(ids[i]),owner=card(team[i]);
    if(!owner||!h)continue;
    const prior=associationBaseRow(owner.id,h.id,mode,i)?.effect;
    if(prior?.points)used.add(prior.key);
  }
  return associationExplain(associationBaseRow(+receiverId,+candidateId,mode,slot),used);
}
// For a constrained comparison, undefined allows a choice, null keeps a slot empty,
// and a numeric ID pins that exact version. Infeasible pins have no solution.
function optimLinks(team,pool,goal,pins=[],excludedPair=null){
  const normalized=Array.from({length:4},(_,i)=>Number(team?.[i])||null),mode=associationMode(goal);
  const version=associationBuildVersion();
  if(version!==associationVersion){associationCache.clear();associationVersion=version;}
  function cachedRow(host,id,slot){
    // Three identical active slots can share rows. Reserve weights are mode-specific.
    const k=host+'|'+id+'|'+mode+'|'+(slot===3&&mode!=='beast'?3:0);
    if(!associationCache.has(k)){
      if(associationCache.size>60000)associationCache.clear();
      associationCache.set(k,associationBaseRow(host,id,mode,slot));
    }
    return associationCache.get(k);
  }
  const available=[...new Set((pool||[]).map(Number))].filter(id=>card(id)&&!normalized.some(host=>card(host)&&associationIsSame(card(host),card(id))));
  if(pins.some((id,i)=>id!=null&&(!available.includes(id)||!linkLegal(normalized,pins,i,id)||excludedPair?.slot===i&&excludedPair.id===id)))return null;
  const reserved=pins.filter(Boolean).map(card);
  const free=reserved.length?available.filter(id=>!reserved.some(h=>associationIsSame(h,card(id)))):available;
  const native=associationNative(normalized),choices=normalized.map((host,i)=>{
    if(!host||pins[i]===null)return [];
    if(pins[i])return [cachedRow(host,pins[i],i)];
    const candidates=excludedPair?.slot===i?free.filter(id=>id!==excludedPair.id):free;
    return candidates.map(id=>cachedRow(host,id,i));
  });
  // Each bound ignores exclusivity, so it can only overestimate the remaining gain.
  const upper=row=>row.baseScore+Math.max(0,row.effect&&!native.has(row.effect.key)?row.effect.points:0);
  for(const list of choices)list.sort((a,b)=>upper(b)-upper(a)||a.id-b.id);
  const rest=[0,0,0,0,0];
  for(let i=3;i>=0;i--)rest[i]=rest[i+1]+(choices[i].length?Math.max(upper(choices[i][0]),0):0);
  let best=-Infinity,bestRows=[];
  const selected=[],used=new Set(native);
  function visit(i,score){
    if(i===4){if(score>best+1e-10){best=score;bestRows=selected.slice();}return;}
    if(score+rest[i]<=best+1e-10)return;
    for(const row of choices[i]){
      if(score+upper(row)+rest[i+1]<=best+1e-10)break;
      if(selected.some(prev=>prev&&associationIsSame(card(row.id),card(prev.id))))continue;
      const e=row.effect,inc=associationValue(row,used),added=e?.points&&!used.has(e.key);
      if(added)used.add(e.key);
      selected[i]=row;visit(i+1,score+inc);selected.length=i;
      if(added)used.delete(e.key);
    }
    if(!pins[i]){selected[i]=null;visit(i+1,score);selected.length=i;}
  }
  visit(0,0);
  const ids=bestRows.map(row=>row?.id||null),rows=bestRows.map((row,i)=>{
    const out=associationExplain(row?{...row,slot:i}:null,used);
    if(row?.effect?.points)used.add(row.effect.key);
    return out;
  });
  return {ids,rows,score:best};
}
