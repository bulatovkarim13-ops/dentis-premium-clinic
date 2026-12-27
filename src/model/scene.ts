import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, BufferGeometry, BufferAttribute,
  ShaderMaterial, Color, Vector3, MathUtils, DoubleSide
} from 'three'
import { anatomy } from '../data/media'

const vertexShader = `
varying vec3 localPos;
varying vec3 N;
void main(){
  localPos=position;
  N=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
// Softbox reflections in view space, with enamel and cementum sharing a continuous surface.
const fragmentShader = `
varying vec3 localPos;
varying vec3 N;
uniform float cut;
uniform vec3 layer;
uniform bool outer;
float box(vec3 r, vec3 axis, vec2 size, float edge){
  vec3 d=normalize(axis);
  vec3 u=normalize(cross(vec3(0.,1.,0.),d));
  vec3 v=cross(d,u);
  vec2 q=abs(vec2(dot(u,r),dot(v,r)))-size;
  return step(0.,dot(r,d))*(1.-smoothstep(-edge,edge,max(q.x,q.y)));
}
void main(){
  vec3 n=normalize(N);
  vec3 p=localPos;
  if(outer && p.z>cut)discard;
  float day=dot(n,normalize(vec3(-.72,.92,.75)))*.5+.5;
  float sheen=pow(1.-clamp(n.z,0.,1.),2.6);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float enamel=smoothstep(-.19,.33,p.y+.065*sin(p.x*6.));
  vec3 c;
  if (outer) {
    vec3 fill=vec3(.29,.38,.48);
    vec3 key=vec3(1.015,.989,.96);
    float ambient=smoothstep(-.4,.75,p.y);
    float occlusion=1.-.37*(1.-smoothstep(.0,.44,abs(p.x)))*(1.-ambient);
    c=mix(fill,key,day)*mix(vec3(.94,.864,.74),vec3(.99,1.,1.),enamel);
    float pit=exp(-5.4*dot(p.xz,p.xz))*smoothstep(.62,.95,p.y);
    c*=mix(.93,.975,ambient)*occlusion*(1.-.26*pit);
    c-=vec3(.021)*exp(-45.*abs(p.x+.04))*smoothstep(.53,1.1,p.y);
    c+=vec3(.16,.20,.25)*pow(max(0.,dot(n,normalize(vec3(.88,.52,-.2)))),2.);
    c=mix(c,vec3(.95,.995,1.05),sheen*.62);
    float gloss=box(r,vec3(-.7,.58,.52),vec2(.16,.42),.095)
        +.83*box(r,vec3(.94,.3,-.25),vec2(.125,.58),.075)
        +.48*box(r,vec3(-.15,.88,-.25),vec2(.41,.19),.14);
    c+=vec3(.25,.28,.32)*gloss*(.24+.76*enamel);
    c+=vec3(.025,.024,.021)*sin(p.y*70.+sin(13.*p.x))*enamel*.14;
  } else {
    c=layer*(.86+.11*day+.07*(p.y-p.x));
    c+=vec3(.07,.06,.045)*exp(-4.*length(vec2(p.x+.4,p.y-.5)));
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`

// molar.bin has four indexed surfaces. Each starts with two uint32 counts,
// then tightly packed int16 XYZ/normal pairs and uint16 triangle indices.
function decode(bytes:ArrayBuffer) {
  let offset=0
  return [0xffffff,0xeff4f9,0xf2c583,0xd55950].map((tint,k)=>{
    const [count,length]=new Uint32Array(bytes,offset,2);offset+=8
    const vertices=new Int16Array(bytes,offset,count*6);offset+=count*12
    const positions=new Float32Array(count*3),normals=new Float32Array(count*3)
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      positions[i*3+j]=vertices[i*6+j]/20000
      normals[i*3+j]=vertices[i*6+j+3]/32767
    }
    const geo=new BufferGeometry()
    geo.setAttribute('position',new BufferAttribute(positions,3))
    geo.setAttribute('normal',new BufferAttribute(normals,3))
    geo.setIndex(new BufferAttribute(new Uint16Array(bytes,offset,length),1))
    offset=(offset+length*2+3)&~3
    return new Mesh(geo,new ShaderMaterial({vertexShader,fragmentShader,side:DoubleSide,
      uniforms:{cut:{value:1.2},layer:{value:new Color(tint)},outer:{value:k===0}}}))
  })
}

export interface Controls {
  cut:boolean; scale:number; yaw:number; pitch:number; play:boolean
}
export function attach(mount:HTMLDivElement,bytes:ArrayBuffer,state:Controls,failed:()=>void){
  const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6))
  const scene=new Scene(), model=new Group(), meshes=decode(bytes)
  const camera=new OrthographicCamera(-1.725,1.725,1.725,-1.725,.01,20)
  camera.position.z=6
  model.add(...meshes)
  scene.add(model)
  mount.prepend(renderer.domElement)
  const pins=Array.from(mount.querySelectorAll<HTMLElement>('.model-pin'))
  const pos=new Vector3()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let visible=true, frame=0, angle=0, previous=0
  let transition=state.cut?1:0, scale=state.scale
  model.rotation.set(state.pitch,state.yaw,state.cut?-.045:-.26)
  const onResize=()=>{
    const size=mount.clientWidth
    if(size)renderer.setSize(size,size,false)
  }
  const resize=new ResizeObserver(()=>{onResize();dirty=true})
  resize.observe(mount);onResize()
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
  observer.observe(mount)
  let dirty=true
  function draw(now:number){
    frame=requestAnimationFrame(draw)
    if(!visible||document.hidden||now-previous<15)return
    const dt=Math.min(.06,(now-previous)/1000)
    previous=now
    const play=state.play
    const ease=reduced.matches?1:1-Math.exp(-dt*10)
    if(play) angle+=dt*.52
    else if(angle!==0){
      // Keep the current angle when the visitor grabs the model.
      state.yaw+=Math.sin(angle)*(state.cut?.22:.58)
      state.pitch+=.055*Math.sin(angle*1.3)
      angle=0
    }
    const yaw=state.yaw+(play?Math.sin(angle)*(state.cut?.22:.58):0)
    const pitch=state.pitch+(play?.055*Math.sin(angle*1.3):0)
    const approaching=Math.abs(transition-Number(state.cut))+Math.abs(state.scale-scale)+
      Math.abs(model.rotation.y-yaw)+Math.abs(model.rotation.x-pitch)
    if(!dirty&&!play&&approaching<.0001)return
    dirty=false
    transition=MathUtils.lerp(transition,Number(state.cut),ease)
    scale=MathUtils.lerp(scale,state.scale,ease)
    model.scale.setScalar(scale)
    model.rotation.set(MathUtils.lerp(model.rotation.x,pitch,ease),MathUtils.lerp(model.rotation.y,yaw,ease),
      MathUtils.lerp(-.26,-.045,transition))
    meshes[0].material.uniforms.cut.value=Math.max(.0001,(1-transition)**3*1.2)
    for(let i=1;i<4;i++)meshes[i].visible=transition>.02
    renderer.render(scene,camera)
    pins.forEach((pin,i)=>{
      const part=anatomy[i]
      pos.fromArray(!state.cut&&part.surface?part.surface:part.point).applyMatrix4(model.matrixWorld).project(camera)
      pin.style.left=(50+50*pos.x)+'%';pin.style.top=(50-50*pos.y)+'%'
    })
  }
  function lost(e:Event){e.preventDefault();failed()}
  renderer.domElement.addEventListener('webglcontextlost',lost)
  draw(performance.now()+20)
  return ()=>{
    cancelAnimationFrame(frame);resize.disconnect();observer.disconnect()
    renderer.domElement.removeEventListener('webglcontextlost',lost)
    renderer.domElement.remove()
    for(const mesh of meshes){mesh.material.dispose();mesh.geometry.dispose()}
    renderer.dispose()
  }
}
