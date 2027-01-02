import {relations} from './catalog.js'
import {gearName} from './connections.mjs'
import {replaceFilters} from './player.mjs'
import {CoverageLink} from './Coverage.jsx'
import {hasGuide,verified,complete,compareRuns,runLink as href} from './coverage.mjs'
import React,{useEffect,useState} from 'react'
import {Trophy,ChevronDown,Timer,BookOpen} from 'lucide-react'
import allRows from './footage.json'
import races from './race.json'
import db from './gear.json'
import monsters from './monsters.json'
import './runs.css'

const rows=allRows.filter(r=>r.duplicateOf==null)
const roster=monsters.filter(m=>!m.small),names=Object.fromEntries(roster.map(m=>[m.id,m.name]))
const gear=Object.fromEntries(Object.values(db.items).map(i=>[i.id,i]))
const slots=['武器','頭','身','腕','腰','腳']
const external={target:'_blank',rel:'noreferrer'}
const raceHome='https://mhn-leaderboard.pages.dev/'
const pairs=Object.values(races).reduce((n,obj)=>n+Object.keys(obj).length,0)
const total=Object.values(races).flatMap(v=>Object.values(v).flat()).length
const reached=new Set([...rows.map(r=>r.id+r.type),...Object.entries(races).flatMap(([id,types])=>Object.keys(types).map(t=>id+t))]).size
const evidence=r=>r.seen?'已核戰鬥畫面':r.paper?'結算圖與原帖':r.v02?(hasGuide(r)?'作者自述 · 未核畫面':'原帖或原片說明'):r.new14?(hasGuide(r)?'作者自述 · 未核畫面':'僅配裝'):r.demo?'另附動作示範':r.video?'原帖與影片標題':'原帖紀錄'
const guideCount=rows.filter(hasGuide).length
const keyOf=r=>r.id+'|'+r.type
const counted=fn=>new Set(rows.filter(fn).map(keyOf)).size
const filters=[
 ['1','全部紀錄',()=>true],
 ['guide','有打法',hasGuide],
 ['gear','六件裝備',r=>r.pieces.length===6],
 ['verified','畫面＋六件',verified],
 ['new','近期核對',r=>r.v024],
 ['drift','逐件漂移',r=>r.driftKnown],
 ['full','完整實戰',complete],
 ['only','僅配裝',r=>!hasGuide(r)],
 ['seen','已核畫面',r=>r.seen],
 ['race','計時投稿',()=>false],
]
function weaponTitle(i){return i.end||i.name}
function Chips({ids,open,Art}){
 return <div className="eGear">{ids.map(id=>{
 const i=gear[id]
 return <button key={id} onClick={()=>open(i)}><Art i={i}/><span><small>{slots[i.slot]}</small>{i.slot?i.series:weaponTitle(i)}</span></button>
 })}</div>
}
const stamp=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')
function Record({r,open,Art}){
 const yt=r.video?.includes('youtube.com/watch?')
 const timeLinks=r.seen&&r.video&&(yt||(!r.part2&&/discourse-cdn\.com.*\.(mov|mp4)$/i.test(r.video)))
 const linkAt=tm=>{const u=new URL(r.video),seconds=Number(tm.slice(0,2))*60+Number(tm.slice(-2));if(yt)u.searchParams.set('t',seconds+'s');else u.hash='t='+seconds;return u.href}
 return <div className="sourceRun">
 <div className="runTop"><div><small>{r.rank} · {r.type}</small><h3>{r.player}</h3></div><strong>{r.score}</strong></div>
 <div className="runPad">
 <div className="eMarks"><span>{evidence(r)}</span><span>{r.region}</span>{r.driftKnown&&<span>逐件漂移</span>}{r.pieces.length===6?<span>武器及五件防具</span>:<span>部分裝備</span>}</div>
 {hasGuide(r)&&<button className="runSkip" onClick={e=>e.currentTarget.closest('.sourceRun').querySelector('.eSteps').scrollIntoView({block:'start'})}>跳到連招與輸出時機 ↓</button>}
 <h4>這一場的裝備</h4><p>{r.gear}</p>
 <Chips ids={r.pieces} {...{open,Art}}/>
 {!!r.pieces.length&&<small className="ref13">點裝備查圖鑑，實戰等級與漂移以本場來源為準。</small>}
  {r.drift&&<section className="drift14"><h4>漂移鍊成{!r.driftKnown&&' · 尚未逐件確認'}</h4>
 {r.buildConflict&&<p><strong>作者配裝表的漂移與遊戲畫面不同。以下依原片逐件記錄。</strong></p>}
 {r.driftSlots?<dl>{r.driftSlots.map((v,j)=><div key={j}><dt>{slots[j+1]} · {r.armor[j]}</dt><dd>{v}</dd></div>)}</dl>:<p>{r.drift}</p>}</section>}
 {hasGuide(r)?<div className="eSteps"><div><h4>連招與打點</h4><p>{r.combo}</p></div>
 <div><h4>輸出時機</h4><p>{r.window}</p></div></div>:<p className="missing14">已查到配裝，尚未核實這一場的連招與輸出時機。</p>}
 {r.tactic&&<><h4>技能與時機 · 攻略分析</h4><p>{r.tactic}</p></>}
 <details className="runEvidence"><summary>原片、配裝依據與時間點</summary><div className="proofLine">{r.v024&&<span>v0.2.4 核對</span>}{r.v023&&<span>v0.2.3 核對</span>}{r.v022&&<span>v0.2.2 核對</span>}{r.v021&&<span>v0.2.1 核對</span>} {r.proof}</div>
 <div className="eLinks">
 {timeLinks&&r.gearAt!=null&&<a href={linkAt(stamp(r.gearAt))} {...external}>看配裝 {stamp(r.gearAt)}</a>}
 {timeLinks&&r.scoreAt!=null&&<a href={linkAt(stamp(r.scoreAt))} {...external}>看結算 {stamp(r.scoreAt)}</a>}
 <a href={r.source} {...external}>{r.source===r.video?'原片與說明欄':'玩家原帖'}</a>
 {r.alternateVideo&&<a href={r.alternateVideo} {...external}>同場另一支上傳</a>}
 {r.buildURL&&<a href={r.buildURL} {...external}>{r.buildConflict?'配裝表（漂移有出入）':'作者配裝表'}</a>}
 {r.skillUrl&&<a href={r.skillUrl} {...external}>官方技能說明</a>}
 {r.video&&r.source!==r.video&&<a href={r.video} {...external}>{r.demo?'動作示範':r.part2?'前段影片':'原帖影片'}</a>}
 {r.part2&&<a {...external} href={r.part2}>後段影片</a>}
 {r.equipmentPost&&<a {...external} href={r.equipmentPost}>配裝原帖</a>}
 {timeLinks&&[...new Set((r.combo+' '+r.window).match(/\d\d:\d\d/g)||[])].slice(0,7).map(tm=><a key={tm} href={linkAt(tm)} {...external}>{tm}</a>)}</div></details>
 </div></div>
}
function TimeRow({record,open,Art}){
 const [rank,s,id,g,user,date,url,archive,note]=record,i=gear[id]
 return <div className="raceItem">
 <div className="timeTitle"><strong>★{rank}　{s} 秒</strong><b>{user}</b><small>{date}</small></div>
 <button className="fromRace" onClick={()=>open(i)}><Art i={i}/><span>{i.series} · {i.type}　{g}<small>{archive.includes('体力調整済')?'體力調整版':archive.includes('古龍迎撃戦')?'古龍迎擊戰':'一般個體'} · 查武器詳情</small></span></button>
 {note&&<small className="ref13">{note}</small>}<div className="eLinks"><a {...external} href={url}>投稿原片</a><a {...external} href={raceHome+'archives/'+encodeURIComponent(archive)}>核對榜單</a></div>
 </div>
}
export function MonsterRuns({m,t,select,open,Art,back}){
 useEffect(()=>{
  if((location.hash==='#runs'||new URLSearchParams(location.search).has('run'))&&!new URLSearchParams(location.search).has('item')){
   const id=requestAnimationFrame(()=>document.getElementById('runs')?.scrollIntoView({block:'start'}))
   return ()=>cancelAnimationFrame(id)
  }
 },[m.id])
 const entries=rows.filter(r=>r.id===m.id),matches=entries.filter(r=>r.type===t).sort(compareRuns)
 const requested=allRows[Number(new URL(location.href).searchParams.get('run')??-1)]
 const active=allRows[requested?.duplicateOf]??requested
 if(matches.includes(active))matches.unshift(...matches.splice(matches.indexOf(active),1))
 const others=[...new Set(entries.map(r=>r.type))].filter(n=>n!==t)
 const records=races[m.id]?.[t]||[]
 return <div className="hunterRuns" id="runs">
 <div className="bookTitle"><h2><Trophy size={19}/>{m.name} · {t}</h2><a href={'?monsters=1&runs=1&type='+encodeURIComponent(t)}>全部實戰</a></div>
 {!matches.length&&<div className="noRun"><strong>{records.length?'只有計時投稿，尚無這場的配裝與打法。':'尚無這組魔物與武器的實戰紀錄。'}</strong><button onClick={back}>查看{t}基本打法 ›</button></div>}
 {matches.length>1&&<div className="runPicker" aria-label="選擇場次">{matches.map((r,j)=><a key={allRows.indexOf(r)} aria-current={j===0?'true':undefined} href={href(r.id,r.type,allRows.indexOf(r))}>{r.player} · {r.score}</a>)}</div>}
 {matches.map((r,j)=><div key={r.source+r.player+j}><Record {...{r,open,Art}}/></div>)}
 {others.length>0&&<div className="otherRuns">切換實戰武器 {others.map(n=><button key={n} onClick={()=>select(n)}>{n}</button>)}</div>}
 {!!records.length&&<><h3 className="raceLead"><Timer size={18}/>計時投稿</h3>
 <div className="raceGrid">{records.map(record=><TimeRow key={record[6]} {...{record,open,Art}}/>)}</div>
 <p className="sourceNote">以上秒數、系列與階級來自 <a href={raceHome+'guideline'} {...external}>MHN Leaderboard</a> 投稿，未逐片核對。武器與原片有出入時會註明，防具、連招與時機需另有證據。{!matches.length&&'這組仍缺同場配裝與打法。'}</p></>}
 </div>
}
export function RunBanner(){
 return <a className="runBanner" href="?monsters=1&runs=1"><Trophy size={23}/><span>玩家實戰紀錄<small>{guideCount} 場打法 · {total.toLocaleString('zh-TW')} 筆計時投稿</small></span><b>查實戰</b></a>
}
export function RunIndex({norm}){
 const initial=new URLSearchParams(location.search)
 const start=filters.find(f=>f[0]===initial.get('runs')&&(f[0]!=='race'||!relations.has(initial.get('gear'))))||filters[0]
 const [type,chooseType]=useState(db.types.includes(initial.get('type'))?initial.get('type'):''),[mode,view]=useState(start[1]),[q,query]=useState(initial.get('q')||'')
 const change=type=>{chooseType(type);replaceFilters({type})}
 const set=q=>{query(q);replaceFilters({q})}
 const [gearKey,chooseGear]=useState(initial.get('gear')||'')
 const ref=relations.get(gearKey)
 const active=filters.find(f=>f[1]===mode)
 const primary=['1','full','new','race']
 const [advanced,expand]=useState(!primary.includes(start[0]))
 const find=s=>norm(s).includes(norm(q.trim()))
 const shown=rows.filter(r=>(!ref||r.pieces.includes(gearKey))&&active[2](r)&&(!type||r.type===type)&&find([names[r.id],r.type,r.player,r.series,...(r.armor||[]),r.gear,r.drift,r.combo,r.window,r.tactic,r.proof,r.region,r.rank].join(' '))).sort((a,b)=>Number(!!b.v024)-Number(!!a.v024)||compareRuns(a,b))
 const list=roster.filter(m=>find(m.name)&&races[m.id]&&(!type||races[m.id][type]))
 return <>
 <a className="crumb" href="?monsters=1">魔物圖鑑</a>
 <div className="bookTitle"><h2><Trophy size={21}/>玩家實戰紀錄</h2></div>
 {ref&&<div className="refFilter"><span>使用{gearName(ref.i)}的實戰</span><button onClick={()=>{chooseGear('');replaceFilters({gear:null})}}>移除條件 ×</button></div>}
 <div className="bookBlock finder13">
 <div className="filterRow"><input type="search" value={q} onChange={e=>set(e.target.value)} placeholder={mode==='計時投稿'?'搜尋魔物':'魔物、玩家、技能、語言'} aria-label="搜尋實戰"/>
 <label className="bookFilter"><select value={type} aria-label="依武器篩選" onChange={e=>change(e.target.value)}><option value="">全武器</option>{db.types.map(t=><option key={t}>{t}</option>)}</select><ChevronDown size={16}/></label></div>
 <div className="bookChoice runModes">{filters.filter(([code])=>(!ref||code!=='race')&&(advanced||primary.includes(code))).map(([code,n])=><button key={n} aria-pressed={mode===n} onClick={()=>{view(n);const url=new URL(location.href);url.searchParams.set('runs',code);history.replaceState(history.state,'',url)}}>{n}</button>)}</div>
 <button className="moreFilters" aria-expanded={advanced} onClick={()=>expand(!advanced)}>{advanced?'收合篩選':primary.includes(active[0])?'更多篩選':'篩選 · '+mode}<ChevronDown size={16}/></button>
 <small>{ref?'只列出同場資料確認使用這件裝備的紀錄。':mode==='計時投稿'?total+' 筆投稿，涵蓋 '+pairs+' 組魔物與武器。僅列星級、時間與武器資料。':mode==='完整實戰'?'已核對戰鬥片段、連招、時機、用時、武器及五件防具的紀錄。包含已確認未裝漂移的欄位。':mode==='逐件漂移'?'依作者逐件列出的漂移或配裝表整理，包含明確標示的空槽。':mode==='僅配裝'?'已找到作者配裝，缺少可核實的實戰連招或時機。':rows.length+' 筆紀錄，其中 '+guideCount+' 筆有打法，'+rows.filter(r=>r.seen).length+' 筆看過戰鬥畫面。語言依原片或貼文標示，可搜尋「日文」或「繁中」。'}</small>
 </div>
 {mode==='計時投稿'?<>
 <p className="sourceNote">依 <a href={raceHome} {...external}>MHN Leaderboard</a> 公開檔案選錄至 2026/11/11。每組先選高星級，再按用時挑選。另有不同玩家的同星級 YouTube 投稿時加列一場。不同版本與狩獵條件分別看待。</p>
 <div className="beastDeck">{list.map(m=><div className="bookBlock" key={m.id}><h3>{m.name}</h3><div className="bookChoice">{db.types.filter(n=>races[m.id][n]&&(!type||type===n)).map(n=><a key={n} href={href(m.id,n)}>{n} · ★{races[m.id][n][0][0]}</a>)}</div></div>)}</div></>:
 <><p className="sourceNote">{mode==='近期核對'?'v0.2.4 · ':''}符合 {shown.length} 場 · 點選查看配裝、連招與時機</p>
 <div className="beastDeck">{shown.map(r=><a key={allRows.indexOf(r)} className="beastMini" href={href(r.id,r.type,allRows.indexOf(r))}><img loading="lazy" className="fieldIcon" alt="" src={'/beasts/'+r.id+'.png'}/><span><strong>{names[r.id]} · {r.type}</strong><b className="hitMat">{r.rank}　{r.score}</b><small>{r.series||r.player} · {complete(r)?'完整實戰':evidence(r)}{r.series?' · '+r.player:''}</small></span></a>)}</div></>}
 {!(mode==='計時投稿'?list:shown).length&&<div className="bookEmpty">沒有相符的紀錄。<button className="clearSearch" onClick={()=>{query('');view(filters[0][1]);chooseGear('');chooseType('');replaceFilters({runs:1,q:null,gear:null,type:null})}}>清除條件，查看全部紀錄</button></div>}
 <p className="sourceNote">成績採結算、作者報時或榜單投稿。「50 秒內」僅表示達標。時間碼用來定位招式。六件裝備指武器系列與五件防具。{roster.length} 隻大型魔物 × {db.types.length} 種武器，共 {roster.length*db.types.length} 組。已有 {reached} 組可查成績，{roster.length*db.types.length-reached} 組待查。其中 {counted(hasGuide)} 組有打法，{counted(()=>true)-counted(hasGuide)} 組有配裝待核打法，{reached-counted(()=>true)} 組僅有計時投稿。</p>
 <CoverageLink mode="runs"/>
 <p className="sourceNote"><BookOpen size={15}/> 實戰資料來自玩家。圖鑑保留原作者的版本與活動條件。影片連結若失效，可回原帖或榜單核對。</p>
 </>
}
