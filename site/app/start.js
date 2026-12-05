(async()=>{
 const view=document.querySelector('#view');
 async function loadJson(name){
 const response=await fetch('./data/'+name+'.json',{cache:'no-cache',signal:AbortSignal.timeout(35000)});
 if(!response.ok)throw Error('HTTP '+response.status);return response.json();
 }
 async function previous(){
 return new Promise((ok,fail)=>{
 const req=indexedDB.open(window.GC_CACHE_DB,1);
 req.onupgradeneeded=()=>req.result.createObjectStore('snapshots');
 req.onerror=()=>fail(req.error);
 req.onsuccess=()=>{const db=req.result;const op=db.transaction('snapshots').objectStore('snapshots').get('latest');op.onsuccess=()=>{db.close();ok(op.result)};op.onerror=()=>{db.close();fail(op.error)}};
 });
 }
 try{
 let data,onlineStatus;
 try{onlineStatus=await loadJson('status');const cached=await previous().catch(()=>null);
 data=cached?.publishedRevision===onlineStatus.session+':'+onlineStatus.revision?cached:await loadJson('snapshot');
 }catch{data=await previous();onlineStatus=null}
 if(!data?.catalog?.cards||!data?.story?.index||!data?.feed?.guides||!data?.tiers?.heroTiers)throw Error('Snapshot unavailable');
 window.GC_CARDS=Object.fromEntries(Object.entries(data.catalog.cards).map(([id,h])=>[id,{...h,image:window.GC_ICONS.has(h.id)?'./assets/heroes/'+h.id+'.webp':h.image}]));
 window.GC_CATALOG_META=data.catalog.meta;window.GC_FEED=data.feed;window.GC_TIERS=data.tiers;window.GC_STORY=data.story;
 window.GC_BOOT={data,status:onlineStatus};
 for(const name of window.GC_SCRIPTS){
 await new Promise((ok,fail)=>{const script=document.createElement('script');script.onload=ok;script.onerror=fail;script.src='./app/'+name+'?v='+window.GC_BUILD;document.body.appendChild(script)});
 }
 }catch{view.innerHTML='<section class="panel"><h2>Не удалось загрузить справочник</h2><p>Проверь соединение и повтори загрузку.</p><button class="primary" id="retry">Повторить</button></section>';document.querySelector('#retry').onclick=()=>location.reload()}
})();
