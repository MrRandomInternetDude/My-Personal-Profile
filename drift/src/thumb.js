export const neutralThumb={forward:0,back:0,left:0,right:0,brake:false}

// Pointer offsets are CSS pixels, independent of the display's pixel density.
export function thumbInput(dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return {...neutralThumb}
  const sideways=Math.abs(dx)
  const turn=Math.max(0,Math.min(1,(sideways-8)/34))
  const reverse=Math.max(0,Math.min(1,(dy-30)/26))
  return {
    forward:dy<30?1:0,
    back:reverse,
    left:dx<0?turn:0,
    right:dx>0?turn:0,
    brake:sideways>=48&&dy<30,
  }
}
