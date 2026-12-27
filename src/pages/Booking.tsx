import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { clinic, photo } from '../data/clinic'
import { doctorById, doctors, serviceById, services } from '../data/catalog'
import { availableDays, bookingSteps, confirmDemo, dayLabel, lastMonth, localToday, shifts } from '../data/schedule'

export default function Booking({params}:{params:URLSearchParams}){
  const [today]=useState(localToday)
  const presetService=serviceById(params.get('service')||'')
  const presetDoctor=doctorById(params.get('doctor')||'')
  const [service,setService]=useState(presetService)
  const [doctor,setDoctor]=useState(presetDoctor)
  const [date,setDate]=useState<Date>()
  const [time,setTime]=useState('')
  const [step,advance]=useState(presetService?1:0)
  const [page,monthPage]=useState(0)
  const [busy,commit]=useState(false)
  const [limited,limit]=useState(!!presetDoctor)
  const month=new Date(today.getFullYear(),today.getMonth()+page,1)
  const headings=['Выберите услугу','Выберите врача','Выберите дату','Выберите время','Всё верно?']
  const values=[service?.name,doctor?.name,date&&dayLabel(date),time]
  const move=(next:number)=>{
    advance(next)
    window.scrollTo(0,0)
    requestAnimationFrame(()=>document.querySelector<HTMLElement>('.booking h1')?.focus({preventScroll:true}))
  }
  function clearDay(){setDate(undefined); setTime('');monthPage(0)}
  function reset(){
    limit(false);setService(undefined);setDoctor(undefined);clearDay();move(0)
  }
  async function finish(){
    if(!service||!doctor||!date||!time||busy)return
    commit(true)
    try{
      await confirmDemo({service:service.id,doctor:doctor.id,date:[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),time})
      move(5)
    }finally{commit(false)}
  }
  const days=doctor?availableDays(month,today,doctor):[]
  const summary=<div className="summary">
    {values.map((value,i)=>value&&<button key={i} onClick={()=>move(i)} disabled={i>step}>
      <span>{bookingSteps[i]}</span><b>{value}</b>
    </button>)}
  </div>
  return <div className="booking tint">
    <div className="wrap">
      {step===5?<div className="success">
        <Check size={44}/><h1 tabIndex={-1}>Демонстрация <em>завершена</em></h1>
        <p>Вы выбрали приём {date&&dayLabel(date)} в {time}. Настоящая запись не создана. Никакие данные не отправлены.</p>
        <a className="btn" href="./index.html">На главную</a><button onClick={reset} className="under">Попробовать ещё раз</button>
      </div>:<>
        <div className="book-head">
          <span className="eyebrow">Онлайн-запись</span>
          <span>Шаг {step+1} из 5</span>
        </div>
        <nav className="progress" aria-label="Шаги записи">
          {bookingSteps.map((label,i)=><button onClick={()=>move(i)} key={label} disabled={i>=step}
           aria-current={i===step?'step':undefined} aria-label={label}
           className={i<=step?'passed':''}><span>{label}</span></button>)}
        </nav>
        <div className="booking-grid">
          <div className="booking-view" key={step}>
            <h1 tabIndex={-1}>{headings[step]}</h1>
            {step===0&&<>
              {limited&&doctor&&<div className="limiter">{doctor.name} <button className="under" onClick={()=>{limit(false);setDoctor(undefined);clearDay()}}>Все услуги</button></div>}
              <div className="choices">{services.filter(s=>!limited||doctor?.services.includes(s.id)).map(s=>
                <button key={s.id} aria-pressed={service===s} onClick={()=>{
                  if(service!==s){if(!doctor?.services.includes(s.id))setDoctor(undefined);clearDay()}
                  setService(s);move(1)
                }}>{s.name}<ChevronRight/></button>)}
              </div></>}
            {step===1&&<div className="choices doctor-choices">
              {doctors.filter(d=>d.services.includes(service!.id)).map(d=>
                <button key={d.id} aria-pressed={doctor===d} onClick={()=>{
                  if(doctor!==d)clearDay()
                  setDoctor(d);limit(false);move(2)
                }}><img src={photo(d.id)} alt=""/><span>{d.name}<small>{d.role}</small></span><ChevronRight/></button>)}
            </div>}
            {step===2&&<div className="calendar">
              <div>
                <button className="round" disabled={page===0} aria-label="Предыдущий месяц" onClick={()=>monthPage(page-1)}><ChevronLeft/></button>
                <b aria-live="polite">{month.toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}</b>
                <button className="round" disabled={page===lastMonth} aria-label="Следующий месяц" onClick={()=>monthPage(page+1)}><ChevronRight/></button>
              </div>
              <div className="month">
                {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><span key={d}>{d}</span>)}
                {days.map((slot,i)=>slot?
                  <button disabled={!slot.open} key={i} aria-label={dayLabel(slot.day)}
                    aria-pressed={date?.getTime()===slot.day.getTime()} onClick={()=>{
                      if(+slot.day!==date?.getTime())setTime('')
                      setDate(slot.day);move(3)
                    }}>{slot.day.getDate()}</button>:<span key={i}/>)}
              </div>
              {!days.some(s=>s?.open)&&<p>В этом месяце нет свободных дней. Выберите следующий месяц.</p>}
            </div>}
            {step===3&&doctor&&date&&<>
              <p>{dayLabel(date)} · {clinic.timeLabel.toLowerCase()}</p>
              <div className="choices times">{shifts[doctor.shift].map(slot=>
                <button key={slot} aria-pressed={time===slot} onClick={()=>{setTime(slot);move(4)}}>{slot}</button>)}</div>
            </>}
            {step===4&&<>{summary}<p>{clinic.timeLabel}. Можно вернуться к любому шагу, нажав на строку.</p>
              <button className="btn" disabled={busy} onClick={finish}>Подтвердить демозапись</button></>}
            {step>0&&<button className="under previous" onClick={()=>move(step-1)}>Назад</button>}
          </div>
          <aside>
            <h3>Деморежим</h3>
            <p>Попробуйте запись без личных данных. Расписание вымышленное, время не бронируется.</p>
            {step<4&&summary}
            <a className="under" href="./index.html">Выйти из записи</a>
          </aside>
        </div>
      </>}
    </div>
  </div>
}
