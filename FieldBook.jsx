import {CoverageLink} from './Coverage.jsx'
import React,{useState} from 'react'
import {Search,BookOpen,Swords,Layers3,Compass,Shield,MapPin,Star,Target,Pickaxe,Eye,ChevronDown,LibraryBig,PawPrint,ScrollText,Bookmark,ShieldCheck} from 'lucide-react'
import monsters from './monsters.json'
import manual from './manual.json'
import db from './gear.json'
import {MatIcon} from './Material.jsx'
import './field.css'
import {RunIndex,RunBanner} from './Runs.jsx'
import Matchup,{initial} from './Matchup.jsx'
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
const materialIndex=Object.create(null)
for(const m of monsters)for(const [n] of m.mats)(materialIndex[n]??=[]).push(m)
const owners=Object.fromEntries(large.flatMap(m=>m.gear.map(id=>[id,m])))
const lookup=(s,norm)=>str=>s.trim().split(/\s+/).every(t=>norm(str).includes(norm(t)))
const gearTitle=i=>i.key==='winter-25'?'禮物包裝弓':i.name
function Icon({m}){return <img className="fieldIcon" src={art(m)} alt="" width="60" height="60"/>}
function Title({icon:I,children,href,link}){return <div className="bookTitle"><h2><I size={20}/>{children}</h2>{href&&<a href={href}>{link}</a>}</div>}
function SearchBox({q,set,placeholder}){return <label className="bookSearch"><Search size={21}/><input value={q} onChange={e=>set(e.target.value)} aria-label={placeholder} type="search" placeholder={placeholder}/></label>}
function Choices({label,list,selected,choose}){return <div role="group" aria-label={label} className="bookChoice">{list.map(([k,v])=><button key={k} aria-pressed={k===selected} onClick={()=>choose(k)}>{v}</button>)}</div>}
function Filter({label,value,options,set}){return <label className="bookFilter"><select aria-label={label} value={value} onChange={e=>set(e.target.value)}><option value="">{label}</option>{options.map(n=><option key={n}>{n}</option>)}</select><ChevronDown size={15}/></label>}
function Weak({m}){return <span className="weakLine">{m.small?m.mats[0][0]:m.weak.map(x=><b key={x} className={'weak'+x}>{x}</b>)}</span>}
function Deck({list}){return <div className="beastDeck">{list.map(m=><a className="beastMini" key={m.id} href={beast(m)}><Icon m={m}/><span><strong>{m.name}</strong><small>{m.species} · {m.area.join('、')||'特殊狩獵'}</small><Weak m={m}/></span></a>)}</div>}
function GearRows({list,open,Art}){return <div className="fieldGear">{list.map(i=><button key={i.id} onClick={()=>open(i)}><span><Art i={i}/></span><div><strong>{gearTitle(i)}</strong><small>{i.type} · {i.slot?i.series:i.ele} · G{i.start} 起</small></div></button>)}</div>}
export function GearRefs({i}){
 const m=owners[i.id]
 return <div className="gearRefs">{m&&<a href={beast(m)}><Icon m={m}/>{m.name}攻略</a>}{!i.slot&&manual[i.type]&&<a href={weapon(i.type)}><BookOpen size={17}/>{i.type}操作</a>}</div>
}
function ReadLinks({list}){return <div className="readList">{list.map(([href,title,tag])=><a href={href} key={href}><span>{title}</span><small>{tag}</small></a>)}</div>}
function Entries({norm,open,Art,q}){
 const hit=lookup(q,norm)
 const targets=monsters.filter(m=>hit(m.name+' '+m.species+' '+m.area.join(' ')+' '+m.weak.join(' ')))
 const paths=types.filter(n=>hit(n+' '+manual[n].core+' '+manual[n].action.join(' ')))
 const drops=Object.keys(materialIndex).filter(hit)
 const eq=all.filter(i=>hit([i.name,i.end,i.base,i.type,i.series,i.sk,i.skills?.map(s=>s[1]).join(' ')].filter(Boolean).join(' ')))
 return <div className="foundBook">
 {!!paths.length&&<><Title icon={Swords}>武器操作</Title><div className="bookChoice">{paths.map(n=><a href={weapon(n)} key={n}>{n}</a>)}</div></>}
 {!!targets.length&&<><Title icon={PawPrint} href={hunt({find:q})} link={'全部 '+targets.length}>魔物</Title><Deck list={targets.slice(0,6)}/></>}
 {!!drops.length&&<><Title icon={Pickaxe} href={hunt({find:q})} link="查素材來源">狩獵素材</Title><div className="dropLinks">{drops.slice(0,8).map(n=><a key={n} href={url({material:n})}><MatIcon name={n}/>{n}</a>)}</div></>}
 {!!eq.length&&<><Title icon={Shield} href={url({library:1,q})} link="搜尋裝備圖鑑">相關裝備</Title><GearRows {...{open,Art}} list={eq.slice(0,8)}/></>}
 {!targets.length&&!paths.length&&!drops.length&&!eq.length&&<p className="bookEmpty">沒有相符結果，試試較短的名稱或技能關鍵字。</p>}
 </div>
}
const focus=['violetmizutsune','daimyohermitaur','acidicglavenus'].map(k=>byName[k])
function Home(props){
 const [q,set]=useState('')
 const paths=[['?monsters=1',PawPrint,'魔物圖鑑',large.length+' 大型 · '+(monsters.length-large.length)+' 小型'],['?weapon=all',Swords,'武器操作','14 類實戰教學'],['?library=1',Shield,'裝備圖鑑','828 武器 · 400 防具'],['?kit=1',Layers3,'配裝手冊','官網範例與體驗裝']]
 return <div className="bookHome">
 <SearchBox {...{q,set}} placeholder="搜尋魔物、武器、技能或狩獵素材"/>
 {q.trim()?<Entries {...props} q={q}/>:<>
 <div className="frontSpread">
 <a className="coverStory" href={beast(focus[0])} style={{backgroundImage:'url('+cover(focus[0])+')'}}><div><small>季度 12　／　狩獵焦點</small><h2>焰狐龍</h2><p>躲過追蹤泡泡，瞄準白焰解除攻勢</p><span>閱讀討伐攻略</span></div></a>
 <div className="gateGrid">{paths.map(([href,I,n,s])=><a href={href} key={n}><I/><div><strong>{n}</strong><small>{s}</small></div></a>)}</div></div>
 <RunBanner/><CoverageLink mode="pairs"/>
 <Title icon={Target} href="?monsters=1" link="查看全部魔物">選擇狩獵目標</Title>
 <div className="spotGrid">{['acidicglavenus','daimyohermitaur','amatsu','espinas','zinogre','rathalos'].map(k=>{const m=byName[k];return <a key={k} href={beast(m)}><img src={cover(m)} alt=""/><span><strong>{m.name}</strong><Weak m={m}/></span></a>})}</div>
 <div className="chapterPair"><div><Title icon={Compass} href="?guide=hunt" link="狩獵指南">實戰課題</Title>
 <ReadLinks list={[[weapon('操蟲棍'),'操蟲棍如何維持強化？','獵蟲耐力與回收'],['?guide=time','75 秒裡能打多久？','輸出時間試算'],['?guide=crit','弱點和會心怎麼搭配？','傷害試算']]}/></div>
 <div><Title icon={ScrollText} href="?archive=1" link="活動紀錄">素材與配裝</Title>
 <ReadLinks list={[[url({material:'龍玉碎片'}),'哪些魔物會掉龍玉碎片？','查看星級'],[url({library:1,mode:'活動減免紀錄'}),'活動裝備強化用量','7 件紀錄'],['?winter=rush','冬日祭三把武器','6 種風格']]}/></div></div>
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
 return <><Title icon={PawPrint}>魔物圖鑑</Title>
 <div className="bookBlock">
 <RunBanner/><CoverageLink mode="pairs"/>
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
function Mark({m,saved,star}){return <button className="bookStar" aria-label={'收藏'+m.name} aria-pressed={saved.includes(m.id)} onClick={()=>star(m.id)}><Star size={19} fill={saved.includes(m.id)?'currentColor':'none'}/></button>}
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
function FindMaterial({name}){
 const list=materialIndex[name]||[]
 return <><a className="crumb" href="?monsters=1">魔物圖鑑</a>
 <div className="matHead"><MatIcon name={name}/><div><h2>{name}</h2><small>可獲得此素材的魔物 · {list.length}</small></div></div>
 <p className="sourceNote">星級表示可出現該素材的最低魔物強度，不保證每次掉落。部位追加表示破壞該部位時有機會額外取得，依 <a href="https://mhn.quest/" target="_blank" rel="noreferrer">MHN Quest</a> 社群紀錄整理。</p>
 <div className="beastDeck">{list.map(m=>{const r=m.mats.find(d=>d[0]===name);return <a key={m.id} className="beastMini" href={beast(m)}><Icon m={m}/><span><strong>{m.name}</strong><small>{m.area.join('、')||'特殊狩獵'}</small><b className="hitMat">{m.small?'小型魔物':(r[3]?'次元突變 · ':'')+'★'+Math.max(m.min,r[2])+' 起'}</b><Bonus m={m} name={name}/></span></a>})}</div></>
}
function Hunt({m,open,Art}){
 const [level,setLevel]=useState(10),[part,change]=useState('all'),[saved,star]=useMarks()
 const [t,select]=useState(()=>initial(m)),[mode,setMode]=useState(()=>damage(t))
 function changeType(value){select(value);setMode(damage(value))}
 const made=m.gear.map(id=>gear[id])
 const shown=made.filter(i=>part==='all'||(part==='armor')===!!i.slot)
 const drop=m.mats.filter(r=>r[2]<=level)
 const canUse=m.small?all.filter(i=>db.recipes[i.recipe]?.some(r=>r[m.mats[0][0]])):[]
 return <article className="huntPage">
 <div className="bookMeta"><a className="crumb" href="?monsters=1">魔物圖鑑</a><Mark {...{m,saved,star}}/></div>
 <div className={'huntHead'+(m.small?' little':'')}>
 {!m.small&&<img className="huntPhoto" src={cover(m)} alt={m.name}/>}
 <div className="huntMain"><div className="huntID"><Icon m={m}/><div><small>{m.small?'小型魔物':m.species+'　·　★'+m.min+' 起'}</small><h2>{m.name}</h2></div></div>
 <div className="bookFacts"><span>出現區域</span><b>{m.area.join('、')||'特殊狩獵'}</b>
 {!m.small&&<><span>攻擊屬性</span><b>{m.attack.join('、')||'無'}</b><span>弱點屬性</span><Weak m={m}/></>}</div>
 </div></div>
 <Matchup {...{m,t,open,Art,owners}} select={changeType}/>
 {!m.small&&<><Title icon={Target}>討伐要點</Title>
 <div className="twoTips">{m.tips.map((text,j)=><section key={j}>{!m.small&&<h3>{j?'抓反擊時機':'辨認招式'}</h3>}<p>{text}</p></section>)}</div></>}
 {!m.small&&<><Title icon={ShieldCheck}>可破壞部位</Title>
 <div className="partsLine">{m.parts.map(([v,c],idx)=><span key={idx}>{v}{c&&<b>{c}</b>}</span>)}{!m.parts.length&&<small>官方圖鑑尚未列出部位。</small>}</div>
 {m.partSource&&<p className="sourceNote">部位依 {m.partSource} 社群紀錄整理。</p>}<Zones {...{m,mode,setMode}}/>
 <Title icon={Swords}>依弱點找武器</Title><div className="bookChoice">{m.weak.map(x=><a key={x} href={arsenal(null,x)}>{x}屬性武器</a>)}</div></>}
 <div className="bookTitle"><h2><Pickaxe size={19}/>可獲得素材</h2>{!m.small&&<label className="bookFilter"><select aria-label="魔物強度" value={level} onChange={e=>setLevel(+e.target.value)}>{Array.from({length:11-m.min},(_,n)=>m.min+n).map(n=><option key={n} value={n}>{n===10?'全部星級':'★'+n+' 可取得'}</option>)}</select><ChevronDown size={16}/></label>}</div>
 <div className="dropsGrid">{drop.map(([n,r,g,rift])=><a href={url({material:n})} key={n}><MatIcon name={n}/><span><strong>{n}</strong><small>{m.small?'小型魔物素材':(rift?'次元突變 · ':'')+'稀有度 '+r+' · ★'+Math.max(m.min,g)+' 起'}</small><Bonus m={m} name={n}/></span></a>)}</div>
 <p className="sourceNote">點素材查其他來源。{!m.small&&'星級為最低取得門檻，掉落與部位破壞報酬依實際狩獵結果。'}{m.mats.some(r=>r[3])?'標示次元突變的素材限對應個體。':''}</p>
 {!!made.length&&<><Title icon={Shield}>可製作裝備</Title>
 <Choices label="可製作裝備" list={[[ 'all','全部 '+made.length],['arms','武器 '+made.filter(i=>!i.slot).length],['armor','防具 '+made.filter(i=>i.slot).length]]} selected={part} choose={change}/>
 <GearRows {...{open,Art}} list={shown}/></>}
 {m.small&&<><Title icon={Shield}>用到此素材的裝備</Title><GearRows {...{open,Art}} list={canUse.slice(0,6)}/><p className="sourceNote">含生產與強化用量，列出其中六件。</p></>}
 <div className="bookSources"><a href={m.url} target="_blank" rel="noreferrer">{m.small?'社群圖鑑 · GameWith':'官方魔物圖鑑'}</a>{m.extra&&<a href={m.extra} target="_blank" rel="noreferrer">火山目擊紀錄</a>}<a href="?monsters=1">全部魔物</a></div>
 </article>
}
function TypeCard({j,Art}){
 const n=types[j]
 return <a className="typeCard" href={weapon(n)}><span><Art i={weapons[j]}/></span><div><strong>{n}</strong><small>{manual[n].core}</small></div></a>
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
 const loadouts=db.sets.flatMap((s,j)=>s.type===n?[[url({kit:j+1}),s.items[0],'官網範例']]:[])
 db.records.forEach(([_,names],j)=>{if(db.items[names[0]].type===n)loadouts.push([url({record:j+1}),names[0],'玩家轉錄'])})
 if(bug)loadouts.push(['?ig=water','嵐龍 · 水','體驗紀錄'],['?ig=ice','三週年 · 冰牙龍','體驗紀錄'],['?ig=fire','棘龍 · 火','部分紀錄'])
 const win={'單手劍':['drill','雪鏟'],'雙劍':['spiral','花環雙劍'],'弓':['bow','禮物包裝弓']}[n]
 if(win)loadouts.push(['?winter='+win[0],win[1],'冬日祭風格'])
 const list=all.filter(i=>i.type===n)
 return <article className="lesson">
 <div className="bookMeta"><a className="crumb" href="?weapon=all">全部武器</a><label className="bookFilter"><select aria-label="切換武器" value={n} onChange={e=>location.assign(weapon(e.target.value))}>{types.map(v=><option key={v}>{v}</option>)}</select><ChevronDown size={16}/></label></div>
 <div className="lessonIntro"><div><small>基本風格 · 操作與實戰</small><h2>{n}</h2><p>{g.core}</p></div><Art i={weapons[idx]}/></div>
 <Title icon={Target}>開場怎麼打</Title><p className="bookBlock">{g.opening}</p>
 <Title icon={Swords}>基本操作</Title><ol className="inputs">{g.action.map(v=><li key={v}>{v}</li>)}</ol>
 <Title icon={Eye}>抓準出手時機</Title><div className="twoTips"><section><h3>出現破綻時</h3><p>{g.punish}</p></section><section><h3>容易失手的地方</h3><p>{g.risk}</p></section></div>
 {bug&&<Bugs {...{open,Art}}/>}
 <Title icon={Shield} href={arsenal(n)} link={'全部 '+list.length+' 把'}>選擇武器屬性</Title>
 <div className="bookChoice">{['無屬性',...el].filter(x=>list.some(i=>i.ele===x)).map(x=><a key={x} href={arsenal(n,x)}>{x} · {list.filter(i=>i.ele===x).length}</a>)}</div>
 {!!loadouts.length&&<><Title icon={Layers3}>配裝與打法紀錄</Title><ReadLinks list={loadouts}/></>}
 <p className="sourceNote">操作依據 <a target="_blank" rel="noreferrer" href={g.url}>官方{n}說明</a>。出手時機為實戰分析，變更風格後請對照該風格的操作說明。</p></article>
}
export default function FieldBook({tab,...props}){
 let m=byName[params.get('monster')],n=params.get('weapon')
 if(tab===7&&params.has('runs'))return <RunIndex {...props}/>
 if(tab===7&&!params.has('material')&&!m)return <List {...props}/>
 if(tab===7&&params.has('material'))return <FindMaterial name={params.get('material')}/>
 if(tab===7)return <Hunt m={m} {...props}/>
 if(tab===8)return Object.hasOwn(manual,n)?<Lesson n={n} {...props}/>:<WeaponIndex {...props}/>
 return <Home {...props}/>
}
