import React,{useState} from 'react'

import monsters from './monsters.json'
const huntable=new Set(monsters.flatMap(m=>m.mats.map(row=>row[0])))
import icons from './materialIcons.json'

export function MatIcon({name}){
 const [broken,fail]=useState(false)
 const [src,rarity]=icons[name]||[]
 if(!src||broken)return <span className="unpictured">{broken?'載入失敗':'缺圖'}</span>
 return <span className={'mi rarity'+(rarity||0)} aria-hidden="true"><img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>fail(true)}/></span>
}
export default function Material({cost,steps=false}){
 const entries=Object.entries(cost).filter(([k])=>steps||k!=='ZENY')
 return <div className={'mat'+(steps?' compact':'')}>{entries.map(([k,v])=><div key={k}><span className="matName"><MatIcon name={k}/>{huntable.has(k)?<a href={'?material='+encodeURIComponent(k)}>{k}</a>:k==='ZENY'?'金幣':k}</span><b>× {v.toLocaleString('zh-TW')}</b></div>)}</div>
}
