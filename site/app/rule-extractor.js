// Only complete localized ability descriptions with understood placement and mode codes are accepted.
// The external source may change prose. An unmatched description contributes no numerical effect.
function deriveStartingRules(hero) {
  if (!hero.detailVerified || !hero.passive || !Array.isArray(hero.conditions)) return [];
  const placement=hero.conditions.join(',');
  if(!['1,7','2,7','2,3'].includes(placement))return [];
  const text=(hero.passiveText || '').replace(/\s+/gu,' ').trim();
  const all=['demon','giant','human','fairy','goddess','unknown'];
  const effects=[];
  const positions=placement.startsWith('2,')?'any':'front';
  const pvpOnly=placement==='2,3';
  function add(label, amount, groups, target, recipients='matching', kind='flat'){
    const value=Number(amount);
    if(!Number.isFinite(value)||value<=0||value>100)return;
    effects.push({ownerId:hero.id,label,amount:value,groups,target,recipients,kind,positions,
      unit:'%',source:hero.source,note:hero.passive+'. '+text,...(pvpOnly?{modes:['pvp','elite']}:{})});
  }
  const labels={
    'базовые характеристики':'Базовые характеристики','связанные с ОЗ характеристики':'Характеристики, связанные с ОЗ',
    'связанные с атакой характеристики':'Характеристики, связанные с атакой',
    'связанные с обороной характеристики':'Характеристики, связанные с обороной',
    'оборону':'Оборона','уровень ОЗ':'Макс. ОЗ','ОЗ':'Макс. ОЗ'
  };
  const racesByText={'людей':['human','Люди'],'фей':['fairy','Феи'],'великанов':['giant','Великаны'],
    'демонов':['demon','Демоны'],'богинь':['goddess','Богини']};
  const attr={'скорости':['speed','Скорость'],'силы':['strength','Сила'],'здоровья':['hpAttr','ОЗ']};
  const integer='([1-9]\\d{0,2})';
  const stat='('+Object.keys(labels).join('|')+')';
  let m;
  if (placement==='2,7') {
    m=new RegExp('^Свойство (скорости|силы|здоровья)\\. Увеличивает '+stat+' союзников на '+integer+'%\\.$').exec(text);
    if(m){add(labels[m[2]],m[3],[attr[m[1]][0]],'Союзники со свойством «'+attr[m[1]][1]+'»');return effects;}
    m=new RegExp('^Увеличивает '+stat+' союзников(?:-(людей|фей|великанов|демонов|богинь))? на '+integer+'%\\.$').exec(text);
    if(m){const race=racesByText[m[2]];add(labels[m[1]],m[3],race?[race[0]]:all,race?race[1]:'Все союзники на поле');return effects;}
    m=/^Увеличивает урон, наносимый союзниками-великанами, на (\d+)%\.$/.exec(text);
    if(m){add('Наносимый урон',m[1],['giant'],'Великаны');return effects;}
    m=/^Снижает урон, получаемый союзниками неизвестных рас, на (\d+)%\.$/.exec(text);
    if(m){add('Снижение получаемого урона',m[1],['unknown'],'Союзники неизвестной расы');return effects;}
    m=/^Увеличивает связанные с атакой характеристики союзников расы богинь на (\d+)%\. Увеличивает наносимый героем урон на (\d+)% за каждого союзника расы богинь на поле боя\.$/.exec(text);
    if(m){
      add(labels['связанные с атакой характеристики'],m[1],['goddess'],'Богини');
      // The owner's personal damage multiplier matters only once the owner enters the field.
      add('Наносимый героем урон',m[2],['goddess'],hero.name,'owner','per');
      if(effects.at(-1)?.recipients==='owner')effects.at(-1).positions='front';
      return effects;
    }
    m=/^Увеличивает связанные с атакой характеристики союзников-людей, участвующих в бою, на (\d+)%\. Если союзник расы людей погибает во время хода союзника, увеличивает получаемый всеми врагами урон на (\d+)% на (\d+) хода\.$/.exec(text);
    if(m){add(labels['связанные с атакой характеристики'],m[1],['human'],'Люди');return effects;}
    m=/^Увеличивает связанные с атакой характеристики всех союзников на (\d+)% и снижает степень пронзания, шанс на критический удар и критический урон всех врагов на (\d+)%\.$/.exec(text);
    if(m){add(labels['связанные с атакой характеристики'],m[1],all,'Все союзники на поле');return effects;}
  }
  if (pvpOnly) {
    m=new RegExp('^Увеличивает '+stat+' союзников (?:в PVP на '+integer+'%|на '+integer+'% в PVP)\\.$').exec(text);
    if(m){add(labels[m[1]],m[2]||m[3],all,'Союзники на поле в PvP');return effects;}
    m=/^Увеличивает наносимый союзниками урон в PVP на (\d+)%\.$/.exec(text);
    if(m){add('Наносимый урон',m[1],all,'Союзники на поле в PvP');return effects;}
  }
  if (placement==='1,7') {
    m=/^Увеличивает макс\. ОЗ союзников на (\d+)% и наносимый ими урон на (\d+)%, если все союзники люди\. \(Активируется при вступлении в битву\)$/.exec(text);
    if(m){add('Макс. ОЗ',m[1],['human'],'Полностью человеческий состав на поле','matching','all');
      add('Наносимый урон',m[2],['human'],'Полностью человеческий состав на поле','matching','all');return effects;}
    m=/^Увеличивает все характеристики героя на (\d+)%\. Увеличивает сопротивление на (\d+)% для каждой сферы в шкале суперприема героя\. Увеличивается еще на (\d+)% при полном заполнении шкалы суперприема\.$/.exec(text);
    if(m){add('Все характеристики героя',m[1],[],hero.name,'owner','self');return effects;}
    m=/^Увеличивает урон, наносимый героем врагам, на (\d+)%\. Оставшиеся ОЗ снижаются на (\d+)% за каждое использование умения\.$/.exec(text);
    if(m){add('Наносимый героем урон',m[1],[],hero.name,'owner','self');return effects;}
  }
  return effects;
}

function syncDerivedRules() {
  const manual=rules.filter(r=>!r.derived);
  const manualOwners=new Set(manual.map(ruleOwner));
  const derived=Object.values(heroes).filter(h=>!manualOwners.has(h.id)).flatMap(deriveStartingRules);
  for(const entry of derived)entry.derived=true;
  rules.splice(0,rules.length,...manual,...derived);
}
syncDerivedRules();
