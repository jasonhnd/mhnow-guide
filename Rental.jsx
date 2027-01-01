import React from 'react'
import InsectTactics from './InsectTactics.jsx'
import {ChevronRight,ExternalLink} from 'lucide-react'
import db from './gear.json'

import rentalData from './rental-data.json'
import monsters from './monsters.json'
import footage from './footage.json'
import {runLink} from './coverage.mjs'
function RentalRuns({ids}){
 return <section className="notes"><h2>體驗實戰</h2>{ids.map(id=>{
  const r=footage[id]
  const name=monsters.find(m=>m.id===r.id).name
  return <div key={id}><h3>{name} · {r.score}{id===296?' · 00:33 破頭':id===311?' · 00:35 破頭':''}</h3><p>{r.combo}{r.window}</p><div className="links"><a href={runLink(r.id,r.type,id)}>{r.player} · 查看這場紀錄</a></div></div>
 })}</section>
}
const {parts,entries,ice,fireSource,iceSource}=rentalData
export {ice}
const skills=['力量解放 Lv5','高能強化【水】 Lv3','嵐龍的驟天 Lv3','力量解放．境界 Lv2（3/2）','弱點特效 Lv1','超會心 Lv1','鎖定 Lv1','輕巧 Lv1','獵人集結 Lv1','鬥氣活性 Lv1','追擊 Lv1','溟波龍的雷浪 Lv1','攻擊活化 Lv1','嵐龍的嵐渦刃 Lv1']
const labels=['武器','頭部','身體','腕部','腰部','腳部']
export const iceSkills=['超會心 Lv5','弱點特效 Lv3','看破 Lv1','迴避距離UP Lv1','風壓耐性 Lv1']
const insects={
 '凶輪【雲霓】':['嵐龍','凶輪【雲霓】','西納托紅楓蟲','飛翔型','力量','切斷','制空'],
 '琥珀曲棍':['冰牙龍','琥珀曲棍‧改','寬翅蛾','飛翔型','迅速','打擊','追擊頻率UP'],
 '薔薇棘棍':['棘龍','薔薇棘棍改','齒鉗鍬形蟲','共鬥型','力量','切斷','全力共鬥攻擊'],
 '蟲棍河鼓二':['千刃龍','蟲棍河鼓二改','西納托擬態蟲','飛翔型','迅速','切斷','解除採集限制'],
 '狐薙刀秋風拂朝露':['泡狐龍','如薹草根之漩渦','大西納托蟲','飛翔型','耐力','切斷','追擊頻率UP'],
 '命運長刀':['黑角龍','命運長刀','彈頭雀蛾','飛翔型','力量','打擊','制空']
}
// Only the first pattern explicitly labelled as recommended in each written record.

export const inAmatsu=name=>parts.some(([n])=>name===n)
export function igName(i,g){
 const d=insects[i.name]
 if(!d)return ''
 if(g===undefined)return d.join(' ')
 return g>=6?d[1]:i.name
}
export function Kinsect({i}){
 const [monster,high,bug,...info]=insects[i.name]
 return <div className="bug"><b>{monster} · 獵蟲　{bug}</b><div>{info.join(' · ')}</div>{high!==i.name&&<div>階級 6 起　{high}</div>}</div>
}
function Link({url,children}){return <a href={url} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={14}/></a>}
function Tags({values}){return <div className="tags">{values.map(s=><span key={s}>{s}</span>)}</div>}
function Header({period,status,title,children}){
 return <section className="loan"><div className="split"><small>{period}</small><b>{status}</b></div><h2>{title}</h2>{children}</section>
}
function Gear({row,open,Art,kind}){
 const [name,num,innate,drift,plus]=row
 const i=db.items[name], weapon=i.slot===0
 const exact=kind==='嵐龍', ref=kind==='推薦'
 const text=exact?innate:Object.values(Object.fromEntries(i.skills.map(([,n,l,c])=>[n,n+' Lv'+l+(c?'（風格強化 Lv'+c+'）':'')]))).join('、')
 const shown=weapon&&(ref||kind==='冰牙龍')?igName(i,10):name
 return <button className="gearSlot" onClick={()=>open(i)}>
   <span className="thumbnail"><Art i={i}/></span>
   <span className="gearText"><span className="rt"><b>{shown}{num?' '+num:''}</b><small>{labels[i.slot]}</small></span>
   {weapon&&<span className="spec">{exact?'攻擊力 2200 · 會心率 -20% · 水 1380':insects[name][0]+' · '+i.ele+' · '+insects[name][2]}</span>}
   {weapon&&exact&&<span className="spec">獵蟲　西納托紅楓蟲<br/>飛翔型 · 力量 · 切斷 · 制空<br/>【SP】急襲突刺 Lv3</span>}
   {(exact||ref)&&<span className="spec">{text.split('、').map((s,j)=><React.Fragment key={s}>{j?'、':''}<span>{s}</span></React.Fragment>)}</span>}
   {drift&&<span className="affix">漂移　{drift} · {plus}</span>}
   </span><ChevronRight size={17}/>
 </button>
}
function Equipment({names,title,kind,...rest}){
 return <><div className="heading"><h2>{title}</h2><span>點選裝備查看素材</span></div>
 {(kind==='冰牙龍'||kind==='棘龍')&&<small className="distinction">點開後為圖鑑與素材試算，體驗數值以本頁為準。</small>}
 {kind==='推薦'&&<small className="distinction">下方為圖鑑所列的最高技能等級，不含漂移鑲嵌。</small>}
 <div className="rows">{names.map(row=><Gear key={row[0]} row={row} kind={kind} {...rest}/>)}</div></>
}
function Amatsu({Stats,...props}){
 return <>
  <Header title="嵐龍裝備體驗組合：操蟲棍" period="2026 年 12 月" status="六件及漂移已核對">
   <p>風格　無</p>
   <Stats pairs={[['體力',100],['攻擊力',2431],['會心率','-19%'],['水',2365],['防禦力',995]]}/>
  </Header>
  <InsectTactics kind="water"/>
  <RentalRuns ids={[297]}/>
  <Equipment {...props} names={parts} title="體驗裝備" kind="嵐龍"/>
  <p className="sub">五件防具各有防禦力 197，耐性皆為無。裝備名稱末尾保留遊戲顯示的數字。六件數值均對應階級 10 Lv5。</p>
  <section className="notes"><h2>裝備技能</h2><Tags values={skills}/><p className="sub">「力量解放．境界」在腕、腰、腳各有 1 級，遊戲顯示 Lv2（3/2）。</p></section>
 </>
}
export const icePanel=[['體力',100],['攻擊力',2191],['會心率','61%'],['冰',1482],['防禦力',995]]
function Ice({Stats,...props}){
 return <>
  <Header title="三週年 · 冰牙龍操蟲棍" period="2026.09.17 – 10.04" status="六件圖示已比對">
   <p>風格　覺蟲擊　·　武器階級 10</p>
   <Stats pairs={icePanel}/>
  </Header>
  <InsectTactics kind="ice"/>
  <RentalRuns ids={[310]}/>
  <section className="notes"><h2>體驗選單 · 可讀的技能等級</h2><Tags values={iceSkills}/><h2 className="battleTitle">狩獵中顯示發動 · 等級未顯示</h2>
  <Tags values={['冰呪龍的冰纏','心無雜念','鋼龍的凍風']}/>
  <p className="sub">畫面有鎖定按鈕。尚缺完整技能表及五件防具的漂移明細。</p></section>
  <Equipment {...props} names={ice.map(n=>[n])} title="圖示比對結果" kind="冰牙龍"/>
  <p className="sub">三週年租借畫面顯示武器階級 10，名稱採用圖鑑對應階級的「琥珀曲棍‧改」。武器等級與防具階級未顯示。腳部圖示已與銀白耀日護腿比對。</p>
  <div className="links"><Link url={db.events[2][3]}>三週年活動公告</Link><Link url={iceSource}>租借選單 · 00:03</Link><Link url="https://www.youtube.com/watch?v=46exMzqxhr4&t=390s">日文選單 · 06:30</Link><a href="?guide=crit">狩獵指南 · 弱點會心試算</a></div>
 </>
}
function Espinas(props){
 return <>
  <Header title="棘龍操蟲棍 · 火屬性" period="2026.12.17 – 2027.01.17" status="部分核實">
   <p>季度 12　週期 1</p>
  </Header>
  <InsectTactics kind="fire"/>
  <RentalRuns ids={[296,311]}/>
  <section className="notes"><h2>狩獵中確認的技能</h2><Tags values={['心無雜念','鬥氣活性','破壞王【SP技能】']}/><p>原片約 00:03、00:27、00:35 依序出現這三項提示，畫面也有鎖定按鈕。未顯示技能等級與來源部位。</p></section>
  <Equipment {...props} names={[[ '薔薇棘棍' ]]} title="武器圖鑑 · 生產名稱" kind="棘龍"/>
  <section className="notes"><h2>尚缺體驗組合詳情</h2><p>未見頭部、身體、腕部、腰部、腳部的裝備明細。風格、階級、整套能力值與漂移鑲嵌也未確認。</p>
   <div className="links"><Link url={db.events[0][3]}>季度 12 活動公告</Link><Link url={fireSource}>實戰發動提示 · 00:03</Link></div></section>
 </>
}
function Recommendations({choice,...props}){
 const [monster,theme,slug,gear]=entries[choice]
 return <>
  <Header title={monster+'操蟲棍 · '+theme} period="玩家轉錄" status="未確認為體驗組合"><p>原文將第一組標為「官方推薦」。下列六件依原文順序列出，未另配風格或漂移。</p></Header>
  <Equipment {...props} title="推薦組合紀錄" names={gear.map(n=>[n])} kind="推薦"/>
  <section className="notes"><h2>資料來源</h2>
  {choice===0&&<p>官方公告有提到這項技能，未列出六件名稱。裝備清單來自玩家紀錄。</p>}
  <div className="links"><Link url={'https://www.momopkm.com/entry/'+slug}>玩家文字紀錄（日文）</Link>
   {choice===0&&<Link url="https://monsterhunternow.com/zh/news/riftbornemizutsunepaolumu-082026">八月公告</Link>}</div></section>
 </>
}
export default function Rental(props){
 const idx = Number(new URLSearchParams(location.search).get("rec"))-1
 const [group,change]=React.useState(entries[idx]?1:0)
 const [current,set]=React.useState(()=>[props.initial||0,entries[idx]?idx:0])
 const active=current[group]
 const Page=group?Recommendations:[Amatsu,Ice,Espinas][active]
 const tabs=group?entries.map(item=>item[0]):['嵐龍 · 水','三週年 · 冰','棘龍 · 火']
 React.useEffect(()=>{
  const u=new URL(location.href)
  if(!u.searchParams.has('ig'))return
  u.searchParams.set('ig',['water','ice','fire'][current[0]])
  if(group)u.searchParams.set('rec',String(current[1]+1))
  else u.searchParams.delete('rec')
  history.replaceState(history.state,'',u)
 },[current,group])
 return <div className="ig">
  <div className="lessonBanner"><a href="?weapon=操蟲棍">操蟲棍操作與獵蟲查詢</a><small>以下保留體驗與推薦組合的原始紀錄。</small></div>
  <div className="groupTabs">{['體驗組合','推薦紀錄'].map((s,n)=><button key={s} aria-pressed={n===group} onClick={()=>change(n)}>{s}</button>)}</div>
  <div className="chips">{tabs.map((n,j)=><button key={n} aria-pressed={active===j} className={active===j?'on':''} onClick={()=>set(current.map((a,i)=>i===group?j:a))}>{n}</button>)}</div>
  <Page key={group+'-'+active} choice={active} {...props}/>
 </div>
}
