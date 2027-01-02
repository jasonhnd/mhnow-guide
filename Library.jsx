import React,{useState,useEffect} from 'react'
import {Search,Star,SlidersHorizontal,X,ChevronRight,ChevronDown,Scale,Shield,Swords,Layers3,RotateCcw} from 'lucide-react'
import db from './gear.json'
import {materials,relations} from './catalog.js'
import {materialLink,usageText,gearName as title,materialName} from './connections.mjs'
import './library.css'

const all=Object.values(db.items), types=db.types, parts=['頭部','身體','腕部','腰部','腳部']
const elements=['無屬性','火','水','雷','冰','龍','毒','麻痺','睡眠','爆破']
export const byId=Object.fromEntries(all.map(i=>[i.id,i]))
const choices=[['全部',Layers3],['武器',Swords],['防具',Shield],['收藏',Star]]
const group=(i,b)=>b===1?!i.slot:b===2?!!i.slot:true
const scores=i=>i.levels?.at(-1)||[i.atk,i.elem,null]
const names=i=>[...new Set(i.skills?.map(s=>s[1])||[])]
const tags=i=>i.sk||names(i).join(' · ')||i.sp||i.series
const cls=i=>i.slot?parts[i.slot-1]:i.type
const list=(a)=>[...new Set(a)].sort((a,b)=>a.localeCompare(b,'zh-TW'))
const icons=[...types,...parts].map((n,j)=>all.find(i=>cls(i)===n&&i.key===['brac','ratha','velk','a-glav','zino','amat','s-zino','goss','mizu','espi','malz','v-mizu','brac','velk'][j])||all.find(i=>cls(i)===n&&i.key==='amat'))
const rank=Object.fromEntries(icons.map((i,j)=>[i.id,j]))
const rootEntries=all.slice().sort((a,b)=>(rank[a.id]??99)-(rank[b.id]??99)||Number(b.key==='v-mizu')-Number(a.key==='v-mizu')||Number(b.key==='a-glav')-Number(a.key==='a-glav')||b.start-a.start||Number(!!a.limited)-Number(!!b.limited))
const filterKeys=['mat','q','kind','ele','series','skill','sort','grade','mode','cat']
function initial(){
 const p=new URLSearchParams(location.search)
 return Object.fromEntries(filterKeys.map(k=>[k,p.get(k)||'']))
}
const alias={'單手劍':'片手劍 劍盾','充能斧':'盾斧','斬擊斧':'斬斧','大錘':'大鎚','長槍':'長矛'}
function Combo({name,value,onChange,options}){
 return <label className="libSelect"><select aria-label={name} value={value||''} onChange={e=>onChange(e.target.value)}><option value="">{name}</option>{options.map(n=><option key={n}>{n}</option>)}</select><ChevronDown size={14}/></label>
}
export function Compare({pair,Art,inspect}){
 const show=(name,f)=><div className="compareLine"><small>{name}</small>{pair.map(i=><b key={i.id}>{f(i)}</b>)}</div>
 return <div className="detail compareBox"><div className="compareHeads">{pair.map(i=><button key={i.id} onClick={()=>inspect(i)}><Art i={i}/><b>{title(i)}</b><small>{cls(i)} · 查看詳情</small></button>)}</div>
 {show('系列',i=>i.series)}{show('起始階級',i=>'G'+i.start)}{show('比較階級',i=>i.key==='ny-24'?'G4 Lv5':'G10 Lv5')}
 {pair[0].slot?<>{show('防禦力',i=>scores(i)[0]+(i.refDefense?'（同階參考）':''))}{show('漂移槽',i=>scores(i)[1])}</>:<>{show('攻擊力',i=>scores(i)[0])}{show('屬性',i=>i.ele+(scores(i)[1]?' '+scores(i)[1]:''))}{show('會心率',i=>scores(i)[2]==null?'待核對':scores(i)[2]+'%')}{show('SP 技能',i=>i.sp||'待核對')}</>}
 {show('裝備技能',i=>i.sk||Object.entries(Object.fromEntries(i.skills.map(([g,n,l,c])=>[n,'Lv'+l+(c?'（風格）':'')]))).map(([n,l])=><span key={n}>{n} {l}</span>))}
 {show('生產至滿級',i=>i.history?(i.history.conflict?'總量有差異':i.recipe?'活動減免用量':'部分紀錄'):i.recipe?db.recipes[i.recipe].reduce((v,r)=>v+(r.ZENY||0),0).toLocaleString('zh-TW')+' 金幣':'僅部分資料')}
 <p className="sub">比較基礎強化上限，不含額外漂移或風格加成。活動裝備的歷史用量請見各自詳情。</p></div>
}
export default function Library({open,Art,Element,norm,favs,favorite}){
 const [f,apply]=useState(initial), [more,expand]=useState(false), [limit,setLimit]=useState(30),[pair,pairSet]=useState([]),[comparing,mark]=useState(false)
 const tab=[1,2,3].includes(Number(f.cat))?Number(f.cat):0
 const update=next=>{apply({...f,...next});setLimit(30)}
 const reset=()=>{apply({cat:tab||''});setLimit(30);expand(false)}
 useEffect(()=>{
  const url=new URL(location.href)
  if(filterKeys.some(k=>f[k]))url.searchParams.set('library','1')
  for(const k of filterKeys){if(f[k])url.searchParams.set(k,f[k]);else url.searchParams.delete(k)}
  history.replaceState(history.state,'',url)
 },[f])
 const selectTab=j=>{update({cat:j||'',kind:'',ele:'',skill:'',grade:'',sort:'',mode:'',series:''});expand(false)}
 const searchable=React.useMemo(()=>Object.fromEntries(all.map(i=>[i.id,norm([title(i),i.name,i.end,i.type,alias[i.type],cls(i),i.ele,i.series,i.sp,tags(i),i.spec?.flat().join(' '),i.limited?'限定 活動':'',i.key==='hope'?'希望'+i.type:'',i.key==='winter-25'?'包裝禮物弓':'',i.name==='花環雙劍'?'花環裝飾':'',i.key==='halloween-24'&&!i.slot?'禍鐮':''].join(' '))])),[])
 const mat=materials.get(materialName(f.mat))
 const pool=rootEntries.filter(i=>(!mat||mat.usage.has(i.id))&&group(i,tab)&&(tab!==3||favs.includes(i.id)))
 const countFor=j=>all.filter(i=>group(i,j)&&(j!==3||favs.includes(i.id))&&(!mat||mat.usage.has(i.id))).length
 const active=[f.series,f.grade,f.mode,f.skill].filter(Boolean).length
 const result=pool.filter(i=>(!f.kind||cls(i)===f.kind)&&(!f.ele||i.ele===f.ele)&&(!f.series||i.series===f.series)&&(!f.grade||'G'+i.start===f.grade)&&(!f.skill||names(i).includes(f.skill)||i.sk?.includes(f.skill))&&(!f.mode||(f.mode==='活動減免紀錄'?i.history:f.mode==='活動限定'?i.limited:f.mode==='可選風格'?i.style:f.mode==='可試算素材'?i.recipe:f.mode==='有玩家實戰'?relations.get(i.id).runs.length:f.mode==='有收錄配裝'?relations.get(i.id).sets.length:i.uses.length))&&(!f.q||f.q.trim().split(/\s+/).every(k=>searchable[i.id].includes(norm(k)))))
 const sortBy={'攻擊力':0,'屬性值':1,'會心率':2,'防禦力':0,'漂移槽':1}
 if(f.sort==='起始階級')result.sort((a,b)=>a.start-b.start)
 else if(Object.hasOwn(sortBy,f.sort)){const prop=i=>Boolean(i.slot)===['防禦力','漂移槽'].includes(f.sort)?scores(i)[sortBy[f.sort]]??-999:-1000;result.sort((a,b)=>prop(b)-prop(a))}
 function pick(i){
  if(pair.includes(i))pairSet(pair.filter(j=>j!==i))
  else if(!pair.length||!!pair[0].slot!==!!i.slot)pairSet([i])
  else pairSet([pair[0],i])
 }
 return <div className="library">
 <div className="libraryLinks"><a href="?weapon=all">武器操作</a><a href="?builds=1">找配裝</a><a href="?materials=1">素材圖鑑 ›</a></div>
 {mat&&<div className="refFilter"><a href={materialLink(mat.name)}>使用{mat.name} · 查來源</a><button onClick={()=>update({mat:''})}>移除條件 ×</button></div>}
 <div className="libTabs">{choices.map(([n,I],j)=>{
  const count=countFor(j)
  return <button key={n} aria-pressed={tab===j} disabled={!!mat&&!count&&j!==tab} onClick={()=>selectTab(j)}><I size={17}/>{n}<span>{count}</span></button>
 })}</div>
 <div className="filters">
 <div className="searchline"><label className="search"><Search size={19}/><input type="search" aria-label="搜尋圖鑑" placeholder="搜尋裝備、魔物、技能或彈種" value={f.q||''} onChange={e=>update({q:e.target.value})}/></label><button className={active||more?'pressed':''} aria-expanded={more} onClick={()=>expand(!more)}><SlidersHorizontal size={17}/>篩選{active||''}</button></div>
 {tab!==3&&<div className={'typegrid '+(tab===2?'armorgrid':'')}>{(tab===2?parts:types).map((n,j)=><button key={n} disabled={!!mat&&f.kind!==n&&!pool.some(i=>cls(i)===n)} onClick={()=>update({kind:f.kind===n?'':n})} aria-pressed={f.kind===n}><Art i={icons[tab===2?14+j:j]}/><span>{n.replace('弩槍','弩')}</span></button>)}</div>}
 {tab!==2&&<div className="eleStrip">{['',...elements].map(e=><button key={e} aria-pressed={(f.ele||'')===e} disabled={!!mat&&!!e&&e!==f.ele&&!pool.some(i=>i.ele===e&&(!f.kind||cls(i)===f.kind))} onClick={()=>update({ele:e===f.ele?'':e})}>{e?<Element i={{ele:e}}/>:'全屬性'}</button>)}</div>}
 {more&&<div className="advanced">{[['series','魔物與系列',list(pool.map(i=>i.series))],['skill','裝備技能',list(pool.flatMap(i=>i.sk?i.sk.split('、').map(n=>n.split(' Lv')[0]):names(i)))],['grade','起始階級',Array.from({length:8},(_,i)=>'G'+(i+1))],['mode','其他條件',['活動限定','活動減免紀錄','可選風格','可試算素材','有收錄配裝','有玩家實戰','官網範例']]].map(([k,n,a])=><Combo key={k} name={n} value={f[k]} options={a} onChange={v=>update({[k]:v})}/>)}</div>}
 {active>0&&<div className="activeF">{['series','skill','grade','mode'].filter(k=>f[k]).map(k=><button key={k} onClick={()=>update({[k]:''})}>{f[k]}<X size={13}/></button>)}</div>}
 </div>
 {f.q?.trim()&&[...materials.values()].some(m=>norm(m.name).includes(norm(f.q.trim())))&&<a className="materialHint" href={'?materials=1&q='+encodeURIComponent(f.q)}>搜尋「{f.q}」的素材來源與用途 ›</a>}
 <div className="libCount"><b>{f.kind||choices[tab][0]} · {result.length}</b>
 {filterKeys.some(k=>k!=='cat'&&f[k])&&<button onClick={reset} aria-label="清除篩選"><RotateCcw size={16}/>重設</button>}
 <Combo name="排序" options={[...Object.keys(sortBy).filter(n=>tab===2?['漂移槽','防禦力'].includes(n):tab!==1||!['漂移槽','防禦力'].includes(n)),'起始階級']} value={f.sort} onChange={sort=>update({sort})}/>
 <button aria-pressed={comparing} onClick={()=>{mark(!comparing);pairSet([])}}><Scale size={17}/>比較</button></div>
 {comparing&&<div className="cmpbar"><div>{!pair.length?'選兩把武器或兩件防具':pair.map(title).join(' ／ ')}</div><button disabled={pair.length!==2} onClick={()=>open({pair})}>對照 {pair.length}/2</button><button aria-label="取消比較" onClick={()=>{pairSet([]);mark(false)}}><X size={19}/></button></div>}
 <div className="libList">{result.slice(0,limit).map(i=>{
 const [atk,v,crit]=scores(i),on=favs.includes(i.id)
 return <div className={'libCard'+(pair.includes(i)?' chosen':'')} key={i.id}>
 <button className="inspect" aria-label={title(i)+' '+cls(i)} onClick={()=>comparing?pick(i):open(i)}>
 <span className={'itemArt g'+i.start}><Art i={{...i,lazy:true}}/><small>G{i.start}</small></span>
 <span className="cardText"><small>{i.series} · {cls(i)}{i.limited?' · 限定':''}</small><b>{title(i)}</b>
 <span className="numbers">{i.slot?<>{atk?(i.refDefense?'同階參考 ':'防禦 ')+atk:'防禦待核對'}<span>漂移槽 {v}</span></>:<>攻擊 {atk}<Element i={i}/>{v||''}{!!crit&&<span>會心 {crit}%</span>}</>}</span>
 {mat&&<small className="matUsed">{usageText(mat.usage.get(i.id))}</small>}
 <small className="itemSkill">{tags(i)}</small>
 {i.history&&<small className="eventStatus">{i.history.conflict?'逐級表與總量有差異':i.recipe?'逐級用量已核對':i.history.ranges?'有分段合計':i.key==='summer-26'?'逐級紀錄至 G9 Lv4':i.fragmentUnknown?'有製作與強化券總量':'有生產與滿級合計'}</small>}</span>
 </button>
 <button className="favorite" aria-label={(on?'取消收藏':'收藏')+title(i)} aria-pressed={on} onClick={()=>favorite(i.id)}><Star size={18} fill={on?'currentColor':'none'}/></button>
 </div>})}</div>
 {limit<result.length&&<button className="loadMore" onClick={()=>setLimit(limit+30)}>顯示更多 · 還有 {result.length-limit} 件<ChevronDown size={17}/></button>}
 {!result.length&&<div className="noneFound">{tab===3&&!favs.length?'點選裝備旁的星號，將常用裝備收進這裡。':'沒有相符的裝備，請調整搜尋或篩選條件。'}{mat&&<button onClick={()=>{apply({mat:f.mat});expand(false);setLimit(30)}}>查看用到{mat.name}的全部裝備</button>}<button onClick={()=>{apply({});expand(false);setLimit(30)}}>瀏覽全部裝備</button></div>}
 <p className="sub">圖示角標為起始階級，面板為基礎強化上限。一般裝備依官方圖鑑，限定裝備另據活動公告及社群資料整理。</p>
 </div>
}
