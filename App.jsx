import {version as handbookVersion} from './package.json'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {History,Compass,Swords,Shield,BookOpen,Info,X,Search,ExternalLink,Check,ChevronRight,ChevronDown,Layers3,Pickaxe,Zap,Droplet,Snowflake,Flame,Skull,Music,Gift,Star} from 'lucide-react'
import WeaponTactics,{winterKeys} from './WeaponTactics.jsx'
import Guide from "./Guide.jsx"
import Rental,{Kinsect,igName} from './Rental.jsx'
import Material,{MatIcon} from './Material.jsx'
import {relations} from './catalog.js'
import Winter from './Winter.jsx'
import db from './gear.json'
import './style.css'
import Library,{Compare,byId} from './Library.jsx'
import {Facts,Skills,Family} from './GearExtras.jsx'
import FieldBook,{GearRefs} from './FieldBook.jsx'
import {PawPrint,LibraryBig} from 'lucide-react'
import RelatedRuns from './RelatedRuns.jsx'
import rentalData from './rental-data.json'
import footage from './footage.json'
import {runLink} from './coverage.mjs'
import Coverage from './Coverage.jsx'
import './player.css'
import './supplies.css'
import {winterStyle,readTrial} from './connections.mjs'
import simplified from './searchMap.json'
const {sets,events,items,recipes}=db,all=Object.values(items),slots=['武器','頭部','身體','腕部','腰部','腳部']
const tabs=['官網範例','裝備圖鑑','活動紀錄','操蟲棍體驗紀錄','冬日祭','狩獵指南','首頁','魔物圖鑑','武器攻略','配裝與實戰查證簿','配裝手冊','素材圖鑑']
const menus=[[6,'首頁','./',LibraryBig],[7,'魔物','?monsters=1',PawPrint],[8,'武器','?weapon=all',Swords],[1,'裝備','?library=1',Shield],[0,'配裝','?builds=1',Layers3],[5,'指南','?guide=hunt',Compass]]
const setsMenu=[[0,'官網範例','?kit=1'],[3,'操蟲棍紀錄','?ig=water'],[4,'冬日祭','?winter=drill'],[2,'活動紀錄','?archive=1']]
const link='https://mhn.quest/'
const fmt=n=>n?.toLocaleString('en-US')
function grade(i,j){return j<0?'未生產':'G'+(i.start+Math.floor(j/5))+' Lv'+(j%5+1)}
function Art({i}){
 const [fail,bad]=useState(false)
 return i.img&&!fail?<img className={i.screen?"inGame":undefined} src={i.img} loading={i.lazy?"lazy":"eager"} decoding="async" alt="" referrerPolicy="no-referrer" onError={()=>bad(true)}/>:<span className="unpictured">{fail?"載入失敗":"缺圖"}</span>
}
function Ext({to,children}){return <a target="_blank" rel="noopener noreferrer" href={to}>{children}<ExternalLink size={14}/></a>}
function Element({i}){
 const E=({水:Droplet,雷:Zap,火:Flame,冰:Snowflake,毒:Skull,麻痺:Zap,爆破:Star,睡眠:Music,龍:Flame})[i.ele]||Swords
 return <span className={'elem e'+i.ele}><E size={16}/>{i.ele}</span>
}
function Kit({no,open,pick}){
 const s=sets[no],w=items[s.items[0]]
 return <div className="kit">
 <button className="choose" onClick={pick}><Layers3 size={20}/>切換配裝<span>{s.type}　{no+1} / 14</span><ChevronDown size={18}/></button>
 <button className="hero" onClick={()=>open(w)}>
 <div className="halo"/><div className="heroart"><Art i={w} key={w.name}/></div>
 <span className="wt">{w.type}</span><Element i={w}/>
 <div className="heroname"><b>{w.name}</b><small>武器詳情與強化素材</small></div><ChevronRight className="hc"/>
 </button>
 <WeaponTactics code={'k'+no}/>
 <div className="heading"><h2>防具</h2><span>點選部位查看素材</span></div>
 <div className="rows">{s.items.slice(1).map(n=><Piece key={n} i={items[n]} open={open}/>)}</div>
 <section className="notes"><h2>公告紀錄</h2>
 {s.title&&<p>{s.title}</p>}{s.style&&<p>指定風格　{s.style}</p>}
 {s.skills.length>0&&<div className="tags">{s.skills.map(t=><span key={t}>{t}</span>)}</div>}
 {s.drift&&<div className="drift">建議漂移鍊成 · {s.drift}</div>}
 <div className="split"><small>{s.date}</small><Ext to={s.url}>查看原公告</Ext></div>
 </section><p className="sub">此為官網範例，尚未確認是否與遊戲內的體驗組合相同。</p></div>
}
function Piece({i,open}){
 const tags=i.event?i.sk:i.skills.filter((v,j,a)=>!a.slice(j+1).some(z=>z[1]===v[1])).map(v=>v[1]).join(' · ')
 return <button className="piece" onClick={()=>open(i)}><span className={'thumbnail g'+i.start}><Art i={i}/></span><span className="txt"><b>{i.name}</b><small>{tags}</small></span><span className="slot">{i.slot?slots[i.slot]:i.type}</span><ChevronRight size={18}/></button>
}
function SetList({no,change}){
 return <div className="list"><h2>官網範例 <small>14 套</small></h2>{sets.map((s,j)=><button key={j} className={no===j?'active':''} onClick={()=>change(j)}><span className="mini"><Art i={items[s.items[0]]}/></span><span className="txt"><small>{s.type}　{s.date}</small><b>{s.items[0]}</b></span>{no===j&&<Check size={18}/>}</button>)}</div>
}
function Sheet({close,children,title,item}){
 const ref=useRef()
 useEffect(()=>{const el=ref.current;el.showModal();document.body.style.overflow='hidden';return()=>{el.close();document.body.style.overflow=''}},[])
 return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><div className="sheet">
 <div className="cap"><b>{title}</b>{item&&<div className="sheetJump">{[['階級','.levelrow'],['素材','.eventCost,.materialHeading']].map(([name,selector])=><button key={name} onClick={()=>ref.current.querySelector(selector)?.scrollIntoView({block:'start'})}>{name}</button>)}</div>}<button aria-label="關閉" onClick={close}><X size={22}/></button></div>
 <div className="scroll">{children}</div></div></dialog>
}
function Stats({pairs}){return <div className="stats">{pairs.map(([k,v])=><div key={k}><small>{k}</small><b>{v}</b></div>)}</div>}
function Level({i,value,min,label,change}){return <label>{label}<div className="sel"><select aria-label={label} value={value} onChange={e=>change(+e.target.value)}>{Array.from({length:(i.levels?.length??(11-i.start)*5)-min},(_,n)=>n+min).map(j=><option key={j} value={j}>{grade(i,j)}</option>)}</select><ChevronDown size={18}/></div></label>}
function rangeFor(i,pref,max){
 const u=new URLSearchParams(location.search)
 const memory=history.state?.trial||(u.get('item')===i.id&&readTrial(u,i))
 if(memory?.id===i.id&&Number.isInteger(memory.from)&&Number.isInteger(memory.to)&&memory.from>=-1&&memory.to>=Math.max(0,memory.from)&&memory.to<=max)return memory
 return pref||{from:-1,to:max}
}
function trial(i,from,to){
 const url=new URL(location.href)
 url.searchParams.set('from',from)
 url.searchParams.set('to',to)
 history.replaceState({...history.state,trial:{id:i.id,from,to}},'',url)
}
function Normal({i,pref,save}){
 const max=i.levels.length-1
 const range=rangeFor(i,pref,max)
 const [from,setFrom]=useState(range.from),[to,setTo]=useState(range.to)
 const [report,setReport]=useState('')
 const change=(a,b)=>{setFrom(a);setTo(b);trial(i,a,b);setReport('')}
 const costs=(recipes[i.recipe]||[]).slice(from+1,to+1),total={}
 for(const step of costs)for(const [key,n] of Object.entries(step)) total[key]=(total[key]||0)+n
 const g=i.start+Math.floor(to/5),stats=i.levels[to]
 const unlocked={}
 for(const [at,name,l,style] of i.skills)if(at<=g)unlocked[name]=[l,at,style]
 return <>
 <div className="levelrow"><Level i={i} min={-1} value={from} label="目前階級" change={v=>change(v,Math.max(v,to))}/><Level i={i} min={Math.max(0,from)} value={to} label="目標階級" change={v=>change(from,v)}/></div>
 {i.base&&i.end!==i.base&&<p className="selectedName">生產　{i.base}　→　最終　{i.end}</p>}
 <div className="actions"><button onClick={()=>change(from,Math.min(from+1,max))} disabled={from===max}>{from<0?'僅生產':'升一級'}</button><button onClick={()=>change(from,max)}>升到滿級</button><button className="gold" onClick={()=>setReport(save({from,to})?'已儲存在本機':'此瀏覽器無法儲存')}>記住階級</button></div>
 {report&&<small role="status">{report}</small>}
 <Stats pairs={i.slot?[[i.gradeDefense&&(to!==max||i.refDefense)?'同階防禦參考':'目標防禦力',stats[0]??'待核對'],['漂移鑲嵌槽',stats[1]]]:[['目標攻擊力',stats[0]],[i.ele,stats[1]||'—'],['會心率',stats[2]+'%']]}/>
 <Facts i={i} grade={g}/>
 <Skills unlocked={unlocked}/>
 {i.startNote&&<p className="warn">官網從 G2 列起，素材表對應的生產階級有差異。首階用量僅供參考。</p>}
 {i.limited&&<p className="sub">活動限定 · 裝備技能與階級依社群紀錄。{i.slot?'防禦參考值依官網同階防具列出，並非此活動裝備的實測值。':''}活動復刻時可能調整所需素材。</p>}
 {i.history?<EventCosts {...{i,from,to}}/>:<>
 <div className="heading materialHeading"><h2><Pickaxe size={19}/>所需素材</h2><b className="z"><MatIcon name="ZENY"/>{fmt(total.ZENY||0)} 金幣</b></div>
 <small>{grade(i,from)} 至 {grade(i,to)} · {from<0?'含生產':'不含已有階級'} · 不含風格與漂移</small>
 {from===to?<p>已達到目標，無需素材。</p>:<><Material ctx={{i,from,to}} cost={total}/><details><summary>逐級消耗 · {costs.length} 步</summary>{costs.map((c,j)=><div className="step" key={j}><b>{grade(i,j+from+1)} {from+j===-1?'生產':''}</b><Material ctx={{i,from,to}} cost={c} steps/></div>)}</details></>}
 {i.key==='p-rathi'&&<p className="warn">公告示例另需風格強化 Lv10。此處僅計算武器基礎階級，未包含風格消耗。</p>}
 <p className="sub">{i.limited?'活動素材為社群紀錄，請留意適用期間。':'屬性來自官方圖鑑。素材依社群資料庫的一般配方試算，含常駐減免，不含限時折扣。'}{i.compare?'已用第二份素材表核對各階用量。':'用量僅有一份社群資料可查。'}請以遊戲強化預覽為準。</p>
 <div className="links"><Ext to={i.url}>{i.limited?'官方活動':'官方圖鑑'}</Ext><Ext to={link}>社群素材庫</Ext>{i.compare&&<Ext to={i.compare}>分階素材表</Ext>}</div></>}</>
}
function EventCosts({i,from,to}){
 const h=i.history, rows=recipes[i.recipe]||h.steps
 const selected=rows.slice(from+1,to+1)
 const missing=selected.filter(c=>!c).length
 const range=h.ranges?.find(([a,b])=>(from===a||a===0&&from===-1)&&to===b)
 const total={}
 for(const cost of selected)if(cost)for(const [name,n] of Object.entries(cost))total[name]=(total[name]||0)+n
 if(range)Object.assign(total,range[2])
 const full=from===-1&&to===rows.length-1
 const amount=full&&missing?i.qty:total
 const groups=[]
 selected.forEach((cost,n)=>{
  const at=n+from+1,last=groups.at(-1)
  if(!cost&&last&&!last.cost)last.end=at
  else groups.push({at,end:at,cost})
 })
 return <section className="eventCost">
 <div className="heading"><h2>活動減免用量</h2><span>{h.conflict?'總量有差異':missing?range||full?'區間合計':'部分紀錄':'逐級紀錄'}</span></div>
 <small>{grade(i,from)} → {grade(i,to)} · 不含風格與漂移</small>
 {from===to?<p>已達到目標，無需素材。</p>:<>
 {h.conflict&&<p className="warn">生產至滿級的強化券合計有差異。MHN Quest 逐級相加為 {h.conflict[1]} 張，活動攻略列 {h.conflict[0]} 張。下方採逐級表試算，請對照遊戲確認。</p>}
 {!!missing&&<p className="warn">{full?(i.fragmentUnknown?'只列已知票券，未含 G8 起的龍玉碎片。':'以下為活動攻略的滿級合計。'):range?'依官方補給階級與攻略總量分段，沒有拆分單級數量。':(Object.keys(total).length?'只加總有紀錄的步驟。':'尚無此區間的確切合計。')}尚有 {missing} 步缺少單級數量。</p>}
 {Object.keys(amount).length>0&&<Material ctx={{i,from,to}} cost={amount}/>}
 <details key={from+'-'+to} open={!!missing||selected.length<3}><summary>逐級消耗 · {selected.length-missing} / {selected.length} 步有紀錄</summary>
 {groups.map(({cost,at,end})=><div className="step" key={at}><b>{grade(i,at)}{at===0?' 生產':''}{end!==at?' ～ '+grade(i,end):''}</b>{cost?<Material ctx={{i,from,to}} cost={cost} steps/>:<p>單級用量待核對</p>}</div>)}</details>
 </>}
 {h.ranges&&<details><summary>禮物包裝弓 · 分段用量</summary>{h.ranges.map(([a,b,c])=><div className="step" key={a}><b>{grade(i,a)} → {grade(i,b)}</b><Material ctx={{i,from,to}} cost={c} steps/></div>)}</details>}
 <p className="sub">{!i.event?'僅適用 2026 年活動減免期間。':''}{h.note}</p>
 <div className="links"><Ext to={i.url}>官方活動</Ext><Ext to={i.source}>活動素材表</Ext>{h.conflict&&<Ext to={link}>社群素材庫</Ext>}</div>
 </section>
}
function EventGear({i,pref,save}){
 const max=(11-i.start)*5-1
 const range=rangeFor(i,pref,max)
 const [from,setFrom]=useState(range.from),[to,setTo]=useState(range.to)
 const [report,setReport]=useState('')
 const change=(a,b)=>{setFrom(a);setTo(b);trial(i,a,b);setReport('')}
 const past=i.key==='halloween-25'
 return <><Stats pairs={[['攻擊',i.atk],[i.ele,i.elem],['資料階級','G10 Lv5']]}/><p>{i.sk}</p>
 <Facts i={i} grade={10}/>
 <div className="warn">{past?'萬聖節復刻減免已於 2026.11.15 結束。以下僅為歷史用量，一般消耗未核實。':'冬日祭減免期為 2026.12.23 09:00 至 2027.01.17 23:59（當地時間）。期後配方會變化。'}</div>
 <div className="levelrow"><Level i={i} min={-1} value={from} label="目前階級" change={v=>change(v,Math.max(v,to))}/><Level i={i} min={Math.max(0,from)} value={to} label="目標階級" change={v=>change(from,v)}/></div>
 <div className="actions"><button onClick={()=>change(from,Math.min(from+1,max))} disabled={from===max}>{from<0?'僅生產':'升一級'}</button><button onClick={()=>change(from,max)}>升到滿級</button><button className="gold" onClick={()=>setReport(save({from,to})?'已儲存在本機':'此瀏覽器無法儲存')}>記住階級</button></div>
 {report&&<small role="status">{report}</small>}
 <EventCosts {...{i,from,to}}/>
 {!past&&<details><summary>風格強化與開放 · 另計</summary>
 <Material ctx={{i,from,to}} cost={winterStyle}/>
 <p>每把武器強化最多用 615 個，亦可用強化券提升等級。開放兩種風格各 30 個，解鎖九項能力值各 40 個，共 420 個。</p></details>}
 </>
}
function Detail({i,save,pref,inspect,favorite,favs}){
 const linked=relations.get(i.id).sets
 const [alt,swap]=useState(false)
 const saved=favs.includes(i.id)
 const image=alt?i.alt||i.initial:i.img
 return <div className="detail"><div className="identity"><div className="portrait"><Art i={{...i,priority:true,img:image}} key={image}/></div><div><small>{i.slot?slots[i.slot]:i.type}　{i.event?'活動限定':'起始 G'+i.start}</small><h2>{i.name}</h2>{i.key==='winter-25'&&<small>本屆名稱　禮物包裝弓</small>}{!i.slot&&<Element i={i}/>}</div></div>
 <GearRefs i={i}/>
 <div className="lineage"><b>{i.series}{!i.img?' · 單件圖待核對':i.screen?' · 實機截圖':''}</b>{(i.alt||i.initial)&&<button onClick={()=>swap(!alt)}>{i.alt?(alt?'查看外觀 A':'查看外觀 B'):(alt?'查看最終外觀':'查看生產外觀')}</button>}<button aria-pressed={saved} onClick={()=>favorite(i.id)}><Star size={15} fill={saved?'currentColor':'none'}/>{saved?'已收藏':'收藏'}</button></div>
 {!i.event&&<small className="sim">{i.history?'階級可調整，缺少單級紀錄時僅列已知用量。':'圖鑑與素材試算 · 調整階級不會改動體驗紀錄'}</small>}
 {i.event?<EventGear {...{i,save,pref}}/>:<Normal i={i} save={save} pref={pref}/>}
 <Family {...{i,inspect,Art}}/>{i.artSource&&<div className="links"><Ext to={i.artSource}>裝備圖片來源 · GameWith</Ext></div>}
 {!!linked.length&&<section><h2>收錄此裝備的配裝</h2>{linked.map(s=><a key={s.href} className="related" href={s.href}><span>{s.title}{s.style&&' · '+s.style}<small>{s.kind}</small></span><ChevronRight size={17}/></a>)}</section>}</div>
}
const subjects=['風格 · 螺旋斬','行雲流水與勇猛','覺醒一擊','變形攻擊強化','連擊與真本領','無屬性 · 滅龍瓶','冰屬性攻擊強化．境界','冰屬性攻擊強化與集中','冰屬性特化']
function Transcripts({open}){
 const [activeRecord]=useState(()=>Number(new URLSearchParams(location.search).get('record'))-1)
 const target=useRef(null)
 useEffect(()=>{target.current?.scrollIntoView({block:'start'})},[])

 return <section className="transcripts">
 <h2>其他武器 · 推薦組合紀錄<small>9 套</small></h2>
 <p>玩家文章中標為「官方推薦」的第一組配裝。尚無遊戲內選單可核對，與體驗組合分開收錄。點開武器查看打法分析與六件裝備。</p>
 {db.records.map(([slug,names],j)=>{
  const i=items[names[0]]
  return <details key={slug} ref={j===activeRecord?target:null} open={j===activeRecord} onToggle={e=>{
   if(e.target!==e.currentTarget)return
   const u=new URL(location.href)
   if(e.currentTarget.open){u.searchParams.delete('ig');u.searchParams.set('record',String(j+1))}
   else if(u.searchParams.get('record')===String(j+1))u.searchParams.delete('record')
   history.replaceState(history.state,'',u)
  }}><summary><span className="mini"><Art i={i}/></span><span className="txt"><b>{i.type} · {i.name}</b><small>{subjects[j]}</small></span><ChevronDown size={18}/></summary>
   <WeaponTactics code={'r'+j}/>
   <div className="rows">{names.map(n=><Piece key={n} i={items[n]} open={open}/>)}</div>
   <div className="split"><small>{slug.slice(0,4)}.{slug.slice(4,6)}.{slug.slice(6,8)}</small><Ext to={'https://www.momopkm.com/entry/'+slug}>玩家文字紀錄（日文）</Ext></div>
  </details>
 })}
 </section>
}
function Archive({open,show}){
 const rental=rentalData.extra.find(r=>r.key===entry.get('rental'))
 if(rental){
  const run=footage[rental.run]
  return <div className="archive"><section>
   <a className="crumb" href="?archive=1">活動紀錄</a>
   <h2>{rental.title}</h2><p>體驗組合　·　風格 {rental.style||'待查'}</p>
   {rental.stats&&<Stats pairs={rental.stats}/>}
   <p>{rental.note}</p>
   <div className="rows">{rental.items.map((n,i)=>n?<Piece key={n} i={items[n]} open={open}/>:<p key={i}>{slots[i]}待查</p>)}</div>
   <p className="sub">{rental.items.length<6?'頭、身、腕、腰、腳均待查。':rental.items.every(Boolean)?'六件依畫面圖示比對。':'僅列出可辨識的部位。'}圖鑑以生產名顯示。{rental.level||'階級待查。'}{!rental.drifts&&'逐件漂移待查。'}</p>
   {rental.drifts&&<><h2>逐件漂移鍊成</h2><dl className="auditGear">{rental.drifts.map((skill,j)=><div key={j}><dt>{slots[j+1]}</dt><dd>{rental.items[j+1]} · {skill}</dd></div>)}</dl></>}
   {rental.skills&&<><h2>畫面可讀的技能</h2><p>{rental.skills.join('、')}</p></>}
   {rental.action&&<><h2>這一場怎麼打</h2><p>{rental.action}</p></>}
   <div className="links">{run&&<a href={runLink(run.id,run.type,rental.run)}>查看這場實戰</a>}
    <Ext to={rental.clip}>畫面依據</Ext>{events[rental.event]&&<Ext to={events[rental.event][3]}>活動公告</Ext>}
   </div></section>
   {rental.related&&<RelatedRuns indices={rental.related}/>}</div>
 }
 return <div className="archive"><section><h2>三週年、嵐龍與第 12 季 · 體驗組合</h2>
  {rentalData.extra.map(r=><div key={r.key} className="links"><a href={'?archive=1&rental='+r.key}>{r.title}　{r.style||'風格待查'} <ChevronRight size={16}/></a></div>)}
 </section><section><h2>操蟲棍 · 體驗組合</h2><p>「操蟲棍紀錄」收錄嵐龍、冰牙龍和棘龍的體驗組合。另有三份玩家轉錄的推薦組合。8 月公告提到「水屬性攻擊強化．境界」，沒有列出部位。</p><div className="links"><Ext to="https://monsterhunternow.com/zh/news/riftbornemizutsunepaolumu-082026">8 月公告</Ext><Ext to="https://scopelyexplore.helpshift.com/hc/zh-hant/15-monster-hunter-now/faq/2583-rental-sets/">體驗組合說明</Ext></div></section>
 <Transcripts open={open}/>
 {events.map(([title,when,scope,url],j)=><section key={j}><h2>{title}</h2><small>{when}</small><p>{scope}</p>{j===1&&<><button className="related" onClick={()=>show(-2)}>冬日祭 · 查看六種風格與配裝<ChevronRight size={17}/></button><div className="rows">{['雪鏟','花環雙劍','包裝禮物弓'].map(n=><Piece key={n} i={items[n]} open={open}/>)}</div></>}<Ext to={url}>活動公告</Ext></section>)}</div>
}
const cn=Object.fromEntries([... '龍獸電劍雙頭盔擊鎧護腳體環禮裝鏟薔槍銃櫻蠻顎蠍錘鋼銅騎發鬥斬巨鋒鐵銀強風屬會達蟲變貓弩銳獵鱗纏帶傘眩烏圓轟藥彈迴傷刃髏噴個長變滅龍燄'].map((k,j)=>[k,[...'龙兽电剑双头盔击铠护脚体环礼装铲蔷枪铳樱蛮颚蝎锤钢铜骑发斗斩巨锋铁银强风属会达虫变猫弩锐猎鳞缠带伞眩乌圆轰药弹回伤刃髅喷个长变灭龙焰'][j]]))
Object.assign(cn,{'嵐':'岚','輪':'轮','雲':'云','觸':'触','將':'将','軍':'军','驟':'骤','鎖':'锁','穩':'稳','點':'点','楓':'枫'})
Object.assign(cn,{'薙':'薙','運':'运','轉':'转','黑':'黑','獵':'猎','鍬':'锹','懸':'悬','覺':'觉','擊':'击','鎧':'铠','鋼':'钢','強':'强','滅':'灭','齒':'齿','穩':'稳','長':'长','鋒':'锋','頭':'头','鉗':'钳','屬':'属'})
const norm=s=>[...s].map(c=>cn[c]||c).join('').replaceAll(' ','').toLowerCase()
Object.assign(cn,simplified)
const favKey='mhnow-favorites-v1'
const cacheKey='mh-pocket-range-v1'
const entry=new URLSearchParams(location.search)
const firstRecord=Number(entry.get('record'))-1
const firstKit=Number(entry.get('kit'))-1
const winterEntry=Math.max(0,winterKeys.indexOf(entry.get('winter')))
function App(){
 const [no,select]=useState(()=>{if(sets[firstKit])return firstKit;try{const n=Number(localStorage.getItem("mh-set-v1")??1);return sets[n]?n:1}catch{return 1}}),[tab,setTab]=useState(()=>entry.has('materials')||entry.has('material')?11:entry.has('builds')?10:entry.has('coverage')?9:entry.has('monster')||entry.has('monsters')?7:entry.has('weapon')?8:entry.has('library')?1:entry.has('guide')?5:entry.has('winter')?4:sets[firstKit]?0:db.records[firstRecord]||entry.has('archive')?2:entry.has('ig')?3:entry.has('item')?1:6),[selected,choose]=useState(()=>[Math.floor(winterEntry/2),winterEntry%2]),[rentalKey,reset]=useState(0),[modal,set]=useState(()=>Object.hasOwn(byId,entry.get('item'))?byId[entry.get('item')]:null)
 const [favs,stars]=useState(()=>{try{return JSON.parse(localStorage.getItem(favKey)||'[]').filter(id=>byId[id])}catch{return []}})
 function favorite(id){const v=favs.includes(id)?favs.filter(i=>i!==id):[...favs,id];stars(v);try{localStorage.setItem(favKey,JSON.stringify(v))}catch{}}
 const [prefs,update]=useState(()=>{try{return JSON.parse(localStorage.getItem(cacheKey))||{}}catch{return {}}})
 function go(index){
  const url=new URL(location.href)
  if(index!==tab)url.search=''
  if(index===1)url.searchParams.set('library','1')
  if(index===3)url.searchParams.set('ig',index===tab?url.searchParams.get('ig')||'water':'water')
  if(index===5)url.searchParams.set('guide','hunt')
  else url.searchParams.delete('guide')
  history.replaceState(history.state,'',url)
  setTab(index)
 }
 useEffect(()=>{
  if(tab!==0&&tab!==4)return
  const u=new URL(location.href)
  u.searchParams.delete('ig')
  if(tab===0)u.searchParams.set('kit',String(no+1))
  else u.searchParams.set('winter',winterKeys[selected[0]*2+selected[1]])
  history.replaceState(history.state,'',u)
 },[no,selected,tab,modal])
 useEffect(()=>{document.title='獵人攻略手冊 · '+tabs[tab]},[tab])
 function save(value){try{const d={...prefs,[modal.id]:value};localStorage.setItem(cacheKey,JSON.stringify(d));update(d);return true}catch{return false}}
 function close(){
  if(history.state?.sheet){history.back();return}
  const u=new URL(location.href)
  for(const key of ['item','from','to'])u.searchParams.delete(key)
  if(tab===1)u.searchParams.set('library','1')
  u.hash=''
  history.replaceState(null,'',u);set(null)
 }
 function open(x){
  const u=new URL(location.href)
  for(const key of ['item','from','to'])u.searchParams.delete(key)
  if(x.id)u.searchParams.set('item',x.id)
  u.hash='detail'
  history.pushState({sheet:true,pair:x.pair?.map(i=>i.id)},'',u)
  set(x)
 }
 const inspect=open
 function show(j){if(modal&&modal!=='pick'){
   location.assign(j===-1?'?ig=water':j<=-2?'?winter='+winterKeys[(-2-j)*2]:'?kit='+(j+1))
   return
  }
  if(modal){set(null);history.replaceState(null,'',location.pathname)}if(j<=-2){choose([-2-j,0]);go(4);window.scrollTo(0,0);return}if(j===-1){reset(k=>k+1);go(3);window.scrollTo(0,0);return}go(0);select(j);try{localStorage.setItem("mh-set-v1",j)}catch{};window.scrollTo(0,0)}
 useEffect(()=>{if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);const f=()=>{const id=new URLSearchParams(location.search).get('item')
  const pair=history.state?.pair?.map(k=>byId[k])
  set(Object.hasOwn(byId,id)?byId[id]:pair?.length===2&&pair.every(Boolean)?{pair}:null)};window.addEventListener('popstate',f);return()=>window.removeEventListener('popstate',f)},[])
 const onSets=setsMenu.some(([idx])=>idx===tab)
 return <><header><div><a className="brand11" href="./"><span className="crest"><Swords size={23}/></span><h1>獵人攻略手冊</h1></a><small>魔物獵人 Now</small>{tab!==6&&<a href="?search=" aria-label="全站搜尋" className="headSearch"><Search size={21}/></a>}<button aria-label="資料說明" onClick={()=>open('help')}><Info size={21}/></button></div></header>
 <nav aria-label="手冊目錄" className="fieldNav">{menus.map(([id,label,to,I])=><a key={id} aria-current={id===((onSets||tab===9||tab===10)?0:tab===11?1:tab)?'page':undefined} href={to}><I size={19}/>{label}</a>)}</nav>
 {onSets&&<div className="subMenu">{setsMenu.map(([id,label,to])=><a key={id} aria-current={id===tab?'page':undefined} href={to}>{label}</a>)}</div>}
 {onSets&&<div className="setHub"><a href="?builds=1">‹ 全部配裝</a><a href="?coverage=sets">配裝查證簿</a></div>}
 <main className={tab>=6?'fieldPage':tab===0?'layout':tab===1?'libMain':''}>
 {tab===9?<Coverage norm={norm} open={open}/>:tab>=6?<FieldBook {...{tab,open,norm,Art,favs}}/>:tab===5?<Guide {...{open,Ext,Art,Stats}}/>:tab===4?<Winter {...{open,Piece,Ext,Art,Element,selected,choose}}/>:tab===3?<Rental initial={rentalKey?0:({ice:1,fire:2})[new URLSearchParams(location.search).get('ig')]} key={rentalKey} {...{open,Art,Stats}}/>:tab===0?<><aside><SetList no={no} change={show}/></aside><Kit no={no} open={open} pick={()=>open('pick')}/></>:tab===1?<Library {...{open,Art,Element,norm,favs,favorite}}/>:<Archive open={open} show={show}/>}
 </main>
 <footer className="bookFooter">
  <span>獵人攻略手冊 · v{handbookVersion}</span>
  <a href="/changelog/"><History size={17}/>更新紀錄<ChevronRight size={16}/></a>
 </footer>
 {modal&&<Sheet item={modal.id} key={modal.id||0} close={close} title={modal.pair?'裝備比較':modal==='pick'?'選擇配裝':modal==='help'?'資料說明':'裝備詳情'}>{modal==='pick'?<SetList no={no} change={show}/>:modal==='help'?<div className="detail"><h2>獵人攻略手冊 · v{handbookVersion}{handbookVersion.startsWith('0.') && ' 開發預覽版'}</h2><p>資料基準日 2027.01.01　<a href="/changelog/">更新紀錄</a></p><p>魔物圖鑑收錄官網 73 隻大型魔物與社群記錄的 9 隻小型魔物。亞種與稀有種分開列出。次元突變、次元臨界等特殊狀態不重複計數。弱點屬性與可破壞部位是兩種不同資訊。星級表示素材的最低取得條件，並非掉率。</p><p>「武器」提供 14 類基本操作和實戰建議。「配裝」可依武器與來源找套裝。首頁可同時搜尋魔物及武器，例如「獄狼龍 操蟲棍」。最近查閱的五隻大型魔物、常用武器與收藏儲存於這台裝置。點裝備查看強化用量，點素材名稱可反查來源與裝備用途。</p><p>14 類武器共 828 條強化路線，防具 400 件。官網圖鑑 1,150 件，另收 78 件活動裝備。系列加部位或武器類型是索引名稱。收藏與階級僅儲存在這台裝置。</p><p>14 套官網範例，保留公告原名和部件。操蟲棍另有 3 份體驗紀錄及 3 份玩家轉錄的推薦組合。活動紀錄另收 9 份其他武器的玩家轉錄。冬日祭另列六種風格，三組可從選單圖示辨識防具。配裝解析依官方機制推演，官網範例、玩家轉錄和租借紀錄分開標示。未確認的技能與漂移鑲嵌不填入。活動範圍與推薦示例分開收錄。</p><p>點裝備可查看目標屬性、技能和強化素材。預設從未生產算到滿級，僅用於試算，不代表體驗階級。「記住階級」只存於本瀏覽器。</p><p>{all.filter(i=>!i.limited).length} 件一般裝備的面板與圖片來自官方圖鑑。活動裝備另採官方公告與 GameWith 收錄的單件圖片。素材圖來自官方圖鑑、社群素材庫和玩家實機截圖。無法核對的項目只標示缺圖。圖鑑防具行的技能名涵蓋後續解鎖項。</p><p>篩選「活動減免紀錄」可查看 7 件裝備。嘉年華 2026 的單件圖採自日本玩家「怠惰な人」的遊戲畫面，部分為低解析度預覽。活動券圖片來自日本與台灣玩家的遊戲畫面。</p><p>用量為社群資料，{all.filter(i=>i.compare).length} 件一般裝備經兩份素材表逐階核對。其餘一般裝備僅有一份素材用量資料。活動裝備依社群強化資料與公告註記，活動防具的同階防禦參考值已另作標示。</p><div className="links"><Ext to="https://monsterhunternow.com/zh/weapons">武器</Ext><Ext to="https://monsterhunternow.com/zh/armor">防具</Ext><Ext to={link}>社群素材庫</Ext><Ext to="https://guide.ludens.com.tw/mhnow/upgrade/">分階素材表</Ext></div></div>:modal.pair?<Compare pair={modal.pair} {...{inspect,Art}}/>:<Detail i={modal} save={save} pref={prefs[modal.id]||prefs[modal.name]} {...{inspect,favs,favorite}}/>}</Sheet>}</>
}
createRoot(document.getElementById('root')).render(<App/>)
