// Named stats: guide.netmarble.com/nanagb/3571. Current move: /nanagb/3580.
// The caller reviews the proposed numbers before modifying a hero.
window.GCStatReader=(()=>{
  const keys=['atk','def','hp','ult'];
  function lines(text){
    return String(text??'').normalize('NFKC').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  }
  const lookalikes={а:'a',в:'b',е:'e',к:'k',м:'m',н:'h',о:'o',р:'p',с:'c',т:'t',у:'y',х:'x',ё:'e'};
  const fold=s=>String(s).toLowerCase().replace(/[авекмнорстухё]/g,c=>lookalikes[c]);
  const names={
    atk:['атака','атк','сила атаки','attack','atk'],
    def:['оборона','защита','defense','defence','def'],
    hp:['оз','о3','03','здоровье','очк. здоровья','hp','health','health points','hit points']
  };
  const escapeRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const labels=Object.entries(names).flatMap(([key,words])=>words.map(word=>({key,word:fold(word)})))
    .sort((a,b)=>b.word.length-a.word.length);
  const labelKeys=new Map(labels.map(x=>[x.word,x.key]));
  const labelRe=new RegExp('(?<![\\p{L}\\p{N}])('+labels.map(x=>escapeRe(x.word)).join('|')+')(?![\\p{L}\\p{N}])','gu');
  const ignorePreview=/(?:следующ|после (?:улучш|усилен)|предпросмотр|next\s*(?:level|lv|rank)|after (?:upgrade|enhanc)|preview|→|➜|⇒|->)/i;
  const previewHeading=/^(?:следующий\s+(?:уровень|ранг)|после\s+(?:улучшения|усиления|развития)|next\s+(?:level|rank)|after\s+(?:upgrade|enhancement|evolution|enhancing)|preview)(?:\s*[:.]?\s*\d*)?$/i;
  const mainUlt=/(?:супер[\s-]*при[её]м[а-я]*|ультимативн[а-я]*\s+(?:умени|навык)|ultimate\s+move|ultimate\s+skill|\bult(?:imate)?\b)/i;
  const ultSelector=/(?:change\s+(?:hero|нег[оo])|сменить\s+героя|смена\s+героя)/i;
  const ultDetails=/(?:ingredients|материалы|inflicts|наносит|damage|урон|суперприем)/i;
  const rankPrefix='(?:lv(?:l|el)?|level|rank|ур(?:овень)?|ранг)';
  function num(s){
    s=String(s).trim();
    if(!/^(?:[1-9]\d{0,6}|[1-9]\d{0,2}(?:[,.'’\u00a0\u202f ]\d{3}){1,2})$/.test(s))return null;
    const n=Number(s.replace(/\D/g,''));
    return n>0&&n<=9999999?n:null;
  }
  function numberValue(s){
    return num(s.replace(/^[\s:;|=•·]+/,'').replace(/[|;:]$/,'').trim());
  }
  function fraction(s){
    const re=new RegExp('^\\s*(?:'+rankPrefix+'\\s*[.:]?\\s*)?([1-6])\\s*[/／]\\s*6\\s*$','i');
    const m=re.exec(s);return m?Number(m[1]):null;
  }
  function explicitUlt(s){
    if(ignorePreview.test(s)||!mainUlt.test(s))return null;
    const label='(?:(?:уровень|ур\\.)\\s+)?(?:супер[ -]*при[её]м[а-я]*|ultimate(?:\\s+(?:move|skill))?|ult)';
    const scalar=new RegExp('^'+label+'\\s*(?:'+rankPrefix+'\\s*)?[.:=]?\\s*([1-6])(?:\\s*/\\s*6)?$','i');
    const m=scalar.exec(s);return m?Number(m[1]):null;
  }
  const unique=set=>set.size===1?[...set][0]:null;
  const preciseRankLabel=/^(?:(?:уровень|ур\.)\s+супер[\s-]*при[её]ма|(?:ultimate\s+(?:move|skill)|ult)\s+(?:level|lv\.?|rank))\s*[:=]?$/i;
  function parse(text){
    text=String(text??'');const source=lines(text),values=Object.fromEntries(keys.map(k=>[k,new Set()])),ocrHP=new Set();
    const offer=(key,n)=>{if(n!==null)values[key].add(n);};
    let preview=false;
    for(let i=0;i<source.length;i++){
      const line=source[i],s=fold(line),ms=[...s.matchAll(labelRe)];
      if(previewHeading.test(line)){preview=true;continue;}
      if(/^(?:текущ(?:ие характеристики|ий уровень)|current (?:stats|level))\s*:?$/i.test(line))preview=false;
      if(preview)continue;
      if(ms.length&&/^[\s|•:·]*$/.test(s.slice(0,ms[0].index))&&!ignorePreview.test(line)){
        for(let j=0;j<ms.length;j++){
          const m=ms[j],key=labelKeys.get(m[0]),tail=line.slice(m.index+m[0].length,ms[j+1]?.index??line.length);
          const record=n=>{if(n!==null)(m[0]==='03'?ocrHP:values[key]).add(n);};
          if(!tail.trim()&&ms.length===1){
            // Stacked labels followed by a column of numbers have lost their geometry.
            if(!labelKeys.has(fold(source[i-1]||''))&&numberValue(source[i+2]||'')===null)
              record(numberValue(source[i+1]||''));
          }else record(numberValue(tail));
        }
      }
      if(ignorePreview.test(line))continue;
      offer('ult',explicitUlt(line));
      if(preciseRankLabel.test(line)&&/^[1-6]$/.test(source[i+1]||''))offer('ult',Number(source[i+1]));
      const current=fraction(line);
      if(current){
        const prev=source[i-1]||'';
        const display=new RegExp('^'+rankPrefix+'[.:\\s]','i').test(line);
        const panel=ultSelector.test(text)&&ultDetails.test(text)||source.some(v=>mainUlt.test(v)&&!ignorePreview.test(v));
        if(!ignorePreview.test(prev)&&(display&&panel||preciseRankLabel.test(prev)))offer('ult',current);
      }
    }
    if(values.atk.size===1&&values.def.size===1)for(const hp of ocrHP)if(hp>Math.max(unique(values.atk),unique(values.def)))values.hp.add(hp);
    return {...Object.fromEntries(keys.map(k=>[k,unique(values[k])])),text};
  }
  function words(data){
    return (data.blocks||[]).flatMap(b=>(b.paragraphs||[]).flatMap(p=>(p.lines||[]).flatMap(line=>line.words||[])))
      .filter(w=>w.bbox&&String(w.text||'').trim());
  }
  function spatial(data){
    const all=words(data),result={atk:new Set(),def:new Set(),hp:new Set()},ocrHP=new Set();
    for(const word of all){
      const key=labelKeys.get(fold(word.text).replace(/[.:|]+$/,''));
      if(!key)continue;
      const b=word.bbox,h=Math.max(2,b.y1-b.y0),middle=(b.y0+b.y1)/2;
      const right=all.filter(w=>w!==word&&w.bbox.x0>=b.x1-2&&w.bbox.x0<b.x1+h*11&&
        Math.abs((w.bbox.y0+w.bbox.y1)/2-middle)<h*.56)
        .sort((a,b)=>a.bbox.x0-b.bbox.x0);
      if(!right.length)continue;
      const first=right[0],parts=[first.text];let prev=first;
      for(const w of right.slice(1)){
        if(w.bbox.x0-prev.bbox.x1>h*.55)break;
        parts.push(w.text);prev=w;
      }
      const n=numberValue(parts.join(' '));
      if(n!==null&&(first.confidence??100)>=52)(word.text.trim()==='03'?ocrHP:result[key]).add(n);
    }
    if(result.atk.size===1&&result.def.size===1)for(const hp of ocrHP)if(hp>Math.max(unique(result.atk),unique(result.def)))result.hp.add(hp);
    return Object.fromEntries(Object.entries(result).map(([k,v])=>[k,unique(v)]));
  }
  function canvasRegion(src,rect,target,maxScale=6){
    const [x,y,w,h]=rect,zoom=Math.min(maxScale,target/Math.max(w,h));
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*zoom));c.height=Math.max(1,Math.round(h*zoom));
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(src,x,y,w,h,0,0,c.width,c.height);return c;
  }
  async function recognize(worker,image,psm,options={},geometry=false){
    const result=await worker.recognize(image,{tessedit_pageseg_mode:String(psm),user_defined_dpi:'300',...options},{text:true,blocks:geometry});
    return result.data||{};
  }
  function readNumber(s,key){
    const a=lines(s);
    if(a.length!==1)return null;
    if(key!=='ult')return numberValue(a[0]);
    return fraction(a[0])||(/^[1-6]$/.test(a[0])?Number(a[0]):null);
  }
  async function readField(worker,canvas,key){
    if(!keys.includes(key)||!canvas?.width||!canvas.height)return null;
    const image=canvasRegion(canvas,[0,0,canvas.width,canvas.height],420,6);
    const first=await recognize(worker,image,7);
    const a=readNumber(first.text,key);
    if(a===null&&/[\d%/→]/.test(first.text||''))return null;
    const second=await recognize(worker,image,8,{tessedit_char_whitelist:"0123456789,.' /%+-"});
    const b=readNumber(second.text,key);
    if(a!==null&&b!==null)return a===b?a:null;
    if(a!==null&&(first.confidence??0)>=75)return a;
    if(!String(first.text||'').trim()&&b!==null&&(second.confidence??0)>=78)return b;
    return null;
  }
  async function read(worker,canvas,progress){
    if(!canvas?.width||!canvas.height)throw Error('Пустое изображение.');
    const w=canvas.width,h=canvas.height,log=[];
    const observed=Object.fromEntries(keys.map(k=>[k,new Set()]));
    async function pass(image){
      const data=await recognize(worker,image,11,{},true),named=parse(data.text);
      const layout=lines(data.text).some(l=>previewHeading.test(l))?{}:spatial(data);
      log.push(data.text||'');
      for(const key of keys){
        if(named[key]!=null)observed[key].add(named[key]);
        if(layout[key]!=null)observed[key].add(layout[key]);
      }
    }
    progress?.(0,2);
    await pass(canvasRegion(canvas,[0,0,w,h],1650,3));
    progress?.(1,2);
    if(['atk','def','hp'].some(k=>!observed[k].size)&&!observed.ult.size&&!lines(log[0]).some(l=>previewHeading.test(l))){
      // The named stat panel is on the left in both native portrait screenshots
      // and the landscape client. Cropping excludes the hero art and upper wallet.
      const panelWidth=Math.min(w*.62,h*.48);
      await pass(canvasRegion(canvas,[0,h*.18,panelWidth,h*.53],1500,7));
    }
    progress?.(2,2);
    return {...Object.fromEntries(keys.map(k=>[k,unique(observed[k])])),text:log.join('\n\n')};
  }
  return {parse,read,readField};
})();
