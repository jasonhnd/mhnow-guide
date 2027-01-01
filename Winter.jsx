import React from 'react'
import {ChevronRight} from 'lucide-react'
import db from './gear.json'
import WeaponTactics,{winterKeys} from './WeaponTactics.jsx'

const poster='https://x.com/hunteryaapan/status/2138087890030866927'
const dual=['天狗獸頭盔','眩鳥鎧甲','雌火龍腕甲','天狗獸腰甲','人魚龍護腿']
const festival=db.events[1]
// Keep the announcement examples separate from the rental selection screen.
const weapons=[
 {key:'雪鏟',styles:['穿刺斬','精準突擊'],seen:[['雷狼龍頭盔','冰狼龍鎧甲','雪崩腕甲','雪崩腰甲','慘爪龍護腿'],null],example:13},
 {key:'花環雙劍',styles:['螺旋斬','鬼人化【獸】'],seen:[dual,dual]},
 {key:'包裝禮物弓',label:'禮物包裝弓',styles:['躲避箭斬','剛連射'],seen:[null,null],example:4}
]
export const festivalIndex=name=>weapons.findIndex(w=>w.key===name)
export default function Winter({open,Piece,Ext,Art,Element,selected,choose}){
 const [index,style]=selected
 const w=weapons[index],item=db.items[w.key],armor=w.seen[style],example=db.sets[w.example]
 const rows=names=><div className="rows">{names.map(n=><Piece key={n} open={open} i={db.items[n]}/>)}</div>
 return <div className="winter ig">
  <div className="split seasonTitle"><h2>歲末狩獵年冬日祭</h2><Ext to={festival[3]}>活動公告</Ext></div>
  <small>2026.12.23 – 2027.01.10　共 3 把武器、6 種體驗組合</small>
  <div className="weaponTabs">{weapons.map(({key,label},j)=><button key={key} aria-pressed={j===index} onClick={()=>choose([j,0])}><Art i={db.items[key]}/>{label||key}</button>)}</div>
  <button className="winterWeapon" onClick={()=>open(item)}>
   <span><b>{w.label||w.key}　<Element i={item}/></b><small>{item.type} · {item.sk}</small><strong>查看能力值與強化素材</strong></span><ChevronRight size={20}/>
  </button>
  <div className="heading"><h2>體驗風格</h2><span>解放前可試用無風格版</span></div>
  <div className="groupTabs">{w.styles.map((s,j)=><button key={s} aria-pressed={j===style} onClick={()=>choose([index,j])}>{s}</button>)}</div>
  <WeaponTactics code={winterKeys[index*2+style]}/>
  {armor?<><div className="split"><b>體驗防具 · 圖示比對</b><Ext to={poster}>玩家選單截圖</Ext></div>
    <small className="distinction">{index===1?'兩種風格的五件防具圖示相同。':''}單件技能取自圖鑑，體驗階級與漂移未顯示。</small>
    {rows(armor)}</>:<div className="warn">尚未找到「{w.styles[style]}」的完整體驗選單。五件防具、階級和漂移均待核對。</div>}
  {example&&<details key={index+'-'+style} className="winterExample">
  <summary>{index===2?'另看上屆官網範例 · 未指定風格':'另看本屆官網範例 · 未指定風格'}</summary>
  <section className="notes">
   <div className="split"><b>{index===2?'上屆官網範例 · 2025～2026':'本屆官網範例'}</b><Ext to={example.url}>原公告</Ext></div>
   {index===2&&<p>舒適雷屬性弓裝備。上屆公告稱「包裝禮物弓」，本屆稱「禮物包裝弓」。</p>}
   {armor?<p>公告列出的五件防具與穿刺斬畫面相同。</p>:<><p>公告未指定風格，以下僅列官網範例。</p>{rows(example.items.slice(1))}</>}
   <div className="drift">公告建議漂移鍊成 · {example.drift}</div>
   <small>建議技能未計入體驗組合。</small>
   <a href={'?kit='+(w.example+1)}>查看這套官網範例的打法</a>
  </section></details>}
 </div>
}
