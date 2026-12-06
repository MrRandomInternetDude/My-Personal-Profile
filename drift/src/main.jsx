import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {stops,byId,stopForHash} from './career.js'
import {spawn} from './drive.js'
import './style.css'

function MiniMap({telemetry,seen}){
  return <svg className="map" viewBox="-79 -79 158 158" role="img" aria-label="City map showing your car and the career stops"><rect x="-79" y="-79" width="158" height="158" rx="5" className="map-bg"/>
    {[-64,-32,0,32,64].map(n=><path key={n} d={`M ${n} -75 V 75 M -75 ${n} H 75`} className="map-road"/>)}
    {stops.map((s,i)=><g key={s.id}><circle cx={s.x} cy={s.z} r="6.7" fill={seen.has(s.id)?s.color:'#171823'} stroke={s.color} strokeWidth="1.2"/><text x={s.x} y={s.z+.3} fill={seen.has(s.id)?'#10121a':s.color}>{i+1}</text></g>)}
    <path d="M 0 -5 L 3.6 3.6 L 0 2 L -3.6 3.6 Z" fill="white" stroke="#090912" strokeWidth="1" transform={`translate(${telemetry.x} ${telemetry.z}) rotate(${telemetry.heading*180/Math.PI})`}/>
  </svg>
}
function Controls({engine}){
  function press(key,on,e){
    e.preventDefault()
    if(on)e.currentTarget.setPointerCapture(e.pointerId)
    if(engine.current)engine.current.keys[key]=on
  }
  const btn=(key,text,label)=> <button className={`touch-${key}`} aria-label={label} onPointerDown={e=>press(key,true,e)} onPointerUp={e=>press(key,false,e)} onPointerCancel={e=>press(key,false,e)} onLostPointerCapture={e=>press(key,false,e)}>{text}</button>
  return <div className="touch" aria-label="Touch driving controls"><div>{btn('left','←','Steer left')}{btn('right','→','Steer right')}</div>{btn('brake','DRIFT','Handbrake')}<div>{btn('back','↓','Reverse')}{btn('forward','↑','Accelerate')}</div></div>
}
function App(){
  const viewport=useRef(null),engine=useRef(null),modal=useRef(null),trigger=useRef(null)
  const [telemetry,setTelemetry]=useState({...spawn,speed:0,near:null,drifting:false})
  const [seen,setSeen]=useState(new Set())
  const [recentStop,setRecentStop]=useState(null)
  const currentStop=telemetry.near||recentStop
  const [active,setActive]=useState(()=>stopForHash(location.hash))
  const [fallback,setFallback]=useState(false),[ready,setReady]=useState(false)
  const [touch,setTouch]=useState(false)
  useEffect(()=>{
    let mounted=true
    import('./scene.js').then(({mountCircuit})=>{
      if(!mounted)return
      try{engine.current=mountCircuit(viewport.current,setTelemetry);engine.current.pause(Boolean(modal.current?.open));setReady(true)}catch{setFallback(true)}
    }).catch(()=>mounted&&setFallback(true))
    return()=>{mounted=false;engine.current?.destroy();engine.current=null}
  },[])
  useEffect(()=>{
    if(telemetry.near){
      setRecentStop(telemetry.near)
      setSeen(prev=>prev.has(telemetry.near)?prev:new Set(prev).add(telemetry.near))
      return
    }
    const timer=setTimeout(()=>setRecentStop(null),3300)
    return()=>clearTimeout(timer)
  },[telemetry.near])
  useEffect(()=>{
    const d=modal.current
    if(active){if(!d.open)d.showModal();engine.current?.pause(true)}
    else{if(d.open)d.close();engine.current?.pause(false)}
  },[active])
  useEffect(()=>{
    function key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||modal.current?.open)return
      if(e.key.toLowerCase()==='e'&&currentStop){e.preventDefault();open(currentStop,e.target)}
      if(e.key.toLowerCase()==='r'&&!e.target.closest?.('button,a,input'))engine.current?.reset()
    }
    window.addEventListener('keydown',key)
    return()=>window.removeEventListener('keydown',key)
  },[currentStop])
  function open(id,from){
    trigger.current=from
    setActive(byId[id])
  }
  function close(){
    setActive(null)
    requestAnimationFrame(()=>((trigger.current!==document.body&&trigger.current)||viewport.current)?.focus())
  }
  function focusGame(){viewport.current?.focus({preventScroll:true})}
  return <main className="shell">
    <header className="top">
      <div className="brand"><span className="brand-icon" aria-hidden="true">JR</span><div><span className="kicker">JOSEPH RIVERA / PORTFOLIO</span><h1>NIGHTSHIFT <em>CIRCUIT</em></h1></div></div>
      <a className="skip" href="#route">Skip to career stops ↓</a>
    </header>
    <section className="layout" aria-label="Portfolio circuit">
      <div className="game-column">
        <div className="cabinet">
          <div className="view" ref={viewport} tabIndex="0" aria-label="Driving area, use W A S D or arrow keys" onPointerDown={focusGame}/>
          <div className="screen-top"><span className="pill"><i/> NIGHT DRIVE</span><span className="pill odometer">{String(telemetry.speed).padStart(2,'0')} <small>KM/H</small></span></div>
          {!fallback&&!ready&&<p className="screen-info">Starting the circuit…</p>}
          {fallback&&<div className="screen-info"><strong>3D isn’t available in this browser.</strong><br/>You can still explore every career stop below.</div>}
          {!fallback&&currentStop&&<button className="checkpoint" style={{'--accent':byId[currentStop].color}} onClick={e=>open(currentStop,e.currentTarget)}>{byId[currentStop].name} <kbd>E</kbd><span className="touch-open" aria-hidden="true">OPEN</span></button>}
          {!fallback&&<div className={`drift-badge ${telemetry.drifting?'lit':''}`}>DRIFT <strong>{telemetry.points.toLocaleString('en-US')}</strong></div>}
          {ready&&<Controls engine={engine}/>}
        </div>
        <div className="under"><div className="touch-hint">Hold arrows to drive · Hold DRIFT while turning</div><div className="keyboard"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span>or arrows to drive</span><b>·</b><kbd>SPACE</kbd><span>drift</span></div><div className="tools">
          <button onClick={()=>{setTouch(!touch);document.documentElement.classList.toggle('show-touch',!touch)}} aria-pressed={touch}>Touch controls</button>
          <button onClick={()=>{engine.current?.reset();setRecentStop(null);focusGame()}}>Reset car <kbd>R</kbd></button></div>
        </div>
        <div className="intro"><div className="kicker">THE DRIVER</div><h2>Hey, I’m Joseph.</h2><p>I’m a platform engineer in Tampa, Florida. I build infrastructure automation, safer software releases, and AI tools that help engineering teams work. Drive up to any neon marker to see what I do, or open a stop directly.</p><a className="profile-link" href="https://www.linkedin.com/in/joseph-i-rivera/" target="_blank" rel="noopener noreferrer">LinkedIn profile <span aria-hidden="true">↗</span></a></div>
      </div>
      <aside className="route" id="route">
        <div className="route-title"><div><div className="kicker">YOUR ROUTE</div><h2>Career stops</h2></div><span title="Checkpoints visited by driving">{seen.size}/{stops.length}</span></div>
        <MiniMap telemetry={telemetry} seen={seen}/>
        <ol className="stops">{stops.map((s,i)=><li key={s.id}><button onClick={e=>open(s.id,e.currentTarget)} style={{'--accent':s.color}}><span className="stop-number">{seen.has(s.id)?'✓':String(i+1).padStart(2,'0')}</span><span><strong>{s.name}</strong><small>{s.label}</small></span><span className="stop-arrow" aria-hidden="true">↗</span></button></li>)}</ol>
      </aside>
    </section>
    <footer>JOSEPH RIVERA <span>TAMPA, FL</span> <span>ORIGINAL 3D PORTFOLIO</span></footer>
    <dialog ref={modal} aria-labelledby="card-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===modal.current)close()}}>
      {active&&<article style={{'--accent':active.color}}><div className="card-top"><span className="kicker">{active.name} / {active.label}</span><button aria-label="Close career card" onClick={close} autoFocus>×</button></div><p className="card-meta">{active.meta}</p><h2 id="card-title">{active.title}</h2><p>{active.summary}</p><ul className="tags">{active.tags.map(t=><li key={t}>{t.trim()}</li>)}</ul>{active.links&&<ul className="card-links">{active.links.map(link=><li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span></a></li>)}</ul>}<button className="return" onClick={close}>Back to circuit</button></article>}
    </dialog>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
