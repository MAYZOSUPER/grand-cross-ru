(() => {
  const keys=['atk','def','hp','ult'];
  const labels={...linkStatNames,ult:'Уровень суперприёма'};
  const kit={base:'Без экипировки',gear:'С экипировкой'};
  let session=null;
  const root=()=>document.getElementById('statImportBody');
  const current=s=>session===s&&document.getElementById('dialog').open&&root();
  let apiPromise=null;
  const assetUrl=name=>new URL('./assets/stat-ocr-6.0.1/'+name,document.baseURI).href;
  function bytes(name){
    return Uint8Array.from(atob(window.GC_STAT_OCR[name]),ch=>ch.charCodeAt(0));
  }
  function scriptUrl(s,name){
    if(!window.GC_STAT_OCR)return assetUrl(name);
    const url=URL.createObjectURL(new Blob([bytes(name)],{type:'text/javascript'}));
    s.urls.push(url);return url;
  }
  function localModelFetch(routes){
    const builtin=self.fetch.bind(self);
    self.fetch=(input,options)=>{
      const url=typeof input==='string'?input:input.url||String(input);
      if(Object.hasOwn(routes,url))return Promise.resolve(new Response(Uint8Array.from(atob(routes[url]),ch=>ch.charCodeAt(0))));
      if(url.startsWith('data:')||url.startsWith('blob:'))return builtin(input,options);
      return Promise.reject(Error('Unknown offline resource'));
    };
  }
  function offlineWorker(s){
    const routes={};
    for(const code of ['rus','eng']){
      const name=code+'.traineddata.gz';routes[assetUrl(name)]=window.GC_STAT_OCR[name];
    }
    const parts=['('+localModelFetch.toString()+')('+JSON.stringify(routes)+');\n',bytes('tesseract-core-lstm.wasm.js'),'\n;',bytes('worker.min.js')];
    const url=URL.createObjectURL(new Blob(parts,{type:'text/javascript'}));
    s.urls.push(url);return url;
  }
  function loadApi(s){
    if(window.Tesseract)return Promise.resolve(window.Tesseract);
    if(!apiPromise)apiPromise=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.onload=()=>resolve(window.Tesseract);
      tag.onerror=()=>{apiPromise=null;tag.remove();reject(Error('OCR library'));};
      tag.src=scriptUrl(s,'tesseract.min.js');document.head.appendChild(tag);
    });
    return apiPromise;
  }
  async function getWorker(s){
    if(s.worker)return s.worker;
    const epoch=s.epoch;
    const api=await loadApi(s);
    if(!current(s)||s.epoch!==epoch)throw Error('Closed');
    const offline=Boolean(window.GC_STAT_OCR);
    const worker=await api.createWorker('rus+eng',1,{
      workerPath:offline?offlineWorker(s):assetUrl('worker.min.js'),workerBlobURL:false,
      corePath:offline?undefined:assetUrl('tesseract-core-lstm.wasm.js'),
      langPath:assetUrl(''),cacheMethod:offline?'none':'write',cachePath:'grand-cross-stat-v6',
      errorHandler:()=>{},
      logger:event=>{
        if(!current(s)||!s.busy)return;
        if(event.status==='recognizing text')setStatus(s,(s.prefix||'Читаем изображение')+' · '+Math.round(event.progress*100)+'%');
      }
    });
    if(!current(s)||s.epoch!==epoch){await worker.terminate();throw Error('Closed');}
    s.worker=worker;return worker;
  }
  function stopReading(s){
    s.epoch++;s.stop=true;
    s.worker?.terminate().catch(()=>{});s.worker=null;
    s.abortRead?.();
  }
  async function boundedRead(s,job){
    let timer;
    try{
      return await Promise.race([job(),new Promise((_,reject)=>{
        s.abortRead=()=>reject(Error('Interrupted'));
        timer=setTimeout(()=>stopReading(s),120000);
      })]);
    }finally{clearTimeout(timer);s.abortRead=null;}
  }

  function dispose(){
    const s=session;
    if(!s)return;
    session=null;
    stopReading(s);
    for(const url of s.urls)URL.revokeObjectURL(url);
    for(const file of s.screens)URL.revokeObjectURL(file.url);
    document.getElementById('dialog').classList.remove('stat-dialog');
  }
  async function decodeImage(file){
    const pic=new Image();pic.src=file.url;await pic.decode();
    const scale=Math.min(1,2400/Math.max(pic.naturalWidth,pic.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(pic.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(pic.naturalHeight*scale));
    canvas.getContext('2d',{willReadFrequently:true}).drawImage(pic,0,0,canvas.width,canvas.height);
    return canvas;
  }
  async function previewPending(s,f){
    if(!f?.pending||f.decoded)return;
    try{
      const canvas=await decodeImage(f);
      f.decoded=true;f.width=canvas.width;f.height=canvas.height;
    }catch{f.pending=false;f.note='Не удалось открыть этот файл как изображение.';}
    if(current(s)&&!s.busy&&s.batchEditing&&s.screens[s.active]===f)draw(s);
  }

  function heroOptions(term,id){
    const ids=filterCards(state.owned,{...baseFilters(),q:term}).sort((a,b)=>full(a).localeCompare(full(b),'ru'));
    return option('','Выбери версию героя',id||'')+ids.map(i=>option(i,full(i)+' · '+(propertyLabels[card(i).attribute]||''),id)).join('');
  }
  function ownedPicker(s){
    if(!state.owned.length)return `<p>Сначала добавь героя в коллекцию. Тогда его прокачку можно будет привязать к нужной версии.</p>${btn('statRoster','Открыть каталог','primary')}`;
    return `<label class="field">Поиск по моим героям<input id="statHeroSearch" type="search" placeholder="Имя или титул" value="${esc(s.search)}"></label><label class="field">Герой из коллекции<select id="statHero">${heroOptions(s.search,s.hero)}</select></label>`;
  }
  function heroBand(s){
    return `<div class="mini stat-identity">${img(s.hero)}<div><b>${esc(full(s.hero))}</b><small>${esc(propertyLabels[card(s.hero)?.attribute]||'')}</small></div></div>`;
  }
  function proposals(s,k){
    const found=new Map();
    for(const f of s.screens){
      const value=f.values?.[k];
      if(!Number.isInteger(value))continue;
      if(!found.has(value))found.set(value,[]);
      found.get(value).push(f.name);
    }
    return found;
  }
  function fieldValue(s,k){
    if(Object.hasOwn(s.edits,k))return s.edits[k];
    const found=proposals(s,k);
    return found.size===1?String(found.keys().next().value):'';
  }
  function currentValue(s,k){
    const profile=state.linkBuild?.[s.hero]||{};
    return k==='ult'?profile.ult:profile[s.mode]?.[k];
  }
  function showValue(k,value){
    return k==='ult'?value+'/6':Number(value).toLocaleString('ru');
  }
  function fieldNote(s,k){
    const found=proposals(s,k),old=currentValue(s,k);
    const existing=old?'В профиле · '+showValue(k,old):'';
    const source=found.size===1&&s.screens.length>1?' · '+[...found.values()][0].join(', '):'';
    const origin=Object.hasOwn(s.edits,k)?(s.edits[k]?'Проверено вручную':'Пропущено'):found.size>1?'Значения на снимках различаются':found.size===1?'Считано со скриншота'+source:'Заполни, если значение видно';
    return [existing,origin].filter(Boolean).join(' · ');
  }
  function fieldRow(s,k){
    const val=fieldValue(s,k),found=proposals(s,k);
    const input=k==='ult'?`<select id="stat-${k}" data-stat-field="${k}">${option('','Пропустить',val)}${[1,2,3,4,5,6].map(n=>option(n,n+'/6',val)).join('')}</select>`:
      `<input id="stat-${k}" data-stat-field="${k}" type="text" inputmode="numeric" autocomplete="off" value="${esc(val)}" placeholder="Пропустить">`;
    const disputed=found.size>1?`<div class="stat-variants">${[...found].map(([n,files])=>`<button class="linkbtn" type="button" data-act="statUse:${k}:${n}" title="${esc(files.join(', '))}">${showValue(k,n)}</button>`).join('')}${btn('statSkip:'+k,'Пропустить','linkbtn')}</div>`:'';
    return `<div class="stat-field"><label class="field" for="stat-${k}">${labels[k]}${input}</label><small id="statNote-${k}">${esc(fieldNote(s,k))}</small>${disputed}</div>`;
  }
  function mergePreview(s){
    const old=state.linkBuild?.[s.hero]||{},next={...old};
    let count=0,invalid=false,needMode=false,conflict=false;
    for(const k of keys){
      if(!Object.hasOwn(s.edits,k)&&proposals(s,k).size>1)conflict=true;
      const str=fieldValue(s,k).trim();
      if(!str)continue;
      const n=k==='ult'?Number(str):Number(str.replace(/[\s\u00a0\u202f]/g,''));
      if(!/^[\d\s]+$/.test(str)||!Number.isSafeInteger(n)||n<1||n>(k==='ult'?6:10000000)){invalid=true;continue;}
      if(k==='ult'){if(old.ult!==n)count++;next.ult=n;}
      else if(s.mode){if(old[s.mode]?.[k]!==n)count++;next[s.mode]={...next[s.mode],[k]:n};}
      else needMode=true;
    }
    return {next,count,invalid,needMode,conflict};
  }
  function footer(s){
    const m=mergePreview(s);
    const why=!s.screens.some(f=>f.decoded&&!f.foreign)?'Добавь читаемый скриншот выбранного героя.':m.conflict?'Выбери одно из расходящихся значений или пропусти поле.':m.invalid?'Введи целые положительные значения.':m.needMode?'Укажи, была ли надета экипировка.':!m.count?'Новых значений для сохранения пока нет.':'';
    const preview=s.mode&&m.next[s.mode]?Object.keys(linkStatNames).filter(k=>m.next[s.mode][k]).map(k=>labels[k]+' +'+Math.floor(m.next[s.mode][k]*((m.next.ult||1)+4)/100).toLocaleString('ru')).join(' · '):'';
    const transfer=preview?`<div class="stat-transfer"><b>Передача характеристик · ${(m.next.ult||1)+4}%</b><div>${esc(preview)}</div>${!m.next.ult?'<small>Пока принят суперприём 1/6.</small>':''}</div>`:'';
    return `${transfer}<p class="meta">Сохранятся только заполненные поля. Остальные значения профиля сохранятся прежними.</p>
      ${why?`<p class="meta" role="status">${esc(why)}</p>`:''}
      <button type="button" data-act="statSave" class="primary" ${why||s.busy?'disabled':''}>Сохранить прокачку${m.count?' · '+m.count:''}</button>`;
  }
  function setStatus(s,msg){
    s.status=msg;const el=document.getElementById('statStatus');if(current(s)&&el)el.textContent=msg;
  }
  function upload(s){
    return `<div class="stat-upload"><label class="btn" for="statFiles">${s.screens.length?'Добавить экран этого героя':'Выбрать скриншот'}</label><input id="statFiles" type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" multiple ${!s.hero?'disabled':''}><span class="meta">PNG, JPG, WebP</span></div>`;
  }
  function sourcePanel(s){
    const f=s.screens[s.active];
    const crop=s.crop&&s.crop.file===f;
    const box=crop&&s.crop.b?rect(s.crop.a,s.crop.b):null;
    const mark=box?`<span class="stat-region" style="left:${box.x*100}%;top:${box.y*100}%;width:${box.w*100}%;height:${box.h*100}%"></span>`:crop&&s.crop.a?`<span class="stat-point" style="left:${s.crop.a.x*100}%;top:${s.crop.a.y*100}%"></span>`:'';
    return `<section class="stat-source"><label class="field">Исходный скриншот<select id="statScreen">${s.screens.map((f,i)=>option(i,`${i+1} · ${f.name}`,s.active)).join('')}</select></label>
      ${f.decoded?`<div class="stat-viewport ${s.zoom?'stat-zoom':''}" style="--stat-image-width:${f.width}px"><div class="stat-map ${crop?'stat-cropping':''}"><img src="${f.url}" width="${f.width}" height="${f.height}" alt="Скриншот выбранного героя" draggable="false">${mark}</div></div><button type="button" class="linkbtn" data-act="statZoom" aria-pressed="${s.zoom?'true':'false'}">${s.zoom?'Показать экран целиком':'Увеличить скриншот'}</button>`:''}
      ${f.note?`<p class="note">${esc(f.note)}</p>`:''}
      ${crop?`<p role="status" class="meta">${box?'Область выделена.':s.crop.a?'Нажми на противоположный угол числа.':'Нажми на первый угол числа на изображении.'}</p><div class="controls">${box?btn('statReadCrop','Прочитать выделение','primary'):''}${btn('statCancelCrop','Отменить выделение')}</div>`:
      f.decoded&&!f.foreign?`<details class="stat-tools"><summary>Прочитать отдельное число</summary><p class="meta">Выдели на снимке только цифры нужного значения. Для суперприёма выбери текущий уровень.</p><label class="field">Поле<select id="statCropField">${keys.map(k=>option(k,labels[k],s.cropKey)).join('')}</select></label>${btn('statCrop','Выделить на скриншоте')}</details>`:''}
      ${f.text?`<details class="stat-tools"><summary>Распознанный текст</summary><pre>${esc(f.text.slice(0,6000))}</pre></details>`:''}
      <div class="controls mt">${f.decoded?btn('statRetry','Прочитать ещё раз','linkbtn'):''}${btn('statRemove','Убрать экран','linkbtn')}</div></section>`;
  }
  function draw(s){
    if(!current(s))return;
    if(s.busy){root().innerHTML=`<div class="stat-working" role="status"><p id="statStatus">${esc(s.status)}</p><progress aria-label="Распознавание"></progress></div>${btn('statStop','Перейти к ручной проверке')}`;return;}
    if(s.batch){root().innerHTML=GCStatBatch.html(s,sourcePanel);return;}
    const files=s.screens.length;
    const instruction='<p class="sub">Выбери точную версию героя. Загрузи его карточку с атакой, обороной и ОЗ. Если уровень суперприёма виден на другом экране, добавь и его. Снимки обрабатываются на этом устройстве.</p>';
    root().innerHTML=`${files||s.fixed?heroBand(s):instruction+ownedPicker(s)}${s.fixed&&!files?instruction:''}
      ${state.owned.length?upload(s):''}${s.notice?`<p class="note" role="status">${esc(s.notice)}</p>`:''}
      ${files?`<button type="button" class="linkbtn stat-jump" data-act="statToFields">К проверке значений ↓</button><div class="stat-layout">${sourcePanel(s)}<section class="stat-review"><h3>Сверь значения</h3><label class="field">Характеристики на скриншоте<select id="statMode">${option('','Выбери вариант экипировки',s.mode)}${Object.entries(kit).map(([k,t])=>option(k,t,s.mode)).join('')}</select></label><p class="meta">Значения без экипировки используются в обычном PvP. Для PvP с экипировкой и PvE хранятся отдельные значения.</p>
        ${keys.map(k=>fieldRow(s,k)).join('')}<div id="statFooter">${footer(s)}</div></section></div>`:''}`;
  }

  function newSession(id,batch=false){
    dispose();
    const fixed=owned(Number(id));
    const s={hero:fixed?Number(id):0,fixed,mode:'',search:'',screens:[],urls:[],active:0,edits:{},busy:false,status:'',notice:'',worker:null,epoch:0,crop:null,cropKey:'atk',zoom:false};
    Object.assign(s,{batch,batchMode:'',decisions:{},sequence:0,batchEditing:false});
    if(batch)s.index=GCStatIdentity.build(Object.values(heroes),window.GC_STAT_EN);
    session=s;
    document.getElementById('dialog').classList.add('stat-dialog');
    modal('Импорт прокачки','<div id="statImportBody"></div>');draw(s);
  }
  function foreignHero(s,text){
    // Only a unique, complete localized title and name can contradict the chosen version.
    const normalize=t=>clean(t).replace(/[^а-яa-z0-9]+/g,' ').trim();
    const evidence=' '+normalize(text)+' ';
    const matches=Object.values(heroes).filter(h=>h.title&&h.name&&evidence.includes(' '+normalize(full(h.id))+' '));
    return matches.length===1&&matches[0].id!==s.hero?matches[0]:null;
  }
  async function recognize(s,f){
    const canvas=await decodeImage(f);f.decoded=true;f.width=canvas.width;f.height=canvas.height;
    if(!current(s))return;
    try{
      if(s.stop)return;
      const result=await boundedRead(s,async()=>{
        const worker=await getWorker(s),ocr=await GCStatReader.read(worker,canvas);
        if(s.batch&&current(s)&&!s.stop){
          let match;
          try{match=await GCStatIdentity.readEvidence(worker,canvas,ocr,s.index);}
          catch{match=GCStatIdentity.match(s.index,ocr);}
          return {...ocr,match};
        }
        return ocr;
      });
      if(!current(s)||s.stop)return;
      if(s.batch){
        f.values=result;f.match=result.match;f.text=f.match?.text||result.text||'';f.note='';
        return;
      }
      const different=foreignHero(s,result.text||'');
      f.foreign=!!different;f.text=result.text||'';f.values=different?{}:result;
      f.note=different?'На скриншоте прочитана другая версия героя · '+full(different.id)+'. Проверь выбранный экран.':keys.some(k=>Number.isInteger(result[k]))?'':'Не удалось уверенно прочитать числа. Выдели нужное число или введи его по скриншоту.';
    }catch{
      if(current(s))f.note=s.stop?'Распознавание остановлено. Введи видимые значения вручную.':'Не удалось запустить распознавание. Можно повторить попытку или ввести видимые числа вручную.';
    }
  }
  async function processFiles(s,files,retry=false){
    if(!current(s)||s.busy||(!s.batch&&!owned(s.hero))||!files.length)return;
    s.busy=true;s.stop=false;s.notice='';s.crop=null;s.status='Готовим распознавание…';draw(s);
    try{
      const queue=[];
      let duplicates=0;
      for(const input of files){
        if(!current(s))return;
        if(!retry&&!(input.type?['image/png','image/jpeg','image/webp'].includes(input.type):/\.(png|jpe?g|webp)$/i.test(input.name))){s.notice='Для импорта выбери PNG, JPG или WebP.';continue;}
        if(retry){queue.push(input);continue;}
        let hash='';
        if(s.batch&&window.crypto?.subtle){
          try{hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await input.arrayBuffer()))).join('.');}catch{}
          if(!current(s))return;
          if(hash&&s.screens.some(f=>f.hash===hash)){duplicates++;continue;}
        }
        const f={url:URL.createObjectURL(input),name:input.name,values:{},decoded:false,text:'',note:'',overrides:{},seq:++s.sequence,pending:true,hash};
        s.screens.push(f);queue.push(f);if(!s.batch)s.active=s.screens.length-1;
      }
      if(duplicates)s.notice=[s.notice,'Повторных снимков пропущено · '+duplicates+'.'].filter(Boolean).join(' ');
      for(const [i,f] of queue.entries()){
        if(!current(s)||s.stop)break;
        if(s.batch&&retry){f.match=null;f.values={};f.text='';f.note='';f.partialOK=false;}
        s.prefix=`Читаем ${i+1} из ${queue.length} · ${f.name}`;setStatus(s,s.prefix);
        try{await recognize(s,f);}catch{f.note='Не удалось открыть этот файл как изображение.';}
        f.pending=Boolean(s.stop);
      }
    }finally{if(current(s)){s.prefix='';s.busy=false;draw(s);}}
  }

  function rect(a,b){return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(b.x-a.x),h:Math.abs(b.y-a.y)};}
  function redrawImage(s){
    const viewport=root()?.querySelector('.stat-viewport'),dialog=document.getElementById('dialog');
    const x=viewport?.scrollLeft||0,y=viewport?.scrollTop||0,top=dialog.scrollTop;
    draw(s);root()?.querySelector('.stat-viewport')?.scrollTo(x,y);dialog.scrollTop=top;
  }
  actions.statZoom=()=>{if(session){session.zoom=!session.zoom;redrawImage(session);}};
  actions.statCrop=()=>{
    const s=session;if(!s||s.busy)return;
    s.crop={file:s.screens[s.active],key:s.cropKey,a:null,b:null};redrawImage(s);
    root().querySelector('.stat-map')?.scrollIntoView({block:'center'});
  };
  actions.statCancelCrop=()=>{if(session){session.crop=null;draw(session);}};
  actions.statReadCrop=async()=>{
    const s=session,c=s?.crop;
    if(!s||s.busy||!c?.b)return;
    const r=rect(c.a,c.b);
    s.busy=true;s.stop=false;s.status='Читаем выделенное число…';draw(s);
    try{
      const canvas=await decodeImage(c.file),small=document.createElement('canvas');
      small.width=Math.max(1,Math.round(canvas.width*r.w));small.height=Math.max(1,Math.round(canvas.height*r.h));
      small.getContext('2d').drawImage(canvas,r.x*canvas.width,r.y*canvas.height,r.w*canvas.width,r.h*canvas.height,0,0,small.width,small.height);
      if(!current(s))return;
      if(s.stop)return;
      const number=await boundedRead(s,async()=>GCStatReader.readField(await getWorker(s),small,c.key));
      if(Number.isInteger(number)){c.file.values[c.key]=number;delete (s.batch?c.file.overrides:s.edits)[c.key];s.notice='Сверь прочитанное значение поля «'+labels[c.key]+'».';}
      else s.notice='Число не прочитано. Выдели его плотнее или введи вручную.';
    }catch{s.notice='Не удалось прочитать выделенное число.';}
    finally{if(current(s)){s.crop=null;s.busy=false;draw(s);}}
  };
  actions.statImport=id=>newSession(id,!Number(id));
  actions.statSingle=()=>newSession(null);
  GCStatBatch.bind(()=>session,draw,processFiles,(p,added,before)=>{
    dispose();render();
    modal('Прокачка сохранена',`<p>Обновлено героев · ${Object.keys(p.profiles).length}. Сохранено значений · ${p.changes}.</p>${added?'<p>Добавлено в «Мои герои» · '+added+'.</p>':''}<section id="importLinkReport"></section><div class="controls mt">${btn('nav:bench','Открыть стенд команд')}${btn('close','Готово')}</div>`);
    importLinks.show(before,Object.keys(p.profiles));
  },previewPending);
  actions.statToFields=()=>document.getElementById('statMode')?.focus();
  actions.statStop=()=>{if(session?.busy)stopReading(session);};
  actions.statRoster=()=>{dispose();dismiss();collectionView().scope='all';navigate('roster');};
  actions.statRetry=()=>{const s=session;if(s)processFiles(s,[s.screens[s.active]],true);};
  actions.statRemove=()=>{
    const s=session;if(!s||s.busy)return;
    const [f]=s.screens.splice(s.active,1);if(f)URL.revokeObjectURL(f.url);
    s.active=Math.max(0,Math.min(s.active,s.screens.length-1));s.crop=null;s.notice='';
    if(s.batch)s.batchEditing=false;
    if(!s.screens.length){s.edits={};s.mode='';}draw(s);
  };
  actions.statUse=(k,v)=>{if(session&&keys.includes(k)&&proposals(session,k).has(+v)){session.edits[k]=String(v);draw(session);}};
  actions.statSkip=k=>{if(session&&keys.includes(k)){session.edits[k]='';draw(session);}};
  actions.statSave=()=>{
    const s=session;if(!s||s.busy||!owned(s.hero)||!s.screens.some(f=>f.decoded&&!f.foreign))return;
    const m=mergePreview(s);
    if(m.invalid||m.needMode||m.conflict||!m.count||!validLinkProfile({[s.hero]:m.next}))return;
    const hero=s.hero,before=importLinks.capture();
    if(!commitLinkProfiles({[hero]:m.next})){s.notice='Не удалось сохранить прокачку. Проверь хранилище браузера и попробуй ещё раз.';draw(s);return;}
    dispose();render();
    modal('Прокачка сохранена',`<div class="mini">${img(hero)}<b>${esc(full(hero))}</b></div><p class="sub">Для объединений сохранено новых значений · ${m.count}.</p><section id="importLinkReport"></section>
      <div class="controls">${linkProfileButton(hero)}${btn('nav:bench','Открыть стенд команд','primary')}${btn('close','Готово')}</div>`);
    importLinks.show(before,[hero]);
  };
  document.getElementById('dialog').addEventListener('close',()=>{if(!document.getElementById('dialog').open)dispose();});
  document.addEventListener('input',ev=>{
    const el=ev.target,s=session;if(!s||!el.closest('#statImportBody'))return;
    if(el.id==='statHeroSearch'){
      s.search=el.value;const field=document.getElementById('statHero');field.innerHTML=heroOptions(s.search,s.hero);
      if(!field.value)s.hero=0;document.getElementById('statFiles').disabled=!s.hero;
    }else if(el.dataset.statField){
      const k=el.dataset.statField;s.edits[k]=el.value;
      document.getElementById('statNote-'+k).textContent=fieldNote(s,k);
      document.getElementById('statFooter').innerHTML=footer(s);
    }
  });
  document.addEventListener('change',ev=>{
    const el=ev.target,s=session;if(!s||!el.closest('#statImportBody'))return;
    if(el.id==='statHero'){s.hero=Number(el.value);document.getElementById('statFiles').disabled=!s.hero;}
    if(el.id==='statFiles')processFiles(s,Array.from(el.files));
    if(el.id==='statMode'){s.mode=el.value;draw(s);document.getElementById('statMode')?.focus({preventScroll:true});}
    if(el.id==='statScreen'){s.active=Number(el.value);s.crop=null;s.zoom=false;s.batchSearch='';s.notice='';draw(s);if(s.batch)previewPending(s,s.screens[s.active]);}
    if(el.id==='statCropField')s.cropKey=el.value;
  });
  document.addEventListener('click',ev=>{
    const map=ev.target.closest('.stat-cropping'),s=session,c=s?.crop;
    if(!map||!c)return;
    const b=map.getBoundingClientRect(),p={x:Math.max(0,Math.min(1,(ev.clientX-b.left)/b.width)),y:Math.max(0,Math.min(1,(ev.clientY-b.top)/b.height))};
    if(!c.a||c.b){c.a=p;c.b=null;}else if(Math.abs(p.x-c.a.x)>.002&&Math.abs(p.y-c.a.y)>.002)c.b=p;
    redrawImage(s);
  });
})();
