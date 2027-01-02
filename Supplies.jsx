import React,{useState} from 'react'
import {ArrowLeft,ChevronRight,MapPin,Pickaxe,Search,Shield,Swords} from 'lucide-react'
import icons from './materialIcons.json'
import {MatIcon} from './Material.jsx'
import {relations,materials} from './catalog.js'
import {gatheringURL,gearName,materialLink,materialName,readTrial,usageText} from './connections.mjs'
import {replaceFilters} from './player.mjs'
import {preference} from './Player.jsx'

const query=new URLSearchParams(location.search)
const link=p=>'?'+new URLSearchParams(p)
const all=[...materials.values()]
const categories=['','魔物','採集','精鍊','活動與其他']
const sample=['龍玉碎片','鐵礦石','上龍骨','武器精鍊素材']
const places=m=>m.places.join('、')||m.hunts.slice(0,2).map(h=>h.name).join('、')+(m.hunts.length>2?'等 '+m.hunts.length+' 種':'')||m.category
const step=(i,n)=>n<0?'未生產':'G'+(i.start+Math.floor(n/5))+' Lv'+(n%5+1)
export function Supplies({norm}){
 const [q,set]=useState(query.get('q')||'')
 const [group,choose]=useState(categories.includes(query.get('group'))?query.get('group'):'')
 const [limit,more]=useState(32)
 const words=q.trim().split(/\s+/).map(norm)
 const results=all.filter(m=>(!group||m.category===group)&&words.every(w=>norm(m.keywords).includes(w)))
 return <>
 <div className="bookTitle"><h2><Pickaxe size={19}/>素材圖鑑</h2><a href="?library=1">查裝備</a></div>
 <label className="bookSearch"><Search size={19}/><input type="search" placeholder="搜尋素材、魔物或採集點" aria-label="搜尋素材" value={q} onChange={e=>{set(e.target.value);more(32);replaceFilters({q:e.target.value})}}/></label>
 <div className="bookChoice supplyChoices">{categories.map(g=><button key={g} aria-pressed={group===g} onClick={()=>{choose(g);more(32);replaceFilters({group:g})}}>{g||'全部'}</button>)}</div>
 {!q&&!group&&<div className="sampleMats">{sample.map(n=><a key={n} href={materialLink(n)}><MatIcon name={n}/>{n}</a>)}</div>}
 <div className="bookMeta"><strong>{results.length} 種素材</strong>{(group||q)&&<button onClick={()=>{set('');choose('');more(32);replaceFilters({q:null,group:null})}}>清除篩選</button>}</div>
 {!results.length&&<p className="bookEmpty">找不到素材。試試只輸入魔物名稱，或清除上方分類。</p>}
 <div className="dropsGrid">{results.slice(0,limit).map(m=><a key={m.name} href={materialLink(m.name)}><MatIcon name={m.name}/><span><strong>{m.name}</strong><small>{places(m)}</small></span><ChevronRight size={15}/></a>)}</div>
 {limit<results.length&&<button className="loadMore" onClick={()=>more(limit+32)}>顯示更多 · 還有 {results.length-limit} 種</button>}
 </>
}
function ReturnTrial({m}){
 const id=query.get('via'),i=relations.get(id)?.i
 if(!i||!m.usage.has(id))return null
 const trial=readTrial(query,i,true)
 const previous=document.referrer&&new URL(document.referrer)
 function resume(e){
  if(previous&&previous.origin===location.origin&&previous.searchParams.get('item')===id&&history.length>1&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault()
   history.back()
  }
 }
 return <a className="resumeTrial" href={link({item:id,...trial&&{from:trial.from,to:trial.to}})} onClick={resume}>
 <ArrowLeft size={18}/><span>返回{gearName(i)}試算
 {trial&&<small>{step(i,trial.from)} → {step(i,trial.to)}</small>}</span></a>
}
function Source({m,norm}){
 const [filter,find]=useState('')
 if(m.hunts.length){
  const highlight=m.hunts.filter(h=>h.zones?.some(z=>z[5].includes(m.name)))
  const ordered=[...highlight,...m.hunts.filter(h=>!highlight.includes(h))]
  const matching=ordered.filter(h=>norm([h.name,...h.area].join(' ')).includes(norm(filter.trim())))
  return <>
   <div className="bookTitle"><h2><MapPin size={18}/>討伐來源 · {matching.length} 種</h2></div>
   {ordered.length>6&&<label className="bookSearch"><Search size={18}/><input type="search" placeholder="篩選魔物或棲息地" aria-label="篩選討伐來源" value={filter} onChange={e=>find(e.target.value)}/></label>}
   {!matching.length&&<button className="clearSearch" onClick={()=>find('')}>沒有符合的魔物，查看全部來源</button>}
   <div className="beastDeck">{matching.map(h=>{
    const [, ,min,rift]=h.mats.find(a=>a[0]===m.name)
    const parts=[...new Set(h.zones?.filter(z=>z[5].includes(m.name)).map(z=>z[0]))]
    return <article className="huntSource" key={h.id}>
     <a href={link({monster:h.id,view:'loot',drop:m.name})}><img src={'/beasts/'+h.id+'.png'} alt="" width="52" height="52" loading="lazy"/>
     <span><strong>{h.name}</strong><b>{h.small?'小型魔物':(rift?'次元突變 · ':'')+'★'+Math.max(h.min,min)+' 起'}</b>
     <small>{h.area.join('、')||'特殊狩獵'}</small>
     {!!parts.length&&<small className="hitMat">部位追加 · {parts.join('、')}</small>}</span><ChevronRight size={16}/></a>
     <div><a href={link({monster:h.id})}>看打法</a>{!h.small&&<a href={link({monster:h.id,view:'parts'})}>查部位</a>}<a href={link({monster:h.id,view:'loot',drop:m.name})}>查掉落</a></div>
    </article>
   })}</div>
   <p className="sourceNote">星級是最低門檻，破壞指定部位有機會額外取得。資料參考 <a href="https://mhn.quest/" target="_blank" rel="noreferrer">MHN Quest</a>。</p>
  </>
 }
 if(m.places.length)return <section className="bookBlock"><h3>大型採集點</h3>
 {m.places.map(place=><div key={place} className="placeLine"><MapPin size={18}/>{place}</div>)}
 {m.name==='火炎草'&&<p>採集說明使用「火藥草」，配方使用「火炎草」。</p>}
 <a target="_blank" rel="noreferrer" href={gatheringURL}>官方採集說明 ↗</a></section>
 const example=[...m.usage.values()].find(x=>x.i.limited&&x.i.url)?.i
 return <section className="bookBlock"><h3>{m.category==='精鍊'?'任務報酬':'限定素材'}</h3>
 {m.category==='精鍊'?<><p>可查看任務報酬中的精鍊素材。活動有期限，請以目前遊戲內任務為準。</p><a href="https://monsterhunternow.com/zh/news/season11final" target="_blank" rel="noreferrer">過往任務範例 ↗</a></>:<>
 <p>下方列出曾使用這項素材的裝備。尚未確認目前是否能取得，請核對活動期間。</p>
 {example&&<a href={example.url} target="_blank" rel="noreferrer">相關裝備公告 ↗</a>}</>}
 </section>
}
export function SupplyDetail({name,open,Art,norm}){
 const m=materials.get(materialName(name)),fav=preference()
 const [kind,change]=useState('')
 if(!m)return <div className="bookEmpty">尚未收錄這項素材。<a href="?materials=1">搜尋全部素材</a></div>
 const usage=[...m.usage.values()]
 const list=usage.filter(o=>!kind||(kind==='防具'?o.i.slot:kind==='武器'?!o.i.slot:o.i.type===kind))
 list.sort((a,b)=>Number(b.i.type===fav)-Number(a.i.type===fav))
 const label=kind&&kind!=='武器'&&kind!=='防具'?kind:''
 const route=link({library:1,mat:m.name,...kind&&{cat:kind==='防具'?2:1},...label&&{kind:label}})
 const kinds=['','武器','防具']
 if(fav&&usage.some(o=>o.i.type===fav))kinds.push(fav)
 const available=k=>!k||usage.some(o=>k==='武器'?!o.i.slot:o.i.type===k)
 const uses=<div className="usageList">
 <div className="bookTitle"><h2><Shield size={18}/>用在哪裡 · {list.length} 件</h2>{!!list.length&&<a href={route}>圖鑑篩選 ›</a>}</div>
 {m.usage.size?<><div className="bookChoice">{kinds.map(k=><button key={k} disabled={!available(k)} aria-pressed={k===kind} onClick={()=>change(k)}>{k||'全部'}</button>)}</div>
 <p className="sourceNote">顯示最早可查到的單級用量或活動合計。點裝備試算其他階級。</p>
 {!list.length&&<button className="clearSearch" onClick={()=>change('')}>此分類沒有紀錄，查看全部用途</button>}
 <div className="fieldGear">{list.slice(0,6).map(o=><button key={o.i.id} onClick={()=>open(o.i)}><span><Art i={o.i}/></span><div><strong>{gearName(o.i)}</strong><small>{o.i.type} · {usageText(o)}</small></div></button>)}</div>
 {list.length>6&&<a className="allUses" href={route}>查看全部 {list.length} 件裝備 <ChevronRight size={18}/></a>}</>:<p className="sourceNote">目前收錄的裝備配方沒有這項素材的用量。可從討伐來源查看同系列裝備。</p>}</div>
 return <article className="supplyDetail">
 <div className="bookMeta"><a href="?materials=1">‹ 素材圖鑑</a>{m.usage.size>0&&<a href={link({library:1,mat:m.name})}><Swords size={16}/>用途 · {m.usage.size} 件</a>}</div>
 <ReturnTrial m={m}/>
 <div className="matHead"><MatIcon name={m.name}/><h2>{m.name}</h2></div>
 {!icons[m.name]?.[0]&&<p className="sourceNote">這項素材的遊戲圖示待核對，請以名稱比對。</p>}
 {m.hunts.length>3&&<button className="runSkip" onClick={e=>e.currentTarget.parentElement.querySelector('.usageList').scrollIntoView()}>跳到裝備用途 ↓</button>}
 <Source m={m} norm={norm}/>{uses}
 </article>
}
