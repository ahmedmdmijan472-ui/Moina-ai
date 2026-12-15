import {useEffect,useState} from 'react'
import {sb} from './supabase'
function useRows(table,order){const[rows,set]=useState([]),[err,setErr]=useState('')
 const load=()=>sb.from(table).select('*').order(order,{ascending:false}).then(r=>{set(r.data||[]);setErr(r.error?r.error.message:'')})
 useEffect(()=>{load()},[]);return[rows,load,err,setErr]}
const F=({l,...p})=><><label>{l}</label><input className="in" required {...p}/></>
export function Banner(){const[a,set]=useState([])
 useEffect(()=>{sb.from('announcements').select('*').eq('is_published',true).order('created_at',{ascending:false}).limit(3).then(r=>set(r.data||[]))},[])
 return a.map(x=><div className="card" role="status" key={x.id}><b>📢 {x.message}</b></div>)}
export function Premium({c}){const[plans,,]=useRows('plans','price'),[f,set]=useState({method:'bKash'}),[m,setM]=useState(''),[busy,setB]=useState(false)
 const on=k=>e=>set({...f,[k]:e.target.value}),num=f.method==='bKash'?c.bkash_number:c.nagad_number
 async function send(e){e.preventDefault();setB(true)
  const{error}=await sb.from('payments').insert({...f,trxid:(f.trxid||'').trim().toUpperCase()});setB(false)
  if(error)return setM(error.code==='23505'?'This TrxID was already submitted.':'Could not submit. Check your number and TrxID.')
  set({method:'bKash'});setM('Submitted. Your plan starts after we verify the payment.')}
 if(!plans.length)return<div className="card"><p className="mu">Premium plans are coming soon.</p></div>
 return<><div className="grid">{plans.map(p=><div className="card" key={p.id}><h2>{p.name}</h2><h3>৳{p.price} / {p.days} days</h3><p style={{whiteSpace:'pre-wrap'}}>{p.details}</p><button className="btn" onClick={()=>set({...f,plan_id:p.id})}>{f.plan_id===p.id?'Selected ✓':'Choose'}</button></div>)}</div>
  {f.plan_id&&<form className="card" onSubmit={send}><label>Payment method</label><select className="in" value={f.method} onChange={on('method')}><option>bKash</option><option>Nagad</option></select>
   {num?<p>Send Money to <b>{num}</b> ({f.method}), then enter the details.</p>:<p className="err">{f.method} is not available yet.</p>}
   <F l="Your name" value={f.name||''} onChange={on('name')} maxLength={100}/><F l="Your app mobile number (01XXXXXXXXX)" value={f.phone||''} onChange={on('phone')} pattern="01[0-9]{9}" inputMode="numeric"/><F l="Transaction ID (TrxID)" value={f.trxid||''} onChange={on('trxid')}/>
   <button className="btn" disabled={busy||!num}>Submit payment</button></form>}<p role="status">{m}</p></>}
export function SupportForm(){const[m,setM]=useState('')
 async function send(e){e.preventDefault();const el=e.target,d=Object.fromEntries(new FormData(el))
  const{error}=await sb.from('contact_messages').insert(d);if(error)return setM('Could not send. Please try again.');el.reset();setM('Message sent.')}
 return<form className="card" onSubmit={send}><h2>Open a support ticket</h2><F l="Name" name="name" maxLength={100}/><F l="Email or mobile" name="email" maxLength={200}/><label>Problem</label><textarea className="in" name="message" required maxLength={3000}/><button className="btn">Send</button><p role="status">{m}</p></form>}
export function Payments(){const[rows,load,err,setErr]=useRows('payments','created_at'),[q,setQ]=useState('')
 async function mark(p,status){if(!confirm(`${status}: ${p.trxid} ৳${p.amount}?`))return
  const{error}=await sb.from('payments').update({status,expires_at:status==='approved'?new Date(Date.now()+p.days*864e5).toISOString():null}).eq('id',p.id);if(error)return setErr(error.message);load()}
 const active=rows.filter(p=>p.status==='approved'&&new Date(p.expires_at)>new Date())
 return<div className="card"><h3>Users & subscriptions ({active.length} active)</h3><p className="err">{err}</p><input className="in" placeholder="Search number or TrxID" value={q} onChange={e=>setQ(e.target.value)}/>
  {rows.filter(p=>(p.phone+p.trxid).includes(q.toUpperCase())).map(p=><div key={p.id}><p><b>{p.name}</b> · {p.phone}<br/>{p.plan_name} · ৳{p.amount} · {p.method} · {p.trxid}<br/><span className="mu">{p.status}{p.expires_at&&` until ${new Date(p.expires_at).toLocaleDateString()}`}</span></p>{p.status==='pending'&&<><button className="btn" onClick={()=>mark(p,'approved')}>Approve</button> <button className="btn" onClick={()=>mark(p,'rejected')}>Reject</button></>}</div>)}</div>}
export function Pricing(){const[rows,load,err,setErr]=useRows('plans','price'),[a,loadA,,]=useRows('announcements','created_at'),[nums,setN]=useState({}),[ai,setAi]=useState({}),[m,setM]=useState('')
 useEffect(()=>{sb.from('website_content').select('*').in('key',['bkash_number','nagad_number']).then(r=>setN(Object.fromEntries((r.data||[]).map(i=>[i.key,i.value]))))
  sb.from('ai_config').select('*').maybeSingle().then(r=>setAi(r.data||{}))},[])
 const done=(r,load)=>{setM(r.error?r.error.message:'Saved.');load&&load()}
 const add=(table,load)=>async e=>{e.preventDefault();const el=e.target,r=await sb.from(table).insert(Object.fromEntries(new FormData(el)));if(!r.error)el.reset();done(r,load)}
 const del=async(table,id,load)=>confirm('Delete?')&&done(await sb.from(table).delete().eq('id',id),load)
 return<><p role="status">{m||err}</p>
  <div className="card"><h3>bKash & Nagad numbers</h3>{['bkash_number','nagad_number'].map(k=><F key={k} l={k.replace('_',' ')} value={nums[k]||''} onChange={e=>setN({...nums,[k]:e.target.value})}/>)}<button className="btn" onClick={async()=>done(await sb.from('website_content').upsert(Object.entries(nums).map(([key,value])=>({key,value}))))}>Save numbers</button></div>
  <div className="card"><h3>Premium plans</h3>{rows.map(p=><p key={p.id}>{p.name} · ৳{p.price} · {p.days} days <button className="btn" onClick={()=>del('plans',p.id,load)}>Delete</button></p>)}<form onSubmit={add('plans',load)}><F l="Plan name" name="name"/><F l="Price (৳)" name="price" type="number" min="1"/><F l="Days" name="days" type="number" min="1"/><label>Details</label><textarea className="in" name="details"/><button className="btn">Add plan</button></form></div>
  <div className="card"><h3>Website announcements</h3>{a.map(x=><p key={x.id}>{x.message} <button className="btn" onClick={()=>del('announcements',x.id,loadA)}>Delete</button></p>)}<form onSubmit={add('announcements',loadA)}><F l="New announcement" name="message"/><button className="btn">Publish</button></form></div>
  <div className="card"><h3>AI provider</h3><p className="mu">Never type an API key here. Keys belong in server secrets.</p>{['provider','model'].map(k=><F key={k} l={k} value={ai[k]||''} onChange={e=>setAi({...ai,[k]:e.target.value})}/>)}<button className="btn" onClick={async()=>done(await sb.from('ai_config').upsert({id:1,provider:ai.provider||'',model:ai.model||''}))}>Save</button></div></>}
export function Tickets(){const[rows,load,err]=useRows('contact_messages','created_at')
 return<div className="card"><h3>Support tickets</h3><p className="err">{err}</p>{rows.map(t=><div key={t.id}><p><b>{t.name}</b> · {t.email} · <span className="mu">{t.status}</span><br/>{t.message}</p><button className="btn" onClick={async()=>{await sb.from('contact_messages').update({status:t.status==='open'?'closed':'open'}).eq('id',t.id);load()}}>{t.status==='open'?'Close':'Reopen'}</button></div>)}</div>}
