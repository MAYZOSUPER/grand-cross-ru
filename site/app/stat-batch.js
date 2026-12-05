window.GCStatBatch=(()=>{
  const names={...linkStatNames,ult:'Уровень суперприёма'};
  const modes={base:'Без экипировки',gear:'С экипировкой'};
  const fields=Object.keys(names);
  const number=(field,value)=>field==='ult'?value+'/6':Number(value).toLocaleString('ru');
  const owner=f=>Number(f.manualHero??f.match?.id)||0;
  const raw=(f,k)=>Object.hasOwn(f.overrides,k)?f.overrides[k]:f.values[k]??'';
  function values(f){
    const read={},invalid=[];
    for(const k of fields){
      const str=String(raw(f,k)).trim().replace(/\s/g,'');
      if(!str)continue;
      const n=Number(str);
      if(!/^\d+$/.test(str)||!Number.isSafeInteger(n)||n<1||n>(k==='ult'?6:10000000))invalid.push(names[k]);
      else read[k]=n;
    }
    return {read,invalid};
  }
  function review(f){
    if(f.pending)return 'Ожидает распознавания';
    if(!f.decoded)return 'Файл не открылся';
    if(!card(owner(f)))return !f.match?.id&&f.match?.reason||'Выбери версию героя';
    const {read,invalid}=values(f);
    if(invalid.length)return 'Проверь значение поля «'+invalid.join(', ')+'»';
    if(!Object.keys(read).length)return 'Не удалось прочитать числа';
    const stats=Object.keys(read).filter(k=>k!=='ult').length;
    if(!f.partialOK&&(stats>0&&stats<3||['ultimate','mixed'].includes(f.match?.kind)&&!read.ult))return 'Часть чисел не прочитана';
    return '';
  }
  function plan(s){
    const groups=new Map(),entries=new Map(),issues=[],conflicts=[],profiles={};
    let needMode=false,changes=0;
    for(const f of s.screens){
      if(f.skip)continue;
      const issue=review(f);
      if(issue){issues.push({f,issue});continue;}
      const id=owner(f),mode=f.mode||s.batchMode;
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(f);
      for(const [k,n] of Object.entries(values(f).read)){
        if(k!=='ult'&&!mode){needMode=true;continue;}
        const kit=k==='ult'?'ult':mode,tag=id+'-'+kit+'-'+k;
        if(!entries.has(tag))entries.set(tag,{id,k,kit,tag,options:new Map()});
        const list=entries.get(tag).options;
        if(!list.has(n))list.set(n,[]);
        list.get(n).push(f);
      }
    }
    for(const field of entries.values()){
      const {id,k,kit,tag,options}=field;
      let value=options.keys().next().value;
      if(options.size>1){
        field.signature=JSON.stringify([...options].map(([n,files])=>[n,files.map(f=>f.seq)]));
        const decision=s.decisions[tag];
        if(!decision||decision.signature!==field.signature){conflicts.push(field);continue;}
        field.choice=decision.value;
        if(decision.value==='skip')continue;
        value=decision.value;
        if(!options.has(value)){conflicts.push(field);continue;}
      }
      const old=state.linkBuild?.[id]||{};
      if((k==='ult'?old.ult:old[kit]?.[k])===value&&owned(id))continue;
      const profile=profiles[id]||={...old};
      if(k==='ult')profile.ult=value;
      else profile[kit]={...profile[kit],[k]:value};
      changes++;
    }
    return {groups,entries,issues,conflicts,profiles,changes,needMode};
  }
  const variants=(selected,inherit)=>option('',inherit,selected)+Object.entries(modes).map(([v,n])=>option(v,n,selected)).join('');
  function collectionOptions(f,term){
    const ids=filterCards(Object.values(heroes).map(h=>h.id),{...baseFilters(),q:term});
    const id=owner(f);
    if(id&&!ids.includes(id))ids.push(id);
    ids.sort((a,b)=>Number(owned(b))-Number(owned(a))||full(a).localeCompare(full(b),'ru'));
    return option('','Выбери точную версию',id)+ids.map(i=>option(i,full(i)+' · '+(propertyLabels[card(i).attribute]||'')+(owned(i)?' · в коллекции':''),id)).join('');
  }
  function suggestions(s,f){
    const inBatch=new Set(s.screens.filter(g=>g!==f&&!g.skip&&owner(g)&&['profile','mixed'].includes(g.match?.kind)).map(owner));
    const known=f.match?.candidates||[];
    const list=known.length?[...new Set(known)]:[...inBatch];
    return list.filter(id=>card(id)).sort((a,b)=>Number(inBatch.has(b))-Number(inBatch.has(a))||Number(owned(b))-Number(owned(a))).slice(0,8).map(id=>btn('batchHero:'+id,full(id)+(inBatch.has(id)?' · есть карточка в загрузке':''),'btn')).join('');
  }
  function editor(s,source){
    const f=s.screens[s.active],why=review(f),suggest=suggestions(s,f);
    return `<div class="controls">${btn('batchBack','← Ко всем снимкам','linkbtn')}</div><div class="stat-layout">${source(s)}<section class="stat-review"><h3>Проверка снимка</h3>
      ${f.match?.reason?`<p class="meta">${esc(f.match.reason)}</p>`:''}
      ${suggest?`<div class="batch-suggestions">${suggest}</div>`:''}
      <label class="field">Поиск по каталогу<input id="batchSearch" type="search" value="${esc(s.batchSearch||'')}" placeholder="Имя или титул"></label>
      <label class="field">Версия героя<select id="batchOwner">${collectionOptions(f,s.batchSearch||'')}</select></label>
      <label class="field">Экипировка на этом снимке<select id="batchFileMode">${variants(f.mode,'Как во всей загрузке')}</select></label>
      ${fields.map(k=>`<label class="field">${names[k]}${k==='ult'?`<select data-batch-field="ult">${option('','Пропустить',raw(f,k))}${[1,2,3,4,5,6].map(n=>option(n,n+'/6',raw(f,k))).join('')}</select>`:`<input inputmode="numeric" data-batch-field="${k}" value="${esc(raw(f,k))}" placeholder="Пропустить">`}</label>`).join('')}
      <p class="meta" id="batchIssue">${esc(why)}</p><div class="controls">${btn('batchAccept','Подтвердить снимок','primary')}${btn('batchSkip:'+f.seq,'Пропустить снимок','linkbtn')}</div></section></div>`;
  }
  function fileRow(f,why){
    return `<div class="batch-file"><div>${f.decoded?`<img src="${f.url}" alt="" loading="lazy">`:''}<span><b>${esc(f.name)}</b><small>${esc(why)}</small></span></div><div class="controls">${btn('batchEdit:'+f.seq,'Проверить')}${btn('batchSkip:'+f.seq,f.skip?'Вернуть':'Пропустить','linkbtn')}</div></div>`;
  }
  function conflictRow(field){
    return `<div class="batch-conflict"><b>${esc(full(field.id))}</b><p>${names[field.k]}${field.k==='ult'?'':' · '+modes[field.kit]}</p><div class="controls">${[...field.options].map(([n,files])=>btn('batchDecision:'+field.tag+':'+n,(field.choice===n?'✓ ':'')+number(field.k,n)+' · '+files.map(f=>f.name).join(', '))).join('')}${btn('batchDecision:'+field.tag+':skip',field.choice==='skip'?'✓ Поле пропущено':'Пропустить поле','linkbtn')}</div></div>`;
  }
  function groupRow(id,files,s,entries){
    const summary=[],sections=new Map();
    for(const f of files){
      const {read}=values(f);
      const text=Object.entries(read).map(([k,n])=>names[k]+' '+number(k,n)).join(' · ');
      const kit=f.mode||s.batchMode;
      summary.push(fileRow(f,text+(kit?' · '+modes[kit]:'')));
      for(const [k,n] of Object.entries(read)){
        const group=k==='ult'?'ult':kit||'unknown';
        if(!sections.has(group))sections.set(group,new Map());
        const byField=sections.get(group);
        if(!byField.has(k))byField.set(k,new Set());
        byField.get(k).add(n);
      }
    }
    const numbers=[...sections].map(([group,values])=>{
      const line=[...values].map(([k,ns])=>{
        const choice=entries.get(id+'-'+group+'-'+k)?.choice;
        if(choice==='skip')return names[k]+' · пропущено';
        return names[k]+' '+(choice?number(k,choice):[...ns].map(n=>number(k,n)).join(' или '));
      }).join(' · ');
      return '<small>'+esc((modes[group]?modes[group]+' · ':'')+line)+'</small>';
    }).join('');
    return `<details class="batch-group"><summary><span class="mini">${img(id)}<span><b>${esc(full(id))}</b><small>${files.length} сним. ${owned(id)?'':' · добавится в «Мои герои»'}</small>${numbers}</span></span></summary>${summary.join('')}</details>`;
  }
  function html(s,source){
    const notice=s.notice?`<p class="note" role="status">${esc(s.notice)}</p>`:'';
    if(s.batchEditing&&s.screens[s.active])return notice+editor(s,source);
    const p=plan(s),skipped=s.screens.filter(f=>f.skip),pending=s.screens.filter(f=>f.pending&&!f.skip);
    const decided=[...p.entries.values()].filter(field=>field.choice!==undefined);
    const canSave=p.changes&&!p.needMode&&!p.issues.length&&!p.conflicts.length;
    return `<p class="sub">Выбери карточки героев и экраны суперприёмов в любом порядке. Сайт сопоставит версии и прочитает числа на этом устройстве.</p>
      <div class="stat-upload batch-drop"><label class="btn" for="statFiles">${s.screens.length?'Добавить снимки':'Выбрать снимки'}</label><input id="statFiles" type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" multiple><span class="meta">Или перетащи сюда PNG, JPG, WebP</span></div>${notice}
      ${!s.screens.length?btn('statSingle','Указать героя вручную','linkbtn'):`${pending.length?btn('batchResume','Продолжить распознавание · '+pending.length):''}
      ${s.screens.some(f=>!f.skip&&['atk','def','hp'].some(k=>raw(f,k)!==''))?`<label class="field batch-mode">Экипировка на карточках<select id="batchMode">${variants(s.batchMode,'Выбери вариант экипировки')}</select></label><p class="meta">Для отдельной карточки вариант можно изменить при проверке.</p>`:''}
      ${p.issues.length||p.conflicts.length?`<section class="batch-section"><h3>Нужна проверка · ${p.issues.length+p.conflicts.length}</h3>${p.issues.map(({f,issue})=>fileRow(f,issue)).join('')}${p.conflicts.map(conflictRow).join('')}</section>`:''}
      ${p.groups.size?`<section class="batch-section"><h3>Снимки по героям · ${p.groups.size}</h3>${[...p.groups].map(([id,files])=>groupRow(id,files,s,p.entries)).join('')}</section>`:''}
      ${decided.length?`<details class="batch-group"><summary>Проверенные расхождения · ${decided.length}</summary>${decided.map(conflictRow).join('')}</details>`:''}
      ${skipped.length?`<details class="batch-group"><summary>Пропущенные снимки · ${skipped.length}</summary>${skipped.map(f=>fileRow(f,'Пропущено')).join('')}</details>`:''}
      <div class="batch-save"><small role="status">${p.issues.length||p.conflicts.length?'Проверь спорные совпадения и значения.':p.needMode?'Укажи экипировку для характеристик.':p.changes?`Героев с изменениями · ${Object.keys(p.profiles).length}. Новых значений · ${p.changes}.`:'Новых значений для сохранения нет.'}</small><button type="button" class="primary" data-act="batchSave" ${canSave?'':'disabled'}>Сохранить всю прокачку</button></div>`}`;
  }
  function bind(get,draw,resume,done,preview){
    function perform(cb){const s=get();if(s?.batch&&!s.busy){cb(s);draw(s);}}
    function edit(s,seq){
      const i=s.screens.findIndex(f=>f.seq===Number(seq));if(i<0)return;
      s.active=i;s.batchEditing=true;s.batchSearch='';s.crop=null;s.zoom=false;s.notice='';
    }
    actions.batchEdit=seq=>perform(s=>{edit(s,seq);preview(s,s.screens[s.active]);});
    actions.batchBack=()=>perform(s=>{s.batchEditing=false;s.crop=null;s.notice='';});
    actions.batchHero=id=>perform(s=>{if(card(id))s.screens[s.active].manualHero=Number(id);});
    actions.batchSkip=seq=>perform(s=>{const f=s.screens.find(f=>f.seq===Number(seq));if(f)f.skip=!f.skip;s.batchEditing=false;s.crop=null;s.notice='';});
    actions.batchAccept=()=>perform(s=>{
      const f=s.screens[s.active],pending=f.pending&&!f.decoded;
      const issue=review({...f,partialOK:true,pending});
      if(issue){s.notice=issue;return;}
      f.partialOK=true;f.pending=false;
      f.skip=false;s.batchEditing=false;s.crop=null;s.notice='';
    });
    actions.batchDecision=(tag,v)=>perform(s=>{
      const field=plan(s).entries.get(tag);
      if(field?.options.size>1&&(v==='skip'||field.options.has(Number(v))))s.decisions[tag]={signature:field.signature,value:v==='skip'?'skip':Number(v)};
    });
    actions.batchResume=()=>{const s=get();if(s?.batch&&!s.busy)resume(s,s.screens.filter(f=>f.pending&&!f.skip),true);};
    for(const type of ['dragover','drop'])document.addEventListener(type,e=>{
      if(!e.target.closest?.('.batch-drop'))return;
      e.preventDefault();
      const s=get();if(type==='drop'&&s?.batch&&!s.busy)resume(s,Array.from(e.dataTransfer?.files||[]));
    });
    actions.batchSave=()=>{
      const s=get();if(!s?.batch||s.busy)return;
      const p=plan(s);
      if(!p.changes||p.needMode||p.issues.length||p.conflicts.length)return;
      const added=Object.keys(p.profiles).filter(id=>!owned(+id)).length;
      const before=importLinks.capture();
      if(commitLinkProfiles(p.profiles))done(p,added,before);
      else{s.notice='Браузер не смог сохранить профиль. Освободи место в хранилище и повтори сохранение. Снимки открыты для проверки.';draw(s);}
    };
    document.addEventListener('input',e=>{
      const s=get(),el=e.target;if(!s?.batch||!el.closest('#statImportBody')||s.busy)return;
      const f=s.screens[s.active];
      if(el.id==='batchSearch'){s.batchSearch=el.value;document.getElementById('batchOwner').innerHTML=collectionOptions(f,el.value);}
      if(fields.includes(el.dataset.batchField)){f.overrides[el.dataset.batchField]=el.value;document.getElementById('batchIssue').textContent=review(f);}
    });
    document.addEventListener('change',e=>{
      const s=get(),el=e.target;if(!s?.batch||!el.closest('#statImportBody')||s.busy)return;
      if(el.id==='batchMode'){s.batchMode=el.value;draw(s);}
      if(el.id==='batchOwner'){s.screens[s.active].manualHero=Number(el.value);draw(s);}
      if(el.id==='batchFileMode'){s.screens[s.active].mode=el.value;draw(s);}
    });
  }
  return {html,bind};
})();
