import { useState, type PointerEvent } from 'react'
import { CalendarDays, Rotate3D, Plus, ScanLine, Images } from 'lucide-react'
import { clinic, slides, photo, steps, faq, principles } from '../data/clinic'
import { services, doctors } from '../data/catalog'
import { Accordion, Book, DoctorCard, Pager, Photo } from '../components/ui'
import Gallery from '../components/Gallery'

function Hero(){
  const [slide,show]=useState(0)
  const [changed,mark]=useState(false)
  const go=(next:number)=>{mark(true);show(next)}
  const item=slides[slide]
  const move=(e:PointerEvent<HTMLElement>)=>{
    if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const box=e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--dx',((e.clientX/box.width-.5)*12)+'px')
    e.currentTarget.style.setProperty('--dy',(((e.clientY-box.top)/box.height-.5)*9)+'px')
  }
  return <section className={'hero slide-'+slide} onPointerMove={move} aria-label="Знакомство с клиникой">
    <div className="hero-shift"><div className="hero-lens"><div className="hero-img" key={slide}>
      <img src={photo(item.image)} fetchPriority="high" alt=""/>
    </div></div></div>
    <div className="wrap hero-inside">
      <div className={'hero-copy'+(changed?' enter':'')} key={item.title}>
        <span className="eyebrow">{item.label}</span>
        <h1>{item.title}<em>{item.accent}</em></h1>
        <p>{item.text}</p>
        <a href={item.href} className="btn main-cta">{slide===0?<CalendarDays/>:slide===1?<Images/>:<ScanLine/>}{item.cta}</a>
      </div>
      <div className="hero-bottom">
        <Pager go={go} current={slide} total={slides.length}/>
        <a href="./anatomy.html" className="teaser">
          <img alt="" src={photo(clinic.photos.model)} width="108" height="108"/>
          <span><b>Анатомия зуба</b><span>Смотреть в 3D</span></span>
          <Rotate3D aria-hidden="true"/>
        </a>
      </div>
    </div>
  </section>
}

function Directions(){
  const [index,show]=useState(5)
  return <section className="wrap block">
    <div className="heading" data-rise><h2>Наши <em>услуги</em></h2>
      <a className="under" href="./services.html">Все направления</a></div>
    <div className="direction-grid">
      <div className="direction-list" onMouseLeave={()=>show(5)}>
        {services.map((s,i)=><a href={'./services-'+s.id+'.html'} key={s.id}
          onMouseEnter={()=>show(i)} onFocus={()=>show(i)} className={index===i?'selected':''}>
          {s.name}<Plus aria-hidden="true"/></a>)}
      </div>
      <a className="direction-visual" href={'./services-'+services[index].id+'.html'} data-mask>
        <img src={photo(services[index].image)} loading="lazy" alt={services[index].name} key={index}/>
      </a>
    </div>
  </section>
}
export function Visit(){
  return <section className="wrap block split">
    <div data-rise><span className="eyebrow">Пациентам</span>
      <h2>Первый <em>визит</em></h2>
      <Book/>
    </div>
    <Accordion items={steps} first/>
  </section>
}
export function Questions(){
  return <section className="wrap block split questions">
    <h2 data-rise>Частые<br/> <em>вопросы</em></h2>
    <Accordion items={faq}/>
  </section>
}
export function Principles(){
  return <section className="wrap values block">
    {principles.map(([title,text])=><div key={title} data-rise><h3>{title}</h3><p>{text}</p></div>)}
  </section>
}
export default function Home(){
  return <>
    <Hero/>
    <Directions/>
    <section className="film">
      <div className="film-a"><img src={photo(clinic.photos.welcome)} loading="lazy" alt="Стойка ресепшена"/>
        <div className="film-title"><span className="eyebrow">О клинике</span><h2>Забота начинается<br/><em>с порога</em></h2></div>
      </div>
      <div className="film-b"><img src={photo(clinic.photos.treatment)} loading="lazy" alt="Кабинет стоматолога"/>
        <div className="film-end"><h2>Загляните <em>внутрь</em></h2>
          <a className="btn light" href="./tour.html"><Images/>Экскурсия по клинике</a></div>
      </div>
    </section>
    <Principles/>
    <section className="doctors-home block tint">
      <div className="wrap">
        <div className="heading" data-rise><div><h2>Врачи <em>клиники</em></h2>
        <p>Демонстрационные профили специалистов</p></div>
        <a className="under" href="./doctors.html">Вся команда</a></div>
        <div className="doctor-grid">{doctors.slice(0,3).map(d=><DoctorCard key={d.id} doctor={d}/>)}</div>
      </div>
    </section>
    <section className="wrap block">
      <div className="heading" data-rise>
        <h2>Технологии <em>{clinic.brand}</em></h2>
        <a className="under" href="./technology.html">Об оборудовании</a>
      </div>
      <Gallery home/>
    </section>
    <section className="anatomy-banner">
      <div className="wrap">
        <div data-rise>
          <span className="eyebrow">Интерактивная модель</span>
          <h2>Как устроен <em>зуб</em></h2>
          <p>Поверните моляр и загляните под эмаль. На разрезе можно увидеть дентин, пульпу и корни.</p>
          <a className="btn" href="./anatomy.html"><Rotate3D/>Рассмотреть в 3D</a>
        </div>
        <Photo image={clinic.photos.model} alt="Модель жевательного зуба" />
      </div>
    </section>
    <Visit/><Questions/>
  </>
}
