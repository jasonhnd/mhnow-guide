import React,{useState} from 'react'
import {ChevronDown,ChevronRight,Layers3,Swords,Shield,Target,Pickaxe,Trophy,Star,BookOpen,ArrowRight,Search} from 'lucide-react'
import db from './gear.json'
import monsters from './monsters.json'
import footage from './footage.json'
import races from './race.json'
import plans from './matchups.json'
import {builds,relations} from './catalog.js'
import {gearName,gearAlias} from './connections.mjs'
import {targets} from './combat.js'
import {complete} from './coverage.mjs'
import {replaceFilters,matchBuild,recentHunts} from './player.mjs'
import {CoverageLink} from './Coverage.jsx'

const types=db.types,large=monsters.filter(m=>!m.small),byId=new Map(large.map(m=>[m.id,m]))
const stats=new Map()
for(const r of footage){
 if(r.duplicateOf!=null)continue
 const key=r.id+r.type,info=stats.get(key)||{count:0,full:0}
 info.count++
 if(complete(r))info.full++
 stats.set(key,info)
}
const params=new URLSearchParams(location.search)
const link=o=>'?'+new URLSearchParams(o)
const recentKey='mh-recent-hunts-v1',weaponKey='mh.combat.type'
function recent(){
 try{return JSON.parse(localStorage.getItem(recentKey)||'[]').filter(k=>byId.has(k))}catch{return []}
}
export function remember(m){
 if(!m.small)try{localStorage.setItem(recentKey,JSON.stringify(recentHunts(recent(),m.id)))}catch{}
}
export function preference(){
 try{const t=localStorage.getItem(weaponKey);if(types.includes(t))return t}catch{}
 return ''
}
export function saveWeapon(t){
 try{if(t)localStorage.setItem(weaponKey,t);else localStorage.removeItem(weaponKey)}catch{}
}
export function runInfo(m,t){
 const v=stats.get(m.id+t)
 return v?.full?v.full+' 場完整實戰':v?v.count+' 場實戰紀錄':races[m.id]?.[t]?.length?'僅計時紀錄':'尚無實戰'
}
export function WeaponChoice({t,set,auto=false,m}){
 return <label className="weaponChoice"><Swords size={17}/><strong>{t||'依魔物建議'}</strong><ChevronDown size={16}/>
 <select aria-label={auto?'常用武器':'選擇狩獵武器'} value={t} onChange={e=>set(e.target.value)}>
 {auto&&<option value="">依魔物建議</option>}
 {types.map(n=><option key={n} value={n}>{n}{m&&stats.has(m.id+n)?' · '+runInfo(m,n):''}</option>)}
 </select></label>
}
export function BaseCamp({saved,favs}){
 const visits=recent()
 const [id,choose]=useState(()=>[params.get('target'),...visits,...saved,'violetmizutsune'].find(k=>byId.has(k)))
 const [pref,set]=useState(preference)
 const m=byId.get(id),t=pref||plans[id].pick,point=targets(m,plans[id],t).first[0]
 const route=view=>link({monster:id,fight:t,view})
 const picks=[...new Set([...visits,...saved,'violetmizutsune','stygianzinogre','amatsu','rathalos','espinas','zinogre'])].filter(k=>byId.has(k)&&k!==id).slice(0,4)
 const actions=[
  [link({monsters:1,runs:'full',type:pref}),Trophy,'實戰配裝',pref||'全部武器'],
  [link({library:1,...pref&&{cat:1,kind:pref}}),Pickaxe,'強化試算','查素材與金幣'],
  [link({builds:1,type:pref,source:pref&&!builds.some(s=>s.type===pref&&s.kind==='體驗組合')?'':'體驗組合'}),Layers3,'找套裝','體驗裝與範例'],
  [link({weapon:pref||'all'}),BookOpen,'學武器操作',pref||'選擇武器']
 ]
 return <>
 <div className="missionHead"><h2><Target size={20}/>{visits.includes(id)?'繼續狩獵':'狩獵準備'}</h2>
 <WeaponChoice t={pref} auto set={v=>{saveWeapon(v);set(v)}}/></div>
 <div className="missionLayout">
 <div className="mission">
 <img className="missionArt" alt="" src={'/beasts/'+id+'.jpg'} fetchPriority="high"/>
 <div className="missionBody" aria-live="polite">
 <label className="missionSelect"><span>{m.name}</span><ChevronDown size={21}/>
 <select aria-label="切換狩獵目標" value={id} onChange={e=>{choose(e.target.value);replaceFilters({target:e.target.value})}}>{large.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
 <div className="weakLine">弱點 {m.weak.map(x=><b key={x} className={'weak'+x}>{x}</b>)}</div>
 <p>{t} · 起手打{point}</p>
 <div className="huntActions"><a href={route('fight')}>看打法 <ArrowRight size={17}/></a> {stats.has(m.id+t)||races[m.id]?.[t]?.length?<a href={route('runs')}><Trophy size={16}/>{runInfo(m,t)}</a>:<a href={route('parts')}><Target size={16}/>部位肉質</a>}<a href={route('loot')}>素材</a></div>
 </div></div>
 <div className="missionTools">{actions.map(([href,I,label,sub])=><a key={label} href={href}><I size={21}/><span>{label}<small>{sub}</small></span><ChevronRight size={16}/></a>)}</div>
 </div>
 <div className="bookTitle"><h2>其他狩獵目標</h2><a href="?monsters=1">全部魔物 <ChevronRight size={16}/></a></div>
 <div className="quickHunts">{picks.map(k=><a key={k} href={link({monster:k,...pref&&{fight:pref}})}><img src={'/beasts/'+k+'.png'} alt=""/>{byId.get(k).name}</a>)}</div>
 <div className="myLists"><a href="?materials=1"><Pickaxe size={16}/>查素材</a><a href="?monsters=1&group=fav"><Star size={16}/>收藏魔物 {saved.length}</a><a href="?library=1&cat=3"><Star size={16}/>收藏裝備 {favs.length}</a></div>
 </>
}
export function BuildList({list,Art}){
 return <div className="buildList">{list.map(s=>{
  const w=db.items[gearAlias[s.items[0]]||s.items[0]]
  const n=s.items.slice(1,6).filter(Boolean).length
  return <a href={s.href} key={s.href}><span className="buildIcon">{w?<Art i={w}/>:<Shield/>}</span>
  <span><small>{s.kind} · {s.type}</small><strong>{s.title}</strong><small>{s.style&&s.style+' · '}{n===5?'五件防具':n?'防具 '+n+' / 5':'防具待查'}</small></span><ChevronRight size={17}/></a>
 })}</div>
}
export function FoundBuilds({hit,q,Art}){
 const found=builds.filter(s=>matchBuild(s,hit))
 return found.length?<><div className="bookTitle"><h2><Layers3 size={19}/>相關配裝</h2><a href={link({builds:1,q})}>查看 {found.length} 套</a></div><BuildList list={found.slice(0,3)} Art={Art}/></>:null
}
export const hasBuild=hit=>builds.some(s=>matchBuild(s,hit))
export function Builds({Art,norm}){
 const [f,set]=useState({gear:params.get('gear')||'',q:params.get('q')||'',type:params.get('type')||'',source:params.get('source')||''})
 const update=v=>{set({...f,...v});replaceFilters(v)}
 const hit=s=>f.q.trim().split(/\s+/).every(k=>norm(s).includes(norm(k)))
 const ref=relations.get(f.gear)
 const result=(ref?ref.sets:builds).filter(s=>(!f.type||s.type===f.type)&&(!f.source||s.kind===f.source)&&matchBuild(s,hit))
 return <>
 <div className="bookTitle"><h2><Layers3 size={20}/>配裝手冊</h2><a href={link({monsters:1,runs:ref?.runs.length?1:'full',gear:ref?.runs.length?f.gear:'',type:f.type})}>{ref?.runs.length?'同件實戰':'找玩家實戰'} <ChevronRight size={15}/></a></div>
 {ref&&<div className="refFilter"><span>使用{gearName(ref.i)}的配裝</span><button onClick={()=>update({gear:''})}>移除條件 ×</button></div>}
 <div className="buildFilters"><label className="bookSearch"><Search size={18}/><input type="search" aria-label="搜尋配裝" placeholder="搜尋活動、武器或風格" value={f.q} onChange={e=>update({q:e.target.value})}/></label>
 <label className="bookFilter"><select aria-label="依武器找配裝" value={f.type} onChange={e=>update({type:e.target.value})}><option value="">全武器</option>{types.map(t=><option key={t}>{t}</option>)}</select><ChevronDown size={16}/></label></div>
 <div className="bookChoice sourceChoice">{['','體驗組合','官網範例','玩家轉錄'].map(source=><button aria-pressed={f.source===source} key={source} onClick={()=>update({source})}>{source||'全部'}</button>)}</div>
 <div className="bookMeta"><strong>{result.length} 套配裝</strong><button onClick={()=>update({gear:'',q:'',type:'',source:''})}>清除篩選</button></div>
 {result.length?<BuildList list={result} Art={Art}/>:<p className="bookEmpty">這個條件還沒有配裝。請切換來源或清除篩選。{f.type&&<a className="clearSearch" href={link({monsters:1,runs:'gear',type:f.type})}>查看{f.type}玩家的六件裝備 ›</a>}</p>}
 <p className="sourceNote">體驗組合保留遊戲內可辨識的部位。官網範例與玩家轉錄分開列出。<a href="?archive=1">查看活動紀錄</a></p><CoverageLink/>
 </>
}
