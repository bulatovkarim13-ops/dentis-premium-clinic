import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Clock3, MapPin, Phone } from 'lucide-react'
import { clinic, pages, type Page } from '../data/clinic'
import { services } from '../data/catalog'
import { Book, Brand, Dialog } from './ui'

const navigation:Page[]=['about','services','doctors','prices','contacts']
const extra:Page[]=['technology','tour','anatomy']
const links=(items:Page[])=>items.map(key=><a href={'./'+key+'.html'} key={key}>{pages[key]}</a>)

export function Header({page,service,doctor}:{page:string;service?:string;doctor?:string}){
  const [menu,open]=useState(false)
  const [dropdown,show]=useState('')
  const header = useRef<HTMLElement>(null)
  useEffect(()=>{
    const close=(e:Event)=>{if(!header.current?.contains(e.target as Node))show('')}
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')show('')}
    document.addEventListener('pointerdown',close)
    document.addEventListener('focusin',close)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',close)
      document.removeEventListener('focusin',close)
      document.removeEventListener('keydown',escape)
    }
  },[])
  return <header ref={header} onMouseLeave={()=>show('')} onClick={e=>{
    if((e.target as Element).closest('a')){open(false);show('')}
  }}>
    <div className="wrap bar">
      <Brand/>
      <nav aria-label="Основное меню">{navigation.map(key=>{
        const nested=key==='about'||key==='services'
        return <div key={key} className={'navitem '+(key===page?'here':'')}
          onMouseEnter={()=>show(nested?key:'')}>
          <a href={'./'+key+'.html'}>{pages[key]}</a>
          {nested&&<><button aria-label={'Меню «'+pages[key]+'»'} aria-expanded={dropdown===key}
            onClick={()=>show(dropdown===key?'':key)}><ChevronDown size={15}/></button>
            {dropdown===key&&<div className="dropdown">
              {key==='about'?links(['about',...extra]):<>{links(['services'])}{services.map(s=>
                <a key={s.id} href={'./services-'+s.id+'.html'}>{s.name}</a>)}</>}
            </div>}</>}
        </div>
      })}</nav>
      <a className="phone" aria-label="Контакты клиники" href="./contacts.html"><Phone size={17}/>{clinic.phone}</a>
      {page!=='booking'?<Book short service={service} doctor={doctor}/>:<a className="btn backhome" href="./index.html">На главную</a>}
      <button className="burger" aria-label="Открыть меню" onClick={()=>open(true)}><i/><i/></button>
    </div>
    {menu&&<Dialog close={()=>open(false)} title="Навигация" variant="mobile-menu">
      <Brand/><nav>{links(navigation)}</nav>
      <nav className="menu-extra">{links(extra)}</nav>
      <Book service={service} doctor={doctor}/><small>{clinic.demo}</small>
    </Dialog>}
  </header>
}
export function Footer(){
  return <footer>
    <div className="wrap">
      <div className="end-grid">
        <div><Brand/><p>Семейная стоматология<br/>{clinic.location}</p></div>
        <div>{links(['services','doctors','prices','contacts'])}</div>
        <div>{links(['about',...extra])}</div>
        <div><a className="foot-phone" href="./contacts.html">{clinic.phone}</a>
          <span><MapPin size={16}/>{clinic.city}, {clinic.address}</span>
          <span><Clock3 size={16}/>{clinic.hours}</span>
        </div>
      </div>
      <div className="disclaimer">
        <span>© {clinic.brand}</span>
        <span>{clinic.demo} Сайт не оказывает медицинских услуг. Запись никуда не отправляется.</span>
      </div>
    </div>
  </footer>
}
