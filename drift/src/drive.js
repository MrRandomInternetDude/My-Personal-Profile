export const spawn={x:0,z:61,heading:0,vx:0,vz:0,points:0,slip:0}
export const fresh=(points=0)=>({...spawn,points})
export function advance(c,input,dt,obstacles=[]){
  dt=Math.min(.04,Math.max(0,dt))
  const throttle=Number(input.forward)-Number(input.back)
  const steer=Number(input.left)-Number(input.right)
  const f0x=Math.sin(c.heading), f0z=-Math.cos(c.heading)
  const along=c.vx*f0x+c.vz*f0z
  const speed=Math.hypot(c.vx,c.vz)
  if(speed>.5) c.heading-=steer*(input.brake?2.75:1.75)*Math.min(1,speed/8)*Math.sign(along||1)*dt
  const fx=Math.sin(c.heading),fz=-Math.cos(c.heading),rx=-fz,rz=fx
  let front=c.vx*fx+c.vz*fz
  let side=c.vx*rx+c.vz*rz
  front+=throttle*(throttle>0?22:15)*dt
  front*=Math.exp(-dt*(input.brake?1.28:throttle?.68:1.45))
  front=Math.min(29,Math.max(-10,front))
  side*=Math.exp(-dt*(input.brake?.62:7.3))
  c.vx=front*fx+side*rx;c.vz=front*fz+side*rz
  const blocked=(x,z)=>obstacles.some(b=>Math.abs(b.x-x)<b.halfX+.85&&Math.abs(b.z-z)<b.halfZ+.85)
  const nextX=c.x+c.vx*dt,nextZ=c.z+c.vz*dt
  if(blocked(nextX,c.z)) c.vx*=-.24
  else c.x=nextX
  if(blocked(c.x,nextZ)) c.vz*=-.24
  else c.z=nextZ
  for(const axis of ['x','z']){
    if(Math.abs(c[axis])>76){c[axis]=Math.sign(c[axis])*76;c['v'+axis]*=-.28}
  }
  c.slip=input.brake&&speed>6?Math.abs(side):0
  if(c.slip>1.55)c.points+=c.slip*dt*12
  return c
}
export function checkpoint(c,stops,radius=5.4){
  return stops.find(s=>Math.hypot(s.x-c.x,s.z-c.z)<radius)?.id||null
}
