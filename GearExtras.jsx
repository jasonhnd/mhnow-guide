import React from 'react'
import info from './skillInfo.json'
import db from './gear.json'
export function Facts({i,grade}){
 const sp=i.spLv?.[grade-i.start]
 const ammo=i.spec?.[0]?.length===4
 if(!i.sp&&!i.spec?.length&&!i.style)return null
 return <div className={i.type==='操蟲棍'?'libFacts kinsectFacts':'libFacts'}>
 {i.sp&&<div><small>SP 技能</small><b>{sp?i.sp+' Lv'+sp:'尚未解鎖'}</b></div>}
 {ammo&&<div className="ammoStats">{['彈藥','裝填數','後座力','裝填'].map(n=><small key={n}>{n}</small>)}</div>}
 {i.spec?.map((row,j)=><div className={ammo?'ammoStats':''} key={j}>{row.map((v,m)=>m===0?<span key={m}>{v}</span>:<strong key={m}>{v}</strong>)}</div>)}
 {i.style&&<div><small>風格強化</small><b>可選擇風格</b></div>}
 </div>
}
export function Skills({unlocked}){
 return <div className="skillbox">{Object.entries(unlocked).map(([n,[l,g,style]])=>{
 const desc=info[n]?.[l],label=<>{n} Lv{l} <small>G{g}{style?' · 需風格強化 Lv'+style:''}</small></>
 return desc?<details key={n} className="skillEffect"><summary>{label}</summary><p>{desc}</p></details>:<p key={n}>{label}</p>
 })}{!Object.keys(unlocked).length&&<small>此階暫無裝備技能</small>}</div>
}
export function Family({i,inspect,Art}){
 const others=Object.values(db.items).filter(y=>y.key===i.key&&y.id!==i.id)
 if(!others.length)return null
 return <details><summary>同系列裝備 · {others.length} 件</summary><div className="family">{others.map(x=><button key={x.id} onClick={()=>inspect(x)}><Art i={{...x,lazy:true}}/><span>{x.base||x.name}<br/><small>{x.slot?'防具':x.type}</small></span></button>)}</div></details>
}
