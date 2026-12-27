import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Minus, Pause, Play, Plus, RotateCcw, Rotate3D } from 'lucide-react'
import { clinic, photo } from '../data/clinic'
import { anatomy } from '../data/media'
import type { Controls } from '../model/scene'

const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(x,max))
const resting=(cut:boolean)=>cut?{pitch:.08,yaw:-.14}:{pitch:.38,yaw:-.46}
export default function Anatomy(){
  const mount=useRef<HTMLDivElement>(null)
  const [cut,section]=useState(false)
  const [active,select]=useState(0)
  const [scale,zoom]=useState(1)
  const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [mode,show]=useState<'loading'|'static'|'live'>('loading')
  const controls=useRef<Controls>({cut:false,scale:1,play:playing,...resting(false)})
  const pointers=useRef(new Map<number,number[]>())
  const state=controls.current
  const rotate=(value:boolean)=>{state.play=value;play(value)}
  const enlarge=(value:number)=>{state.scale=clamp(value,.78,1.55);zoom(state.scale)}
  function change(c:boolean,index=c?1:0){
    section(c);select(index)
    Object.assign(state,resting(c),{cut:c})
    enlarge(1)
  }
  useEffect(()=>{
    const abort=new AbortController()
    let stop:(()=>void)|undefined
    const fallback=()=>{stop?.();stop=undefined;show('static')}
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>{if(mq.matches)rotate(false)}
    mq.addEventListener('change',update)
    const probe=document.createElement('canvas').getContext('webgl2')
    const low=(navigator as Navigator & {deviceMemory?:number}).deviceMemory
    if(!probe||(low&&low<=2))fallback()
    else {
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      Promise.all([import('../model/scene'),fetch('./molar.bin',{signal:abort.signal}).then(r=>{
        if(!r.ok)throw Error('Missing model')
        return r.arrayBuffer()
      })]).then(([engine,bytes])=>{
        if(abort.signal.aborted)return
        stop=engine.attach(mount.current!,bytes,state,fallback);show('live')
      }).catch(()=>{if(!abort.signal.aborted)fallback()})
    }
    return ()=>{abort.abort();stop?.();mq.removeEventListener('change',update)}
  },[])
  const turn=(dx:number,dy:number)=>{
    rotate(false)
    state.yaw=cut?clamp(state.yaw+dx,-1.13,1.13):state.yaw+dx
    state.pitch=clamp(state.pitch+dy,-1.1,1.1)
  }
  const track=(e:PointerEvent<HTMLDivElement>)=>{
    const points=pointers.current
    const prev=points.get(e.pointerId)
    if(!prev)return
    const distance=()=>{
      const [a,b]=Array.from(points.values())
      return Math.hypot(a[0]-b[0],a[1]-b[1])
    }
    const old=points.size===2?distance():0
    points.set(e.pointerId,[e.clientX,e.clientY])
    if(old)enlarge(state.scale*distance()/old)
    else turn((e.clientX-prev[0])*.012,(e.clientY-prev[1])*.012)
  }
  return <section className="anatomy-view tint">
    <div className="wrap">
      <div className="model-head">
        <h1>Анатомия <em>зуба</em></h1>
        <div className="switch"><button onClick={()=>change(false)} aria-pressed={!cut}>Внешний вид</button>
          <button onClick={()=>change(true)} aria-pressed={cut}>Разрез</button></div>
      </div>
      <div className="model-grid">
        <div className="instrument">
          <div className={'model '+mode} ref={mount} role="group" tabIndex={0} aria-label="Модель моляра"
            onKeyDown={e=>{
              if(e.key==='+'||e.key==='=')enlarge(scale+.14)
              if(e.key==='-')enlarge(scale-.14)
              if(mode!=='live'||!e.key.startsWith('Arrow'))return
              e.preventDefault()
              turn(e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0,e.key==='ArrowUp'?-.16:e.key==='ArrowDown'?.16:0)
            }}
            onPointerDown={e=>{
              if(mode!=='live'||(e.target as Element).closest('button'))return
              e.currentTarget.setPointerCapture(e.pointerId)
              pointers.current.set(e.pointerId,[e.clientX,e.clientY])
              rotate(false)
            }} onPointerMove={track}
            onLostPointerCapture={e=>pointers.current.delete(e.pointerId)}>
            {mode!=='live'&&<img alt="Модель зуба" draggable={false} src={photo(cut?clinic.photos.section:clinic.photos.model)} style={{transform:'scale('+scale+')'}}/>}
            {anatomy.map((part,i)=>{
              const [x,y]=cut?part.still:(part.outside||part.still)
              return <button key={i} style={mode!=='live'?{left:(50+(x-50)*scale)+'%',top:(50+(y-50)*scale)+'%'}:undefined}
                className="model-pin dot" title={part.title} aria-label={part.title} hidden={!cut&&!part.surface}
                aria-pressed={active===i} onClick={()=>{select(i);rotate(false)}}><Plus/></button>
            })}
          </div>
          <div className="model-tools">
            {mode==='live'&&<button className="round" aria-label={playing?'Остановить вращение':'Запустить вращение'} onClick={()=>rotate(!playing)}>{playing?<Pause/>:<Play/>}</button>}
            <button className="round" aria-label="Отдалить" disabled={scale<=.78} onClick={()=>enlarge(scale-.14)}><Minus/></button>
            <button className="round" aria-label="Приблизить" disabled={scale>=1.55} onClick={()=>enlarge(scale+.14)}><Plus/></button>
            <button className="round" aria-label="Исходный вид" onClick={()=>change(cut,active)}><RotateCcw/></button>
          </div>
        </div>
        <div className="model-info">
          <span><Rotate3D/>{mode==='static'?'Статичный вид · Увеличивайте кнопками':mode==='live'?'Вращайте жестом, мышью или стрелками':'Загружаем 3D-модель…'}</span>
          <div className="layers">{anatomy.map((part,i)=>
            <button key={part.title} aria-expanded={active===i} onClick={()=>{
              if(!cut&&!part.surface)change(true,i)
              else select(i)
              rotate(false)
            }}>
              <span>{part.title}{i===active?<Minus/>:<Plus/>}</span>
              <span className="reveal-text"><span><span>{part.text}</span></span></span>
            </button>
          )}</div>
          <small>Упрощённая учебная модель моляра. Цвета тканей на разрезе условные.</small>
        </div>
      </div>
    </div>
  </section>
}
