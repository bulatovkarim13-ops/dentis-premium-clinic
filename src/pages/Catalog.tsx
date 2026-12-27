import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Minus, Plus, Search, X } from 'lucide-react'
import { doctors, services, offers, type Doctor, type Service } from '../data/catalog'
import { money } from '../data/clinic'
import { Book, DoctorCard, Intro, Photo } from '../components/ui'

function Filter({chosen,choose}:{chosen:string;choose:(id:string)=>void}){
  return <><label className="mobile-filter">
    <select value={chosen} aria-label="Направление" onChange={event=>choose(event.target.value)}>
      <option value="">Все направления</option>
      {services.map(service=><option key={service.id} value={service.id}>{service.name}</option>)}
    </select>
    <ChevronDown size={20}/>
  </label><div className="filter" role="group" aria-label="Фильтр по направлению">
    <button aria-pressed={chosen===''} onClick={()=>choose('')}>Все направления</button>
    {services.map(service=><button key={service.id} onClick={()=>choose(service.id)}
      aria-pressed={chosen===service.id}>{service.name}</button>)}
  </div></>
}
export function Services(){
  return <>
    <Intro title="Услуги" accent="клиники" text="Выберите направление, чтобы узнать, как проходит приём, посмотреть примеры цен и познакомиться с врачами.">
      <a className="under" href="./prices.html">Прайс-лист</a></Intro>
    <div className="service-grid wrap directory">
      {services.map((s,i)=><a key={s.id} href={'./services-'+s.id+'.html'}>
        <Photo animate={false} eager={i<2} image={s.image} alt=""/>
        <div><h2>{s.name}</h2><p>{s.description}</p></div>
        <Plus/>
      </a>)}
    </div>
  </>
}
export function ServiceDetail({service:s}:{service:Service}){
  const team=doctors.filter(d=>d.services.includes(s.id))
  return <>
    <section className="service-head tint">
      <div className="wrap">
        <div>
          <a className="under" href="./services.html">Все услуги</a>
          <h1>{s.name}</h1>
          <p>{s.description}</p>
          <Book service={s.id}/>
        </div>
        <Photo animate={false} eager image={s.image} alt=""/>
      </div>
    </section>
    <section className="wrap split block details">
      <h2>О <em>приёме</em></h2>
      <div><p>{s.visit}</p><ul>{s.details.map(item=><li key={item}>{item}</li>)}</ul></div>
    </section>
    <section className="wrap split block cost">
      <div><h2>Цены</h2><p>Демонстрационные суммы</p></div>
      <div>{s.prices.map(([title,price])=><div className="cost-line" key={title}>
        <span>{title}</span><b>{money(price)}</b></div>)}
        <a className="under" href={'./prices.html?category='+s.id}>Рассчитать сумму</a>
      </div>
    </section>
    <div className="wrap block">
      <div className="heading"><div><h2>Врачи <em>направления</em></h2><p>Вымышленные профили для демонстрации</p></div></div>
      <div className="doctor-grid">{team.map(d=><DoctorCard key={d.id} doctor={d}/>)}</div>
    </div>
  </>
}
export function Doctors(){
  const [chosen,select]=useState('')
  return <>
    <Intro title="Наши" accent="врачи" text="Узнайте, кто ведёт приём по вашему направлению. Все имена, портреты и описания созданы для демонстрации."/>
    <div className="wrap directory">
      <Filter chosen={chosen} choose={select}/>
      <div className="doctor-grid" aria-live="polite">
        {doctors.filter(d=>!chosen||d.services.includes(chosen)).map(d=><DoctorCard key={d.id} doctor={d}/>)}
      </div>
    </div>
  </>
}
export function DoctorDetail({doctor:d}:{doctor:Doctor}){
  const [first,...rest]=d.name.split(' ')
  return <>
    <section className="profile wrap">
      <Photo image={d.id} alt={d.name} animate={false} eager/>
      <div>
        <a href="./doctors.html" className="under">Все врачи</a>
        <h1>{first}<br/><em>{rest.join(' ')}</em></h1>
        <h3>{d.role}</h3>
        <p>{d.bio}</p>
        <Book doctor={d.id}/>
        <small>Демонстрационный профиль вымышленного врача</small>
      </div>
    </section>
    <section className="wrap block split details">
      <h2>Специализация</h2>
      <div><ul>{d.focus.map(text=><li key={text}>{text}</li>)}</ul>
      <div className="direction-list">{services.filter(s=>d.services.includes(s.id)).map(s=>
        <a key={s.id} href={'./services-'+s.id+'.html'}>{s.name}<Plus/></a>)}</div></div>
    </section>
  </>
}

export function Prices({category,chosen,toggle}:{category:string;chosen:string[];toggle:(list:string[])=>void}){
  const [search,query]=useState('')
  const [filter,select]=useState(services.some(s=>s.id===category)?category:'')
  const cart=offers.filter(o=>chosen.includes(o.id))
  const total=money(cart.reduce((sum,o)=>sum+o.amount,0))
  const sumPanel=useRef<HTMLElement>(null)
  const [seeSum,visible]=useState(false)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>visible(entry.isIntersecting))
    observer.observe(sumPanel.current!)
    return ()=>observer.disconnect()
  },[])
  const normalize=(text:string)=>text.toLowerCase().trim().replace(/ё/g,'е')
  const groups=services.filter(s=>!filter||s.id===filter).map(s=>({
    ...s, items:offers.filter(o=>o.service===s.id&&normalize(s.name+' '+o.title).includes(normalize(search)))
  })).filter(s=>s.items.length)
  function change(id:string){
    toggle(chosen.includes(id)?chosen.filter(k=>k!==id):[...chosen,id])
  }
  return <div className="price-page">
    <Intro title="Цены" accent="на услуги" text="Отметьте несколько позиций, чтобы получить примерную сумму. Все цены демонстрационные."/>
    <div className="wrap prices">
      <div>
        <div className="search"><Search/>
          <input type="text" aria-label="Поиск по прайсу" placeholder="Найти услугу" value={search} onChange={e=>query(e.target.value)}/>
          {search&&<button aria-label="Очистить поиск" onClick={()=>query('')}><X/></button>}
        </div>
        <Filter chosen={filter} choose={select}/>
        {groups.length===0&&<div className="empty"><p>По вашему запросу ничего не нашлось.</p>
          <button className="under" onClick={()=>{select('');query('')}}>Сбросить фильтры</button></div>}
        {groups.map(s=><section className="price-group" key={s.id}>
          <h2><a href={'./services-'+s.id+'.html'}>{s.name}</a></h2>
          {s.items.map(o=><button className="cost-line" key={o.id} aria-pressed={chosen.includes(o.id)} onClick={()=>change(o.id)}>
            <span>{o.title}</span><b>{money(o.amount)}</b>
            <i>{chosen.includes(o.id)?<Check/>:<Plus/>}</i>
          </button>)}
        </section>)}
      </div>
      <aside ref={sumPanel} className="sum">
        <h3>Ваш расчёт</h3>
        <div className="selected-costs">
          {cart.map(o=><button key={o.id} onClick={()=>change(o.id)} aria-label={'Убрать «'+o.title+'»'}>
            <span>{o.title}</span><b>{money(o.amount)}</b><Minus size={16}/>
          </button>)}
        </div>
        <div className="total" aria-live="polite"><span>Сумма</span>
          <b>{total}</b></div>
        <p>Пример расчёта. Итоговая стоимость зависит от плана лечения и объёма работы.</p>
        <Book service={cart.length&&cart.every(o=>o.service===cart[0].service)?cart[0].service:undefined}/>
        {cart.length>0&&<button className="under" onClick={()=>toggle([])}>Сбросить расчёт</button>}
      </aside>
    </div>
    {cart.length>0&&!seeSum&&<button className="jump-sum" onClick={()=>sumPanel.current?.scrollIntoView({block:'center'})}>
      <span>К расчёту · {cart.length}</span><b>≈ {total}</b>
    </button>}
  </div>
}
