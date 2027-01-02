import React,{useState} from 'react'
import {materialLink,materialName} from './connections.mjs'
import icons from './materialIcons.json'

export function MatIcon({name}){
 const [broken,fail]=useState(false)
 const [src,rarity]=icons[materialName(name)]||[]
 if(!src||broken)return <span className="unpictured" aria-label={broken?'圖示載入失敗':'原版圖示待核對'}>{broken?'載入失敗':'缺圖'}</span>
 return <span className={'mi rarity'+(rarity||0)} aria-hidden="true"><img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>fail(true)}/></span>
}
export default function Material({cost,steps=false,ctx}){
 const entries=Object.entries(cost).filter(([k])=>steps||k!=='ZENY')
 return <div className={'mat'+(steps?' compact':'')}>{entries.map(([k,v])=><div key={k}><span className="matName"><MatIcon name={k}/>{k==='ZENY'?'金幣':<a href={materialLink(k,ctx)}>{materialName(k)}</a>}</span><b>× {v.toLocaleString('zh-TW')}</b></div>)}</div>
}
