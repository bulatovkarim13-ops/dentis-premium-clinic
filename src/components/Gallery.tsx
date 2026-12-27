import {useEffect, useRef, useState, type CSSProperties} from 'react'
import { Maximize, Plus, X } from 'lucide-react'
import { photo } from '../data/clinic'
import { rooms, technology } from '../data/media'
import { Dialog, Pager } from './ui'

export default function Gallery({tour=false,home=false}:{tour?:boolean;home?:boolean}){
  const list=tour?rooms:technology
  const [index,show]=useState(0)
  const [active,focus]=useState(-1)
  const [full,expand]=useState(false)
  const start=useRef<{x:number;y:number} | null>(null)
  const item=list[index], point=item.points[active]
  function go(i:number) {show((i+list.length)%list.length);focus(-1)}
  useEffect(()=>{
    if(!full)return
    function key(e:KeyboardEvent){
      if(e.key==='ArrowRight')go(index+1)
      if(e.key==='ArrowLeft')go(index-1)
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[full,index,list.length])
  function stage(large=false){
    return <div className={'stage '+(point?'zoomed':'')} key={item.image}
      onTouchStart={e=>{const t=e.touches[0];start.current={x:t.clientX,y:t.clientY}}}
      onTouchEnd={e=>{
        if(!start.current)return
        const dx=e.changedTouches[0].clientX-start.current.x,dy=e.changedTouches[0].clientY-start.current.y
        if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)go(index+(dx<0?1:-1))
        start.current=null
      }}>
      <div className="scene" style={{'--px':(point?.[0]??50)+'%','--py':(point?.[1]??50)+'%'} as CSSProperties}>
        <img src={photo(item.image)} alt={item.title} loading={home?'lazy':'eager'}/>
        {item.points.map(([x,y,title],i)=><button key={title} className="dot"
          style={{left:x+'%',top:y+'%'}} onClick={()=>focus(i===active?-1:i)}
          aria-pressed={i===active} aria-label={title} title={title}>
          {i===active?<X/>:<Plus/>}
        </button>)}
      </div>
      {!large&&<button className="round enlarge" aria-label="На весь экран" onClick={()=>expand(true)}><Maximize size={20}/></button>}
    </div>
  }
  const pager=<Pager current={index} go={go} total={list.length} label={tour?'зал':'аппарат'}/>
  const caption=<div className="caption" aria-live="polite">
    <h3>{point?.[2]||item.title}</h3>
    <p>{point?.[3]||item.text}</p>
    {point&&<button className="under" onClick={()=>focus(-1)}>Общий вид</button>}
  </div>
  const thumbs=<div className="thumbs">{list.map((it,i)=><button key={it.image} aria-pressed={index===i}
    aria-label={it.title} onClick={()=>go(i)}>
    <img alt="" src={photo(it.image)} loading="lazy"/><span>{it.title}</span></button>)}</div>
  return <div className={'gallery '+(tour?'rooms':'machines')}>
    <div>{stage()}{tour&&thumbs}</div>
    <div className="gal-side">
      {!tour&&<div className="apparatus">{list.map((it,i)=>
        <button key={it.image} onClick={()=>go(i)} aria-pressed={i===index}>{it.title}</button>)}</div>}
      {caption}{pager}
    </div>
    {full&&<Dialog close={()=>expand(false)} title={item.title} variant="lightbox">
      {stage(true)}
      <div className="light-bottom">{caption}{pager}</div>
      {thumbs}
    </Dialog>}
  </div>
}
