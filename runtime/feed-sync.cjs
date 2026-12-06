'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const {createHash} = require('node:crypto');
const seeds = require('./guide-seed.json');

const forum = 'https://forum.netmarble.com/7ds_en';
const forumApi = 'https://forum.netmarble.com/api/game/nanagb/official/forum/7ds_en/article';
const guide = 'https://guide.netmarble.com/nanagb';
const hub = 'https://7dshub.com/api';
const rateUrl = guide + '/3850';
const reference = {
  bossPlayers: ['Прохождения игроков Global · форум Netmarble', forum+'/list/235/1'],
  forum: ['Новости и лотереи Global · Netmarble', forum + '/list/1/1'],
  pools: ['Состав лотерей · Netmarble и каталог RU 7DS Hub', rateUrl],
  choices: ['Настройка праздничных лотерей · 7DS Hub', 'https://7dshub.com/gamble'],
  tickets: ['Билетные лотереи · Netmarble и каталог RU 7DS Hub', guide+'/3852'],
  guide: ['Библиотека руководств · Netmarble', guide + '/3178'],
  achievement: ['Достижения и награды · 7DS Hub', 'https://7dshub.com/mission'],
};

function plain(value) {
  return String(value || '').replace(/<[^>]*>/g, ' ')
    .replace(/&(amp|quot|apos|nbsp|lt|gt|#\d+|#x[0-9a-f]+);/gi, (s, key) => {
      if (key.startsWith('#')) {
        const n = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2),16) : Number(key.slice(1));
        return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
      }
      return ({amp:'&',quot:'"',apos:"'",nbsp:' ',lt:'<',gt:'>'})[key.toLowerCase()];
    }).replace(/\[\/?[bi]\]/gi,'').replace(/\s+/g,' ').trim();
}

async function request(url, asText=false) {
  const res = await fetch(url,{headers:{accept:asText?'text/html':'application/json'},signal:AbortSignal.timeout(12000)});
  if (!res.ok) throw Error('HTTP '+res.status+' · '+new URL(url).hostname);
  return asText ? res.text() : res.json();
}
function fingerprint(obj) { return createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0,20); }
function namedDate(m,year) {
  const [month,day]=m.split('/').map(Number);
  const value = new Date(Date.UTC(year,month-1,day));
  if(value.getUTCMonth()!==month-1 || value.getUTCDate()!==day) return null;
  return value.toISOString().slice(0,10);
}
function period(text, publishedAt) {
  const parts=[...text.matchAll(/\b(\d{1,2}\/\d{1,2})\b/g)];
  const year=Number(publishedAt.slice(0,4)), pm=Number(publishedAt.slice(5,7));
  let startDate=null,endDate=null,end=null,endKind='unknown';
  if (parts.length >= 2) {
    const sm=Number(parts[0][1].split('/')[0]);
    const sy=year+(pm===12&&sm===1?1:pm===1&&sm===12?-1:0);
    startDate=namedDate(parts[0][1],sy);
    endDate=namedDate(parts[1][1],sy+(Number(parts[1][1].split('/')[0])<sm?1:0));
    const tail=text.slice(parts[1].index);
    if (/maintenance|maintenance\s*$/i.test(tail)) endKind='maintenance';
    const clock=tail.match(/\b(\d{1,2}):(\d{2})\s*(AM|PM)\s*(PST|PDT|UTC)\b/i);
    if(endDate&&clock&&endKind!=='maintenance') {
      const hour=Number(clock[1])%12+(clock[3].toUpperCase()==='PM'?12:0);
      if (hour<24&&Number(clock[2])<60) {
        const offset={PST:'-08:00',PDT:'-07:00',UTC:'Z'}[clock[4].toUpperCase()];
        end=new Date(endDate+'T'+String(hour).padStart(2,'0')+':'+clock[2]+':00'+offset).toISOString();
        endKind='timestamp';
      }
    }
    if(endKind==='unknown'&&endDate) endKind='date';
  }
  return {start:startDate,startDate,end,endDate,endKind,endZone:/\bUTC\b/i.test(text)?'UTC':'America/Los_Angeles',periodOriginal:text};
}

const currentDraws={
  '321450:0':{title:'Лотерея частного опроса Фестиваля в честь 7,5 лет игры',section:'Festival',details:'Состав УР и ССР можно настраивать. На 900 очках лояльности доступен выбор награды.',custom:true},
  '321450:1':{title:'Лотерея усиления по частному опросу Фестиваля в честь 7,5 лет игры',section:'Powerup',details:'Для розыгрыша нужен билет усиления. Очки лояльности здесь не начисляются.',custom:true},
  '321380:0':{title:'Особая лотерея в честь кануна 7,5 лет Grand Cross',section:'Eve',details:'Герой стартового разряда ССР выпадает с разрядом УР и уровнем 90. Награду лояльности можно получить один раз.'},
};
function parseDraw(post) {
  const publishedAt=new Date(post.regDate).toISOString();
  const lines=post.content.replace(/<\/(?:p|tr|div)>|<br\s*\/?>/gi,'\n').split(/\r?\n/).map(plain).filter(Boolean);
  const sections=[];
  for(let i=0;i<lines.length;i++) if (/^[■◆●]?\s*(?:Event\s+|Draw\s+)?Period\s*$/i.test(lines[i])) {
    const label=lines.slice(0,i).reverse().find(x=>/^\[.+\]$/.test(x)&&/draw|summon/i.test(x));
    if(!label&&sections.length) continue;
    const after=[];
    for (const l of lines.slice(i+1,i+5)) {if(/^[■◆●]|^\[/.test(l)) break;after.push(l);}
    sections.push({originalTitle:label?label.slice(1,-1):plain(post.title),...period(after.join(' '),publishedAt)});
  }
  if (!sections.length) sections.push({originalTitle:plain(post.title),...period('',publishedAt)});
  return sections.map((s,i)=>{
    const id=post.id+':'+i, record=currentDraws[id];
    return {id:'draw-'+id,noticeId:post.id,sourceId:'forum',sourceUrl:forum+'/view/1/'+post.id,
      publishedAt,updatedAt:new Date(post.modDate||post.regDate).toISOString(),noticeTitle:plain(post.title),title:record?.title||s.originalTitle,
      titleLanguage:record?'ru':'en',details:record?.details||'Условия и состав приведены в официальном объявлении Global.',
      poolKind:record?.custom?'custom':'unverified',heroIds:[],pool:[],poolComplete:false,...s};
  });
}
function possiblyCurrent(b,now) {
  if(b.endKind==='timestamp' && b.end) return Date.parse(b.end)>now.getTime();
  if(!b.endDate) return true;
  const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:b.endZone||'America/Los_Angeles'}).format(now);
  return b.endDate>=localDay;
}
async function readForum(previous,now) {
  const j=await request(forumApi+'/list?menuSeq=1&rows=100&start=0&viewType=pv');
  if (j.code!==0||!j.articleList?.length||j.articleList.some(p=>p.menuSeq!==1)) throw Error('Изменилась структура списка новостей Global');
  const news=j.articleList.map(p=>({id:'notice-'+p.id,sourceId:'forum',sourceUrl:forum+'/view/1/'+p.id,
    title:plain(p.title),publishedAt:new Date(p.regDate).toISOString(),updatedAt:new Date(p.modDate||p.regDate).toISOString()}));
  const ids=new Set(j.articleList.filter(p=>/^\s*\[Draw\]/i.test(plain(p.title))).map(p=>p.id));
  for(const old of previous?.banners||[]) if(old.noticeId&&possiblyCurrent(old,now)) ids.add(old.noticeId);
  const banners=[];
  const jobs=[...ids];
  // Keep old, still-open notices when they move beyond the board's first page.
  for(let k=0;k<jobs.length;k+=4) {
    const results=await Promise.all(jobs.slice(k,k+4).map(async id=>{
      const doc=await request(forumApi+'/'+id+'?menuSeq=1&viewFlag=0');
      if(doc.code!==0||!doc.article?.content) throw Error('Недоступно официальное объявление '+id);
      return parseDraw(doc.article).filter(b=>possiblyCurrent(b,now));
    }));
    banners.push(...results.flat());
  }
  return {banners,news};
}
function key(s){return plain(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');}
async function englishCardName(id) {
  const res=await fetch('https://7dshub.com/hero/'+id,{headers:{'User-Agent':'Twitterbot/1.0'},signal:AbortSignal.timeout(6000)});
  if(!res.ok) throw Error('HTTP '+res.status);
  const reader=res.body.getReader(), decoder=new TextDecoder();
  let html='';
  try {
    while(html.length<16000&&!html.includes('</title>')){
      const {value,done}=await reader.read();
      if(done)break;
      html+=decoder.decode(value,{stream:true});
    }
  } finally {await reader.cancel().catch(()=>{});}
  return plain(html.match(/<title>(.+?) - 7ds Hub<\/title>/i)?.[1]);
}
async function readPools(banners,catalog,previous) {
  const html=await request(rateUrl,true);
  const lookup=new Map();
  function index(k,h) {const hits=lookup.get(k)||new Map();hits.set(h.heroId,h);lookup.set(k,hits);}
  // The bundled index is an exact EN/RU join on the game hero ID. A rate-table
  // refresh works even if the much larger community catalogue is unavailable.
  const names=require('./feed-names.json');
  const known=new Set(names.map(x=>x.heroId));
  for(const h of names) index(key(h.english),h);
  for(const row of (previous?.banners||[]).flatMap(b=>b.pool||[])){
    if(row.skinId&&row.heroId&&row.nameLanguage==='ru'&&row.originalName){
      const card=catalog?.cards?.[row.skinId];
      if(!card)continue;
      index(key(row.originalName.replace(/\s+(UR|SSR|SR|R)$/,'')),{...card,nickname:card.title});
      known.add(row.heroId);
    }
  }
  // Resolve future releases by matching their English card title to the same
  // ID in the current Russian catalogue. Only fetch cards absent from the seed.
  const extra=Object.values(catalog?.cards||{}).filter(c=>!known.has(c.heroId));
  for(let i=0;i<extra.length;i+=4) await Promise.all(extra.slice(i,i+4).map(async c=>{
    try {const name=await englishCardName(c.id);if(name)index(key(name),{...c,nickname:c.title});} catch {}
  }));
  const cleanHtml=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const chunks=[...cleanHtml.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2\b|$)/gi)];
  const values={};
  if(!chunks.length) throw Error('Изменилась таблица шансов Netmarble');
  for(const b of banners){
    const rec=currentDraws[b.id.replace('draw-','')];
    // Generic "Festival" headers are reused, so verify a signature before attaching rates.
    const chunk=chunks.find(x=>{
      const section=plain(x[1]);
      if(rec) return section===rec.section;
      if(key(section)===key(b.originalTitle))return true;
      const first=x[2].match(/<td[^>]*>([\s\S]*?)<\/td>/i);
      if(!first)return false;
      const featured=key(plain(first[1]).replace(/\s+(UR|SSR)$/,''));
      const article=key(b.noticeTitle||'');
      const power=/power.?up/i;
      return featured.length>9&&article.includes(featured)&&power.test(section)===power.test(b.originalTitle);
    });
    if(!chunk)continue;
    const rows=[...chunk[2].matchAll(/<tr[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\d.]+)%<\/td>\s*<\/tr>/gi)];
    const customized=rec?.custom===true||/can change the lineup|custom.?poll/i.test(chunk[2]+' '+b.originalTitle);
    const anchor=rec?(customized?'[Bound Radiance]Bloody Ellie':'[Summer Mirage]Covenant of Light Ludociel'):null;
    if(!rows.length||(anchor&&!plain(rows[0][1]).includes(anchor)))continue;
    const pool=rows.map(row=>{
      const sourceName=plain(row[1]);const m=sourceName.match(/^(.+?)\s+(UR|SSR|SR|R)$/);
      const hits=m?lookup.get(key(m[1])):null;
      const h=hits?.size===1?hits.values().next().value:null;
      return {skinId:h?.id||null,heroId:h?.heroId||null,name:h?plain(h.nickname+' '+h.name):sourceName,
        nameLanguage:h?'ru':'en',originalName:sourceName,grade:m?.[2]||'',role:customized&&['UR','SSR'].includes(m?.[2])?(rec?.custom&&sourceName.includes('Bloody Ellie')?'featured':'selectable'):'listed',rate:Number(row[2])};
    });
    values[b.id]={officialRatesUrl:rateUrl,pool,poolKind:customized?'custom':'listed',poolComplete:!customized&&pool.length>0&&pool.every(p=>p.skinId),
      heroIds:[...new Set(pool.map(p=>p.skinId).filter(Boolean))],poolDetails:customized?'Изменяемый пул. Таблица показывает опубликованные варианты и шансы. Выбранные в аккаунте герои могут отличаться.':'Состав по опубликованной таблице шансов Global.'};
  }
  return values;
}

async function officialGuides(previous,now) {
  const html=(await request(reference.guide[1],true)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const buttons=[...html.matchAll(/<button\b[^>]*aria-label="(\d+)"[^>]*>\s*<span[^>]*>([^<]+)<\/span>/gi)];
  if(buttons.length<10)throw Error('Не удалось прочитать указатель руководств');
  const userGuides=seeds.map(s=>({...s,sourceId:'guide',updatedAt:s.updatedAt||'2026-12-05'}));
  const byUrl=new Set(userGuides.map(g=>g.sourceUrl)), seen=new Set(),date=now.toISOString().slice(0,10);
  for(const [,id,original] of buttons) {
    const url=guide+'/'+id;
    if(byUrl.has(url)||seen.has(id))continue;
    seen.add(id);
    const originalTitle=plain(original),title=guideNames[id]||originalTitle,entry='directory-'+id;
    const old=(previous?.guides||[]).find(x=>x.id===entry);
    userGuides.push({id:entry,title,originalTitle,titleLanguage:guideNames[id]?'ru':'en',category:'Официальный справочник',
      summary:'Раздел руководства Netmarble Global. Полный текст и иллюстрации открываются в источнике.',
      steps:[],sourceId:'guide',sourceUrl:url,updatedAt:old?.originalTitle===originalTitle?old.updatedAt:date});
  }
  return userGuides;
}
const guideNames={3178:'Начало игры',3234:'Таверна',3642:'Разбор экипировки',3844:'Шансы при разборе',3845:'Шансы во время события',
  3643:'Обмен материалов',3644:'Приготовление блюд',3645:'Сохранение рецептов',3660:'Наряды в таверне',3662:'Беседы в таверне',
  3663:'Музыка в таверне',3664:'Блюда в таверне',3669:'Посетители таверны',3236:'Задания',3637:'Достижения',3237:'Сюжетные задания',
  3381:'Герои',3570:'Формирование команды',3571:'Карточка героя',3665:'Близость героев',3577:'Усиление',3578:'Развитие',3579:'Пробуждение',
  3580:'Усиление суперприема',3581:'Экипировка',3582:'Костюмы',3584:'Лотерея',3586:'Магазин',3588:'Карта мира',3590:'Деревни',
  3646:'Покупка материалов',3647:'Покупка экипировки',3648:'Временный магазин',3649:'Пожертвования деревне',3666:'Посетители деревни',
  3638:'Битва',3594:'Настройка команды',3843:'Настройки поведения в бою',3599:'Боевые режимы',3667:'События',3650:'Форт Солгалес',
  3651:'Битвы с боссами',3652:'Бойцовский Фестиваль',3653:'Смертельный поединок',3640:'Дополнительные меню',3654:'Хранилище предметов',
  3655:'Повтор сюжета',3656:'Коллекция значков',3657:'Друзья',3658:'Данные игрока',3659:'Другие настройки',3875:'Магазин искателя приключений',3876:'Очки 7DS',
  3877:'Подтверждение покупки',3878:'Изменения магазина искателя приключений',3879:'Частые вопросы'};

async function achievements() {
  const rows=await request(hub+'/mission/achievement?lang=ru');
  if(!Array.isArray(rows)||!rows.length)throw Error('Список достижений недоступен');
  return rows.filter(x=>x.firstAchievement?.reward?.item?.id===500011).map(x=>{
    const a=x.firstAchievement;
    return {id:'achievement-'+x.id,category:'Алмазы · разовые',title:plain(a.name),sourceId:'achievement',
      summary:'Первая ступень достижения. Награда — '+a.reward.count+' алм. Доступность зависит от прогресса аккаунта.',
      steps:['Открой достижения и проверь условие этой ступени.','Забери награду после выполнения. Одна и та же ступень оплачивается один раз.'],
      sourceUrl:hub+'/mission/achievement/'+x.id+'?lang=ru'};
  });
}
async function choicePools(banners,catalog) {
  const defaultCards=require('./feed-names.json');
  const ru=new Map([...defaultCards,...Object.values(catalog?.cards||{})].map(c=>[c.heroId,c]));
  const ids={'draw-321450:0':1321,'draw-321450:1':1322};
  const entries=await Promise.all(banners.filter(b=>ids[b.id]).map(async b=>{
    const url=hub+'/gamble/'+ids[b.id]+'?lang=ru';
    const j=await request(url);
    if(j.$type!=='Diy'||j.id!==ids[b.id]||!j.diyPickupSkins?.some(x=>x.item?.heroId===2018501)||!j.urSkins?.length||!j.ssrSkins?.length) throw Error('Каталог изменяемых лотерей изменился');
    const options=[];
    for (const [grade,rows] of [['UR',j.urSkins],['SSR',j.ssrSkins]]) for(const x of rows){
      const card=ru.get(x.item.heroId);if(!card)continue;
      options.push({heroId:card.heroId,skinId:card.id,name:plain((card.title||card.nickname)+' '+card.name),grade,nameLanguage:'ru',
        role:'selectable',rate:null,choiceSourceUrl:url});
    }
    return [b.id,options];
  }));
  return Object.fromEntries(entries);
}
async function ticketDraws(previous,catalog,checkedAt) {
  const rates=guide+'/3852';
  const sections=new Map([[125,'Guaranteed SSR Draw'],[1056,'Race Draw I - Humans/Giants/Unknown'],
    [1057,'Race Draw II - Demons/Fairies/Goddesses'],[1058,'R-SSR Human Draw']]);
  // The unversioned index is authoritative. On hosts that only serve the indexed
  // public copy, the versioned URL supplies the localized ticket labels.
  const [html,list]=await Promise.all([request(rates,true),
    request(hub+'/gamble?lang=ru').catch(()=>request(hub+'/gamble?v=5124&lang=ru'))]);
  if(!Array.isArray(list)||!list.length)throw Error('Не удалось прочитать список лотерей');
  const clean=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const tables=[...clean.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2\b|$)/gi)];
  const names=require('./feed-names.json'), dictionary=new Map(), ruByHero=new Map();
  for(const c of names){
    const k=key(c.english), group=dictionary.get(k)||[];
    group.push(c);dictionary.set(k,group);ruByHero.set(c.heroId,c);
  }
  for(const card of Object.values(catalog?.cards||{})) ruByHero.set(card.heroId,card);
  const result=[...sections].flatMap(([id,section])=>{
    const sourceUrl=hub+'/gamble/'+id+'?lang=ru';
    const j=list.find(x=>x.id===id);
    if(!j)return [];
    if(!j.costs?.[0]?.item?.name) throw Error('Нет названия билета для лотереи '+id);
    const table=tables.find(x=>plain(x[1])===section);
    if(!table)throw Error('Таблица шансов для лотереи '+id+' недоступна');
    const pool=[];
    for (const row of table[2].matchAll(/<tr[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\d.]+)%<\/td>\s*<\/tr>/gi)){
      const originalName=plain(row[1]);const m=originalName.match(/^(.+?)\s+(UR|SSR|SR|R)$/);
      if(!m)throw Error('Не удалось извлечь версию героя из таблицы '+id);
      const hits=dictionary.get(key(m[1]))||[];
      const exact=hits.length===1?hits[0]:null;
      const c=exact&&ruByHero.get(exact.heroId);
      pool.push({heroId:c?.heroId||null,skinId:c?.id||null,name:c?plain((c.title||c.nickname)+' '+c.name):originalName,
        nameLanguage:c?'ru':'en',grade:m[2],role:'listed',rate:Number(row[2]),originalName});
    }
    if(!pool.length||Math.abs(pool.reduce((n,r)=>n+r.rate,0)-100)>0.05) throw Error('Неполная официальная таблица '+id);
    const heroIds=pool.map(p=>p.skinId).filter(Boolean);
    const title=j.costs[0].item.name, recordId='ticket-'+id;
    const old=(previous?.banners||[]).find(x=>x.id===recordId);
    const version=fingerprint([title,pool]);
    return {id:recordId,gachaId:id,title,ticketItemId:j.costs[0].item.id,sourceId:'tickets',sourceUrl,officialRatesUrl:rates,
      sourceLocale:'ru',titleLanguage:'ru',originalTitle:section,publishedAt:null,
      updatedAt:old?.poolVersion===version?old.updatedAt:checkedAt,poolVersion:version,
      start:null,startDate:null,end:null,endDate:null,endKind:'unknown',endZone:null,
      details:'Название приведено по предмету для входа в лотерею. Конечная дата в источнике не указана.',
      poolKind:'ticket',poolComplete:pool.every(r=>r.skinId),heroIds,pool,poolDetails:'Шансы и разряды приведены по таблице Netmarble Global.'};
  });
  return result;
}

async function playerBossGuides(previous) {
  const boards=[
    [209,()=>['dkhell','dkextreme']],
    [286,()=>['legendEst']],
    [235,title=>{
      if(/ratatosk/i.test(title))return ['rat'];
      if(/hraesvelg|hresvelg/i.test(title)){
        if(/floor.?4|4th floor|piso 4/i.test(title))return ['bird4'];
        if(/floor.?[123]|[123](?:rd|st|nd) floor|piso [123]/i.test(title))return ['bird'];
      }
      return [];
    }]
  ];
  const settled=await Promise.allSettled(boards.map(async ([board,targets])=>{
    const page=await request(forumApi+'/list?menuSeq='+board+'&rows=80&start=0&viewType=pv');
    if(page.code!==0||!page.articleList?.length)throw Error('Нет записей на форуме '+board);
    const count=new Map(),seen=new Set(),output=[];
    for(const post of page.articleList){
      const title=plain(post.title).slice(0,180);
      if(post.menuSeq!==board||!Number.isSafeInteger(post.id)||!Number.isFinite(post.regDate)||!title||
        !/guide|strateg|team|how to|floor|equipo|clear|farming/i.test(title)||/posting event|strategy event\s*\]?$/i.test(title))continue;
      const topic=targets(title);
      const key=topic.join('-'),signature=String(post.memberSeq)+'|'+key;
      if(!key||seen.has(signature)||(count.get(key)||0)>=4)continue;
      seen.add(signature);count.set(key,(count.get(key)||0)+1);
      output.push({id:'boss-post-'+post.id,sourceId:'bossPlayers',board,bossTargets:topic,category:'Боссы',
        title,summary:'Прохождение на форуме игроков Global.',steps:[],sourceUrl:forum+'/view/'+board+'/'+post.id,
        updatedAt:new Date(post.regDate).toISOString().slice(0,10)});
    }
    return output;
  }));
  if(settled.every(x=>x.status==='rejected'))throw Error('Разделы прохождений Global недоступны');
  return settled.flatMap((x,i)=>x.status==='fulfilled'?x.value:(previous.guides||[]).filter(g=>g.sourceId==='bossPlayers'&&g.board===boards[i][0]));
}
async function refreshFeed({previous={},now=new Date(),catalog}={}) {
  const checkedAt=now.toISOString(), sources=[];
  if(!catalog) {
    try{catalog=JSON.parse(await fs.readFile(path.join(__dirname,'catalog-snapshot.json'),'utf8'));}catch{}
  }
  async function layer(id,fetchLayer,fallback) {
    const old=previous?.sources?.find(s=>s.id===id),[label,url]=reference[id];
    try {
      const result=await fetchLayer();
      sources.push({id,label,url,status:'ok',lastSuccess:checkedAt,checkedAt,warning:''});return result;
    } catch (e) {
      sources.push({id,label,url,status:old?.lastSuccess?'stale':'error',lastSuccess:old?.lastSuccess||null,checkedAt,warning:String(e.message||e)});return fallback();
    }
  }
  const [main,guides,awardRows,tickets,playerGuides]=await Promise.all([
    layer('forum',()=>readForum(previous,now),()=>({banners:(previous?.banners||[]).filter(b=>b.poolKind!=='ticket'&&possiblyCurrent(b,now)),news:previous?.news||[]})),
    layer('guide',()=>officialGuides(previous,now),()=>previous?.guides?.filter(g=>g.sourceId==='guide')||seeds.map(g=>({...g,sourceId:'guide',updatedAt:'2026-12-05'}))),
    layer('achievement',achievements,()=>previous?.guides?.filter(g=>g.sourceId==='achievement')||[]),
    layer('tickets',()=>ticketDraws(previous,catalog,checkedAt),()=>previous?.banners?.filter(b=>b.poolKind==='ticket')||[]),
    layer('bossPlayers',()=>playerBossGuides(previous),()=>previous?.guides?.filter(g=>g.sourceId==='bossPlayers')||[]),
  ]);
  const [pools,choices]=await Promise.all([layer('pools',()=>readPools(main.banners,catalog,previous),()=>{
    const values={};
    for(const b of previous?.banners||[]) if(b.pool?.length) values[b.id]={pool:b.pool,poolKind:b.poolKind,poolComplete:b.poolComplete,heroIds:b.heroIds,poolDetails:b.poolDetails,officialRatesUrl:b.officialRatesUrl};
    return values;
  }),layer('choices',()=>choicePools(main.banners,catalog),()=>Object.fromEntries((previous?.banners||[]).map(b=>[b.id,b.choiceOptions||[]])))]);
  const dated=awardRows.map(g=>{
    const old=(previous?.guides||[]).find(x=>x.id===g.id);
    return {...g,updatedAt:g.updatedAt||(old?.summary===g.summary&&old?.title===g.title?old.updatedAt:checkedAt.slice(0,10))};
  });
  const banners=main.banners.map(b=>{
    const merged={...b,...(pools[b.id]||{})};
    const options=choices[b.id]||[];
    if(options.length) {
      const pool=(merged.pool||[]).filter(x=>!x.choiceSourceUrl);
      const listed=new Set(pool.map(x=>x.heroId));
      merged.choiceOptions=options;
      merged.pool=[...pool,...options.filter(x=>!listed.has(x.heroId))];
      merged.heroIds=[...new Set(merged.pool.map(x=>x.skinId).filter(Boolean))];
      merged.poolDetails='Кровавая Элли закреплена. Дополнительно выбираются 5 УР и 15 ССР. В списке есть кандидаты для замены героев из опубликованной таблицы.';
    }
    return merged;
  });
  const result={checkedAt,banners:[...banners,...tickets],news:main.news,guides:[...guides,...dated,...playerGuides],heroTiers:[],teamTiers:[],sources:sources.sort((a,b)=>a.id.localeCompare(b.id))};
  for(const k of ['banners','news','guides']) for(const x of result[k]) x.contentHash=fingerprint({...x,contentHash:undefined});
  return result;
}
module.exports={refreshFeed,playerBossGuides};
if(require.main===module) (async()=>{
  const target=path.join(__dirname,'feed-snapshot.json');
  let previous;try{previous=JSON.parse(await fs.readFile(target,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
  const feed=await refreshFeed({previous});
  await fs.writeFile(target,JSON.stringify(feed,null,2)+'\n','utf8');
  console.log(JSON.stringify({banners:feed.banners.length,news:feed.news.length,guides:feed.guides.length,sources:feed.sources}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
