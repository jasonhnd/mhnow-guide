// 分享網址優先，本機偏好只用於未指定條件的入口。
export function replaceFilters(values) {
 const u=new URL(location.href)
 for(const [k,v] of Object.entries(values)){
  if(v==null||v==='')u.searchParams.delete(k)
  else u.searchParams.set(k,v)
 }
 history.replaceState(history.state,'',u)
}
export function huntView(params,hash) {
 const v=params.get('view')
 if(['parts','loot','runs','fight'].includes(v))return v
 return params.has('run')||hash==='#runs'?'runs':'fight'
}
export function searchHunt(q,norm,monsters,types){
 const text=norm(q.replace(/\s+/g,''))
 for(const type of types){
  const w=norm(type)
  if(!text.includes(w))continue
  const rest=text.replace(w,'')
  const matches=monsters.filter(m=>norm(m.name).includes(rest))
  matches.sort((a,b)=>Number(norm(b.name)===rest)-Number(norm(a.name)===rest))
  if(matches.length)return {type,matches:rest?matches:[]}
 }
 return {matches:[]}
}
export function matchBuild(s,hit){
 return hit([s.title,s.type,s.style,s.kind,...s.items,...(s.skills||[]),s.title.includes('包裝禮物弓')?'禮物包裝弓':''].join(' '))
}
export function recentHunts(ids,id){
 return [id,...ids.filter(k=>k!==id)].slice(0,5)
}
