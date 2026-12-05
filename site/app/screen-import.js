// Screenshot review lives only in this dialog. The profile is written once, on confirmation.
(() => {
  let session = null;
  let catalogCache = null;
  let catalogSource = null;
  const nextFrame = () => new Promise(resolve => setTimeout(resolve, 12));
  const workspace = () => document.getElementById('shotWorkspace');
  const current = () => session?.screens[session.active];
  const active = s => session === s && document.getElementById('dialog').open;

  function uniqueAdditions(s) {
    return [...new Set(s.screens.flatMap(screen => screen.cells.filter(c => c.checked && c.id && card(c.id)).map(c => c.id)))].filter(id => !owned(id));
  }

  function footer(s) {
    const ids = uniqueAdditions(s);
    const pending = s.screens.reduce((n, file) => n + file.cells.filter(c => c.review && !c.decided && !(c.id && owned(c.id))).length, 0);
    return `<div class="shot-footer"><div><strong>Новых версий к добавлению · ${ids.length}</strong>${pending ? `<small>Осталось проверить · ${pending}. Можно добавить только отмеченные.</small>` : ''}</div>
      ${Array.isArray(state.simPool) ? `<label class="shot-check"><input id="shotPool" type="checkbox" ${s.includePool ? 'checked' : ''}> Добавить их и в выбранный пул симуляции</label>` : ''}
      <button type="button" class="primary" data-act="shotCommit" ${ids.length ? '' : 'disabled'}>Добавить в «Мои герои» · ${ids.length}</button></div>`;
  }

  function rowHtml(c, i) {
    const known = c.id && owned(c.id);
    const repeated = c.id && session.counts.get(c.id) > 1;
    const label = c.decided && !c.checked && !known ? 'Пропущено' : c.manual ? 'Выбрано вручную' : !c.id ? 'Нет совпадения' : c.review && !c.decided ? 'Проверь версию' : 'Портрет совпал';
    return `<div class="shot-row" data-cell="${i}">
      <div class="shot-pair"><img src="${c.thumb}" alt="Фрагмент скриншота">${c.id ? img(c.id) : '<span aria-hidden="true">?</span>'}</div>
      <div class="shot-identity"><small>${i + 1} · ${esc(label)}${known ? ' · Уже в коллекции' : ''}${repeated ? ' · Повтор в подборке' : ''}</small>
      <b>${c.id ? esc(full(c.id)) : 'Выбери героя из каталога'}</b>${c.id ? `<small>${esc(propertyLabels[card(c.id).attribute] || '')}</small>` : ''}</div>
      <div class="shot-tools"><label class="shot-check"><input type="checkbox" data-shot-check="${i}" ${c.checked && !known ? 'checked' : ''} ${!c.id || known ? 'disabled' : ''}> Добавить</label>
      ${btn('shotEdit:'+i, 'Выбрать версию','linkbtn')}${c.review && !c.decided && !known ? btn('shotSkip:'+i,'Пропустить','linkbtn') : ''}</div></div>`;
  }

  function results() {
    const s = session, file = current();
    if (!file || file.error) return '';
    const cells = file.cells.map((c,i) => ({c,i})).filter(({c}) => !s.reviewOnly || (c.review && !c.decided && !(c.id && owned(c.id))));
    return `<div class="shot-review-head"><b>Проверка карточек · ${file.cells.length}</b>${file.cells.length ? `<label class="shot-check"><input type="checkbox" id="shotReviewOnly" ${s.reviewOnly?'checked':''}> Только спорные</label>` : ''}</div>
      ${file.cells.length ? '<p class="meta">Слева фрагмент экрана, справа портрет из каталога. Для закрытых героев и неверных совпадений оставь галочку пустой.</p>' : ''}
      ${cells.length ? cells.map(({c,i})=>rowHtml(c,i)).join('') : `<p class="note">${file.cells.length ? 'Спорных карточек на этом экране нет.' : 'Сетка не распознана. Укажи её границы на скриншоте ниже.'}</p>`}`;
  }

  function gridEditor(file) {
    const g = file.grid || {x:0, y:0, width:file.width, height:file.height, columns:4, rows:4};
    const field = (name,label,value,min,max)=>`<label class="field">${label}<input type="number" step="1" data-shot-grid="${name}" value="${Math.round(value)}" min="${min}" max="${max}" required></label>`;
    return `<details class="shot-grid-editor" ${file.cells.length ? '' : 'open'}><summary>Настроить область карточек</summary>
      <p class="sub">Отметь на изображении два угла сетки с полностью видимыми карточками. Включи промежутки между ними. Число столбцов и рядов укажи для выделенной области.</p>
      <div class="shot-map"><img alt="Исходный скриншот для выбора области" src="${file.preview}" draggable="false"><span class="shot-overlay"></span></div>
      <p id="shotCorners" class="meta" role="status">Нажми на первый угол или введи координаты в пикселях.</p>
      <div class="shot-grid-fields">${field('columns','Столбцы',g.columns,1,16)}${field('rows','Ряды',g.rows,1,36)}</div>
      <details class="shot-coordinates"><summary>Координаты области</summary><div class="shot-grid-fields">${field('x','Слева',g.x,0,file.width-1)}${field('y','Сверху',g.y,0,file.height-1)}${field('width','Ширина',g.width,1,file.width)}${field('height','Высота',g.height,1,file.height)}</div></details>
      <p class="meta">Повторное распознавание заменит отметки на этом экране.</p>${btn('shotRegrid','Распознать эту область')}</details>`;
  }

  function updateCounts(s) {
    s.counts = new Map();
    for (const screen of s.screens) for (const c of screen.cells) if (c.id) s.counts.set(c.id,(s.counts.get(c.id)||0)+1);
  }

  function overview(file) {
    if(file.error || !file.grid)return '';
    const g=file.grid, x=100*g.x/file.width, y=100*g.y/file.height;
    return `<button type="button" class="shot-overview" data-act="shotToGrid">
      <span class="shot-mini"><img alt="" src="${file.preview}"><span style="left:${x}%;top:${y}%;width:${100*g.width/file.width}%;height:${100*g.height/file.height}%"></span></span>
      <span><b>Область распознавания · ${g.columns} × ${g.rows}</b><small>Если рамка пропустила карточки, нажми и поправь область.</small></span></button>`;
  }

  function draw() {
    const s=session, host=workspace();
    if (!s || !host) return;
    if (s.busy) {
      host.innerHTML='<div class="shot-progress" role="status"><p id="shotProgress"></p><progress aria-label="Обработка скриншотов"></progress></div>';
      progress(s,s.status);
      return;
    }
    const upload=`${s.notice ? '<p class="note" role="alert">'+esc(s.notice)+'</p>' : ''}<div class="shot-drop" id="shotDrop"><label class="btn" for="shotFiles">${s.screens.length ? 'Добавить ещё скриншоты' : 'Выбрать скриншоты'}</label><input id="shotFiles" type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" multiple><span class="meta">PNG, JPG или WebP · можно перетащить сюда</span></div>`;
    if (!s.screens.length) {
      host.innerHTML=`<p class="sub">Открой список полученных героев в игре и сделай несколько скриншотов. Соседние экраны могут пересекаться. Изображения обрабатываются на этом устройстве.</p>${upload}`;
      return;
    }
    const file=current();
    updateCounts(s);
    host.innerHTML=`${upload}<div class="shot-file-head"><label class="field shot-file">Скриншот<select id="shotActive">${s.screens.map((f,i)=>option(i,`${i+1} из ${s.screens.length} · ${f.name}${f.error?' · ошибка':''}`,s.active)).join('')}</select></label>${btn('shotRemove','Убрать экран','linkbtn')}</div>
      ${overview(file)}<div class="shot-links">${btn('shotToFooter','К добавлению ↓','linkbtn')}</div>
      ${file.error ? `<p class="note" role="status">${esc(file.error)}</p>` : `<div id="shotRows">${results()}</div>${gridEditor(file)}`}
      <div class="shot-links">${s.active+1<s.screens.length ? btn('shotNext','Следующий скриншот →') : ''}${btn('shotTop','К началу проверки ↑','linkbtn')}</div><div id="shotFooter" tabindex="-1">${footer(s)}</div>`;
    overlay();
  }

  function progress(s, message) {
    s.status=message;
    if (active(s) && document.getElementById('shotProgress')) document.getElementById('shotProgress').textContent=message;
  }

  async function decode(file) {
    const url=URL.createObjectURL(file), image=new Image();
    try {
      image.src=url;
      await image.decode();
      const scale=Math.min(1,1440/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      canvas.getContext('2d',{willReadFrequently:true}).drawImage(image,0,0,canvas.width,canvas.height);
      return canvas;
    } finally { URL.revokeObjectURL(url); }
  }

  async function catalogImages() {
    const list=Object.values(heroes).map(h=>({id:Number(h.id),image:h.image,attribute:h.attribute}));
    const atlas=window.GC_SCREEN_ATLAS;
    if(!atlas) return list;
    const bitmap=new Image();
    bitmap.src=atlas.url;
    try {await bitmap.decode();} catch {return list;}
    const positions=new Map(atlas.ids.map((id,i)=>[id,i]));
    for (const entry of list) {
      const i=positions.get(entry.id);
      if(i!==undefined)entry.image={bitmap,x:i%atlas.columns*atlas.size,y:Math.floor(i/atlas.columns)*atlas.size,size:atlas.size};
    }
    return list;
  }

  async function templates(s) {
    const revision=String(window.GC_CATALOG_META?.version||'')+':'+Object.keys(heroes).length;
    if (!catalogCache || catalogSource !== revision) {
      catalogSource=revision;
      catalogCache=catalogImages().then(list=>window.GCScreenMatch.prepare(list,(n,total)=>progress(s,`Подготовка портретов · ${n} из ${total}`))).then(result=>{
        if(!result.length) throw Error('Каталог портретов пуст');
        return result;
      }).catch(e=>{catalogCache=null;throw e;});
    }
    return catalogCache;
  }

  function makeCells(canvas, found) {
    const stamp=document.createElement('canvas');
    stamp.width=80;stamp.height=80;
    const ctx=stamp.getContext('2d');
    return found.cells.map(c=>{
      ctx.clearRect(0,0,80,80);
      ctx.drawImage(canvas,c.x,c.y,c.width,c.height,0,0,80,80);
      const candidates=c.candidates.filter(x=>card(Number(x.id))).map(x=>Number(x.id));
      const id=c.plausible && candidates.length ? candidates[0] : null;
      return {id,candidates,checked:!!(id && c.strong && !owned(id)),review:!id || !c.strong,decided:false,manual:false,thumb:stamp.toDataURL('image/jpeg',.84)};
    });
  }

  async function addFiles(files) {
    const s=session;
    if (!s || s.busy || !files.length) return;
    const first=s.screens.length;
    s.busy=true;s.notice='';s.status='Подготовка портретов…';draw();
    try {
      const library=await templates(s);
      for (const [i,file] of Array.from(files).entries()) {
        if (!active(s)) return;
        progress(s,`Скриншот ${i+1} из ${files.length} · ${file.name}`);
        await nextFrame();
        if (!active(s)) return;
        const entry={name:file.name,cells:[],file};
        try {
          if (!(file.type ? ['image/png','image/jpeg','image/webp'].includes(file.type) : /\.(png|jpe?g|webp)$/i.test(file.name))) throw Error('Выбери скриншот в формате PNG, JPG или WebP.');
          const canvas=await decode(file);
          if (!active(s)) return;
          const found=window.GCScreenMatch.analyze(canvas,library);
          entry.cells=makeCells(canvas,found);entry.grid=found.grid;
          entry.width=canvas.width;entry.height=canvas.height;
          entry.preview=URL.createObjectURL(file);
          canvas.width=canvas.height=1;
        } catch(e) {entry.error=e.message.startsWith('Выбери') ? e.message : 'Не удалось прочитать этот скриншот. Попробуй сохранить его как PNG или JPG и выбрать ещё раз.';}
        s.screens.push(entry);
      }
      s.active=first;
    } catch { if(active(s)) s.notice='Не удалось загрузить каталог портретов. Проверь соединение и выбери скриншоты ещё раз.'; }
    finally { if(active(s)){s.busy=false;s.corner=null;draw();} }
  }

  function readGrid() {
    const fields=[...workspace().querySelectorAll('[data-shot-grid]')];
    return Object.fromEntries(fields.map(f=>[f.dataset.shotGrid,Number(f.value)]));
  }

  function overlay() {
    const file=current(), layer=workspace()?.querySelector('.shot-overlay');
    if (!file || !layer) return;
    const g=readGrid();
    Object.assign(layer.style,{left:100*g.x/file.width+'%',top:100*g.y/file.height+'%',width:100*g.width/file.width+'%',height:100*g.height/file.height+'%',backgroundSize:`${100/g.columns}% ${100/g.rows}%`});
  }

  function pickCorner(ev) {
    const s=session,file=current(),map=ev.target.closest('.shot-map'), bounds=map.getBoundingClientRect();
    const x=Math.max(0,Math.min(file.width,Math.round((ev.clientX-bounds.left)/bounds.width*file.width)));
    const y=Math.max(0,Math.min(file.height,Math.round((ev.clientY-bounds.top)/bounds.height*file.height)));
    if (!s.corner) {
      s.corner={x,y};
      document.getElementById('shotCorners').textContent=`Первый угол (${x}, ${y}). Нажми на противоположный угол сетки.`;
      return;
    }
    const region={x:Math.min(x,s.corner.x),y:Math.min(y,s.corner.y),width:Math.abs(x-s.corner.x),height:Math.abs(y-s.corner.y)};
    if (!region.width || !region.height) return;
    for(const [key,value] of Object.entries(region)) workspace().querySelector(`[data-shot-grid="${key}"]`).value=value;
    s.corner=null;
    document.getElementById('shotCorners').textContent='Область выделена. Проверь число столбцов и рядов.';
    overlay();
  }

  actions.shotRegrid=async()=>{
    const s=session,f=current();
    if (!s || s.busy || !f?.file) return;
    const fields=[...workspace().querySelectorAll('[data-shot-grid]')],g=readGrid();
    const invalid=fields.find(el=>!el.checkValidity());
    if(invalid){invalid.reportValidity();return;}
    if(g.columns*g.rows>300 || g.x+g.width>f.width || g.y+g.height>f.height || g.width/g.columns<6 || g.height/g.rows<6){
      document.getElementById('shotCorners').textContent='Проверь границы и число ячеек. Каждая карточка должна помещаться внутри изображения.';
      return;
    }
    s.busy=true;s.notice='';s.status='Распознаём выбранную область…';draw();
    try {
      const canvas=await decode(f.file),library=await templates(s);
      if(!active(s)) return;
      const found=window.GCScreenMatch.analyze(canvas,library,g);
      const cells=makeCells(canvas,found);
      f.cells=cells;f.grid=g;s.corner=null;s.reviewOnly=false;
    } catch {if(active(s)) s.notice='Не удалось обработать эту область. Проверь границы сетки.';}
    finally {if(active(s)){s.busy=false;draw();}}
  };

  function heroChoice(id) {
    return `<button type="button" class="pick shot-choice" data-act="shotChoose:${id}">${img(id)}<span><b>${esc(full(id))}</b><small>${esc(propertyLabels[card(id).attribute]||'')}${owned(id)?' · Уже в коллекции':''}</small></span></button>`;
  }

  function listChoices(term,limit=30) {
    const ids=filterCards(Object.keys(heroes).map(Number),{...baseFilters(),q:term});
    const sorted=ids.sort((a,b)=>full(a).localeCompare(full(b),'ru'));
    return `<p class="meta">Найдено · ${ids.length}</p>${sorted.slice(0,limit).map(heroChoice).join('')}${ids.length>limit?btn('shotMore:'+limit,'Показать ещё'):''}`;
  }

  actions.shotEdit=(idx)=>{
    const s=session,c=current()?.cells[Number(idx)];
    if(!c || s.busy) return;
    s.edit=Number(idx);s.scroll=document.getElementById('dialog').scrollTop;
    workspace().innerHTML=`${btn('shotBack','← К проверке')}<div class="shot-edit-head"><img src="${c.thumb}" alt="Карточка на скриншоте"><div><h3>Выбрать версию героя</h3><span class="meta">${esc(current().name)} · Карточка ${Number(idx)+1}</span></div></div>
      ${c.candidates.length?`<h3>Похожие портреты</h3>${c.candidates.map(heroChoice).join('')}`:''}
      <label class="field mt">Поиск по всему каталогу<input type="search" id="shotSearch" placeholder="Имя или титул героя"></label><div id="shotChoices">${listChoices('')}</div>`;
    document.getElementById('dialog').scrollTop=0;
    document.getElementById('shotSearch').focus({preventScroll:true});
  };

  actions.shotBack=()=>{
    if(!session) return;
    const i=session.edit;
    session.edit=null;draw();
    document.getElementById('dialog').scrollTop=session.scroll||0;
    workspace().querySelector(`[data-act="shotEdit:${i}"]`)?.focus({preventScroll:true});
  };
  actions.shotMore=limit=>{
    const field=document.getElementById('shotSearch');
    if (field) document.getElementById('shotChoices').innerHTML=listChoices(field.value,Number(limit)+30);
  };
  actions.shotTop=()=>document.getElementById('shotActive')?.focus();
  actions.shotNext=()=>{
    if(session && session.active+1<session.screens.length){session.active++;session.corner=null;draw();actions.shotTop();}
  };
  actions.shotToFooter=()=>document.getElementById('shotFooter')?.focus();
  actions.shotToGrid=()=>{
    const grid=workspace()?.querySelector('.shot-grid-editor');
    if(grid){grid.open=true;grid.querySelector('summary').focus();grid.scrollIntoView({block:'start'});}
  };
  actions.shotSkip=idx=>{
    const c=current()?.cells[Number(idx)];
    if(!c) return;
    c.checked=false;c.decided=true;draw();
  };
  actions.shotRemove=()=>{
    const s=session,f=current();
    if(!f || s.busy) return;
    if(f.preview) URL.revokeObjectURL(f.preview);
    s.screens.splice(s.active,1);
    s.active=Math.max(0,Math.min(s.active,s.screens.length-1));s.corner=null;draw();
  };
  actions.shotChoose=id=>{
    const s=session,c=current()?.cells[s?.edit],num=Number(id);
    if(!c || !card(num)) return;
    Object.assign(c,{id:num,manual:true,checked:!owned(num),review:false,decided:true});
    actions.shotBack();
  };
  actions.shotCommit=()=>{
    const s=session;
    if(!s || s.busy || s.edit!==null) return;
    const ids=uniqueAdditions(s);
    if(!ids.length) return;
    const before=importLinks.capture();
    const next={...state,owned:[...new Set([...state.owned,...ids])],catalogView:{...collectionView(),...baseFilters(),scope:'owned',q:''}};
    if(s.includePool && Array.isArray(state.simPool))next.simPool=[...new Set([...state.simPool,...ids])];
    if(!persist(next)){s.notice='Не удалось сохранить коллекцию. Попробуй ещё раз.';draw();return;}
    state=next;invalidateLinkProfiles();collectionPage=0;
    dispose();dismiss();render();notify('Добавлено в «Мои герои» · '+ids.length);importLinks.show(before,ids,true);
  };

  function dispose() {
    if(!session) return;
    for (const screen of session.screens) if (screen.preview) URL.revokeObjectURL(screen.preview);
    session=null;
    document.getElementById('dialog').classList.remove('shot-dialog');
    document.getElementById('dialog').removeAttribute('aria-label');
  }
  actions.screenImport=()=>{
    dispose();
    session={screens:[],active:0,busy:false,edit:null,includePool:true,reviewOnly:false,corner:null};
    const dialog=document.getElementById('dialog');
    dialog.classList.add('shot-dialog');
    dialog.setAttribute('aria-label','Импорт со скриншотов');
    modal('Импорт со скриншотов','<div id="shotWorkspace"></div>');draw();
  };
  document.getElementById('dialog').addEventListener('close',()=>{if(!document.getElementById('dialog').open)dispose();});
  document.addEventListener('change',ev=>{
    const el=ev.target,s=session;
    if(!s || !el.closest('#shotWorkspace')) return;
    if(el.id==='shotFiles'){addFiles(Array.from(el.files));return;}
    if(el.id==='shotActive'){s.active=Number(el.value);s.corner=null;draw();return;}
    if(el.id==='shotReviewOnly'){s.reviewOnly=el.checked;document.getElementById('shotRows').innerHTML=results();document.getElementById('shotReviewOnly')?.focus();return;}
    if(el.id==='shotPool'){s.includePool=el.checked;return;}
    if(el.hasAttribute('data-shot-check')){
      const c=current().cells[Number(el.dataset.shotCheck)];
      if(!c?.id || owned(c.id))return;
      c.checked=el.checked;c.decided=true;
      document.getElementById('shotRows').innerHTML=results();
      workspace().querySelector(`[data-shot-check="${el.dataset.shotCheck}"]`)?.focus({preventScroll:true});
      document.getElementById('shotFooter').innerHTML=footer(s);
    }
  });
  document.addEventListener('input',ev=>{
    const el=ev.target;
    if(el.id==='shotSearch') document.getElementById('shotChoices').innerHTML=listChoices(el.value);
    if(el.hasAttribute('data-shot-grid')) overlay();
  });
  document.addEventListener('click',ev=>{if(session && ev.target.closest('.shot-map')) pickCorner(ev);});
  for(const name of ['dragover','drop'])document.addEventListener(name,ev=>{
    if(!session || !ev.target.closest('#shotDrop'))return;
    ev.preventDefault();
    if(name==='drop')addFiles(Array.from(ev.dataTransfer.files));
  });
})();
