import { clinic, pages, type Page } from './clinic'
import { services, doctors } from './catalog'

const summary:Record<Page,string> = {
  about: 'Как устроена семейная стоматология, что происходит на первой встрече и как мы обсуждаем план лечения.',
  services: 'Стоматология для взрослых и детей. Диагностика, профилактика, лечение и восстановление зубов.',
  doctors: 'Специалисты по направлениям стоматологии. Профили, интересы и выбор врача для пробной записи.',
  prices: 'Поиск по услугам и пример расчёта стоимости нескольких процедур.',
  contacts: 'Демонстрационные контакты клиники, график работы и пробная онлайн-запись.',
  technology: 'Стоматологический микроскоп, сканер, томограф и система гигиены в интерактивной галерее.',
  tour: 'Прогуляйтесь по клинике от стойки администратора до детского кабинета.',
  anatomy: 'Интерактивный моляр в 3D с пояснениями. Внешний вид и схематический разрез.',
  booking: 'Демонстрационная запись на приём без передачи данных и бронирования времени.'
}

export const documents = [
  { path:'', file:'index.html', title:'Семейная стоматология '+clinic.location, description:slidesText() },
  ...(Object.keys(pages) as Page[]).map(key=>({path:key,file:key+'.html',title:pages[key],description:summary[key]})),
  ...services.map(s=>({path:'services/'+s.id,file:'services-'+s.id+'.html',title:s.name,description:s.description})),
  ...doctors.map(d=>({path:'doctors/'+d.id,file:'doctors-'+d.id+'.html',title:d.name+' — '+d.role,description:d.bio}))
].map(d=>({...d, title:d.title+' — '+clinic.brand, description:d.description+' Демонстрационный проект '+clinic.brand+'.'}))

function slidesText(){
  return 'Семейная клиника '+clinic.location+'. Услуги для взрослых и детей, специалисты, экскурсия и онлайн-запись.'
}
export const routeMeta=(path:string)=>documents.find(d=>d.path===path)
