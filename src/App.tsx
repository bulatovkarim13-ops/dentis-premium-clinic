import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { documents, routeMeta } from './data/routes'
import { doctorById, serviceById } from './data/catalog'
import { Header, Footer } from './components/Layout'
import { useMotion } from './components/motion'
import { Book } from './components/ui'
import Home from './pages/Home'
import { About, Contacts, GalleryPage } from './pages/Clinic'
import { Services, Doctors, DoctorDetail, ServiceDetail, Prices } from './pages/Catalog'

const Booking=lazy(()=>import('./pages/Booking'))
const Anatomy=lazy(()=>import('./pages/Anatomy'))

function Route({url}:{url:string}){
  const [path,query]=url.split('?')
  const [page,id]=path.split('/')
  const params=new URLSearchParams(query)
  const service=page==='services'&&id?serviceById(id):null
  const doctor=page==='doctors'&&id?doctorById(id):null
  const meta=routeMeta(path)
  const title=meta?.title||'Страница не найдена'
  const [cart,update]=useState<string[]>([])
  useLayoutEffect(()=>{
    document.title=title
    document.querySelector('meta[name=description]')?.setAttribute('content',meta?.description||title)
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  },[url,title,meta])
  useMotion(url)
  const content=()=>{
    if(!meta)return <section className="wrap block"><h1>{title}</h1><a className="under" href="./index.html">На главную</a></section>
    switch(page){
      case 'about':return <About/>
      case 'services':return service?<ServiceDetail service={service}/>:<Services/>
      case 'doctors':return doctor?<DoctorDetail doctor={doctor}/>:<Doctors/>
      case 'prices':return <Prices chosen={cart} toggle={update} category={params.get('category')||''}/>
      case 'anatomy':return <Anatomy/>
      case 'technology':return <GalleryPage/>
      case 'tour':return <GalleryPage tour/>
      case 'booking':return <Booking params={params}/>
      case 'contacts':return <Contacts/>
      default:return <Home/>
    }
  }
  return <>
    <a className="skip" href="#main" onClick={e=>{e.preventDefault();document.querySelector('main')?.focus()}}>К содержанию</a>
    <Header key={url} page={page} service={service?.id} doctor={doctor?.id}/>
    <main key={'main'+url} id="main" tabIndex={-1}>
      <Suspense fallback={<div className="wrap block" role="status">Загрузка…</div>}>
        {content()}
      </Suspense>
      {!['booking','contacts','prices'].includes(page)&&<div className="closing">
        <div className="wrap"><div><h2>Запись <em>на приём</em></h2>
          <p>Деморежим без ввода личных данных</p></div><Book service={service?.id} doctor={doctor?.id}/></div>
      </div>}
    </main>
    <Footer/>
  </>
}

function current(){
  const file=location.pathname.split('/').pop()||'index.html'
  return (documents.find(doc=>doc.file===file)?.path??'missing')+location.search
}

export default function App(){
  const [url,set]=useState(current)
  useLayoutEffect(()=>{
    history.scrollRestoration='manual'
    const update=()=>set(current())
    const navigate=(event:MouseEvent)=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
      const link=(event.target as Element).closest<HTMLAnchorElement>('a[href]')
      if(!link||link.target||link.hasAttribute('download')||link.origin!==location.origin||link.hash)return
      if(!documents.some(d=>link.pathname.endsWith('/'+d.file)))return
      event.preventDefault()
      if(link.href===location.href){
        window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
        return
      }
      history.pushState(null,'',link.href)
      update()
    }
    window.addEventListener('popstate',update)
    document.addEventListener('click',navigate)
    return ()=>{window.removeEventListener('popstate',update);document.removeEventListener('click',navigate)}
  },[])
  return <Route url={url}/>
}
