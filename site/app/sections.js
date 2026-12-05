const pendingLabels={};
const guides=[
 ['clear','Главы проходятся уверенно','Продолжай сюжет','Переходи к следующему основному заданию. Когда в бою требуется конкретный герой, проверь условия этапа и доступного героя друга.','Возвращайся к усилению, когда конкретный бой перестанет проходиться.'],
 ['survive','Герой погибает до своего хода','Сначала проверь выживаемость','По итогам неудачного боя найди героя, который погибает первым. Переставь доступный комплект на ОЗ и оборону на него. Проверь, сохраняются ли пассивные навыки поддержки.','Повтори тот же бой. Если герой переживает опасный ход, продолжай сюжет.'],
 ['damage','Команда выживает, но не добивает','Усиль того, кто наносит урон','Посмотри, от какой характеристики зависит основное умение. Для урона от атаки сравни комплект на атаку со своей текущей сборкой. Если урон зависит от другой характеристики, следуй описанию умения.','Сравни число ходов до одной и той же фазы. При стабильном прохождении возвращайся к основной главе.'],
 ['gear','Не хватает предмета для комплекта','Добери конкретную вещь','Выбери недостающую деталь в списке заданий ниже. Проверь, открыто ли повторяемое задание, и возьми его до начала боёв.','Останови фарм, когда получишь награду задания и активируешь комплект.'],
 ['level','Не хватает опыта или материалов','Сходи за материалом одного улучшения','Открой усиление выбранного героя и проверь недостающий материал. Для опыта и гримуаров используй доступное подземелье в Форт Солгалес. Для другого материала нажми на его значок в окне улучшения и открой указанный источник.','Собери недостающее количество, улучши одного героя и повтори этап до следующей траты.']
];
const gearQuests=[
 [1,'Натиск — Кольцо','Настойчивая попытка (высокая сложность)','Охота на волков','Фонтан Вечности',101],
 [2,'Железная Стена — Пояс','Кто хочет приключений? (высокая сложность)','Живучие жуки','Гнездо королевы насекомых',201],
 [3,'Жизнь — Пояс','Чтобы стать сильнее (высокая сложность)','Крики','Лес Криков',301]
];
presets.splice(3,0,{id:'demons',name:'PvP · демоны с Чандлером',mode:'elite',type:'Гайд · GameWith',source:'https://gamewith.jp/7taizai/article/show/564118',slots:()=>[H('nemesis'),327601,H('tristan'),H('chandler')],text:'Чандлер усиливает участвующих в бою демонов из запаса. Проверяй состав против соперников своего ранга. Комплект из гайда для Чандлера — 4 «Жизнь» и 2 «Железная Стена».'});
presets.push({id:'sinstournament',name:'PvP · Семь Смертных Грехов',mode:'elite',type:'GameWith · 03.12.2026',source:'https://gamewith.jp/7taizai/article/show/156219',slots:()=>[H('nemesis'),H('duo'),329002,311403],text:'Опубликованный состав использует дуэт в MAIN и версию «Перехват» в SUB. В том же гайде среди альтернатив указан [Легендарный Грешник] Отшельник Гаутер. Его можно примерить из своей коллекции.'});
function builds(){
 const list=presets.filter(p=>buildFilter==='all'||(buildFilter==='source'?p.source:!p.source));
 const count=p=>p.slots().filter(owned).length;
 return `<section class="panel"><div class="bar"><h2>Сборки из моего пула</h2><label>Источник ${select('buildFilter',{all:'Все варианты',source:'Опубликованные гайды',self:'Мой справочник'},buildFilter)}</label></div><p class="sub">Сначала составы с большим числом совпадений. В опубликованных гайдах указаны позиции и дата проверки. Частота использования на Global неизвестна.</p></section><div class="grid2">${list.sort((a,b)=>count(b)-count(a)).map(p=>`<section class="panel"><div class="spread"><span class="over">${esc(modes[p.mode])}</span><span class="badge gold">Есть ${count(p)} из ${p.slots().filter(Boolean).length}</span></div><h2 class="mt">${esc(p.name)}</h2><p class="sub">${esc(p.text)}</p><ol class="poslist">${p.slots().map((id,i)=>`<li><b>${slotName(i,p.mode)}</b> · ${esc(full(id))} ${id&&!owned(id)?'<span class="badge">Нет в коллекции</span>':''}</li>`).join('')}</ol><div class="controls">${btn('preset:'+p.id,'Примерить в B','primary')}${p.source?link(p.source,p.type+' · сверено 05.12.2026'):`<span class="meta">${p.type}</span>`}</div></section>`).join('')}</div>`;
}
changes.buildFilter=v=>{buildFilter=v;render()};
actions.preset=id=>{const p=presets.find(x=>x.id===id);if(!p)return;
 modal('Примерить в состав B?',`<p>${esc(p.name)}. Доступные герои займут позиции из шаблона. Недостающие позиции останутся свободными. Для сравнения обеих сборок будет выбран режим «${esc(modes[p.mode])}».</p><div class="controls mt">${btn('applyPreset:'+id,'Примерить','primary')}${btn('close','Отмена')}</div>`)};
actions.applyPreset=id=>{const p=presets.find(x=>x.id===id);state.B={team:p.slots().map(x=>owned(x)?x:null),gear:{}};if(p.id==='demons'&&owned(H('chandler')))state.B.gear[H('chandler')]='hp';state.mode=p.mode;state.side='B';dismiss();navigate('bench')};
function roster(){
 const resolution=Object.keys(choices).length?`<section class="panel"><div class="bar"><h2>Сверить версию</h2></div><p class="sub">Выбери точный титул и иконку для записи из личного справочника.</p><div class="library mt">${Object.entries(choices).map(([k,arr])=>btn('resolve:'+k,pendingLabels[k]+' · '+(state.resolved[k]?'выбрано':arr.length+' верс.'))).join('')}</div></section>`:'';
 return collectionMain()+resolution+`<section class="panel"><div class="bar"><h2>Перенос профиля</h2><div class="controls">${btn('export','Скачать копию')}${btn('import','Загрузить копию')}</div></div><p class="sub">Коллекция, составы и журнал сохраняются в этом браузере. Чтобы перенести их на сайт или другое устройство, скачай и загрузи копию.</p><input type="file" id="importfile" accept=".json,application/json" hidden></section>`;
}
function positionAdvice(id,team){
 const options=[0,1,2,3].map(i=>{
  const t=trySlot(team,i,id);
  if(t.reason)return null;
  const delta=compare(team,t.next,state.mode);
  const hits=effects(t.next,state.mode).filter(e=>e.owner===id).reduce((n,e)=>n+e.recipients.length,0);
  return {i,hits,lost:delta.filter(x=>x.after<x.before).length,gained:delta.filter(x=>x.after>x.before).length,unused:!team[i]};
 }).filter(Boolean);
 if(!options.length)return 'Для этого героя сначала освободи позицию конфликтующей версии.';
 const profile=card(id),eligible=options.filter(o=>o.i<modeSize(state.mode)||profile.conditions.includes(2));
 if(!eligible.length)return 'Сначала освободи место на поле, чтобы задействовать пассивный навык героя.';
 eligible.sort((a,b)=>b.hits-a.hits||a.lost-b.lost||b.gained-a.gained||Number(b.unused)-Number(a.unused)||Number(b.i===3&&modeSize(state.mode)===3&&profile.conditions.includes(2))-Number(a.i===3&&modeSize(state.mode)===3&&profile.conditions.includes(2))||a.i-b.i);
 const best=eligible[0];
 if(!best.hits&&!best.gained&&!best.lost)return slotRole(id)+' Выбери позицию по роли и механике этапа.';
 return 'Попробуй '+slotName(best.i)+'. В этой позиции герой даёт стартовых бонусов по получателям — '+best.hits+'. Ослаблено или потеряно при перестановке — '+best.lost+'.';
}
actions.hero=id=>{
 id=+id;const h=card(id),on=owned(id),source='https://7dshub.com/hero/'+id,matching=presets.filter(p=>p.slots().includes(id)),team=active().team;
 modal(h.name,`<div class="hero-id">${img(id)}<div><b>${esc(separateTitle(h))}</b><p class="sub">${on?'Есть в коллекции':'Нет в коллекции'}${state.levels[id]?' · уровень '+state.levels[id]:''}</p></div></div>
 <div class="controls mt">${linkProfileButton(id)}</div><div class="tile"><h3>${esc(h.passive||'Пассивный навык')}</h3><p class="sub">${esc(h.short)}</p><p class="sub">${slotRole(id)}</p>${link(source,'Открыть карточку героя')}</div>
 ${on?`<h3 class="mt">Куда поставить в составе ${esc(teamLabel(state.side))}</h3><p class="note">${esc(positionAdvice(id,team))}</p><p class="sub">Режим «${modes[state.mode]}». Числа отражают изменения рассчитанных эффектов по получателям.</p><div class="library mt">${[0,1,2,3].map(i=>{
 const t=trySlot(team,i,id),d=t.reason?[]:compare(team,t.next,state.mode),up=d.filter(r=>r.after>r.before).length,down=d.filter(r=>r.after<r.before).length;
 const why=t.reason?'Конфликт · '+t.reason:(team[i]===id?'Уже на этой позиции':(i>=modeSize(state.mode)&&h.conditions.includes(1)?'Навык ждёт выхода на поле':`Получено или усилено ${up} · потеряно ${down}`));
 return `<button class="item" data-act="heroPlace:${i}:${id}" ${t.reason?'disabled':''}><span><b>${slotName(i)}</b><br><span class="meta">${esc(why)}</span></span></button>`;}).join('')}</div>`:''}
 ${matching.length?`<h3 class="mt">Позиции в сборках</h3>${matching.map(p=>`<p class="sub">${esc(p.name)} · <b>${slotName(p.slots().indexOf(id),p.mode)}</b> · ${p.source?link(p.source,'Гайд'):esc(p.type)}</p>`).join('')}`:''}
 <div class="line"></div><div class="spread">${btn('own:'+id,on?'Убрать из коллекции':'Добавить в мою коллекцию',on?'btn':'primary')}${on?`<label>Уровень <input data-change="level:${id}" type="number" min="1" max="100" placeholder="—" value="${esc(state.levels[id]||'')}" style="width:82px"></label>`:''}</div>`);
};
actions.heroPlace=(i,id)=>{actions.place(i,id);navigate('bench')};
changes.level=(v,id)=>{if(v===''||(+v>=1&&+v<=100&&Number.isInteger(+v))){if(v)state.levels[id]=+v;else delete state.levels[id];persist();render()}else{notify('Введи целый уровень от 1 до 100.');actions.hero(id)}};
function guide(){
 const g=guides.find(x=>x[0]===state.route)||guides[0],team=scene(state.mode,active().team);
 const fit=state.gearHero&&active().team.includes(state.gearHero)?state.gearHero:team[0]||active().team.find(Boolean),isCh=fit===H('chandler');
 const isEsc=fit===H('esc'),kind=state.route==='survive'||isCh?'hp':(isEsc?'crit':'atk'),gear=gearPacks[kind];
 return `<div class="layout"><div><section class="panel"><div class="bar"><h2>Сюжет или подземелье?</h2></div><label class="field">Моя ситуация ${select('route',Object.fromEntries(guides.map(x=>[x[0],x[1]])),state.route)}</label><div class="guidehead mt"><h2>${esc(g[2])}</h2><p class="sub">${esc(g[3])}</p></div><div class="tile mt"><b>Когда остановиться</b><p class="sub">${esc(g[4])}</p></div><div class="mt">${link('https://guide.netmarble.com/nanagb/3650','Netmarble · подземелья')} · ${link('https://guide.netmarble.com/nanagb/3594','Условия сюжетных боёв')}</div></section>
 <section class="panel"><h2>Где взять экипировку</h2><details class="details"><summary>Что можно забрать, продолжая сюжет</summary><ul class="list"><li>[Эпизод 6] Восстановление мира · Натиск — Ожерелье</li><li>[Эпизод 14] Бей по больному · Железная Стена — Пояс</li><li>[Эпизод 22] Неожиданная битва · Жизнь — Браслет</li></ul><p class="meta">Разовые награды. Если ты близко к этому эпизоду, пройди его перед фармом.</p></details><p class="sub">Это награды повторяемых заданий на высокой сложности. Проверь доступность задания в своей деревне.</p>${gearQuests.map(([chapter,item,quest,battle,area,code])=>`<div class="effect"><div class="mini"><img alt="" src="${window.GC_ITEMS[{1:801405,2:807305,3:802305}[chapter]]}"><div><span class="over">Глава ${chapter}</span><h3>${esc(item)}</h3></div></div><p class="sub">Возьми «${esc(quest)}». Пройди «${esc(battle)}» в локации «${esc(area)}» по условиям задания.</p>${link('https://7dshub.com/api/story/'+code+'?v=5124&lang=ru','Награды главы')}</div>`).join('')}</section></div>
 <div><section class="panel"><div class="bar"><h2>Что надеть</h2><span class="badge">Состав ${esc(teamLabel(state.side))}</span></div>${fit?`<label class="field">Герой ${select('guidehero',Object.fromEntries(active().team.filter(Boolean).map(id=>[id,full(id)])),fit)}</label><h3 class="mt">${esc(gear.label)}</h3><p class="sub">${isCh?'Для Чандлера в запасе гайд предлагает ОЗ и оборону.':kind==='hp'?'Гипотеза для героя, который погибает первым. Перенеси готовые предметы и проверь тот же этап.':isEsc?'Для этой версии Эсканора гайд предлагает комплект на атаку и смертельный урон. На выбранном этапе сравни время зачистки с защитным вариантом.':'Пробный набор для героя с умением от атаки. Проверь множитель на карточке перед улучшением.'}</p><p class="sub">${esc(gear.description||'')}</p><div class="controls mt">${state.mode==='pvp'?'<span class="meta">В этом режиме бонус комплекта выключен.</span>':btn('dress:'+fit+':'+kind,'Примерить на стенде','primary')}${link(isCh?'https://gamewith.jp/7taizai/article/show/564118':isEsc?'https://gamewith.jp/7taizai/article/show/376362':'https://7dshub.com/hero/'+fit,(isCh||isEsc)?'Гайд':'Карточка')}</div>`:'<p class="sub">Сначала добавь героя на стенде.</p>'}</section>
 <section class="panel"><h2>Следующая прокачка</h2>${fit?`<p class="sub"><b>${esc(full(fit))}</b>${state.levels[fit]?' · уровень '+state.levels[fit]:''}</p>`:''}<p class="sub">${state.route==='clear'?'Сохрани материалы для следующего препятствия. Сейчас ближайшая цель — открыть следующий сюжетный этап.':state.route==='level'?'Посмотри стоимость следующего уровня выбранного героя. Приоритет получает участник основы, чьё улучшение помогает пройти текущий этап.':state.route==='gear'?'Заверши одно задание на недостающую деталь. После получения набора сравни результат до дальнейшего улучшения вещей.':'Проверь перестановку и готовую экипировку. Сравни одно и то же препятствие в журнале, затем вкладывай материалы в героя, от которого зависит результат.'}</p><div class="mt">${btn('nav:journal','Проверить в бою','linkbtn')}</div></section></div></div>`;
}
changes.route=v=>{state.route=v;persist();render()};changes.guidehero=v=>{state.gearHero=+v;persist();render()};
actions.dress=(id,k)=>{if(!active().team.includes(+id)||!gearPacks[k]||state.mode==='pvp')return;active().gear[id]=k;persist();navigate('bench');notify('Комплект добавлен · '+teamLabel(state.side))};
