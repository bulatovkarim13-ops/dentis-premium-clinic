import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { clinic, photo } from '../data/clinic'
import type { Doctor } from '../data/catalog'

export function Brand() {
  return <a className="brand" href="./index.html" aria-label={clinic.brand + ' — главная'}>
    <img src={clinic.logo} alt="" width="45" height="44"/>{clinic.brand}</a>
}
export function Book({service,doctor,short=false,style=''}:{service?:string;doctor?:string;short?:boolean;style?:string}) {
  const params = new URLSearchParams()
  if(service) params.set('service',service)
  if(doctor) params.set('doctor',doctor)
  return <a className={'btn book '+style} href={'./booking.html'+(params.size?'?'+params:'')}>
    <CalendarDays size={19} aria-hidden="true"/>{short?'Записаться':'Записаться на приём'}</a>
}
export function Photo({image,alt,animate=true,eager=false,extra=''}:{image:string;alt:string;animate?:boolean;eager?:boolean;extra?:string}) {
  return <div className={'photo '+extra} data-mask={animate||undefined}>
    <img src={photo(image)} loading={eager?'eager':'lazy'} decoding="async" alt={alt} data-parallax={animate||undefined}/>
  </div>
}
export function DoctorCard({doctor}:{doctor:Doctor}) {
  return <a className="doctor-card" href={'./doctors-'+doctor.id+'.html'}>
    <Photo image={doctor.id} alt="" animate={false}/>
    <div><h3>{doctor.name}</h3><span>{doctor.role}</span><Plus size={24}/></div>
  </a>
}
export function Pager({go,current,total,label='слайд'}:{go:(num:number)=>void;current:number;total:number;label?:string}) {
  return <div className="pager">
    <button className="round" onClick={()=>go((current+total-1)%total)} aria-label={'Предыдущий '+label}><ChevronLeft/></button>
    <button className="round" onClick={()=>go((current+1)%total)} aria-label={'Следующий '+label}><ChevronRight/></button>
    <span aria-live="polite">{String(current+1).padStart(2,'0')}</span>
    <div><i style={{transform:'scaleX('+(current+1)/total+')'}}/></div>
    <span>{String(total).padStart(2,'0')}</span>
  </div>
}
export function Accordion({items,first=false}:{items:string[][];first?:boolean}) {
  const [active,select] = useState(first?0:-1)
  return <div className="accordion">{items.map(([question, answer],i)=>
    <div key={question} className={i===active?'active':''}>
      <h3><button aria-expanded={i===active} onClick={()=>select(i===active?-1:i)}>
        {question}{i===active?<Minus/>:<Plus/>}
      </button></h3>
      <div className="reveal-text" aria-hidden={i!==active}><div><p>{answer}</p></div></div>
    </div>)}</div>
}
export function Intro({title,accent,text,children}:{title:string;accent?:string;text?:string;children?:ReactNode}){
  return <div className="intro wrap"><h1>{title} {accent&&<em>{accent}</em>}</h1>
    <div>{text&&<p>{text}</p>}{children}</div></div>
}
export function Dialog({title,close,children,variant=''}:{title:string;close:()=>void;children:ReactNode;variant?:string}){
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current!
    dialog.showModal()
    const old=document.body.style.overflow
    document.body.style.overflow='hidden'
    return ()=>{dialog.close();document.body.style.overflow=old}
  },[])
  return <dialog ref={ref} aria-label={title} className={variant}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget) close()}}>
    <div><button autoFocus className="close round" onClick={close} aria-label="Закрыть"><X/></button>{children}</div>
  </dialog>
}
