import React,{useState} from 'react'
import {ChevronDown, Crosshair, Footprints, Swords, Zap} from 'lucide-react'
import plans from './matchups.json'
import db from './gear.json'
import manual from './manual.json'
import {opportunity,targets,routine,smallHunt} from './combat.js'
import {MonsterRuns} from './Runs.jsx'
import './matchup.css'

const key='mh.combat.type'
const weaponTypes=db.types
const arsenal=Object.values(db.items).filter(i=>!i.slot)
const basic=m=>m.mats[0][0].includes('翼龍')?'輕弩槍':'單手劍'
const pick=m=>m.small?basic(m):plans[m.id].pick
export function initial(m){
 const requested=new URL(location.href).searchParams.get('fight')
 if(weaponTypes.includes(requested))return requested
 try{const old=localStorage.getItem(key);if(weaponTypes.includes(old))return old}catch{}
 return pick(m)
}
function candidates(m,t,owners){
 const elements=m.small?['無屬性']:m.weak.filter(e=>['火','水','雷','冰','龍'].includes(e))
 const list=arsenal.filter(i=>i.type===t&&(m.small?i.key==='ore':owners[i.id]&&elements.includes(i.ele)))
 // Show the lowest forge grade first, with matchup-specific exceptions.
 const priority=i=>m.name==='大名蟹'&&t==='狩獵笛'&&i.spec.some(s=>s[1]==='高頻衝擊波')?-10:0
 return list.sort((a,b)=>priority(a)-priority(b)||a.start-b.start||elements.indexOf(a.ele)-elements.indexOf(b.ele))
}
function Select({label,value,choose,options}){
 return <label className="bookFilter"><select aria-label={label} value={value} onChange={e=>choose(e.target.value)}>{options.map(([n,s])=><option key={n} value={n}>{s}</option>)}</select><ChevronDown size={17}/></label>
}
function Steps({items}){
 return <div className="combatSteps">{items.map(([label,hint,move],j)=>{
 const Icon=[Crosshair,Footprints,Zap][j]
 return <div key={label}><h3><Icon size={17}/>{label}</h3><p>{hint}</p><p>{move}</p></div>
 })}</div>
}
function Large({m,i,plan}){
 const aim=targets(m,plan,i.type),{mode,k,first,normal,extra}=aim
 const [start,safe,finish]=routine(i,aim,m)
 const focus=opportunity(m,aim)
 const alt=extra[1]?extra:normal!==first?normal:extra
 const label=['斬擊','打擊','彈藥'][mode]
 const notes={'銃槍':'數值只看斬擊，砲擊另算。','操蟲棍':'數值以棍身為準，獵蟲另看攻擊系統。','單手劍':'數值以劍擊為準。','充能斧':'數值以劍、斧直擊為準。'}
 return <>
 <div className="combatAims">{[[first,'起手打點'],[alt,alt[1]||({'泥球':'捲起泥球','舌頭':'伸舌時','吻部':'鼻冠展開','背部':m.name==='將軍蟹'?'破殼後':''}[alt[0]]||'一般狀態')]].map(([row,name],idx)=><div key={idx}>
 <small>{name}{idx===1&&row[1]===''&&row!==normal?'備選':''}</small>
 <strong>{row[0]}</strong><span>{label} {row[k]}</span></div>)}</div>
 <div className="combatFocus">{focus}{notes[i.type]||(mode===2?'一般射擊參考，特殊彈與 SP 另計。':'')}</div>
 <Steps items={[['站位與起手',mode===2?plan.far:plan.near,start],['看招與閃避',plan.cue,safe],['爆發時機',plan.big,finish]]}/>
 </>
}
function Small({m,t}){
 const [point,when,attack]=smallHunt(m,t)
 return <Steps items={[['優先瞄準'+point,when,attack],['採集與蓄力',m.tips[0],'小型魔物以快速命中為主，沒有可核對的分部位肉質或固定大招。可以用普通攻擊累積 SP，留給下一場大型狩獵。']]}/>
}
export default function Matchup({m,t,select,Art,open,owners}){
 const [chosen,set]=useState('')
 const plan=plans[m.id],best=pick(m),list=candidates(m,t,owners)
 const i=list.find(x=>x.id===chosen)||list[0]
 function switchType(n){
  select(n);set('')
  try{localStorage.setItem(key,n)}catch{}
  const u=new URL(location.href)
  u.searchParams.set('fight',n);u.searchParams.delete('run')
  history.replaceState(history.state,'',u)
 }
 const high=m.name==='大名蟹'&&t==='狩獵笛'
 const more=plan?plan.why:best==='輕弩槍'?'可直接瞄準飛行中的身體，省下等待牠飛低的時間。':'目標貼地，短連擊容易命中。用現有武器即可。'
 return <>
 {!m.small&&<MonsterRuns {...{m,t,Art,open}} select={switchType}/>}
 <div className="bookTitle"><h2><Swords size={20}/>{m.small?'分武器打法':'基本風格攻略'}</h2><a href={'?weapon='+encodeURIComponent(t)}>{t}操作</a></div>
 <div className="combatBox">
 <div className="combatPick"><div><strong>攻略建議 · {best}</strong>{t!==best&&<button onClick={()=>switchType(best)}>查看{best}打法</button>}</div><p>{more}</p></div>
 <div className="combatContent">
 <div className="combatControls"><span>我的武器</span>
 <Select label="選擇狩獵武器" value={t} choose={switchType} options={weaponTypes.map(n=>[n,n+(best===n?' · 建議':'')])}/>
 <small>可切換 14 種武器，會記住上次選擇</small></div>
 <div className="matchGear">
 <button onClick={()=>open(i)} key={i.id} aria-label={'查看'+i.name+'裝備詳情'}><span><Art i={i}/></span>
 <div><strong>{i.name}</strong><small>{i.ele} · {i.series} · G{i.start} 起</small><small>SP · {i.sp}</small></div><b>裝備詳情</b></button>
 {list.length>1&&<Select label="選擇武器範例" value={i.id} choose={set} options={list.map(x=>[x.id,x.ele+' · '+x.name+'（G'+x.start+'）'])}/>}
 </div>
 <small className="pickNote">{m.small?'以礦石武器示範，無須另外打造。':high?'優先列出有「高頻衝擊波」的雷屬性笛。':'以下為弱點屬性範例，與上方玩家實戰分開。'}</small>
 {m.small?<Small m={m} t={t}/>:<Large m={m} i={i} plan={plan}/>}
 </div></div>
 <p className="sourceNote">基本風格的實戰建議，依 <a href={m.url} target="_blank" rel="noreferrer">{m.small?'小型圖鑑':'魔物圖鑑'}</a>、<a href={manual[t].url} target="_blank" rel="noreferrer">武器操作</a> 與 <a href={m.small?'https://gamerch.com/mh-now/798820':'https://mhn.quest/'} target="_blank" rel="noreferrer">{m.small?'採集資料':'社群肉質表'}</a> 整理。{!m.small&&'肉質用來比較打點，實際傷害還受裝備、招式與命中次數影響。'}</p>
 </>
}
