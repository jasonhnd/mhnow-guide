import React,{useState} from 'react'
import {ListChecks,ChevronRight,ChevronLeft,Download,ExternalLink,Search} from 'lucide-react'
import db from './gear.json'
import monsters from './monsters.json'
import footage from './footage.json'
import races from './race.json'
import data from './rental-data.json'
import {makeSets,makeLedger,slots,stages,csv} from './coverage.mjs'
import './coverage.css'

const sets=makeSets(db,data)
const {pairs,records,submissions}=makeLedger(db,monsters,footage,races)
const sizes=stages.map((_,j)=>pairs.filter(p=>p.stage===j).length)
const pages={sets:'配裝逐套',pairs:'對戰組合',runs:'逐場查證',times:'計時投稿'}
const groups={sets,pairs,runs:records,times:submissions}
const labels=['體驗組合','官網範例','玩家轉錄']
const root=location.origin+'/'
const ext={target:'_blank',rel:'noopener noreferrer'}
const perPage=18

export function CoverageLink({mode='sets'}){
 return <a className="auditLink" href={'?coverage='+mode}><ListChecks size={21}/><span>配裝與實戰查證簿<small>{sets.length} 套配裝 · {pairs.length} 組對戰 · {records.length} 筆實戰</small></span><ChevronRight size={18}/></a>
}
function Status({missing}){
 return missing.length?<div className="auditGap"><b>待查</b> {missing.join('、')}</div>:<div className="auditOK">查證欄位齊備</div>
}
export const gearAlias={'薔薇棘棍（圖鑑生產名）':'薔薇棘棍','琥珀曲棍‧改':'琥珀曲棍','禮物包裝弓':'包裝禮物弓'}
const byId=Object.fromEntries(Object.values(db.items).map(item=>[item.id,item]))
function Pieces({items,drifts,open,ids}){
 function part(name,i){
  if(!name)return '待查'
  const item=ids?ids.map(id=>byId[id]).find(item=>item.slot===i):db.items[gearAlias[name]||name]
  return item?<button onClick={()=>open(item)} aria-label={'查看'+name+'裝備詳情'}>{name}</button>:name
 }
 return <dl className="auditGear">{slots.map((s,i)=><div key={s}><dt>{s}</dt><dd className={!items[i]?'unknown':''}>{part(items[i],i)}{i>0&&drifts&&<small>{drifts[i-1]}</small>}</dd></div>)}</dl>
}
function Actions({s}){
 return <div className="auditActions"><a href={s.href}>看{s.kind?'配裝':'實戰'}詳情 <ChevronRight size={15}/></a>
 {s.url&&s.url!==s.clip&&<a {...ext} href={s.url}>{s.kind==='玩家轉錄'?'轉錄原文':'官網'}<ExternalLink size={13}/></a>}
 {s.clip&&<a {...ext} href={s.clip}>{s.href.startsWith('?winter')?'選單截圖':'畫面依據'}<ExternalLink size={13}/></a>}
 {s.source&&<a {...ext} href={s.source}>原始來源<ExternalLink size={13}/></a>}</div>
}
function SetCard({s,open}){
 return <article className="auditCard">
 <small>{s.kind}　{s.type}　{s.date}</small><h3>{s.title}</h3>
 <p>風格　<b>{s.style||'未確認'}</b>{s.level&&' · '+s.level}</p>
 <Pieces open={open} items={s.items} drifts={s.drifts}/>
 {s.drift&&<p>公告建議漂移　{s.drift}</p>}
 <Status missing={s.missing}/><p>{s.note}</p><Actions s={s}/>
 </article>
}
function RunCard({s,open}){
 return <article className="auditCard"><small>{s.rank} · {s.type}　{s.v024?'v0.2.4 核對':s.v023?'v0.2.3 核對':s.v022?'v0.2.2 核對':s.v021?'v0.2.1 核對':s.v02?'v0.2.0 核對':''}</small>
 <h3>{s.name} · {s.score}</h3><p>{s.player}　{stages[s.stage]}</p>
 <Pieces open={open} ids={s.pieces} items={s.gearNames} drifts={s.driftSlots}/>
 {(s.v021||s.v022||s.v023||s.v024)&&<p>{s.gear}</p>}
 {s.drift&&!s.driftSlots&&<p>漂移　{s.drift}</p>}
 <Status missing={s.missing}/><p>{s.proof}</p><Actions s={s}/></article>
}
function PairCard({s}){
 return <article className="auditCard pair">
 <div className="auditHead"><img alt="" loading="lazy" src={'/beasts/'+s.id+'.png'}/><div><small>{stages[s.stage]}</small><h3>{s.name} · {s.type}</h3></div></div>
 <p>{s.rows.length} 筆實戰　{s.times.length} 筆計時投稿</p>
 <Status missing={s.missing}/>
 {(s.rows.length+s.times.length)>0&&<details><summary>展開場次與來源</summary>
 {s.rows.map(r=><a key={r.index} href={r.href}>{r.player} · {r.score} · {stages[r.stage]}</a>)}
 {s.times.map(t=><a key={t[6]} {...ext} href={t[6]}>投稿 · {t[4]} · ★{t[0]} · {t[1]} 秒 <ExternalLink size={13}/></a>)}
 </details>}
 <div className="auditActions"><a href={s.href}>前往魔物攻略 <ChevronRight size={15}/></a></div>
 </article>
}

function TimeCard({s}){
 return <article className="auditCard pair">
 <small>★{s.rank} · {s.type}　{s.date}</small>
 <h3>{s.name} · {s.seconds} 秒</h3>
 <p>{s.player}　{s.weapon} {s.grade}</p>
 <p>{s.linked?'已對應實戰 · '+stages[s.stage]:'僅計時投稿，尚無同來源的實戰明細。'}</p>
 {s.correction&&<p>{s.correction}</p>}
 <Status missing={s.missing}/><Actions s={s}/>
 </article>
}

function download(mode,list){
 let table
 if(mode==='sets')table=[['類別','名稱','武器類型','風格',...slots,'階級','逐件漂移','公告建議','待查','手冊','來源','畫面依據','備註'],...list.map(s=>[
  s.kind,s.title,s.type,s.style,...slots.map((_,i)=>s.items[i]),s.level,s.drifts?.join('／'),s.drift,s.missing.join('、'),root+s.href,s.url,s.clip,[s.note,s.stats?.map(([k,v])=>k+' '+v).join('、'),s.skills?.join('、'),s.action].filter(Boolean).join(' ')])]
 if(mode==='pairs')table=[['魔物','武器','進度','實戰筆數','投稿筆數','代表場次待查','手冊','實戰來源','計時來源'],...list.map(p=>[p.name,p.type,stages[p.stage],p.rows.length,p.times.length,p.missing.join('、'),root+p.href,p.rows.map(r=>r.source).join(' '),p.times.map(t=>t[6]).join(' ')])]
 if(mode==='times')table=[['魔物','武器類型','星級','秒數','玩家','投稿日','武器','階級','備註','已對應實戰編號','待查','手冊','投稿來源'],...list.map(r=>[r.name,r.type,r.rank,r.seconds,r.player,r.date,r.weapon,r.grade,r.correction,r.linked?.index,r.missing.join('、'),root+r.href,r.source])]
 if(mode==='runs')table=[['編號','魔物','武器類型','玩家','難度','成績','進度',...slots,'配裝紀錄','漂移','連招','時機','待查','依據','手冊','原帖','原片','配裝表','同場另一支上傳'],...list.map(r=>[r.index,r.name,r.type,r.player,r.rank,r.score,stages[r.stage],...r.gearNames,r.gear,r.drift,r.combo,[r.window,r.tactic].filter(Boolean).join(' '),r.missing.join('、'),r.proof,root+r.href,r.source,r.video,r.buildURL,r.alternateVideo])]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv(table)],{type:'text/csv;charset=utf-8'}))
 a.download='MHNow-'+pages[mode]+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
export default function Coverage({norm,open}){
 const [params,set]=useState(()=>new URLSearchParams(location.search))
 const read=k=>params.get(k)||''
 const mode=Object.hasOwn(pages,read('coverage'))?read('coverage'):'sets'
 const type=read('type'),q=read('q'),status=read('state'),gap=read('gap')
 const pool=groups[mode]
 const options=mode==='sets'?labels:mode==='runs'?stages.slice(2):mode==='times'?stages.slice(1):stages
 const fields=mode==='sets'?['風格',...slots.slice(1),'逐件漂移','完整階級','公開來源']:['武器',...slots.slice(1),'逐件漂移','連招','時機','同場畫面',...(mode==='times'?[]:['精確用時']),...(mode==='pairs'?['成績']:[])]
 function change(patch){
   const next=new URLSearchParams(params)
   if(patch.coverage)for(const k of ['q','state','gap','updated'])next.delete(k)
   for(const [key,value] of Object.entries({page:'',...patch}))value?next.set(key,value):next.delete(key)
   history.replaceState(null,'','?'+next)
   set(next)
 }
 const matches=pool.filter(s=>(!type||s.type===type)&&(!status||(s.kind||stages[s.stage])===status)&&(!gap||(gap==='any'?s.missing.length:s.missing.includes(gap)))&&(!read('updated')||(read('updated')==='0.2.4'?s.v024:read('updated')==='0.2.3'?s.v023:read('updated')==='0.2.2'?s.v022:read('updated')==='0.2.1'?s.v021:s.v02))&&
  (!q||norm([s.title,s.name,s.type,s.style,s.rank,s.player,s.weapon,s.gear,s.gearNames?.join(' '),s.items?.join(' '),s.drifts?.join(' '),s.note,s.skills?.join(' '),s.drift,s.proof,s.combo,s.window,s.tactic].join(' ')).includes(norm(q))))
 const last=Math.max(1,Math.ceil(matches.length/perPage)),page=Math.min(last,Math.max(1,parseInt(read('page'))||1))
 const pageTo=n=>{change({page:n});document.getElementById('auditFilters').scrollIntoView({block:'start'})}
 const Card={sets:SetCard,pairs:PairCard,runs:RunCard,times:TimeCard}[mode]
 return <div className="audit">
 <section className="auditIntro">
 <h2><ListChecks/> 配裝與實戰查證簿</h2>
 <p>只看同一場的證據，不用其他場次的裝備補空格。點選進度可查看對應組合。</p>
 <div className="auditStats">{[5,4,3,2,1,0].map(i=><button key={i} aria-pressed={mode==='pairs'&&status===stages[i]} onClick={()=>change({coverage:'pairs',state:stages[i],type:''})}><b>{sizes[i]}</b>{stages[i]}</button>)}</div>
 <details><summary>如何計算這 {pairs.length} 組？</summary>
 <p>每隻大型魔物與每類武器算一組。{records.length} 筆實戰和 {pairs.reduce((a,p)=>a+p.times.length,0)} 筆計時投稿可能重疊，不相加。每組依最完整的單場列一次，同級優先顯示缺項較少者。</p>
 <p>完整實戰須同場有明確秒數、武器系列、五件防具、漂移狀態、連招、時機和已核對的戰鬥畫面。明示未鍊成也算已知。六件齊備後，有連招與時機但仍缺證據列為「有打法待補證」，缺動作或時機列為「六件待核打法」。任何一件尚未辨識都列為「配裝未齊」，即使已有打法。僅計時指只有榜單投稿，未收錄指兩者皆無。</p>
 <p>「待查」指這份手冊沒有足夠證據。名稱採圖鑑索引，階級與操作以詳情原文為準。</p></details>
 </section>
 <div className="auditModes">{Object.entries(pages).map(([key,name])=><button key={key} aria-pressed={mode===key} onClick={()=>change({coverage:key,type:''})}>{name}<small>{groups[key].length}</small></button>)}</div>
 {mode==='sets'&&<details className="auditScope"><summary>活動範圍與未收錄的武器類型</summary>
 <p>{labels.map(label=>label+' '+sets.filter(s=>s.kind===label).length+' 套').join('、')}。兩次活動均公告有 14 類武器，未確認的組合不列入套數。</p>
 {[2,0].map(i=>{
   const known=new Set(sets.filter(s=>s.kind===labels[0]&&s.url===db.events[i][3]).map(s=>s.type))
   return <div key={i}><a {...ext} href={db.events[i][3]}>{db.events[i][0]} ↗</a>
   <p>已建檔　{[...known].join('、')}。尚未建檔　{db.types.filter(t=>!known.has(t)).join('、')}。</p></div>
 })}
 <p>冬日祭三把武器各兩種風格，逐套分列。官網範例未指定風格時保留原樣。</p></details>}
 {mode==='times'&&<p>{submissions.filter(t=>t.linked).length} 筆投稿已對應實戰。須同時符合來源網址、魔物、武器類型、星級及秒數。其餘僅列投稿可辨識的資料。</p>}
 {mode==='runs'&&<p>點裝備名稱可查素材。圖鑑名稱代表系列，實戰等級、風格與詳細技能請見原場次。</p>}
 {mode==='times'&&<p>依榜單逐筆保留。魔物、武器類別、星級、用時與原始連結皆一致才連到實戰。共 {submissions.filter(s=>s.linked).length} 筆符合。其餘可從魔物攻略查閱原投稿。</p>}
 {mode==='pairs'&&<p>顯示各組代表場次的缺項。要逐筆查漏，請切換至「逐場查證」或「計時投稿」。</p>}
 <section id="auditFilters">
 <label><Search size={18}/><input type="search" aria-label="搜尋查證簿" placeholder={mode==='pairs'?'搜尋魔物或武器':mode==='times'?'搜尋魔物、武器、玩家':mode==='runs'?'搜尋魔物、玩家、技能':'搜尋活動、風格、裝備'} value={q} onChange={e=>change({q:e.target.value})}/></label>
 <div className="auditSelect">{[[type,'type','全武器',db.types],[status,'state',mode==='sets'?'全來源':'全進度',options],[gap,'gap','全欄位',fields]].map(([val,k,title,items])=><select aria-label={title} key={k} value={val} onChange={e=>change({[k]:e.target.value})}><option value="">{title}</option>{k==='gap'&&<option value="any">有缺項</option>}{items.map(x=><option key={x} value={x}>{k==='gap'?'缺'+x:x}</option>)}</select>)}</div>
 {mode==='runs'&&<div>{[['0.2.4','0.2.4'],['0.2.3','0.2.3'],['0.2.2','0.2.2'],['0.2.1','0.2.1'],['1','0.2.0']].map(([key,v])=><button key={key} className="auditNew" aria-pressed={read('updated')===key} onClick={()=>change({updated:read('updated')===key?'':key})}>v{v} 核對</button>)}</div>}
 <div className="auditTools"><strong aria-live="polite">符合 {matches.length} {mode==='sets'?'套':mode==='pairs'?'組':'筆'}</strong><button onClick={()=>change({coverage:mode,type:''})}>重設</button><button disabled={!matches.length} onClick={()=>download(mode,matches)}><Download size={16}/>匯出篩選結果</button></div>
 </section>
 <div className="auditGrid">{matches.slice((page-1)*perPage,page*perPage).map(s=><Card open={open} s={s} key={mode==='times'?s.source:s.href}/>)}</div>
 {!matches.length&&<p className="bookEmpty">沒有符合的紀錄，請重設篩選。</p>}
 {last>1&&<div className="auditPager"><button disabled={page===1} onClick={()=>pageTo(page-1)}><ChevronLeft size={16}/>上一頁</button>{page} / {last}<button disabled={page===last} onClick={()=>pageTo(page+1)}>下一頁<ChevronRight size={16}/></button></div>}
 </div>
}
