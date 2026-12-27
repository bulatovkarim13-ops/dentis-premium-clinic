import { clinic } from './clinic'
import type { Doctor } from './catalog'

export const shifts = {
  am: ['09:00','10:00','11:30','13:00','14:30','15:00'],
  pm: ['13:00','14:00','15:30','17:00','18:30','20:00']
}
export const bookingSteps = ['Услуга','Специалист','Дата','Время','Подтверждение']
export const dayLabel = (day:Date) =>
  day.toLocaleDateString('ru-RU',{day:'numeric', month:'long',year:'numeric'})
export const localToday = () => {
  const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:clinic.zone, year:'numeric',month:'2-digit',day:'2-digit'})
    .formatToParts(new Date())
  const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value)
  return new Date(get('year'),get('month')-1,get('day'))
}
export const lastMonth = 2
export function availableDays(month:Date, today:Date, doctor:Doctor){
  const offset=(month.getDay()+6)%7
  const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate()
  return Array.from({length:offset+days},(_,i)=>{
    if(i<offset)return null
    const day=new Date(month.getFullYear(), month.getMonth(), i-offset+1)
    return { day, open: day>today && doctor.days.includes(day.getDay()) }
  })
}
export type Appointment={ service:string; doctor:string; date:string; time:string }
export async function confirmDemo(_appointment:Appointment): Promise<void> {
  // Integration boundary. No storage, transmission or reservation in the demo.
  return Promise.resolve()
}
