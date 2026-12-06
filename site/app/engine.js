const RU=window.GC_RU, choices=window.GC_CHOICES, heroes=window.GC_CARDS, rules=window.GC_RULES;
rules.push({owner:'gow',label:'Базовые характеристики',groups:['sins','fourKnights'],kind:'per',amount:7,recipients:'matching',positions:'any',target:'Семь Смертных Грехов и Четыре Рыцаря Апокалипсиса',note:'Особый помощник. За каждого подходящего участника на поле. Навык действует из запаса.',source:'https://7dshub.com/hero/329602'});
const H=k=>RU[k]?.id, card=id=>heroes[id];
const separateTitle=h=>h?.title&&h.name!==h.title&&!h.name.startsWith(h.title+' ')?h.title:'';
const full=id=>card(id)?[separateTitle(card(id)),card(id).name].filter(Boolean).join(' '):'Свободно';
const ruleOwner=r=>r.ownerId||H(r.owner);
const modes={story:'Сюжет',farm:'Фарм этапов',pvp:'PvP без экипировки',elite:'PvP с экипировкой',beast:'Босс · 4 героя на поле',raid:'Босс · 3 героя на поле и запас'};
const races={1:'demon',2:'giant',3:'human',4:'fairy',5:'goddess',6:'unknown'};
const modeSize=m=>m==='beast'?4:3;
const tags=id=>{const h=card(id);if(!h)return [];return [races[h.kind],races[h.subKind],({1:'strength',2:'hpAttr',3:'speed'}[h.attribute]),...(h.jobs||[]).map(x=>({4:'ragnarok',6:'sins',8:'fourKnights'}[x]))].filter(Boolean)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scene=(mode,team)=>team.slice(0,modeSize(mode)).filter(Boolean);
function effects(team,mode){
 const front=scene(mode,team),result=[];
 for(const rule of rules){
  const owner=ruleOwner(rule),index=team.indexOf(owner),main=front.includes(owner);
  if((!rule.ownerId&&card(owner)?.ruleOutdated)||index<0||(!main&&rule.positions!=='any')||(rule.modes&&!rule.modes.includes(mode)))continue;
  const matches=front.filter(id=>rule.groups.some(tag=>tags(id).includes(tag)));
  if(rule.kind==='all'&&(matches.length!==front.length||front.length!==modeSize(mode)))continue;
  const recipients=rule.recipients==='owner'?[owner]:matches;
  if(!recipients.length)continue;
  const perUnit=rule.amountByUlt?.[(state.linkBuild?.[owner]?.ult||1)-1]??rule.amount;
  const raw=rule.kind==='per'?perUnit*matches.length:perUnit;
  const amount=rule.cap===undefined?raw:Math.min(raw,rule.cap);
  if(amount)result.push({key:owner+'|'+rule.label,owner,rule,amount,recipients});
 }
 return result;
}
function compare(a,b,mode){
 const aa=effects(a,mode),bb=effects(b,mode),rows=[];
 for(const key of new Set([...aa,...bb].map(x=>x.key))){
  const old=aa.find(x=>x.key===key),now=bb.find(x=>x.key===key);
  for(const id of new Set([...(old?.recipients||[]),...(now?.recipients||[])])){
   const before=old?.recipients.includes(id)?old.amount:0,after=now?.recipients.includes(id)?now.amount:0;
   if(before!==after)rows.push({id,before,after,rule:(now||old).rule,owner:(now||old).owner});
  }
 }
 return rows;
}
const partyFamilies=id=>(card(id)?.group||String(id)).split(/ (?:&|и) /);
function conflict(team){
 const used=new Set();for(const id of team.filter(Boolean)){for(const group of partyFamilies(id)){
  if(used.has(group))return group;used.add(group);
 }}return '';
}
function trySlot(team,index,id){
 const next=team.slice(),prev=next.indexOf(id);
 if(id&&prev>=0)next[prev]=next[index];
 next[index]=id;return {next,reason:conflict(next)};
}
const guideSource='https://stashgg.com/7ds-grand-cross/teams/';
const presets=[
 {id:'rag',name:'Сурт · состав со Скульд',mode:'beast',slots:()=>[330401,H('skuld'),313305,314706],text:'Скульд занимает вторую позицию на поле. При подборе замены проверь, сохраняется ли усиление великанов и участников Ragnarok. Версия и развитие Фрейра в гайде также имеют значение.',type:'Гайд · ноябрь 2026',source:guideSource},
 {id:'loki',name:'Эйктюрнир · 4-й этаж',mode:'beast',slots:()=>[H('loki'),315404,325201,314702],text:'Локи находится на поле вместе с союзниками, подходящими под его пассивный навык. Все четыре участника выходят в бой.',type:'Гайд · ноябрь 2026',source:guideSource}
];
const gearPacks={none:{label:'Без модели комплекта',bonus:{}},atk:{label:'Атака + оборона',bonus:{'Атака':20,'Оборона':20}},hp:{label:'ОЗ + оборона',bonus:{'ОЗ':20,'Оборона':20}},crit:{label:'Атака + смертельный урон',bonus:{'Атака':20,'Смертельный урон':20}}};
Object.assign(gearPacks.atk,{label:'Натиск ×4 + Железная Стена ×2',description:'Полный набор даёт +20% к атаке и +20% к обороне.'});
Object.assign(gearPacks.hp,{label:'Жизнь ×4 + Железная Стена ×2',description:'Полный набор даёт +20% к ОЗ и +20% к обороне.'});
Object.assign(gearPacks.crit,{label:'Натиск ×4 + Преобразование ×2',description:'Полный набор даёт +20% к атаке и +20% к смертельному урону.'});
function gearDiff(a,b,mode){
 if(mode==='pvp')return [];const rows=[];
 for(const id of new Set([...a.team,...b.team].filter(Boolean))){
  const left=a.team.includes(id)?gearPacks[a.gear[id]]?.bonus||{}:{};
  const right=b.team.includes(id)?gearPacks[b.gear[id]]?.bonus||{}:{};
  for(const name of new Set([...Object.keys(left),...Object.keys(right)])){
   const before=left[name]||0,after=right[name]||0;
   if(before!==after)rows.push({id,name,before,after});
  }
 }
 return rows;
}
function fresh(){
 const starter=null;
 const team=starter?starter.team:[null,null,null,null];
 return {v:1,page:starter?'bench':'roster',side:'B',mode:'story',A:{team:team.slice(),gear:{}},B:{team:team.slice(),gear:{}},owned:starter?starter.owned.slice():[],resolved:{},route:'clear',runs:[],levels:{...(starter?.levels||{})},stage:''};
}
