'use strict';
const {request}=require('./catalog-sync.cjs');
const seed=require('./tiers-snapshot.json');
const urls={stash:'https://stashgg.com/7ds-grand-cross/tier-list/',gamewith:'https://gamewith.jp/7taizai/article/show/156219'};
const gwUnits={
  590166:331001,425509:345007,531139:328401,486102:326501,561078:329502,
  585652:330802,569132:330102,585651:330902,574846:326004,585650:330602,
  572954:330301,452282:324903,585653:330703,537268:328501,569133:330202,
  587405:314404,578277:330401,580576:330502,571379:379005,520144:327801,
  408317:314704,550768:329002,295057:311403
};
const families={
  goddess:['女神','Богини'],p5r:['P5R','Призраки'],human:['人間','Люди'],demon:['魔神','Демоны'],
  four:['黙示録','Четыре Рыцаря Апокалипсиса'],unknown:['不明','Неизвестная раса'],
  rag:['ラグナロク','Ragnarok'],sins:['大罪','Семь Смертных Грехов']
};
const months='January February March April May June July August September October November December'.split(' ');
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/gi,'&').replace(/&nbsp;/gi,' ').replace(/&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"').replace(/\s+/g,' ').trim();
const norm=s=>clean(s).normalize('NFKD').toLowerCase().replace(/\[\/?b\]/g,'').replace(/[^a-z0-9]/g,'');
const stem=s=>s.replace(/\s+\([^)]*\)(?:LR)?$/,'');
const body=s=>String(s).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
function publishMonth(html){
  const title=clean(html.match(/<title[^>]*>([\s\S]+?)<\/title>/i)?.[1]);
  const m=title.match(/\b([A-Z][a-z]+) (20\d\d)\b/);
  if(m&&months.includes(m[1]))return m[2]+'-'+String(months.indexOf(m[1])+1).padStart(2,'0');
  throw Error('У источника отсутствует дата редакции рейтинга.');
}
function jpDate(html){
  const match=html.match(/(?:最終更新|更新日時)[\s\S]{0,180}?(20\d{2})年\s*(\d{1,2})月\s*(\d{1,2})日/)||
    html.match(/"dateModified"\s*:\s*"(20\d{2})-(\d{2})-(\d{2})/);
  if(!match)throw Error('Не распознана дата редакции GameWith.');
  return [match[1],match[2].padStart(2,'0'),match[3].padStart(2,'0')].join('-');
}
const gameWithAlias=text=>Object.keys(families).find(k=>text.includes(families[k][0]+'パーティ'));
function gameWithRows(html,cards,unitMap=gwUnits,unresolved=null){
  const date=jpDate(html), text=body(html), ranks=new Map(), result=[];
  const heads=[...text.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
  let phase='',tier='';
  for(let i=0;i<heads.length;i++){
    const h=heads[i],level=Number(h[1]),name=clean(h[2]),part=text.slice(h.index+h[0].length,heads[i+1]?.index??text.length);
    if(level===2){phase=name.includes('パーティTier')?'rank':name.includes('パーティテンプレ')?'teams':'';tier='';continue;}
    if(phase==='rank'){
      tier=name.match(/^Tier\s*([123])\b/i)?.[1]||'';
      if(tier)for(const [key,[jp]] of Object.entries(families))if(clean(part).includes(jp+'パーティ'))ranks.set(key,tier);
      continue;
    }
    if(phase!=='teams')continue;
    const family=gameWithAlias(name);if(!family)continue;
    let cursor=0,lastSeen='';
    for(const row of part.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
      const prefix=clean(part.slice(cursor,row.index));cursor=row.index+row[0].length;
      const labels=(prefix+' '+clean(row[1])).match(/(?:女神|P5R|人間|魔神|黙示録|不明|ラグナロク|大罪)パーティ/g);
      if(labels?.length)lastSeen=gameWithAlias(labels.at(-1));
      const cells=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)];
      if(cells.length!==4)continue;
      const links=cells.map(c=>[...new Set([...c[1].matchAll(/href=["'][^"']*\/7taizai\/article\/show\/(\d+)(?:\/|["'#?])/gi)].map(m=>Number(m[1])))]);
      if(links.some(x=>x.length!==1))continue;
      for(const [article] of links)if(!unitMap[article])unresolved?.add(article);
      const slots=links.map(x=>unitMap[x[0]]&&cards[unitMap[x[0]]]?unitMap[x[0]]:null);
      if(slots.filter(Boolean).length<3)continue;
      const prior=seed.teamTiers.find(t=>t.slots.every((v,n)=>v===slots[n]));
      const group=prior?.archetype||lastSeen||family;
      const value=ranks.get(group);if(!value)continue;
      const id='gw-'+group+'-'+links.map((x,j)=>slots[j]||'jp'+x[0]).join('-');
      if(result.some(r=>r.id===id))continue;
      result.push({id,archetype:group,name:prior?.name||families[group][1]+' · '+cards[slots.find(Boolean)].name,mode:'pvp',tier:value,slots,articleIds:links.flat(),sourceUrl:urls.gamewith,sourceId:'gamewith',updatedAt:date});
    }
  }
  if(!unresolved&&(ranks.size<2||result.length<2))throw Error('Не удалось однозначно связать тиры и составы в таблице GameWith.');
  return result;
}
const jpNorm=s=>clean(s).normalize('NFKC').replace(/\[\/?b\]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
async function identifyJapanese(articles,get,cards,unitMap){
  if(!articles.length)return;
  const index=JSON.parse(await get('https://7dshub.com/api/hero?lang=jp'));
  if(!Array.isArray(index))return;
  const byName=new Map();
  for(const hero of index){
    if(!cards[hero.id]||!hero.nickname||!hero.name)continue;
    const key=jpNorm(hero.name)+'|'+jpNorm(hero.nickname);
    if(byName.has(key))byName.set(key,null);else byName.set(key,hero.id);
  }
  // Only a published, exact full hero name AND epithet may introduce a new mapping.
  for(let i=0;i<Math.min(articles.length,16);i+=4){
    await Promise.all(articles.slice(i,i+4).map(async article=>{
      try{
        const html=await get('https://gamewith.jp/7taizai/article/show/'+article);
        const title=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
        const hit=title.normalize('NFKC').match(/(?:】|〗)\s*([^()]+?)\(([^()]+)\)の評価/);
        if(hit){const skin=byName.get(jpNorm(hit[1])+'|'+jpNorm(hit[2]));if(skin)unitMap[article]=skin;}
      }catch{}
    }));
  }
}
function stashRows(html,cards,previous,en=[]){
  const date=publishMonth(html), source=body(html), lookup=new Map();
  function mapName(key,id){
    if(!cards[id]||!key)return;
    if(lookup.has(key)&&lookup.get(key)!==id)lookup.set(key,null);else if(!lookup.has(key))lookup.set(key,id);
  }
  for(const row of [...seed.heroTiers,...previous])if(row.sourceLabel){
    mapName(norm(row.sourceLabel),row.skinId);mapName(norm(stem(row.sourceLabel)),row.skinId);
  }
  for(const h of en)mapName(norm((h.nickname||'')+' '+(h.name||'')),h.id);
  const markers=source.replace(/<a\b[^>]*href=["'](?:https?:\/\/stashgg\.com)?\/7ds-grand-cross\/heroes\/([^"'/#?]+)\/(?:#[^"']+)?["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_,slug,inner)=>{const label=clean(inner)||clean(inner.match(/alt=["']([^"']+)["']/i)?.[1]);return '\n@HERO '+slug+'|'+label+'\n';});
  const lines=markers.replace(/<[^>]+>/g,'\n').split(/\n/).map(clean).filter(Boolean);
  const found=new Map(), headCounts={};let mode='',tier='';
  for(let i=0;i<lines.length;i++){
    const line=lines[i],m=line.match(/^Pv([EP])\s+tier list$/i);
    if(m){mode=m[1].toLowerCase()==='p'?'pvp':'pve';tier='';continue;}
    if(!mode)continue;
    const rank=line.match(/^(SSS|SS|S|A|B|C|D)(?:\s+(\d+))?$/);
    if(rank&&(rank[2]||/^\d+$/.test(lines[i+1]||''))){tier=rank[1];headCounts[mode]=true;continue;}
    if(!tier||!line.startsWith('@HERO '))continue;
    const cut=line.indexOf('|'),slug=line.slice(6,cut),label=line.slice(cut+1);
    const skinId=lookup.get(norm(label))||lookup.get(norm(stem(label)))||lookup.get(norm(slug));
    if(!skinId||!cards[skinId]||label.endsWith(')LR')&&cards[skinId].rating!==7)continue;
    const id='stash-'+mode+'-'+skinId,old=found.get(id);
    if(old?.tier&&old.tier!==tier){found.set(id,null);continue;}
    if(old===null)continue;
    const h=cards[skinId];
    found.set(id,{id,skinId,mode,tier,updatedAt:date,sourceUrl:urls.stash,sourceId:'stash',name:[h.title,h.name].filter(Boolean).join(' '),sourceLabel:label||slug});
  }
  const rows=[...found.values()].filter(Boolean);
  if(!headCounts.pvp||!headCounts.pve||rows.length<30)throw Error('Не распознаны обе таблицы оценок StashGG.');
  return rows;
}
async function refreshTiers({previous=seed,catalog,read,english}={}){
  previous=previous||seed;
  const cards=catalog?.cards||catalog||{},checkedAt=new Date().toISOString();
  const get=read||(async url=>(await request(url,25000)).bytes.toString('utf8'));
  async function update(id,oldRows){
    const existing=previous.sources?.find(x=>x.id===id)||seed.sources.find(x=>x.id===id);
    try {
      const html=await get(urls[id]);
      if(!/<\/html\s*>/i.test(html))throw Error('Источник вернул неполную страницу.');
      let rows;
      if(id==='stash'){
        let en=english||[];
        if(!english)try{const remote=JSON.parse(await get('https://7dshub.com/api/hero?lang=en'));if(Array.isArray(remote))en=remote;}catch{}
        rows=stashRows(html,cards,oldRows,en);
      }else {
        const map={...gwUnits},unresolved=new Set();
        for(const row of oldRows)for(const [i,article] of (row.articleIds||[]).entries()){
          if(Number.isSafeInteger(article)&&cards[row.slots?.[i]])map[article]=row.slots[i];
        }
        gameWithRows(html,cards,map,unresolved);
        if(unresolved.size)try{await identifyJapanese([...unresolved],get,cards,map);}catch{}
        rows=gameWithRows(html,cards,map);
      }
      if(rows.length<oldRows.length*0.75)throw Error('Распознано слишком мало точных версий. Сохранена предыдущая таблица.');
      if(existing.updatedAt&&rows[0].updatedAt<existing.updatedAt)throw Error('Источник вернул более раннюю редакцию. Сохранена предыдущая таблица.');
      const partial=rows.some(r=>r.slots?.includes(null));
      return {rows,info:{...existing,status:partial?'partial':'ok',checkedAt,lastSuccess:checkedAt,updatedAt:rows[0].updatedAt,warning:partial?'В некоторых составах новая версия ещё не сопоставлена с русским каталогом.':''}};
    }catch(error){
      return {rows:oldRows,info:{...existing,status:'stale',checkedAt,warning:String(error.message||error)}};
    }
  }
  const [a,b]=await Promise.all([update('stash',previous.heroTiers||seed.heroTiers),update('gamewith',previous.teamTiers||seed.teamTiers)]);
  return {heroTiers:a.rows,teamTiers:b.rows,sources:[a.info,b.info],checkedAt};
}
module.exports={refreshTiers,stashRows,gameWithRows};
