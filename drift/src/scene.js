import * as T from 'three'
import {advance,checkpoint,fresh} from './drive.js'
import {stops} from './career.js'

const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.72})
const light=(color)=>new T.MeshBasicMaterial({color})
const gbox=new T.BoxGeometry(1,1,1)
function box(parent,m,x,y,z,w,h,d){
  const mesh=new T.Mesh(gbox,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh
}
function rng(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
function sign(parent,text,color,x,y,z,size){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#0d1324';ctx.fillRect(0,8,512,112)
  ctx.lineWidth=5;ctx.strokeStyle=color;ctx.strokeRect(7,14,498,99)
  ctx.font='bold 36px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,256,65,460)
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false}))
  sprite.position.set(x,y,z);sprite.scale.set(size,size/4,1);parent.add(sprite)
}
function createCity(world){
  const asphalt=mat('#141e33'),plaza=mat('#242a43'),line=light('#7c739b'),edge=light('#31485c')
  const buildings=['#1a2541','#262544','#202c46','#293250','#24213c'].map(mat)
  const roofs=['#435071','#393354','#374468'].map(mat)
  const glow=['#43cfdb','#fa70b7','#fac46e','#6d7dff'].map(light)
  const rand=rng(225), obstacles=[]
  box(world,asphalt,0,-.29,0,154,.5,154)
  for(let i=-64;i<=64;i+=32){
    for(let n=-73;n<=74;n+=4.5){
      if(Math.abs(n-Math.round(n/32)*32)<5)continue
      box(world,line,i,.012,n,.11,.024,2)
      box(world,line,n,.013,i,2,.024,.11)
    }
    for(const side of [-1,1]){
      box(world,edge,i+side*5.5,.002,0,.07,.012,149)
      box(world,edge,0,.003,i+side*5.5,149,.012,.07)
    }
  }
  for(let x=-48;x<=48;x+=32)for(let z=-48;z<=48;z+=32){
    box(world,plaza,x,.11,z,20,.27,20)
    for(const dx of [-5,5])for(const dz of [-5,5]){
      if(rand()<.24)continue
      const w=4.1+rand()*4.7,d=4+rand()*4.1,h=2.6+rand()*10
      const bx=x+dx,bz=z+dz
      obstacles.push({x:bx,z:bz,halfX:w/2,halfZ:d/2})
      box(world,buildings[Math.floor(rand()*buildings.length)],bx,h/2+.24,bz,w,h,d)
      box(world,roofs[Math.floor(rand()*roofs.length)],bx,h+.41,bz,w+.28,.34,d+.28)
      const led=glow[Math.floor(rand()*glow.length)]
      for(let row=1.25;row<h-.35;row+=1.35){
        if(rand()<.78)box(world,led,bx,row+.24,bz+d/2+.01,w*.66,.14,.035)
        if(rand()<.64)box(world,led,bx+w/2+.01,row+.24,bz,.035,.14,d*.66)
      }
    }
    for(const dx of [-9.7,9.7])for(const dz of [-9.7,9.7]){
      box(world,buildings[0],x+dx,1.25,z+dz,.15,2.4,.15)
      box(world,glow[0],x+dx,2.5,z+dz,.42,.12,.42)
    }
  }
  // Soft-lit skyline beyond the playable perimeter; all geometry is generated locally.
  for(let i=0;i<40;i++){
    const a=i/40*Math.PI*2,r=94+rand()*24,h=2+rand()*22
    const x=Math.cos(a)*r,z=Math.sin(a)*r
    box(world,buildings[i%buildings.length],x,h/2-.05,z,4+rand()*7,h,5+rand()*8)
    if(i%3===0)box(world,roofs[1],x,h+.15,z,4,.4,4)
  }
  for(const s of stops){
    const led=light(s.color)
    const ring=new T.Mesh(new T.RingGeometry(3.9,4.04,64),new T.MeshBasicMaterial({color:s.color,side:T.DoubleSide}))
    ring.rotation.x=-Math.PI/2;ring.position.set(s.x,.055,s.z);world.add(ring)
    for(const xx of [-3.8,3.8]){
      box(world,led,s.x+xx,1.08,s.z,.13,2.1,.13)
      box(world,led,s.x+xx,2.1,s.z,.7,.16,.38)
    }
    sign(world,s.name.toUpperCase(),s.color,s.x,3.3,s.z,8)
  }
  return obstacles
}
function car(world){
  const root=new T.Group, body=new T.Group;root.add(body);world.add(root)
  const paint=new T.MeshStandardMaterial({color:'#fa4bad',roughness:.29,metalness:.24})
  const dark=mat('#15162b'),glass=new T.MeshStandardMaterial({color:'#395da4',roughness:.23,metalness:.3})
  const trim=light('#67edfb'),head=light('#e5fbff'),tail=light('#ff426a'),tyre=mat('#14131e')
  const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:'#090919',transparent:true,opacity:.65,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.3,2.4,1);shadow.position.y=.035;root.add(shadow)
  box(body,paint,0,.48,0,1.62,.56,3.15)
  box(body,paint,0,.8,-.93,1.48,.19,1.17)
  box(body,glass,0,1.03,.13,1.20,.48,1.39)
  box(body,paint,0,1.29,.19,1.20,.11,1.13)
  box(body,paint,0,.83,1.08,1.50,.18,.78)
  box(body,dark,0,.33,-1.62,1.67,.16,.16)
  box(body,dark,0,.33,1.59,1.69,.16,.18)
  for(const side of [-1,1]){
    box(body,head,side*.55,.57,-1.58,.46,.12,.06)
    box(body,tail,side*.55,.56,1.58,.40,.12,.055)
    box(body,trim,side*.82,.43,.02,.04,.09,2.05)
    box(body,dark,side*.51,.91,1.29,.07,.40,.09)
  }
  box(body,dark,0,1.13,1.29,1.64,.12,.38)
  box(body,trim,0,1.20,1.34,1.64,.03,.16)
  const wheels=[]
  const tireGeo=new T.CylinderGeometry(.34,.34,.25,18);tireGeo.rotateZ(Math.PI/2)
  const rimGeo=new T.CylinderGeometry(.19,.19,.02,10);rimGeo.rotateZ(Math.PI/2)
  for(const x of [-.87,.87])for(const z of [-.99,.98]){
    const pivot=new T.Group();pivot.position.set(x,.37,z);root.add(pivot)
    const roll=new T.Group();pivot.add(roll)
    const wheel=new T.Mesh(tireGeo,tyre);roll.add(wheel)
    const rim=new T.Mesh(rimGeo,trim);rim.position.x=Math.sign(x)*.138;roll.add(rim)
    box(roll,dark,Math.sign(x)*.15,0,0,.018,.075,.28)
    wheels.push({pivot,roll,front:z<0})
  }
  return {root,body,wheels}
}
export function mountCircuit(el,onFrame){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65))
  renderer.setClearColor('#15172b')
  renderer.domElement.setAttribute('aria-hidden','true')
  el.append(renderer.domElement)
  const world=new T.Scene()
  world.background=new T.Color('#171a32')
  world.fog=new T.FogExp2('#171a32',.014)
  world.add(new T.HemisphereLight('#b1d4ff','#57406b',2.25))
  const moon=new T.DirectionalLight('#ecbfff',2.1);moon.position.set(-30,45,-22);world.add(moon)
  const obstacles=createCity(world)
  const vehicle=car(world),camera=new T.PerspectiveCamera(54,1,.12,145)
  const center=new T.Vector3(),desired=new T.Vector3()
  const smoke=new T.InstancedMesh(new T.SphereGeometry(.16,5,4),new T.MeshBasicMaterial({color:'#a6a6c7',transparent:true,opacity:.42,depthWrite:false}),30)
  smoke.frustumCulled=false;world.add(smoke)
  const dummy=new T.Object3D()
  const particles=Array.from({length:30},()=>({life:0,x:0,z:0}))
  let c=fresh(),dead=false,raf,last=0,hud=-1,idx=0,emitted=0,paused=false
  const keys={forward:false,back:false,left:false,right:false,brake:false}
  const route={w:'forward',arrowup:'forward',s:'back',arrowdown:'back',a:'left',arrowleft:'left',d:'right',arrowright:'right',' ':'brake'}
  const held=new Set()
  const combined=()=>Object.fromEntries(Object.keys(keys).map(k=>[k,keys[k]||[...held].some(code=>route[code]===k)]))
  const keydown=e=>{
    const k=e.key.toLowerCase()
    if(paused||!route[k]||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.target.closest?.('input, textarea, select, [contenteditable], button, a'))return
    e.preventDefault();held.add(k)
  }
  const up=e=>held.delete(e.key.toLowerCase())
  const clear=()=>{held.clear();for(const key in keys)keys[key]=false}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',up);window.addEventListener('blur',clear)
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(w<1||h<1)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(el);resize()
  const snap=()=>{
    const angle=c.heading
    camera.position.set(c.x-Math.sin(angle)*9,7.5,c.z+Math.cos(angle)*9)
    center.set(c.x+Math.sin(angle)*3,.3,c.z-Math.cos(angle)*3)
  }
  snap()
  function frame(t){
    if(dead)return
    const dt=last?Math.min(.04,(t-last)/1000):0;last=t
    const input=combined()
    if(!paused)advance(c,input,dt,obstacles)
    const speed=Math.hypot(c.vx,c.vz)
    const a=c.heading
    vehicle.root.position.set(c.x,0,c.z)
    vehicle.root.rotation.y=-a
    vehicle.body.rotation.z=T.MathUtils.lerp(vehicle.body.rotation.z,input.left?-.045:input.right?.045:0,.1)
    for(const w of vehicle.wheels){if(!paused)w.roll.rotation.x+=speed*dt*2.35;if(w.front)w.pivot.rotation.y=input.left?.33:input.right?-.33:0}
    desired.set(c.x-Math.sin(a)*(8.6+speed*.12),6.3+speed*.11,c.z+Math.cos(a)*(8.6+speed*.12))
    camera.position.lerp(desired,1-Math.exp(-dt*6))
    center.lerp(dummy.position.set(c.x+Math.sin(a)*4,.25,c.z-Math.cos(a)*4),1-Math.exp(-dt*8))
    camera.lookAt(center)
    if(!paused&&c.slip>1.55&&t-emitted>47){emitted=t;const p=particles[idx++%particles.length];p.life=1;p.x=c.x-Math.sin(a);p.z=c.z+Math.cos(a)}
    particles.forEach((p,i)=>{p.life=Math.max(0,p.life-dt*1.4);dummy.position.set(p.x,.17+(1-p.life)*.58,p.z);dummy.scale.setScalar(p.life>0?1.8+(1-p.life)*1.8:0);dummy.updateMatrix();smoke.setMatrixAt(i,dummy.matrix)})
    smoke.instanceMatrix.needsUpdate=true
    if(t-hud>70){hud=t;onFrame({x:c.x,z:c.z,heading:a,speed:paused?0:Math.round(speed*5.2),points:Math.floor(c.points),near:checkpoint(c,stops),drifting:!paused&&c.slip>1.55})}
    renderer.render(world,camera)
    raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
  return {keys,reset(){c=fresh(c.points);snap();clear()},pause(next){paused=next;clear();if(!next){c.vx=0;c.vz=0}},destroy(){
    dead=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear)
    const textures=new Set(),discard=new Set()
    world.traverse(o=>{if(o.geometry&&o.geometry!==gbox)discard.add(o.geometry);if(o.material){discard.add(o.material);if(o.material.map)textures.add(o.material.map)}})
    textures.forEach(x=>x.dispose());discard.forEach(x=>x.dispose());renderer.dispose();renderer.domElement.remove()
  }}
}
