// 每一列都保留自己的證據，不在相同魔物與武器的多場實戰間拼裝資料。
export const slots = ['武器','頭','身','腕','腰','腳']
export const stages = ['未收錄','僅計時','配裝未齊','六件待核打法','有打法待補證','完整實戰']
export const hasGuide = r => !!(r.combo && r.window)
export const timed = r => /\d+\s*秒/.test(r.score) && !r.score.includes('內')
export const verified = r => !!(r.seen && !r.demo && r.pieces.length===6)
export const complete = r => !!(verified(r) && r.driftKnown && hasGuide(r) && timed(r))
export const compareRuns = (a,b) => Number(complete(b))-Number(complete(a)) ||
 Number(hasGuide(b))-Number(hasGuide(a)) || Number(!!b.seen)-Number(!!a.seen)
export const runLink = (id,t,j) => '?'+new URLSearchParams({monster:id,fight:t,...j!=null?{run:j}:{}})+'#runs'

export function makeSets(db, data) {
 const {parts,entries,ice,weapons,winterKeys,poster,fireSource,iceSource}=data
 const ig='操蟲棍', rental='體驗組合', post='玩家轉錄'
 const transcript=([slug,items],i)=>({
   kind:post, type:db.items[items[0]].type, title:items[0], items, date:slug.slice(0,8),
   url:'https://www.momopkm.com/entry/'+slug, href:'?record='+(i+1), note:'玩家所記的推薦組合，未核實為租借選單。'
 })
 const list=[
  {kind:rental,type:ig,title:'棘龍操蟲棍',items:['薔薇棘棍（圖鑑生產名）'],url:db.events[0][3],clip:fireSource,href:'?ig=fire',note:'季度 12。影片標題指出棘龍系列，畫面只顯示租借狀態與技能發動，不能推定防具。'},
  {kind:rental,type:ig,title:'三週年 · 冰牙龍操蟲棍',items:['琥珀曲棍‧改',...ice.slice(1)],style:'覺蟲擊',level:'武器 G10，防具待查',url:db.events[2][3],clip:iceSource,href:'?ig=ice',note:'租借畫面可辨識六件圖示與整套技能，未展開各部位漂移。'},
  ...data.extra.map(s=>({...s,kind:rental,href:'?archive=1&rental='+s.key,url:db.events[s.event]?.[3]||s.clip})),
  ...weapons.flatMap((w,i)=>w.styles.map((style,j)=>({
   kind:rental,type:db.items[w.key].type,title:'冬日祭 · '+(w.label||w.key),style,items:[w.label||w.key,...(w.seen[j]||[])],
   url:db.events[1][3],clip:w.seen[j]?poster:null,href:'?winter='+winterKeys[i*2+j],
   note:w.seen[j]?'依選單圖示辨識五件防具。':'缺這個風格的防具詳情。未指定風格的官網範例不能代填。'
  }))),
  {kind:rental,type:ig,title:'嵐龍操蟲棍',items:parts.map(p=>p[0]),style:'無（畫面明示）',level:'六件 G10 Lv5',allGrades:true,drifts:parts.slice(1).map(p=>p.slice(3).join('、')),href:'?ig=water',note:'依先前遊戲詳情轉錄，未附可公開核對的原圖連結。'},
  ...db.sets.map((s,i)=>({...s,kind:'官網範例',href:'?kit='+(i+1),title:s.items[0].split('、')[0],note:'公告範例與體驗裝分開。漂移建議不代表實際鑲嵌。'})),
  ...entries.map(([name,theme,slug,items],i)=>({...transcript([slug,items],i),title:name+ig+' · '+theme,href:'?ig=water&rec='+(i+1)})),
  ...db.records.map(transcript)
 ]
 return list.map(s=>{
   const missing=slots.filter((_,i)=>!s.items[i])
   if(!s.style)missing.push('風格')
   if(!s.drifts)missing.push('逐件漂移')
   if(!s.url)missing.push('公開來源')
   if(s.kind===rental&&!s.allGrades)missing.push('完整階級')
   return {...s,missing}
 })
}

export function makeLedger(db, monsters, footage, races){
 const bySlot=Object.fromEntries(Object.values(db.items).map(i=>[i.id,i]))
 const pairs=monsters.filter(m=>!m.small).flatMap(m=>db.types.map(type=>({
   id:m.id,name:m.name,type,href:runLink(m.id,type),rows:[],times:races[m.id]?.[type]||[],stage:0
 })))
 const lookup=new Map(pairs.map(p=>[p.id+'|'+p.type,p]))
 const records=footage.map((r,index)=>{
   if(r.duplicateOf!=null)return null
   const p=lookup.get(r.id+'|'+r.type)
   const gear=Array(6).fill('')
   for(const id of r.pieces){ const i=bySlot[id]; gear[i.slot]=i.name }
   const missing=slots.filter((_,i)=>!gear[i])
   if(!r.driftKnown)missing.push('逐件漂移')
   if(!r.combo)missing.push('連招')
   if(!r.window)missing.push('時機')
   if(!r.seen||r.demo)missing.push('同場畫面')
   if(!timed(r))missing.push('精確用時')
   const stage=complete(r)?5:r.pieces.length<6?2:hasGuide(r)?4:3
   const row={...r, name:p.name, index, gearNames:gear, missing,stage,href:runLink(r.id,r.type,index)}
   p.rows.push(row)
   return row
 }).filter(Boolean)
 const submissions=[]
 for(const p of pairs){
   p.rows.sort((a,b)=>b.stage-a.stage || a.missing.length-b.missing.length)
   p.stage=Math.max(p.times.length?1:0,...p.rows.map(r=>r.stage))
   const noDetail=p.stage===0?['成績']:[]
   for(const [rank,seconds,weapon,grade,player,date,url,edition,correction] of p.times){
     const linked=p.rows.find(r=>{
       const t=r.score.match(/(?:(\d+)\s*分\s*)?(\d+)\s*秒/)
       return !r.demo && timed(r) && t && Number(t[1]||0)*60+Number(t[2])===seconds &&
         r.rank.startsWith('★'+rank) && (r.video===url||r.source===url)
     })
     const missing=linked?.missing||[...(bySlot[weapon]?[]:['武器']),...slots.slice(1),'逐件漂移','連招','時機','同場畫面']
     submissions.push({name:p.name,type:p.type,id:p.id,player,date,rank,seconds,weapon:bySlot[weapon]?.name||weapon,
       grade,edition,correction,source:url,linked,href:linked?.href||p.href,missing,stage:linked?.stage||1})
   }
   p.missing=p.rows[0]?.missing||[...noDetail,...(p.times.length?[]:['武器']),...slots.slice(1),'逐件漂移','連招','時機','同場畫面']
 }
 return {pairs,records,submissions}
}

export function csv(table){
 const safe=value=>{
   const s=String(value??'')
   return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 }
 return '\ufeff'+table.map(line=>line.map(safe).join(',')).join('\r\n')
}
