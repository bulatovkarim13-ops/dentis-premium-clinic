import { Images, Rotate3D } from 'lucide-react'
import { clinic } from '../data/clinic'
import { Book, Intro, Photo } from '../components/ui'
import Gallery from '../components/Gallery'
import { Principles, Visit } from './Home'

export function About(){
  return <>
    <Intro title="О клинике" text={clinic.brand+' — семейная стоматология '+clinic.location+'. Здесь взрослые и дети могут познакомиться с врачом, обсудить вопросы и выбрать удобный темп лечения.'}/>
    <div className="about-mosaic wrap">
      <Photo image={clinic.photos.welcome} alt="Ресепшен" animate={false} eager/>
      <Photo image={clinic.photos.lounge} alt="Гостиная" animate={false} eager/>
    </div>
    <div className="wrap about-story">
      <span className="eyebrow">Наш подход</span>
      <h2>Прежде чем открыть рот, <em>можно поговорить</em></h2>
      <p>О том, чего вы ждёте от лечения. Что смущает в улыбке, как прошёл прошлый приём и о чём вы давно хотели спросить. Мы оставляем для этого время на первой встрече.</p>
    </div>
    <Principles/>
    <div className="tint block"><div className="wrap split about-tour">
      <Photo image={clinic.photos.treatment} alt="Кабинет стоматолога"/>
      <div><h2>Внутри <em>клиники</em></h2><p>Пройдите от стойки администратора к кабинету врача и посмотрите, где будет проходить приём.</p>
      <a className="btn" href="./tour.html"><Images/>Начать экскурсию</a></div>
    </div></div>
    <Visit/>
  </>
}
export function GalleryPage({tour=false}:{tour?:boolean}){
  return <>
    <Intro title={tour?'Экскурсия':'Технологии'} accent={tour?'по клинике':undefined}
      text={tour?'Выберите помещение на миниатюре. Нажмите на точку, чтобы рассмотреть деталь крупнее.':'Выберите прибор и нажмите на точку, чтобы увидеть его детали. Иллюстрации показывают принцип устройства.'}/>
    <div className="wrap"><Gallery tour={tour}/></div>
    <div className="wrap next-view">
      <h2>{tour?'Чем оснащены кабинеты?':'Что видно под эмалью?'}</h2>
      <a className="btn" href={tour?'./technology.html':'./anatomy.html'}>{tour?<Images/>:<Rotate3D/>}{tour?'Оборудование':'Анатомия в 3D'}</a>
    </div>
  </>
}
export function Contacts(){
  return <section className="contacts wrap">
    <div><span className="eyebrow">Как нас найти</span><h1>Контакты</h1>
      <p>{clinic.demo}</p>
      <dl>
        <dt>Адрес</dt><dd>{clinic.city}, {clinic.address}</dd>
        <dt>Часы работы</dt><dd>{clinic.hours}</dd>
        <dt>Телефон</dt><dd>{clinic.phone}</dd>
        <dt>Почта</dt><dd>{clinic.email}</dd>
      </dl>
      <Book/><small>Пробная запись без ввода личных данных</small>
    </div>
    <div><Photo image={clinic.photos.welcome} alt="Входная зона клиники" eager animate={false}/>
      <a className="under" href="./tour.html">Посмотреть клинику изнутри</a></div>
  </section>
}
