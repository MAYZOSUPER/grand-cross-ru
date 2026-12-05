// Match every version in the supplied catalogue. Neither account ownership nor
// the order of screenshots or catalogue entries can resolve an ambiguous name.
window.GCStatIdentity=(()=>{
  const similarLetters={а:'a',в:'b',е:'e',к:'k',м:'m',н:'h',о:'o',р:'p',с:'c',т:'t',у:'y',х:'x'};
  function normalize(s){
    return String(s??'').replace(/\[(?:\/?b|-|[\da-f]{6,8})\]/gi,' ')
      .normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/ё/g,'е')
      .replace(/[авекмнорстух]/g,c=>similarLetters[c]).replace(/[^\p{L}\d]+/gu,' ').trim();
  }
  const list=v=>Array.isArray(v)?v:v?[v]:[];
  function build(cards,optionalAliases){
    const table=cards?.cards||cards||{},aliases=optionalAliases??window.GC_STAT_EN,en=aliases?.cards||aliases||{};
    const units=[],meta={ru:{profile:true,ult:true},en:{profile:true,ult:true}};
    for(const c of Object.values(table)){
      const id=Number(c?.id);
      if(!Number.isSafeInteger(id)||id<1)continue;
      const eng=en[id]||{},ruUlt=(c.skills||[]).filter(s=>s.slot==='ULT').map(s=>s.name);
      const entries=[{lang:'ru',name:c.name,title:c.title,group:c.group,ults:ruUlt},
        {lang:'en',name:eng.name,title:eng.title,group:eng.group,ults:eng.ults}];
      for(const entry of entries){
        const {lang}=entry;
        const name=normalize(entry.name),title=normalize(entry.title),group=normalize(entry.group);
        const ults=[...new Set(list(entry.ults).filter(Boolean).map(normalize).filter(Boolean))];
        if(!name||!title)meta[lang].profile=false;
        if(!ults.length)meta[lang].ult=false;
        if(name||title||ults.length)units.push({id,lang,name,title,group,ults});
      }
    }
    return {units,meta,total:new Set(units.map(r=>r.id)).size};
  }
  const panelMarker=/^(?:(?:lv|level|уровень героя)\s*\.?\s*\d|awaken\b|attribute\b|свойство\b|раса\b|race\b|combat class\b|attack\b|defen[cs]e\b|атака\b|оборона\b|affinity\b|близость\b|ingredients\b|change hero\b|материалы\b|наносит\b|inflicts\b)/i;
  const damageLine=/\d\s*%|(?:наносит|увеличивает|уменьшает|восстанавливает|inflicts|damage equal|the hero's|increases|decreases|recovers)/i;
  function observations(text){
    const a=String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),out=[];
    for(const raw of a.slice(0,55)){
      if(panelMarker.test(raw))break;
      if(raw.length>105||damageLine.test(raw))continue;
      const value=normalize(raw);
      if(value.length>1&&/[\p{L}]/u.test(value)&&value.split(' ').length<=12)out.push(value);
    }
    return out;
  }
  function distance(a,b,limit){
    if(Math.abs(a.length-b.length)>limit)return limit+1;
    let prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const next=[i];let smallest=i;
      for(let j=1;j<=b.length;j++){
        const v=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0));
        next[j]=v;smallest=Math.min(smallest,v);
      }
      if(smallest>limit)return limit+1;
      prev=next;
    }
    return prev[b.length];
  }
  function similarity(a,b){
    if(!a||!b)return 0;
    if(a===b)return 1;
    const x=a.replace(/ /g,''),y=b.replace(/ /g,'');
    if(x===y)return .985;
    const len=Math.max(x.length,y.length),limit=len>=18?3:len>=10?2:len>=5?1:0;
    if(!limit)return 0;
    const d=distance(x,y,limit);
    return d<=limit&&1-d/len>=.78?Math.min(.97,1-d/len):0;
  }
  function titleFragment(a,b){
    // Both ends must survive an obstruction. A common word from the middle
    // of a title is insufficient even when the box contains only one version.
    const full=a.replace(/ /g,''),part=b.replace(/ /g,'');
    const gap=full.length-part.length;
    if(gap<2||gap>5||part.length<9||part.length/full.length<.67)return 0;
    let left=0,right=0;
    while(left<part.length&&full[left]===part[left])left++;
    while(right<part.length-left&&full.at(-1-right)===part.at(-1-right))right++;
    return left>=3&&right>=4&&left+right===part.length ? .87 : 0;
  }
  function hits(value,other,obs,cache,fragment=false){
    if(!value)return [];
    const key=value+'|'+other+'|'+Number(fragment);
    if(cache.has(key))return cache.get(key);
    const matches=[];
    for(let i=0;i<obs.length;i++){
      const s=obs[i],exactPair=other&&value!==other&&(s===value+' '+other||s===other+' '+value);
      let fit=exactPair?1:similarity(value,s);
      if(fragment)fit=Math.max(fit,titleFragment(value,s));
      // Some OCR outputs split a wrapped title into two consecutive lines.
      if(i+1<obs.length&&obs[i+1]){
        const joined=s+' '+obs[i+1];
        fit=Math.max(fit,similarity(value,joined),fragment?titleFragment(value,joined):0);
      }
      if(fit)matches.push({fit,i});
    }
    cache.set(key,matches);return matches;
  }
  const bestFit=matches=>matches.reduce((v,h)=>Math.max(v,h.fit),0);
  const ids=a=>[...new Set(a)].sort((a,b)=>a-b);
  function rank(rows,field,gap=.085){
    const top=Math.max(0,...rows.map(v=>v[field]));
    return top?ids(rows.filter(v=>v[field]>0&&v[field]>=top-gap).map(v=>v.id)):[];
  }
  function match(index,ocr={},context={}){
    const text=String(ocr?.text||''),first=observations(text),extra=observations(context?.headerText);
    const obs=extra.length?[...first,'','','','','',...extra]:first;
    const profileValues=['atk','def','hp'].some(k=>Number.isFinite(ocr?.[k])&&ocr[k]>0);
    const ultValue=Number.isInteger(ocr?.ult)&&ocr.ult>=1&&ocr.ult<=6;
    const ultScreen=ultValue||/(?:\b(?:Lv|Level)\.?|Ур(?:овень)?\.?)\s*[1-6]\s*\/\s*6/i.test(text)&&
      /(?:Change\s+(?:Hero|Нег[оo])|Ingredients|Ultimate\s+Move|суперприем|сменить\s+героя)/i.test(text);
    const memo=new Map(),rows=[];
    for(const r of index.units){
      const nameHits=hits(r.name,r.title,obs,memo),titleHits=hits(r.title,r.name,obs,memo,true);
      let pair=0;
      if(r.title!==r.name){
        for(const n of nameHits)for(const t of titleHits){
          if(Math.abs(n.i-t.i)>3||Math.min(n.fit,t.fit)<.84)continue;
          if(n.i===t.i&&!(obs[n.i]===r.name+' '+r.title||obs[n.i]===r.title+' '+r.name))continue;
          if(Math.max(n.fit,t.fit)<.985)continue;
          pair=Math.max(pair,(n.fit+t.fit)/2);
        }
      }
      let ult=0;
      if(ultScreen)for(const value of r.ults)ult=Math.max(ult,bestFit(hits(value,'',obs,memo)));
      const row={...r,nameFit:bestFit(nameHits),titleFit:bestFit(titleHits),groupFit:bestFit(hits(r.group,'',obs,memo)),pair,ult};
      if(row.pair||row.nameFit||row.titleFit||row.ult||row.groupFit)rows.push(row);
    }
    const pairIds=rank(rows,'pair',.065),exactNames=ids(rows.filter(r=>r.nameFit>=.985).map(r=>r.id));
    const exactTitles=ids(rows.filter(r=>r.titleFit>=.985).map(r=>r.id)),exactUlt=ids(rows.filter(r=>r.ult>=.985).map(r=>r.id));
    const nameCandidates=pairIds.length?pairIds:exactNames.length?exactNames:rank(rows,'nameFit');
    const ultCandidates=exactUlt.length?exactUlt:rank(rows,'ult');
    const titleCandidates=exactTitles.length?exactTitles:rank(rows,'titleFit');
    const groupCandidates=rank(rows,'groupFit');
    const kind=ultScreen?(profileValues?'mixed':'ultimate'):profileValues||pairIds.length?'profile':'unknown';
    const out=(id,candidates,evidence,reason)=>({id,candidates:ids(candidates),reason,kind,evidence,
      confidence:id?'confirmed':candidates.length?'suggested':'unknown',ultCandidates,nameCandidates,titleCandidates});
    function conflict(all){return out(null,all,'conflict','Имя, титул или суперприем указывают на разные версии. Проверь скриншот.');}
    function opposing(id){
      const current=rows.filter(r=>r.id===id);
      return rows.filter(r=>r.id!==id&&(
        r.nameFit>=.985&&!current.some(m=>m.name===r.name)||
        r.titleFit>=.985&&!current.some(m=>m.title===r.title)||
        r.ult>=.985&&r.ults.some(s=>bestFit(hits(s,'',obs,memo))>=.985&&!current.some(m=>m.ults.includes(s)))
      )).map(r=>r.id);
    }
    if(pairIds.length&&exactUlt.length&&!pairIds.some(id=>exactUlt.includes(id)))return conflict([...pairIds,...exactUlt]);
    if(!pairIds.length&&exactNames.length&&exactTitles.length&&!exactNames.some(id=>exactTitles.includes(id)))return conflict([...exactNames,...exactTitles,...ultCandidates]);
    if(pairIds.length){
      if(pairIds.length>1)return out(null,pairIds,'name-title','Имя и титул подходят нескольким версиям.');
      const id=pairIds[0],compatible=r=>r.id===id&&r.pair>0&&index.meta[r.lang].profile;
      const supported=rows.filter(compatible);
      if(supported.length){
        const stray=opposing(id);
        if(stray.length)return conflict([id,...stray]);
        return out(id,pairIds,'name-title',supported.some(r=>r.nameFit>=.985&&r.titleFit>=.985)?
          'Имя и титул вместе определяют одну версию в полном каталоге.':
          'Прочитанных частей имени и титула достаточно, чтобы отличить эту версию среди всех карточек.');
      }
      return out(null,pairIds,'name-title','Подходит сочетание имени и титула, но на этом языке каталог заполнен частично.');
    }
    if(ultCandidates.length){
      if(exactNames.length&&exactUlt.length&&!exactNames.some(id=>exactUlt.includes(id)))return conflict([...exactNames,...exactUlt]);
      if(exactTitles.length&&exactUlt.length&&!exactTitles.some(id=>exactUlt.includes(id)))return conflict([...exactTitles,...exactUlt]);
      if(exactUlt.length===1&&rows.some(r=>r.id===exactUlt[0]&&r.ult>=.985&&index.meta[r.lang].ult&&
        r.ults.some(s=>s.replace(/ /g,'').length>=5&&bestFit(hits(s,'',obs,memo))>=.985))){
        const stray=opposing(exactUlt[0]);
        if(stray.length)return conflict([...exactUlt,...stray]);
        return out(exactUlt[0],ultCandidates,'ultimate','У этой версии уникальное название суперприема в полном каталоге.');
      }
      return out(null,ultCandidates,'ultimate',exactUlt.length>1?'Название суперприема общее для нескольких версий.':
        exactUlt.length?'Подтверди версию: полнота названий или длина совпадения недостаточны.':'Название суперприема прочитано приблизительно. Проверь варианты.');
    }
    if(nameCandidates.length)return out(null,nameCandidates,'name','Найдено имя героя. Для точной версии проверь титул.');
    if(titleCandidates.length)return out(null,titleCandidates,'title','Найден похожий титул. Требуется подтверждение имени и версии.');
    if(groupCandidates.length)return out(null,groupCandidates,'name','Распознано только имя персонажа без точной версии.');
    return out(null,[],'none','Название героя или суперприема пока не распознано.');
  }
  async function readEvidence(worker,canvas,ocr,index){
    const existing=match(index,ocr);
    if(existing.id||!worker||!canvas?.width||!canvas?.height)return {...existing,text:ocr?.text||''};
    // Both hero headings and the separate Ultimate Move title appear above the
    // character art. The crop excludes most of the HUD, description and prices.
    const w=canvas.width,h=canvas.height,isUlt=existing.kind==='ultimate',x=w*.13,y=h*(isUlt ? .012 : .035);
    const width=w*.74,height=h*(isUlt ? .145 : .225),scale=Math.min(7,1280/width,600/height);
    const area=document.createElement('canvas');area.width=Math.max(1,Math.round(width*scale));area.height=Math.max(1,Math.round(height*scale));
    const ctx=area.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,x,y,width,height,0,0,area.width,area.height);
    const response=await worker.recognize(area,{tessedit_pageseg_mode:'11',user_defined_dpi:'300'},{text:true});
    const headerText=response.data?.text||'',result=match(index,ocr,{headerText});
    return {...result,text:[ocr?.text,headerText].filter(Boolean).join('\n\n'),headerText};
  }
  return {build,match,readEvidence};
})();
