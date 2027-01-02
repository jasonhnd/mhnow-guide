import React,{useState} from 'react'
import {Crosshair,ChevronDown,ChevronUp,ExternalLink,Lightbulb} from 'lucide-react'
import './tactics.css'
const official='https://monsterhunternow.com/zh/'

function Situation({plan}){
 const [selected,pick]=useState(plan.selected??0)
 return <div className="tacticCase">
  <h4>{plan.question}</h4>
  <div className="caseOptions" role="group" aria-label={plan.question}>{plan.choices.map(([name],i)=>
   <button key={name} aria-pressed={i===selected} onClick={()=>pick(i)}>{name}</button>)}</div>
  <p aria-live="polite">{plan.choices[selected][1]}</p>
  <h4><Lightbulb size={18}/>打完看什麼</h4><p>{plan.check}</p>
 </div>
}
export default function Playbook({kind,plan}){
 const id=React.useId()
 const [mode,setMode]=useState(0)
 const [expanded,expand]=useState(false)
 function toggle(event){
  const heading=event.currentTarget
  expand(!expanded)
  if(!expanded&&matchMedia('(max-width: 720px)').matches){
   requestAnimationFrame(()=>heading.scrollIntoView({block:'start'}))
  }
 }
 return <section className={'tactics tactics-'+kind} aria-label="配裝打法分析">
  <button className="tacticHead" aria-expanded={expanded} aria-controls={id} onClick={toggle}>
   <span><small><Crosshair size={16}/>{plan.label||"配裝解析 · 實戰建議"} · {expanded?'收合':'展開打法'}</small><strong>{plan.focus}</strong></span>
   {expanded?<ChevronUp size={20}/>:<ChevronDown size={20}/>}
  </button>
  <div id={id} className="playbook" hidden={!expanded}>
   <p>{plan.idea}</p><p className="tacticLimit">{plan.limit}</p>
   <div className="tacticMenu" role="group" aria-label="分析內容">
    {['實戰順序','技能配合','出手判斷'].map((name,i)=><button key={name} aria-pressed={mode===i} onClick={()=>setMode(i)}>{name}</button>)}
   </div>
   <div hidden={mode!==0}>
    {plan.insect&&<div className="kinsectLine">{plan.insect}</div>}
    <ol>{plan.steps.map(([title,body],i)=><li key={title}><span aria-hidden="true">{i+1}</span><div><h4>{title}</h4><p>{body}</p></div></li>)}</ol>
   </div>
   <div className="synergy" hidden={mode!==1}>{plan.synergy.map(([title,body])=><div key={title}><h4>{title}</h4><p>{body}</p></div>)}
   </div>
   <div hidden={mode!==2}><Situation plan={plan}/></div>
   <details className="tacticSources">
    <summary>官方機制與圖鑑依據</summary>
    <p>技能和操作以官方說明為準。上方順序是依機制整理的建議，實際最高傷害會隨魔物、部位與破綻長短而變。</p>
    <div className="links">{plan.sources.map(([name,path])=><a key={path} href={path.startsWith('https:')?path:official+'skills/'+path} target="_blank" rel="noopener noreferrer">{name}<ExternalLink size={13}/></a>)}</div>
   </details>
  </div>
 </section>
}
