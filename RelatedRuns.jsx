import React from 'react'
import monsters from './monsters.json'
import footage from './footage.json'
import {runLink} from './coverage.mjs'

export default function RelatedRuns({indices,winterStyle}){
 const links=indices??footage.flatMap((r,i)=>winterStyle&&r.winterStyle===winterStyle?[i]:[])
 if(!links.length)return null
 return <section>
  <h3>{winterStyle?'同風格的玩家自配':'同武器的其他租借實戰'}</h3>
  <p>{winterStyle?'以下各場使用玩家自己的裝備，與體驗組合分開記錄。':'各場依原片分列。未拍到的防具與漂移不沿用其他場次。'}</p>
  <div className="links">{links.map(i=>{
    const r=footage[i]
    return <a key={i} href={runLink(r.id,r.type,i)}>{r.rank} · {monsters.find(m=>m.id===r.id).name} · {r.player} · {r.score}</a>
  })}</div>
 </section>
}
