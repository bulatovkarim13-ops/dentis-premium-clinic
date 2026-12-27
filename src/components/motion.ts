import {useLayoutEffect} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})

export function useMotion(route:string) {
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const main=document.querySelector('main')!
      if(main.querySelector('.hero')){
        gsap.from('.hero-copy > *,.hero-bottom',{opacity:0,y:22,duration:.85,ease:'power3.out',stagger:.09,clearProps:'transform,opacity'})
        gsap.from('.hero-lens',{scale:1.04,duration:1.45,ease:'power2.out',clearProps:'transform'})
        gsap.to('.hero-shift',{yPercent:9,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
      }else{
        gsap.from(main,{opacity:.24,y:12,duration:.45,ease:'power3.out',clearProps:'transform,opacity'})
      }
      main.querySelectorAll('[data-rise],[data-mask]').forEach(element=>{
        const mask=element.hasAttribute('data-mask')
        gsap.from(element,{
          ...(mask?{clipPath:'inset(5% 0 42% 0)'}:{opacity:0,y:32}),
          duration:mask?1.12:.9,ease:'power3.out',clearProps:'clipPath,opacity,transform',
          scrollTrigger:{trigger:element,start:'top 94%',once:true}
        })
      })
      main.querySelectorAll('[data-parallax]').forEach(image=>{
        gsap.fromTo(image,{yPercent:-4},{yPercent:4, ease:'none', scrollTrigger:{
          trigger:image.parentElement,start:'top bottom',end:'bottom top',scrub:true}})
      })
    })
    mm.add('(min-width: 901px) and (min-height: 601px) and (prefers-reduced-motion: no-preference)',()=>{
      const stage=document.querySelector('.film')
      if(!stage)return
      const tl=gsap.timeline({scrollTrigger:{trigger:stage,start:'top top',end:'+=115%',pin:true,scrub:.55}})
      tl.to('.film-a img',{scale:1.14,duration:1.6,ease:'none'},0)
        .to('.film-title',{yPercent:-30,opacity:0,duration:.5},.38)
        .fromTo('.film-b',{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:.95},.5)
        .fromTo('.film-b img',{scale:1.15},{scale:1,duration:1.25},.48)
        .from('.film-end',{opacity:0,y:70,duration:.56},1.08)
        .to('.film-end',{y:-12,duration:.32})
    })
    let active=true
    document.fonts.ready.then(()=>{if(active)ScrollTrigger.refresh()})
    return ()=>{active=false;mm.revert()}
  },[route])
}
