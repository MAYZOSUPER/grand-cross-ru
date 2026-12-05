const {request}=require('./catalog-sync.cjs');
const root='https://7dshub.com/api/story';
const plain=s=>String(s||'').replace(/\[(?:\/?b|\/?i|[A-F0-9]{6}|-)\]/gi,'').trim();
async function refreshStory(previous={chapters:{}}){
 const time=new Date().toISOString(),read=async url=>JSON.parse((await request(url,12500)).bytes.toString());
 const chapters={...previous.chapters};let failures=0;
 const index=await read(root+'?lang=ru');if(!Array.isArray(index)||!index.some(g=>g.chapters?.length))throw Error('Неполный список глав');
 const tasks=index.flatMap(group=>group.chapters.map(c=>({id:c.id,name:c.name,group:group.name})));
 let next=0;
 async function worker(){while(next<tasks.length){
 const h=tasks[next++];try{
 const data=await read(root+'/'+h.id+'?lang=ru');
 if(!Array.isArray(data.quests))throw Error('Нет заданий');
 const quests=[];
 for(const [field,type] of [['quests','main'],['sideQuests','side'],['loopQuests','loop']]){
 for(const q of data[field]||[]){
 const gems=(q.rewards||[]).filter(r=>r?.item?.id===500011).reduce((n,r)=>n+(Number(r.count)||0),0);
 if(type==='main'||gems>0)quests.push({id:q.id,name:plain(q.name),type,gems});
 }}
 chapters[h.id]={...h,quests,checkedAt:time};
 }catch{failures++}
 }}
 await Promise.all(Array.from({length:5},worker));
 if(!Object.keys(chapters).length)throw Error('Не удалось получить главы');
 return {index,chapters,checkedAt:time,failures,source:root+'?lang=ru'};
}
module.exports={refreshStory};
if(require.main===module)refreshStory().then(data=>{require('node:fs').writeFileSync(require('node:path').join(__dirname,'story-snapshot.json'),JSON.stringify(data));console.log(Object.keys(data.chapters).length,'chapters',Object.values(data.chapters).reduce((n,c)=>n+c.quests.length,0),'quests, missing',data.failures)}).catch(e=>{console.error(e);process.exitCode=1});
