import {CoverageLink} from './Coverage.jsx'
import {hasReadRelease,subscribeToReads} from './releaseRead.mjs'
import React,{useState,useEffect,useRef,useSyncExternalStore} from 'react'
import {Megaphone,ChevronRight,Search,BookOpen,Swords,Layers3,Compass,Shield,MapPin,Star,Target,Pickaxe,Eye,ChevronDown,LibraryBig,PawPrint,ScrollText,Bookmark,ShieldCheck} from 'lucide-react'
import monsters from './monsters.json'
import manual from './manual.json'
import db from './gear.json'
import {Supplies,SupplyDetail} from './Supplies.jsx'
import {builds,materials,relations} from './catalog.js'
import {MatIcon} from './Material.jsx'
import './field.css'
import {RunIndex,RunBanner,MonsterRuns} from './Runs.jsx'
import Matchup,{initial} from './Matchup.jsx'
import {BaseCamp,BuildList,Builds,FoundBuilds,hasBuild,remember,runInfo,WeaponChoice,saveWeapon} from './Player.jsx'
import {searchHunt,huntView,replaceFilters} from './player.mjs'
import {damage} from './combat.js'

const params=new URLSearchParams(location.search),all=Object.values(db.items),gear=Object.fromEntries(all.map(i=>[i.id,i]))
const large=monsters.filter(m=>!m.small), byName=Object.assign(Object.create(null),Object.fromEntries(monsters.map(m=>[m.id,m])))
const el=['火','水','雷','冰','龍','毒','麻痺','睡眠','爆破']
const url=o=>'?'+new URLSearchParams(o).toString()
const art=m=>'/beasts/'+m.id+'.png', cover=m=>'/beasts/'+m.id+'.jpg'
const weapon=n=>url({weapon:n}), beast=m=>url({monster:m.id})
const arsenal=(kind,ele)=>url({library:1,cat:1,...kind&&{kind},...ele&&{ele}})
const hunt=v=>url({monsters:1,...v})
const types=db.types
const weapons=types.map((type,j)=>all.find(i=>i.type===type&&i.key===['brac','ratha','velk','a-glav','zino','amat','s-zino','goss','mizu','espi','malz','v-mizu','brac','velk'][j])||all.find(i=>i.type===type&&i.img))
const owners=Object.fromEntries(large.flatMap(m=>m.gear.map(id=>[id,m])))
const lookup=(s,norm)=>str=>s.trim().split(/\s+/).every(t=>norm(str).includes(norm(t)))
const gearTitle=i=>i.key==='winter-25'?'禮物包裝弓':i.name
function Icon({m}){return <img className="fieldIcon" src={art(m)} alt="" width="60" height="60"/>}
function Title({icon:I,children,href,link}){return <div className="bookTitle"><h2><I size={20}/>{children}</h2>{href&&<a href={href}>{link}</a>}</div>}
function SearchBox({q,set,placeholder,focus}){return <label className="bookSearch"><Search size={21}/><input autoFocus={focus} value={q} onChange={e=>set(e.target.value)} aria-label={placeholder} type="search" placeholder={placeholder}/></label>}
function Choices({label,list,selected,choose}){return <div role="group" aria-label={label} className="bookChoice">{list.map(([k,v])=><button key={k} aria-pressed={k===selected} onClick={()=>choose(k)}>{v}</button>)}</div>}
function Filter({label,value,options,set}){return <label className="bookFilter"><select aria-label={label} value={value} onChange={e=>set(e.target.value)}><option value="">{label}</option>{options.map(n=><option key={n}>{n}</option>)}</select><ChevronDown size={15}/></label>}
function Weak({m}){return <span className="weakLine">{m.small?m.mats[0][0]:m.weak.map(x=><b key={x} className={'weak'+x}>{x}</b>)}</span>}
function Deck({list}){return <div className="beastDeck">{list.map(m=><a className="beastMini" key={m.id} href={beast(m)}><Icon m={m}/><span><strong>{m.name}</strong><small>{m.species} · {m.area.join('、')||'特殊狩獵'}</small><Weak m={m}/></span></a>)}</div>}
function GearRows({list,open,Art}){return <div className="fieldGear">{list.map(i=><button key={i.id} onClick={()=>open(i)}><span><Art i={i}/></span><div><strong>{gearTitle(i)}</strong><small>{i.type} · {i.slot?i.series:i.ele} · G{i.start} 起</small></div></button>)}</div>}
export function GearRefs({i}){
 const m=owners[i.id],refs=relations.get(i.id)
 return <div className="gearRefs">
 {m&&<a href={url({monster:m.id,view:'loot',...!i.slot&&{fight:i.type}})}><Icon m={m}/>{m.name}掉落</a>}
 {!i.slot&&manual[i.type]&&<a href={weapon(i.type)}><BookOpen size={17}/>{i.type}操作</a>}
 {!!refs.sets.length&&<a href={url({builds:1,gear:i.id})}><Layers3 size={16}/>使用此裝備 · {refs.sets.length} 套</a>}
 {!!refs.runs.length&&<a href={url({monsters:1,runs:1,gear:i.id})}><Swords size={16}/>同件實戰 · {refs.runs.length} 場</a>}
 {!refs.runs.length&&!refs.sets.length&&<a href={i.slot?url({library:1,series:i.series}):url({monsters:1,runs:'full',type:i.type})}>{i.slot?'同系列裝備':'同類武器實戰'}</a>}
 </div>
}
function ReadLinks({list}){return <div className="readList">{list.map(([href,title,tag])=><a href={href} key={href}><span>{title}</span><small>{tag}</small></a>)}</div>}
function Entries({norm,open,Art,q}){
 const hit=lookup(q,norm)
 const duel=searchHunt(q,norm,large,types)
 const targets=monsters.filter(m=>hit(m.name+' '+m.species+' '+m.area.join(' ')+' '+m.weak.join(' ')))
 const paths=types.filter(n=>hit(n+' '+manual[n].core+' '+manual[n].action.join(' ')))
 const drops=[...materials.values()].filter(m=>hit(m.keywords)).sort((a,b)=>Number(hit(b.name))-Number(hit(a.name))).map(m=>m.name)
 const eq=all.filter(i=>hit([gearTitle(i),i.name,i.ele,i.end,i.base,i.type,i.series,i.sk,i.skills?.map(s=>s[1]).join(' ')].filter(Boolean).join(' ')))
 return <div className="foundBook">
 {!!duel.matches.length&&<><Title icon={Target}>對戰攻略</Title>
 <div className="beastDeck">{duel.matches.map(m=><div key={m.id} className="duel"><Icon m={m}/><div><strong>{m.name} · {duel.type}</strong>
 <div><a href={url({monster:m.id,fight:duel.type})}>看打法</a><a href={url({monster:m.id,fight:duel.type,view:'runs'})}>{runInfo(m,duel.type)}</a></div></div></div>)}</div></>}
 {duel.type&&!duel.matches.length&&<div className="bookChoice"><a href={weapon(duel.type)}>{duel.type}操作</a><a href={url({monsters:1,runs:'full',type:duel.type})}>完整實戰</a><BuildRoute type={duel.type}/></div>}
 {!duel.type&&!!paths.length&&<><Title icon={Swords}>武器操作</Title><div className="bookChoice">{paths.map(n=><a href={weapon(n)} key={n}>{n}</a>)}</div></>}
 {!!targets.length&&<><Title icon={PawPrint} href={hunt({find:q})} link={'全部 '+targets.length}>魔物</Title><Deck list={targets.slice(0,6)}/></>}
 {!!drops.length&&<><Title icon={Pickaxe} href={url({materials:1,q})} link={"全部 "+drops.length+" 種"}>素材來源</Title><div className="dropLinks">{drops.slice(0,8).map(n=><a key={n} href={url({material:n})}><MatIcon name={n}/>{n}</a>)}</div></>}
 <FoundBuilds {...{hit,q,Art}}/>
 {!!eq.length&&<><Title icon={Shield} href={url({library:1,q})} link="搜尋裝備圖鑑">相關裝備</Title><GearRows {...{open,Art}} list={eq.slice(0,8)}/></>}
 {!duel.type&&!hasBuild(hit)&&!targets.length&&!paths.length&&!drops.length&&!eq.length&&<p className="bookEmpty">沒有相符結果，試試較短的名稱或技能關鍵字。</p>}
 </div>
}
const update=__HANDBOOK_UPDATE__
const updateRead=()=>hasReadRelease(update.id)
function UpdateNotice(){
 const read=useSyncExternalStore(subscribeToReads,updateRead)
 if(read)return null
 return <a className="updateNotice" href={'/changelog/#'+update.id}>
  <span><Megaphone size={16} aria-hidden="true"/>新版 {update.id}</span>
  <strong>{update.summary}</strong>
  <ChevronRight size={18} aria-hidden="true"/>
 </a>
}
function Home(props){
 const [q,change]=useState(params.get('search')||'')
 const [saved]=useMarks()
 const set=v=>{change(v);replaceFilters({search:v})}
 return <div className="bookHome">
 <SearchBox {...{q,set}} focus={params.has('search')&&!q} placeholder="搜尋魔物、武器、配裝或素材"/>
 {q.trim()?<><button className="clearSearch" onClick={()=>set('')}>清除搜尋</button><Entries {...props} q={q}/></>:<>
 <UpdateNotice/>
 <BaseCamp saved={saved} favs={props.favs}/>
 <div className="chapterPair"><div><Title icon={Compass} href="?guide=hunt" link="狩獵指南">實戰課題</Title>
 <ReadLinks list={[[weapon('操蟲棍'),'操蟲棍如何維持強化？','獵蟲耐力與回收'],['?guide=time','75 秒裡能打多久？','輸出時間試算'],['?guide=crit','弱點和會心怎麼搭配？','傷害試算']]}/></div>
 <div><Title icon={ScrollText} href="?archive=1" link="活動紀錄">素材與配裝</Title>
 <ReadLinks list={[[url({material:'龍玉碎片'}),'哪些魔物會掉龍玉碎片？','查看星級'],[url({library:1,mode:'活動減免紀錄'}),'活動裝備強化用量','7 件紀錄'],['?winter=rush','冬日祭三把武器','6 種風格']]}/></div></div>
 <RunBanner/><CoverageLink mode="pairs"/>
 <p className="sourceNote">大型魔物與圖像依 <a href="https://monsterhunternow.com/zh/monsters" rel="noreferrer" target="_blank">官方圖鑑</a>，小型魔物參考社群資料。攻略為依機制整理的實戰建議。資料整理於 2027.01.01。</p>
 </>}
 </div>
}
function List({norm}){
 const [f,set]=useState(()=>Object.fromEntries(['find','group','zone','weak','species'].map(k=>[k,params.get(k)||''])))
 const update=next=>{let v={...f,...next};set(v);history.replaceState(null,'',hunt(Object.fromEntries(Object.entries(v).filter(([_,val])=>val))))}
 const [saved,star]=useMarks()
 const hit=lookup(f.find,norm)
 const result=monsters.filter(m=>(!f.group||({big:!m.small,small:m.small,elder:m.species==='古龍種',rift:m.mats.some(r=>r[3]),fav:saved.includes(m.id)})[f.group])&&(!f.zone||m.area.includes(f.zone))&&(!f.weak||m.weak.includes(f.weak))&&(!f.species||m.species===f.species)&&hit([m.name,m.species,...m.area,...m.weak,...m.parts.map(p=>p[0]),...m.mats.map(r=>r[0])].join(' ')))
 return <><Title icon={PawPrint} href="?monsters=1&runs=1" link="玩家實戰">魔物圖鑑</Title>
 <div className="bookBlock">
 <SearchBox q={f.find} set={find=>update({find})} placeholder="搜尋魔物、可破壞部位或掉落素材"/>
 <Choices label="魔物分組" selected={f.group} choose={group=>update({group,species:'',weak:group==='small'?'':f.weak,zone:group==='elder'?'':f.zone})} list={[[ '', '全部'],['big','大型'],['elder','古龍'],['small','小型'],['rift','突變素材'],['fav','收藏']]}/>
 <div className="filterRow">{[['weak','弱點屬性',el],['zone','出現區域',['森林','沙漠','沼澤','雪原','火山']],['species','種族',[...new Set(large.map(m=>m.species))]]].map(([k,label,options])=><Filter key={k} {...{label,options}} value={f[k]} set={value=>update({[k]:value})}/>)}</div></div>
 <div className="bookMeta"><strong>符合條件 · {result.length}</strong><button onClick={()=>update({find:'',group:'',weak:'',zone:'',species:''})}>清除篩選</button></div>
 {!result.length&&<p className="bookEmpty">{f.group==='fav'&&!saved.length?'點魔物旁的星號，就能在這裡快速找到牠。':'未找到相符的魔物，請清除部分條件。'}</p>}
 <div className="beastDeck">{result.map(m=>{const mat=f.find&&m.mats.find(d=>hit(d[0]));return <div key={m.id} className="markRow"><a className="beastMini" href={beast(m)}><Icon m={m}/><span><strong>{m.name}</strong><small>{m.species} · {m.area.join('、')||'特殊狩獵'}</small><Weak m={m}/>{mat&&!m.small&&<small className="hitMat">{mat[0]} · ★{Math.max(m.min,mat[2])} 起{mat[3]?' · 突變':''}</small>}</span></a><Mark {...{saved,star,m}}/></div>})}</div>
 <p className="sourceNote">卡片下方列出弱點屬性，小型魔物則列素材。出現區域依圖鑑記載，實際出沒受季度與活動影響。次元突變素材併入對應魔物，未另計隻數。</p></>
}
function useMarks(){
 const key='mh-monsters-v1'
 const [saved,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]').filter(s=>byName[s])}catch{return []}})
 function star(id){let v=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];set(v);try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
 return [saved,star]
}
function Mark({m,saved,star}){return <button className="bookStar" aria-label={(saved.includes(m.id)?'取消收藏':'收藏')+m.name} aria-pressed={saved.includes(m.id)} onClick={()=>star(m.id)}><Star size={19} fill={saved.includes(m.id)?'currentColor':'none'}/></button>}
function Bonus({m,name}){
 const target=[...new Set(m.zones?.filter(z=>z[5].includes(name)).map(z=>z[0]))]
 return target.length?<small className="hitMat">部位追加 · {target.join('、')}</small>:null
}
function Zones({m,mode,setMode}){
 const types=['斬擊','打擊','彈藥']
 const base=m.zones.filter(z=>!z[1]),alt=m.zones.filter(z=>z[1])
 const col=mode+2,top=Math.max(...base.map(z=>z[col]))
 function chart(rows){
  return <table className="zoneStats"><thead><tr><th scope="col">部位</th>{types.map((label,i)=><th key={i} scope="col" className={i===mode?'picked':''}>{label}</th>)}</tr></thead>
   <tbody>{rows.sort((a,b)=>b[col]-a[col]).map(([part,status,...values],j)=><tr key={j}><th scope="row">{part}{status&&<small>{status}</small>}</th>
    {values.slice(0,3).map((value,i)=><td key={i} className={(i===mode?'picked ':'')+(value>=130?'soft':'')}>{value}</td>)}</tr>)}</tbody></table>
 }
 return <><Title icon={Target}>部位肉質</Title>
 <div className="bookBlock zoneCard"><Choices label="傷害類型" list={types.map((n,i)=>[i,n])} selected={mode} choose={setMode}/>
 <div aria-live="polite" className="zoneAdvice">一般狀態 · {types[mode]}優先瞄準 <b>{base.filter(z=>z[col]===top).map(z=>z[0]).join('、')}</b></div>
 {chart(base)}
 {!!alt.length&&<details><summary>特殊狀態與部位破壞後（{alt.length}）</summary>{chart(alt)}</details>}</div>
 <p className="sourceNote">數值越高，該類攻擊越有效。橘色代表 <a href="https://mhnowcalc.com/zh/2026/11/10/hitzone-zh/" target="_blank" rel="noreferrer">肉質達 130 的弱點</a>。肉質與部位追加報酬參考 <a href="https://mhn.quest/" target="_blank" rel="noreferrer">MHN Quest</a> 社群紀錄。</p></>
}
function Hunt({m,open,Art}){
 const [level,setLevel]=useState(()=>{
  const n=Number(params.get('stars'))
  return Number.isInteger(n)&&n>=m.min&&n<=10?n:10
 })
 const [part,change]=useState(['arms','armor'].includes(params.get('craft'))?params.get('craft'):'all')
 const [saved,star]=useMarks()
 const [t,select]=useState(()=>initial(m)),[mode,setMode]=useState(()=>damage(t))
 const [page,show]=useState(()=>m.small?'fight':huntView(params,location.hash))
 const dock=useRef(null)
 function revealPanel(){
  const anchor=dock.current
  if(anchor&&anchor.getBoundingClientRect().top<=parseFloat(getComputedStyle(anchor).scrollMarginTop)){
   requestAnimationFrame(()=>anchor.scrollIntoView({block:'start'}))
  }
 }
 useEffect(()=>{
  remember(m)
  if(!m.small)replaceFilters({view:page,fight:t})
 },[m])
 function changeType(value){
  if(value===t)return
  revealPanel();select(value);setMode(damage(value));saveWeapon(value)
  replaceFilters({fight:value,run:null,view:page})
 }
 function switchPage(view){
  show(view);replaceFilters({view,fight:t})
  revealPanel()
 }
 const fight=m.small||page==='fight',loot=m.small||page==='loot'
 const made=m.gear.map(id=>gear[id])
 const shown=made.filter(i=>part==='all'||(part==='armor')===!!i.slot)
 const target=params.get('drop')
 const drop=m.mats.filter(r=>r[2]<=level).sort((a,b)=>Number(b[0]===target)-Number(a[0]===target))
 const canUse=m.small?[...materials.get(m.mats[0][0]).usage.values()].map(o=>o.i):[]
 return <article className="huntPage">
 <div className="huntTop">
 <a href="?monsters=1" className="crumb">‹ 魔物圖鑑</a>
 <WeaponChoice t={t} m={m} set={changeType}/><Mark {...{m,saved,star}}/>
 </div>
 <div className={'targetBanner'+(m.small?' tiny':'' )}>
 {!m.small&&<img alt="" className="missionArt" src={cover(m)} fetchPriority="high"/>}
 <div><small>{m.small?'小型魔物':m.species+' · ★'+m.min+' 起'}</small><h2>{m.name}</h2>
 {!m.small&&<div className="weakLine">弱點 <Weak m={m}/></div>}</div>
 <Icon m={m}/></div>
 <div className="habitat"><MapPin size={15}/>{m.area.join('、')||'特殊狩獵'}{!m.small&&<span>攻擊 · {m.attack.join('、')||'無'}</span>}</div>
 {!m.small&&<><div className="panelAnchor" ref={dock}/><div className="huntDock" role="group" aria-label="攻略分頁">
 {[['fight','打法'],['runs','實戰'],['parts','部位'],['loot','素材裝備']].map(([v,label])=><button key={v} aria-pressed={page===v} onClick={()=>switchPage(v)}>{label}</button>)}</div></>}
 {page==='runs'&&<MonsterRuns {...{m,t,Art,open}} select={changeType} back={()=>switchPage('fight')}/>}
 {fight&&<Matchup key={t} {...{m,t,open,Art,owners}} select={changeType} viewRuns={()=>switchPage('runs')}/>}
 {fight&&!m.small&&<><Title icon={Target}>討伐要點</Title>
 <div className="twoTips">{m.tips.map((text,j)=><section key={j}>{!m.small&&<h3>{j?'抓反擊時機':'辨認招式'}</h3>}<p>{text}</p></section>)}</div></>}
 {page==='parts'&&<><Title icon={ShieldCheck}>可破壞部位</Title>
 <div className="partsLine">{m.parts.map(([v,c],idx)=><span key={idx}>{v}{c&&<b>{c}</b>}</span>)}{!m.parts.length&&<small>官方圖鑑尚未列出部位。</small>}</div>
 {m.partSource&&<p className="sourceNote">部位依 {m.partSource} 社群紀錄整理。</p>}<Zones {...{m,mode,setMode}}/>
 <Title icon={Swords}>依弱點找武器</Title><div className="bookChoice">{m.weak.map(x=>{
  const usable=all.some(i=>i.type===t&&i.ele===x)
  return <a key={x} href={arsenal(usable?t:null,x)}>{x}屬性{usable?t:'武器'}</a>
 })}</div></>}
 {loot&&<><div className="bookTitle"><h2><Pickaxe size={19}/>可獲得素材</h2>{!m.small&&<label className="bookFilter"><select aria-label="魔物強度" value={level} onChange={e=>{setLevel(+e.target.value);replaceFilters({stars:e.target.value})}}>{Array.from({length:11-m.min},(_,n)=>m.min+n).map(n=><option key={n} value={n}>{n===10?'全部星級':'★'+n+' 可取得'}</option>)}</select><ChevronDown size={16}/></label>}</div>
 {!!made.length&&<button className="runSkip" onClick={e=>e.currentTarget.closest('article').querySelector('.craftHere').scrollIntoView()}>查看可製作的 {made.length} 件裝備 ↓</button>}
 {target&&m.mats.some(r=>r[0]===target)&&!drop.some(r=>r[0]===target)&&<button className="runSkip" onClick={()=>{setLevel(10);replaceFilters({stars:null})}}>{target}超出所選星級，查看全部星級</button>}
 <div className="dropsGrid">{drop.map(([n,r,g,rift])=><a className={target===n?'selectedDrop':undefined} href={url({material:n})} key={n}><MatIcon name={n}/><span><strong>{n}</strong><small>{m.small?'小型魔物素材':(rift?'次元突變 · ':'')+'稀有度 '+r+' · ★'+Math.max(m.min,g)+' 起'}</small><Bonus m={m} name={n}/></span></a>)}</div>
 <p className="sourceNote">點素材查其他來源。{!m.small&&'星級為最低取得門檻，掉落與部位破壞報酬依實際狩獵結果。'}{m.mats.some(r=>r[3])?'標示次元突變的素材限對應個體。':''}</p>
 {!!made.length&&<><div className="craftHere"/><Title icon={Shield}>可製作裝備</Title>
 <Choices label="可製作裝備" list={[[ 'all','全部 '+made.length],['arms','武器 '+made.filter(i=>!i.slot).length],['armor','防具 '+made.filter(i=>i.slot).length]]} selected={part} choose={v=>{change(v);replaceFilters({craft:v})}}/>
 <GearRows {...{open,Art}} list={shown}/></>}
 {m.small&&<><Title icon={Shield} href={url({library:1,mat:m.mats[0][0]})} link={"全部 "+canUse.length+" 件"}>用到此素材的裝備</Title><GearRows {...{open,Art}} list={canUse.slice(0,6)}/><p className="sourceNote">含生產與強化用量，列出其中六件。</p></>}
 </>}
 <button className="toTarget" onClick={()=>window.scrollTo(0,0)}>↑ 回到{m.name} · 切換武器</button>
 <div className="bookSources"><a href={m.url} target="_blank" rel="noreferrer">{m.small?'社群圖鑑 · GameWith':'官方魔物圖鑑'}</a>{m.extra&&<a href={m.extra} target="_blank" rel="noreferrer">火山目擊紀錄</a>}<a href="?monsters=1">全部魔物</a></div>
 </article>
}
function BuildRoute({type}){
 return builds.some(s=>s.type===type)?<a href={url({builds:1,type})}>找配裝</a>:<a href={url({monsters:1,runs:'gear',type})}>實戰配裝</a>
}
function TypeCard({j,Art}){
 const n=types[j]
 return <article className="weaponRoute"><a className="typeCard" href={weapon(n)}><span><Art i={weapons[j]}/></span><div><strong>{n}操作</strong><small>{manual[n].core}</small></div></a>
 <div><a href={arsenal(n)}>武器庫 · {all.filter(i=>i.type===n).length}</a><BuildRoute type={n}/><a href={url({monsters:1,runs:'full',type:n})}>實戰</a></div></article>
}
function WeaponIndex({Art}){
 return <><Title icon={Swords} href={arsenal()} link="開啟武器庫">武器操作</Title>
 <p className="sourceNote">選擇武器，查基本手勢、開場順序、反擊和配裝紀錄。</p>
 <div className="weaponShelf">{types.map((n,j)=><TypeCard key={n} {...{j,Art}}/>)}</div></>
}
function Bugs({open,Art}){
 const [family,choose]=useState(''),[trait,filter]=useState('')
 const rows=all.filter(i=>i.type==='操蟲棍').map(i=>[i,Object.fromEntries(i.spec||[])]).filter(([i,x])=>(!family||x['獵蟲類型']===family)&&(!trait||x['性能類型']===trait))
 const notes={'飛翔型':'找能讓獵蟲貫穿身體的角度。起跳後沿著魔物的長邊突進，別只擦過翼尖。','共鬥型':'站穩後用地面連段讓獵蟲一起攻擊。弱點離開範圍時先移位，再開始下一段。','粉塵型':'強化後靠粉塵攻擊。確認獵蟲加成，再選擇能持續出手的位置。'}
 return <><Title icon={Target}>獵蟲怎麼選</Title>
 <div className="bookBlock"><h3>強化後的攻擊方式</h3><Choices label="獵蟲類型" selected={family} choose={choose} list={['',...Object.keys(notes)].map(n=>[n,n||'全部'])}/>
 {Object.entries(notes).filter(([n])=>!family||family===n).map(([n,s])=><p className="kinNote" key={n}><b>{n}</b>{s}</p>)}
 <h3>性能與計量表上限</h3><Choices label="性能類型" selected={trait} choose={filter} list={['','迅速','耐力','力量'].map(n=>[n,n||'全部'])}/>
 <div className="bugTable">{[['性能','萃取液','耐力','特點'],['迅速',6,3,'強化較快'],['耐力',8,5,'續戰較久'],['力量',8,3,'攻擊較高']].map(([k,a,b,c])=><div className={trait===k?'emph':''} key={k}><b>{k}</b><span>{a}</span><span>{b}</span><span>{c}</span></div>)}</div>
 <details key={family+trait}><summary>符合條件的操蟲棍 · {rows.length} 把</summary><div className="fieldGear">{rows.map(([i,x])=><button key={i.id} onClick={()=>open(i)}><span><Art i={i}/></span><div><strong>{gearTitle(i)}</strong><small>{[x['獵蟲'],x['獵蟲類型'],x['性能類型'],x['獵蟲加成']].filter(Boolean).join(' · ')}</small></div></button>)}</div>{!rows.length&&<p>尚未收錄此組合。請切換獵蟲類型或性能。</p>}</details></div></>
}
function Lesson({n,open,Art}){
 const g=manual[n],idx=types.indexOf(n),bug=n==='操蟲棍'
 const loadouts=builds.filter(s=>s.type===n)
 const list=all.filter(i=>i.type===n)
 return <article className="lesson">
 <div className="bookMeta"><a className="crumb" href="?weapon=all">全部武器</a><label className="bookFilter"><select aria-label="切換武器" value={n} onChange={e=>location.assign(weapon(e.target.value))}>{types.map(v=><option key={v}>{v}</option>)}</select><ChevronDown size={16}/></label></div>
 <div className="lessonIntro"><div><small>基本風格 · 操作與實戰</small><h2>{n}</h2><p>{g.core}</p></div><Art i={weapons[idx]}/></div>
 <div className="bookChoice"><a href={url({monsters:1,runs:'full',type:n})}>看實戰</a><BuildRoute type={n}/><a href={arsenal(n)}>查強化素材</a></div>
 <Title icon={Target}>開場怎麼打</Title><p className="bookBlock">{g.opening}</p>
 <Title icon={Swords}>基本操作</Title><ol className="inputs">{g.action.map(v=><li key={v}>{v}</li>)}</ol>
 <Title icon={Eye}>抓準出手時機</Title><div className="twoTips"><section><h3>出現破綻時</h3><p>{g.punish}</p></section><section><h3>容易失手的地方</h3><p>{g.risk}</p></section></div>
 {bug&&<Bugs {...{open,Art}}/>}
 <Title icon={Shield} href={arsenal(n)} link={'全部 '+list.length+' 把'}>選擇武器屬性</Title>
 <div className="bookChoice">{['無屬性',...el].filter(x=>list.some(i=>i.ele===x)).map(x=><a key={x} href={arsenal(n,x)}>{x} · {list.filter(i=>i.ele===x).length}</a>)}</div>
 {!!loadouts.length&&<><Title icon={Layers3} href={url({builds:1,type:n})} link="全部配裝">配裝與打法紀錄</Title><BuildList list={loadouts} Art={Art}/></>}
 <p className="sourceNote">操作依據 <a target="_blank" rel="noreferrer" href={g.url}>官方{n}說明</a>。出手時機為實戰分析，變更風格後請對照該風格的操作說明。</p></article>
}
export default function FieldBook({tab,...props}){
 let m=byName[params.get('monster')],n=params.get('weapon')
 if(tab===11)return params.has('material')?<SupplyDetail name={params.get('material')} {...props}/>:<Supplies {...props}/>
 if(tab===10)return <Builds {...props}/>
 if(tab===7&&params.has('runs'))return <RunIndex {...props}/>
 if(tab===7&&!params.has('material')&&!m)return <List {...props}/>
 if(tab===7)return <Hunt m={m} {...props}/>
 if(tab===8)return Object.hasOwn(manual,n)?<Lesson n={n} {...props}/>:<WeaponIndex {...props}/>
 return <Home {...props}/>
}
