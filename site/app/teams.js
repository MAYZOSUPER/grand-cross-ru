const extraKey=id=>typeof id==='string'&&/^T[1-9]\d{0,8}$/.test(id);
function teamKeys(s=state){return ['A','B',...Object.keys(s.extraTeams||{}).filter(extraKey)]}
function getTeam(key,s=state){return key==='A'||key==='B'?s[key]:s.extraTeams?.[key]}
function teamLabel(key,s=state){return s.teamNames?.[key]||('Состав '+key)}
function comparisonPair(s=state){
 const pair=s.compareTeams;
 return Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(k=>teamKeys(s).includes(k))?pair:['A','B'];
}
function teamOptions(){return Object.fromEntries(teamKeys().map(k=>[k,teamLabel(k)]))}
function storeTeam(key,value,target=state){if(key==='A'||key==='B')target[key]=value;else target.extraTeams[key]=value}
function createTeam(name,build){
 let index=1;while(state.extraTeams?.['T'+index])index++;
 const key='T'+index;
 (state.extraTeams||={})[key]=build||{team:[null,null,null,null],gear:{},preferredMode:state.mode};
 (state.teamNames||={})[key]=name.trim()||'Состав '+(teamKeys().length);
 state.compareTeams=[state.side,key];state.side=key;
 return key;
}
function teamForm(rename=false){
 const title=rename?'Переименовать состав':'Новый состав',label=rename?teamLabel(state.side):'Состав '+(teamKeys().length+1);
 modal(title,`<form id="teamForm" data-rename="${rename?'yes':'no'}"><label class="field">Название<input name="teamName" maxlength="60" required value="${esc(label)}"></label>${rename?'':`<label class="control mt"><input type="checkbox" name="copyCurrent"> Скопировать героев, экипировку и объединения из «${esc(teamLabel(state.side))}»</label>`}<div class="controls mt"><button class="primary" type="submit">${rename?'Сохранить':'Создать'}</button>${btn('close','Отмена')}</div></form>`);
 const input=$('#teamForm input');input.focus();input.select();
}
actions.newTeam=()=>teamForm(false);actions.renameTeam=()=>teamForm(true);
document.addEventListener('submit',e=>{if(e.target.id!=='teamForm')return;e.preventDefault();const f=new FormData(e.target),name=String(f.get('teamName')||'').trim();if(!name)return;
 if(e.target.dataset.rename==='yes')(state.teamNames||={})[state.side]=name;
 else createTeam(name,f.has('copyCurrent')?structuredClone(active()):null);
 dismiss();persist();render();
});
function selectTeam(key){if(!teamKeys().includes(key))return;active().preferredMode=state.mode;state.side=key;const mode=active().preferredMode;if(Object.hasOwn(modes,mode))state.mode=mode;persist();render()}
changes.selectedTeam=selectTeam;actions.side=selectTeam;
actions.deleteTeam=()=>{if(!extraKey(state.side))return;modal('Удалить состав?',`<p>${esc(teamLabel(state.side))}</p>${btn('doDeleteTeam','Удалить состав')} ${btn('close','Отмена')}`)};
actions.doDeleteTeam=()=>{const key=state.side;if(!extraKey(key))return;delete state.extraTeams[key];delete state.teamNames[key];state.side='B';state.compareTeams=comparisonPair();dismiss();persist();render()};
changes.compareTeam=(key,index)=>{const a=comparisonPair().slice(),i=+index;if(!teamKeys().includes(key))return;if(a[1-i]===key)a[1-i]=a[i];a[i]=key;state.compareTeams=a;persist();render()};
function compareControls(){
 const pair=comparisonPair();return `<div class="grid2 mt"><label class="field">Исходный состав ${select('compareTeam:0',teamOptions(),pair[0])}</label><label class="field">Сравниваем с ${select('compareTeam:1',teamOptions(),pair[1])}</label></div>`;
}
function teamControls(){
 return `<div class="controls teamcontrols"><label class="controls">Состав ${select('selectedTeam',teamOptions(),state.side)}</label>${btn('newTeam','Новый состав','linkbtn')}${btn('renameTeam','Переименовать')}${extraKey(state.side)?btn('deleteTeam','Удалить'):''}</div>`;
}
actions.copy=()=>{const opts=teamOptions();delete opts[state.side];const to=comparisonPair().find(k=>k!==state.side)||Object.keys(opts)[0];
 modal('Копировать состав',`<p>Герои, объединения и экипировка выбранной команды будут заменены копией «${esc(teamLabel(state.side))}».</p><label class="field">Куда скопировать ${select('copyTo',opts,to)}</label><div class="controls mt">${btn('doCopy','Копировать','primary')}${btn('close','Отмена')}</div>`)};
actions.doCopy=()=>{const key=$('#modal [data-change="copyTo"]')?.value;if(key===state.side||!teamKeys().includes(key))return;storeTeam(key,structuredClone(active()));state.compareTeams=[state.side,key];state.side=key;dismiss();persist();render();notify('Состав скопирован')};
function validTeamLibrary(s){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(s.extraTeams!==undefined&&(!obj(s.extraTeams)||!Object.entries(s.extraTeams).every(([k,b])=>extraKey(k)&&validBuild(b))))return false;
 if(s.teamNames!==undefined&&(!obj(s.teamNames)||!Object.entries(s.teamNames).every(([k,n])=>teamKeys(s).includes(k)&&typeof n==='string'&&n.trim().length&&n.length<=60)))return false;
 return teamKeys(s).includes(s.side);
}

function synergyDetails(team,goal){
 const mode=simGoals[goal].bench,front=scene(mode,team),relevant=effects(team,mode);
 if(!relevant.length)return '<p class="sub">Для этой расстановки в модели нет подтверждённых стартовых усилений. В карточках героев можно проверить эффекты, возникающие в ходе боя.</p>';
 return relevant.map(e=>{
 const drivers=front.filter(id=>e.rule.groups.some(tag=>tags(id).includes(tag)));
 return `<div class="effect"><b>${esc(full(e.owner))}</b><p class="sub">${esc(card(e.owner).passive)} · ${esc(e.rule.label)} +${e.amount}%. Получают ${e.recipients.map(id=>esc(full(id))).join(', ')}.</p>${drivers.length?`<p class="meta">Условию на поле соответствуют · ${drivers.map(id=>esc(full(id))).join(', ')}.</p>`:''}<p class="meta">${esc(e.rule.note)} ${sourceLink(e.rule.source,'Источник')}</p></div>`;
 }).join('');
}
function teamBreakdown(r,s,other){
 if(!r)return '';
 const labels={roles:'Нужные роли',synergy:'Стартовые усиления',guide:'Совпадение с готовой сборкой',reserve:'Работа из запаса',levels:'Указанные уровни',tier:'Тиры для режима',slots:'Заполнение состава',links:'Объединения'};
 let comparison='';
 if(other){
 const changed=other.team.filter(id=>id&&!r.team.includes(id)).map(full);
 const parts=Object.keys(labels).map(k=>[k,k==='links'?r.links.score-other.links.score:r.points[k]-other.points[k]]).filter(([,n])=>Math.abs(n)>=0.005).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 comparison=`<div class="tile"><b>${r.score===other.score?'Оценки равны':'Разница '+signed(r.score-other.score)+' балла'}</b><p class="meta">Сравнение с вариантом, где ${esc(changed.join(' / ')||'изменена расстановка')}.</p>${parts.map(([k,n])=>`<div class="spread"><span>${labels[k]}</span><b>${signed(n)}</b></div>`).join('')}</div>`;
 }
 return `<h3 class="mt">Почему эти герои</h3>${comparison}<ul class="list">${r.reasons.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${r.missing?.length?`<p class="meta">По цели остаётся проверить · ${esc(r.missing.join(', '))}.</p>`:''}<details class="details"><summary>Кто кого усиливает</summary>${synergyDetails(r.team,s.goal)}</details>`;
}
function signed(n){const k=Math.round(n*100)/100;return (k>0?'+':'')+k.toLocaleString('ru')}
function benchRationale(){
 const b=active(),team=b.team;if(!team.some(Boolean))return '';
 const goal=simGoal(benchLinkGoal(b,state.mode)),ctx=simData(team.filter(Boolean),goal),r=simScore(team,ctx,true);
 return `<section class="panel"><h2>Как герои работают вместе</h2>${synergyDetails(team,goal)}<details class="details"><summary>Роли и ориентир для режима</summary><ul class="list">${r.reasons.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${sourceLink(r.source,'Гайд состава')}</details></section>`;
}
let benchQuery=null;
function benchSuggest(rawGoal){
 const goal=simGoal(rawGoal||benchLinkGoal(active(),state.mode)),s={goal,pool:simPool(),pin:0,position:'auto'};
 const results=simTeamOptions(s);benchQuery={s,results,signature:simSignature(s),target:state.side};
 const form=`<label class="field">Цель ${goalSelect('benchGoal',goal)}</label><p class="sub">${s.pool.length} версий · ${Array.isArray(state.simPool)?'выбранный пул':'моя коллекция'}. Приоритеты основы · ${simGoals[goal].needs.map(role=>simRoles[role]).join(', ')}.</p>`;
 const items=results.map((r,i)=>{
 const alt=r.pairSide?null:results[i===0?1:0];return `<details class="candidate" ${i===0?'open':''}><summary>${r.bossLabel?esc(r.bossLabel):r.conditionVariant?'Состав для «Окровавленности»':'Вариант '+(i+1)} · ${r.score.toLocaleString('ru')} балла</summary><div class="detailrow">${r.team.map((id,j)=>id?`<div class="mini">${img(id)}<div><small>${j<modeSize(simGoals[goal].bench)?'На поле':'В запасе'}</small><br><b>${esc(full(id))}</b>${r.links.ids[j]?`<br><small>Объединение · ${esc(full(r.links.ids[j]))}</small>`:''}</div></div>`:'').join('')}</div>${teamBreakdown(r,s,alt)}${sourceLink(r.source,'Гайд состава')} ${sourceLink(r.tierSource,'Тир-лист')}<div class="controls mt">${btn('benchUse:'+i,'Применить в «'+teamLabel(state.side)+'»','primary')}${btn('benchNew:'+i,'Сохранить новым составом')}</div></details>`});
 modal('Подбор из выбранного пула',form+bossReference(s)+(items.join('')||`<p class="note">Из выбранного пула не удалось собрать отряд для этой цели. Проверь пул и правила боя.</p>${btn('nav:roster','Мои герои','primary')} ${btn('simEdit','Выбрать пул')}`));
}
actions.benchSuggest=()=>benchSuggest();changes.benchGoal=v=>benchSuggest(v);
function useCandidate(i,asNew){
 const q=benchQuery,r=q?.results[+i];if(!r||state.side!==q.target||simSignature({...q.s,pool:simPool()})!==q.signature){benchSuggest(q?.s.goal);return}
 const gear=Object.fromEntries(r.team.filter(id=>id&&active().gear[id]).map(id=>[id,active().gear[id]]));
 const value={team:r.team.slice(),gear,links:r.links.ids.slice(),associationGoal:q.s.goal,preferredMode:simGoals[q.s.goal].bench};
 if(asNew)createTeam(simGoals[q.s.goal].name+' · '+(teamKeys().length+1),value);else storeTeam(state.side,value);
 state.mode=simGoals[q.s.goal].bench;dismiss();navigate('bench');notify(asNew?'Создан новый состав':'Выбранный состав обновлён');
}
actions.benchUse=i=>useCandidate(i,false);actions.benchNew=i=>useCandidate(i,true);
