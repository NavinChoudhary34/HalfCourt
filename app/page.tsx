'use client'
import {useState,useEffect,useRef,FormEvent} from 'react'
import {ArrowUpRight,ArrowDown,CalendarDays,Video,Plus,Check} from 'lucide-react'
import {motion} from 'motion/react'
import {sessions,start} from './data'

function Clock(){
 const [seconds,set]=useState<number>()
 useEffect(()=>{const tick=()=>set(Math.max(0,Math.floor((start-Date.now())/1000)))
 tick();const timer=setInterval(tick,1000);return ()=>clearInterval(timer)},[])
 return <aside>{seconds===0?'Registration closed':<><small>TIP-OFF IN</small><div className="flex gap-5">{['Days','Hrs','Min','Sec'].map((label,i)=><div key={label}><strong>{seconds===undefined?'--':String(Math.floor(seconds/[86400,3600,60,1][i])%[Infinity,24,60,60][i]).padStart(2,'0')}</strong>{label}</div>)}</div></>}</aside>
}

export default function Home(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [selected,pick]=useState<number[]>([])
 const [busy,setBusy]=useState(false)
 const [result,finish]=useState('')
 const [error,fail]=useState('')
 function open(i:number){
 pick(i<0?[]:[i]);finish('');fail('');dialog.current?.showModal()
 }
 async function submit(e:FormEvent<HTMLFormElement>){
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(e.currentTarget))
 setBusy(true);fail('')
 try{
 const res=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,selected})})
 const data=await res.json()
 if(res.ok) finish(data.message)
 else fail(data.message)
 }catch{fail('Connection interrupted. Please try again.')}finally{setBusy(false)}
 }
 return <>
 <header><a className="brand" href="#"><svg width="38" height="38" viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="19" fill="var(--orange)"/><path d="M0 20H40M20 0V40M5 5Q26 20 5 35M35 5Q14 20 35 35" transform="rotate(35 20 20)" stroke="#090909" strokeWidth="2.2" fill="none"/></svg>HALFCOURT</a>
 <nav className="hidden md:flex gap-10"><a href="#sessions">Webinars</a><a href="#coach">The Coach</a><a href="#faq">FAQ</a></nav>
 <button className="btn" onClick={()=>open(-1)}>Join waitlist <ArrowUpRight/></button></header>
 <main><div className="hero">
 <motion.div initial={{y:12}} animate={{y:0}} transition={{duration:.55}}>
 <small><i/> LIVE BASKETBALL WEBINARS</small>
 <h1>ELEVATE<br/><em>YOUR GAME.</em></h1>
 <p>Three free live sessions with Coach Marcus Reed.<br className="hidden sm:block"/> Sharpen your shot, handles and court vision.</p>
 <div className="meta"><CalendarDays/>January 12, 2027 <span/><Video/>Live online</div>
 <a href="#sessions" className="btn">Explore webinars <ArrowDown/></a>
 </motion.div><Clock/></div>
 <section id="sessions"><small>01 / THE LINEUP</small><h2>CHOOSE YOUR WEBINARS</h2>
 <div className="grid md:grid-cols-3 gap-5">{sessions.map((s,i)=><article key={i}>
 <small>{s.time} IST · {s.minutes} MIN</small><h3>{s.title}</h3><b>{s.level}</b><p>{s.copy}</p>
 <button className="btn" onClick={()=>open(i)}>Attend <ArrowUpRight/></button></article>)}</div></section>
 <section id="coach"><img src="/coach.png" alt="Coach Marcus Reed" loading="lazy"/><div><small>02 / MEET YOUR COACH</small><h2>MARCUS REED</h2><p>Marcus is a basketball skills coach and performance trainer. He breaks game footage down into simple decisions and pairs each lesson with a drill you can take to the court.</p></div></section>
 <section id="faq"><small>03 / FAQ</small><h2>GAME DAY DETAILS</h2>
 {Object.entries({'Can I attend all three webinars?':'Yes. Select any combination in the waitlist form. Every session is free.','When do sessions start?':'January 12, 2027 at 5 PM, 6:30 PM and 8 PM India Standard Time. Waitlist registration closes at 5 PM IST.','Does joining guarantee a seat?':'You’ll receive a waitlist confirmation for each new registration. If a spot opens, the host will email you access details separately.','Do I need a court or equipment?':'You can watch online from anywhere. Bring a ball if you want to practice along.'}).map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</section>
 </main><footer>© 2027 HALFCOURT <a href="#">Back to top ↑</a></footer>
 <dialog ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}} aria-labelledby="heading">
 <button aria-label="Close" disabled={busy} className="close" onClick={()=>dialog.current?.close()}>×</button>
 <small>JAN 12, 2027 · LIVE ONLINE</small><h3 id="heading">{result?'You’re on the waitlist!':'Join the waitlist'}</h3>
 {result?<><Check color="var(--orange)"/><p>{result}</p><button className="btn" onClick={()=>dialog.current?.close()}>Done</button></>:<form onSubmit={submit}>
 Select one or more webinars
 {sessions.map((s,i)=><label key={i}><input type="checkbox" checked={selected.includes(i)} onChange={e=>pick(e.target.checked?[...selected,i]:selected.filter(x=>x!==i))}/>{s.title} · {s.time} IST</label>)}
 <label>Full name<input required autoComplete="name" name="name" maxLength={80}/></label>
 <label>Email address<input required type="email" autoComplete="email" name="email" maxLength={254}/></label>
 <div role="alert">{error}</div><button className="btn" disabled={busy||!selected.length}>{busy?'Saving…':'Join waitlist'} <ArrowUpRight/></button>
 </form>}</dialog></>
}
