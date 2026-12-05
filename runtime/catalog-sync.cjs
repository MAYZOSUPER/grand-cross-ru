const fs = require('node:fs/promises');
const path = require('node:path');
const https = require('node:https');
const zlib = require('node:zlib');
const {createHash} = require('node:crypto');
const origin = 'https://7dshub.com';
const indexUrl = origin + '/api/hero?lang=ru';
const sitemapUrl = origin + '/sitemap.xml';
const detailUrl = id => origin + '/api/hero/' + id + '?lang=ru';
const imageUrl = id => 'https://cdn.7dshub.com/images/item/' + id + '.png';
const associationSchema = 1;
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,16);
const plain = value => String(value || '').replace(/\[(?:\/?[bi]|[a-fA-F0-9]{6,8}|-)\]/g,'').replace(/\\n/g,'\n').trim();
const today = () => new Date().toISOString().slice(0,10);
const validId = n => Number.isSafeInteger(n) && n > 0;
const globalRelease = h => (h?.release?.gb || '').slice(0,10);
const available = h => /^\d{4}-\d{2}-\d{2}$/.test(globalRelease(h)) && globalRelease(h) <= today();

// Keep connections bounded even when the response arrives in small chunks indefinitely.
function request(url, timeoutMs = 9000, headers = {}) {
  return new Promise((resolve,reject) => {
    const req = https.get(url, {agent:false, headers:{'Accept-Encoding':'br, gzip', ...headers}}, response => {
      if (![200,206,304].includes(response.statusCode)) {
        response.resume();
        reject(Error('HTTP ' + response.statusCode));
        return;
      }
      const chunks = [];
      let size = 0;
      response.on('data', chunk => {
        size += chunk.length;
        if (size > 8 * 1024 * 1024) req.destroy(Error('Превышен размер ответа'));
        else chunks.push(chunk);
      });
      response.on('error',reject);
      response.on('end',() => {
        try {
          let bytes = Buffer.concat(chunks);
          if (bytes.length && response.headers['content-encoding'] === 'br') bytes = zlib.brotliDecompressSync(bytes);
          if (bytes.length && response.headers['content-encoding'] === 'gzip') bytes = zlib.gunzipSync(bytes);
          resolve({bytes,headers:response.headers,status:response.statusCode});
        } catch (error) { reject(error); }
      });
    });
    const timer = setTimeout(() => req.destroy(Error('Истекло время ожидания')),timeoutMs);
    req.on('error',reject);
    req.on('close',() => clearTimeout(timer));
  });
}

function baseCard(h) {
  return {id:h.id,heroId:h.heroId,title:plain(h.nickname),name:plain(h.name),group:plain(h.groupName),
    categoryGroupId:h.categoryGroupId,maxStats:h.maxStats||null,maxGearStats:h.maxGearStats||null,
    kind:h.kind,subKind:h.subKind || null,jobs:h.jobs || [],attribute:h.attribute,releaseGlobal:globalRelease(h),
    rating:h.rating,source:origin+'/hero/'+h.id,image:imageUrl(h.id)};
}

// 7ds Hub publishes one localized Unity description. Its printed percentage can correspond
// to either endpoint of the scale. GameWith's per-rank tables name the stat that actually scales.
// Invalidate the supplementary table if the catalog changes the effect's text or conditions.
const unityTables={
  700346:{fingerprint:'ba5691082b3f056f',article:393645,stat:'attackRelated',ranks:[3,4,5,6,8,10]},
  700374:{fingerprint:'668075bd6a881d96',article:406295,stat:'critDefPer',ranks:[20,25,30,40,50,60]},
  700585:{fingerprint:'89ccd4f7507e3694',article:455015,stat:'attackRelated',ranks:[8,9,10,11,12,13]},
  701056:{fingerprint:'3e611541187e0689',article:490961,stat:'critResPer',ranks:[20,24,28,32,36,40]},
  701215:{fingerprint:'d4d571afe9077662',article:520144,stat:'hpRelated',ranks:[3,4,5,6,8,10]},
  701517:{fingerprint:'2531c14c51a9cab8',article:546085,stat:'hpRelated',ranks:[10,11,12,13,14,15]}
};
const fateStats={
  'ОЗ':'hp','Атака':'atk','Оборона':'def','Сопротивление':'fixedDefPer',
  'Степень пронзания':'fixedAtkPer','Степень восстановления':'hpRecoveryPer','Степень регенерации':'hpRegenPer',
  'Шанс на критический удар':'critPer','Критический урон':'critAtkPer','Сопротивление критическому удару':'critResPer',
  'Оборона от критического удара':'critDefPer','Вампиризм':'hpStealPer'
};
function normalizedFate(f) {
  const partner=f.skin, passive=f.passive, text=plain(passive?.explain);
  if(!validId(partner?.id)||!validId(partner?.heroId)||!passive?.id)throw Error('Неполная карточка особой связи');
  const m=/^([^+]+?)\s*\+(\d+(?:[.,]\d+)?)(%)?$/.exec(text);
  const stat=m?fateStats[m[1].trim()]||null:null;
  return {partnerId:partner.id,partnerHeroId:partner.heroId,partnerCategoryGroupId:partner.categoryGroupId,
    partnerName:plain(partner.name),partnerTitle:plain(partner.nickname),canCoop:f.canCoop===true,
    passiveId:passive.id,name:plain(passive.name).replace(/,\s*ур\.\s*\{0\}$/u,''),text,conditions:passive.conditions||[],
    stat,amount:stat?Number(m[2].replace(',','.')):null,unit:stat?(m[3]?'%':'points'):null};
}
function linkEffect(effect, unity=false) {
  if(!effect)return null;
  const name=plain(effect.name),text=plain(effect.explain),conditions=effect.conditions||[];
  const table=unity && unityTables[effect.id];
  const matched=table && table.fingerprint===digest([name,text,conditions]);
  return {id:effect.id,name,text,conditions,scalesWithUltimate:unity && /(?:ростом|уровн\S*).*суперприема/iu.test(text),
    levelSource:matched?'https://gamewith.jp/7taizai/article/show/'+table.article:null,scaledStat:matched?table.stat:null,
    levels:matched?table.ranks.map((amount,index)=>({rank:index+1,amount,unit:'%'})):[],
    // Alternative recipient tags, joined by OR. No tags means any linked recipient.
    // Null means the applicability of this effect has not been modeled.
    recipientGroups:matched?(effect.id===700346?['human']:effect.id===700374?['unknown','ragnarok']:[]):null,
    fixedModifiers:matched && [700585,701517].includes(effect.id)?[{stat:'defenseRelated',amount:-5,unit:'%'}]:[]};
}
function associationFields(detail) {
  if(!Array.isArray(detail.fates)||!Array.isArray(detail.skillsCoop))throw Error('Отсутствуют данные об ассоциациях');
  return {associationSchema,characterBase:detail.characterBase||null,fates:detail.fates.map(normalizedFate),
    coopSkills:detail.skillsCoop.map((s,index)=>({id:s.id,rank:index+1,name:plain(s.name),text:plain(s.explain),
      range:s.range,attackType:s.attackType})),grace:linkEffect(detail.grace),unity:linkEffect(detail.solidarity,true)};
}

// Match effects performed by the skill. References to an enemy's stance or to healing blocked
// by a debuff do not grant the corresponding role to this character.
function skillRoles(text,skill) {
  const first = text.split(/(?:\n\s*\n|※)/)[0].toLowerCase();
  const roles=[];
  if ([1,4].includes(skill.attackType) && /наносит[^.\n]{0,80}урон/.test(first)) {
    roles.push('damage');
    if (/все(?:м|х)?\s+(?:враг|противник)/.test(first)) roles.push('aoe');
  }
  if (/(?:восстанавливает\s+(?:(?:потерянное|снизившееся) количество )?(?:оз|здоровье)|излечивает)/.test(first)
    && /союзник/.test(first)) roles.push('heal');
  if (/принимает\s+стойку/.test(first)) roles.push('stance');
  if (/(?:снимает|убирает|удаляет|очищает)[^.\n]{0,32}(?:ослаблени|негативны[ех] эффект)/.test(first)
    && (/союзник/.test(first) || skill.attackType===5)) roles.push('cleanse');
  return roles;
}

function detailsFor(card, detail) {
  if(detail?.skin?.id !== card.id || !Array.isArray(detail.skillsA) || !Array.isArray(detail.skillsB))
    throw Error('Несоответствие карточки '+card.id);
  const skills=[];
  for (const [slot, rows] of [['A',detail.skillsA],['B',detail.skillsB],['ULT',detail.skillsSpecial||[]]]) {
    rows.forEach((s,index) => {
      const text=plain(s.explain);
      skills.push({id:s.id,slot,rank:index+1,name:plain(s.name),text,attackType:s.attackType,range:s.range,roles:skillRoles(text,s)});
    });
  }
  const passive=detail.passive || {};
  const passiveText=(passive.indexes || []).map(x=>plain(x.explain)).filter(Boolean).join('\n\n');
  const first=passiveText.split('\n')[0];
  const links=associationFields(detail);
  return {...card,...links,skills,roles:[...new Set(skills.flatMap(s=>s.roles))],conditions:passive.passiveConditions || [],
    aliases:(detail.skins || []).filter(h=>h.heroId===card.heroId).map(h=>h.id),passive:plain(passive.name),passiveText,
    short:first.length>220?first.slice(0,216).replace(/\s+\S*$/,'')+'…':first,detailVerified:true,
    detailVersion:digest([skills,passive.name,passiveText,passive.passiveConditions,card.categoryGroupId,card.maxStats,card.maxGearStats,links]),detailCheckedAt:new Date().toISOString()};
}
function emptyCard(h) {
  return {...baseCard(h),skills:[],roles:[],conditions:[],aliases:[h.id],passive:'',passiveText:'',short:'',
    characterBase:null,associationSchema:0,fates:[],coopSkills:[],grace:null,unity:null,detailVerified:false,detailVersion:''};
}

function validateIndex(list, previousCount) {
  if(!Array.isArray(list) || list.length < Math.max(100,previousCount*.9) ||
      list.some(h=>!validId(h.id)||!validId(h.heroId)||!h.name) ||
      new Set(list.map(h=>h.id)).size!==list.length) throw Error('Неполный список версий');
  return list.filter(available);
}
async function pooled(input, concurrency, fn) {
  let next=0;
  await Promise.all(Array.from({length:Math.min(concurrency,input.length)},async()=>{
    while (next<input.length) await fn(input[next++]);
  }));
}
async function readJson(file) { return JSON.parse(await fs.readFile(file,'utf8')); }
async function refreshCatalog(previous=null, options={}) {
  const started=Date.now(), limit=options.deadlineMs ?? 155000;
  const concurrency=Math.max(1,Math.min(16,options.concurrency || 7));
  const get=options.request || request;
  const read=async url => {
    if (Date.now()-started>=limit) throw Error('Лимит времени обновления');
    const {bytes}=await get(url,Math.min(options.timeoutMs || 8500,Math.max(1,limit-(Date.now()-started))));
    return bytes.toString('utf8');
  };
  const cards={...(previous?.cards || {})};
  let index, sitemap, source=indexUrl, indexError='', fromArchive=false, unchanged=false;
  const validator=previous?.meta?.indexLastModified || (options.seedIndex && options.seedFetchedAt);
  let indexLastModified=previous?.meta?.indexLastModified || null;
  try {
    const response=await get(indexUrl, Math.min(options.timeoutMs||8500,limit),
      validator?{'If-Modified-Since':new Date(validator).toUTCString()}:{});
    if(response.status===304 && (Object.keys(cards).length || options.seedIndex)){
      unchanged=true;
      if(!Object.keys(cards).length)index=validateIndex(options.seedIndex,0);
    }else index=validateIndex(JSON.parse(response.bytes),previous?.meta?.total||0);
    indexLastModified=response.headers?.['last-modified']||null;
  }
  catch(error) {
    indexError=error.message;
    try {
      const xml=await read(sitemapUrl);
      sitemap=[...new Set([...xml.matchAll(/<loc>https:\/\/7dshub\.com\/hero\/(\d+)\/?<\/loc>/g)].map(m=>Number(m[1])))];
      if(sitemap.length<Math.max(100,Object.keys(cards).length*.9)) throw Error('Неполная карта сайта');
      source=sitemapUrl;
    } catch { sitemap=null; }
    if(options.seedIndex) {
      index=validateIndex(options.seedIndex,0);
      fromArchive=true;
    } else if(!Object.keys(cards).length) throw error;
  }
  const checkAt=new Date().toISOString();
  let failures=0, updated=0;
  const indexedIds=new Set();
  const detailAttempts=new Set();
  async function loadDetail(id) {
    if (options.cacheDir) {
      try {const d=await readJson(path.join(options.cacheDir,id+'.json'));if(d.skin?.id===id)return d;} catch {}
    }
    return JSON.parse(await read(detailUrl(id)));
  }
  async function updateOne(id) {
    if(detailAttempts.has(id))return;
    detailAttempts.add(id);
    try {
      const d=await loadDetail(id);
      if(!available(d.skin))return;
      const fresh=detailsFor(baseCard(d.skin),d);
      cards[id]=fresh;updated++;
    } catch {failures++;}
  }
  if(index) {
    for (const h of index) {
      indexedIds.add(h.id);
      cards[h.id]={...(cards[h.id] || emptyCard(h)),...baseCard(h)};
    }
  }
  // Always retry missing details. Revisit existing skills after a day even if no unit was released.
  const ordered=[...(index?indexedIds:Object.keys(cards).map(Number))].sort((a,b)=>
    Number(Boolean(cards[a]?.detailVerified))-Number(Boolean(cards[b]?.detailVerified)));
  const retry=ordered.filter(id=>options.force || !cards[id].detailVerified || cards[id].associationSchema!==associationSchema ||
    Date.now()-Date.parse(cards[id].detailCheckedAt || 0)>86400000);
  await pooled(retry,concurrency,id=>updateOne(id));
  const values=Object.values(cards);
  // The sitemap includes battle transformations (e.g. Titan Eren), which are not collectible.
  // Only the RU hero index admits new units. Use the sitemap to check coverage of the saved list.
  const foundPages=new Set(sitemap||[]);
  const savedPagesVerified=Boolean(sitemap && values.every(c=>foundPages.has(c.id)));
  const missingDetails=values.filter(c=>!c.detailVerified).length;
  const missingAssociations=values.filter(c=>c.associationSchema!==associationSchema).length;
  const latestRelease=values.map(c=>c.releaseGlobal).sort().at(-1)||null;
  const verifiedIndex=Boolean(unchanged || index&&!fromArchive);
  const meta={version:digest(values.sort((a,b)=>a.id-b.id).map(c=>[c.id,c.heroId,c.group,c.name,c.title,c.kind,
    c.subKind,c.jobs,c.attribute,c.releaseGlobal,c.detailVersion])),checkedAt:verifiedIndex||savedPagesVerified?checkAt:(previous?.meta?.checkedAt||null),
    attemptedAt:checkAt,total:values.length,latestRelease,missingDetails,associationSchema,missingAssociations,updated,failedDetails:failures,
    partial:Boolean(missingDetails||missingAssociations||failures||!verifiedIndex),source,sourceVersionType:'content-sha256',
    latestListAvailable:verifiedIndex,indexLastModified,savedPagesVerified,indexError,sitemapEntries:sitemap?.length || 0};
  return {cards,meta};
}
module.exports={refreshCatalog,request,imageUrl,baseCard,detailsFor};
