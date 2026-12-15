import {useEffect,useState,lazy,Suspense} from 'react'
import {PAGES,LINKS} from './pages'
import {sb,ok} from './supabase'
const Admin=lazy(()=>import('./Admin'))
import Logo,{LogoCtx} from './Logo'
import './styles.css'
import {Banner,Premium,SupportForm} from './Business'
const fmt=b=>b?(b/1048576).toFixed(1)+' MB':'—'
const usePath=()=>{const get=()=>{if(location.hash.startsWith('#/')){const o=location.hash.slice(1).replace(/^\/page\//,'/').replace('/support_contact','/contact');history.replaceState(null,'',o)}return location.pathname.replace(/\.html$/,'').replace(/(.)\/$/,'$1').replace(/^\/index$/,'/')}
 const[p,s]=useState(get);useEffect(()=>{const f=()=>s(get()),k=e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||a.target||a.origin!==location.origin||a.hasAttribute('download')||!a.getAttribute('href').startsWith('/'))return;e.preventDefault();history.pushState(null,'',a.href);f();scrollTo(0,0)}
 addEventListener('popstate',f);addEventListener('hashchange',f);document.addEventListener('click',k);return()=>{removeEventListener('popstate',f);removeEventListener('hashchange',f);document.removeEventListener('click',k)}},[]);return p}
const snap=()=>{try{return JSON.parse(document.getElementById('snap').textContent)}catch{return{c:{},s:{},rel:[],feat:[],faq:[],soc:[],shots:[]}}}
function useSite(){
 const[d,setD]=useState(snap),[err,setErr]=useState(''),[attempt,setAttempt]=useState(0)
 useEffect(()=>{
  let active=true
  if(!ok){setErr('Live content is temporarily unavailable. Showing the latest published website content.');return()=>{active=false}}
  const q=t=>sb.from(t).select('*')
  const requests=[q('website_content'),q('app_settings'),q('app_releases').eq('is_published',true).order('released_at',{ascending:false}),
   q('app_features').eq('is_published',true).order('sort'),q('faq_items').eq('is_published',true).order('sort'),
   q('social_links').order('sort'),q('app_screenshots').eq('is_published',true).order('sort')]
  Promise.all(requests).then(r=>{
   if(!active)return
   const fallback=snap(),next={...fallback}
   const m=x=>Object.fromEntries((x||[]).map(i=>[i.key,i.value]))
   if(!r[0].error)next.c=m(r[0].data)
   if(!r[1].error)next.s=m(r[1].data)
   if(!r[2].error)next.rel=r[2].data||[]
   if(!r[3].error)next.feat=r[3].data||[]
   if(!r[4].error)next.faq=r[4].data||[]
   if(!r[5].error)next.soc=r[5].data||[]
   if(!r[6].error)next.shots=r[6].data||[]
   setD(next)
   setErr(r.some(x=>x.error)?'Some live content could not be refreshed. Showing available published content.':'')
  }).catch(()=>{
   if(active)setErr('Connection problem. Showing the latest published website content.')
  })
  if(navigator.onLine)sb.from('download_statistics').insert({platform:'web',event:'visit'}).then(()=>{}).catch(()=>{})
  return()=>{active=false}
 },[attempt])
 const retry=()=>{setErr('Refreshing website content…');setAttempt(x=>x+1)}
 return{...d,err,retry}
}
function Download({site,platform}){
 const{s,rel}=site,[p,setP]=useState(null),[msg,setMsg]=useState('')
 const list=rel.filter(r=>r.platform===platform),r=list.find(x=>x.is_latest)||list[0]
 const enabled=s[platform+'_enabled']!==false
 async function go(){
  setMsg('');setP(0)
  if(platform==='ios'){const u=r?.store_url||r?.testflight_url;if(!u){setP(null);return}
   open(u,'_blank','noopener');sb.from('download_statistics').insert({release_id:r.id,platform:'ios',event:'request'}).then(()=>{});setP(null);return}
  if(!r.file_path){sb.from('download_statistics').insert({release_id:r.id,platform:'android',event:'request'}).then(()=>{});setP(null);open(r.store_url,'_blank','noopener');return}
  try{
   await sb.from('download_statistics').insert({release_id:r.id,platform:'android',event:'request'})
   const{data,error}=await sb.storage.from('app-releases').createSignedUrl(r.file_path,120)
   if(error)throw error
   const res=await fetch(data.signedUrl);if(!res.ok)throw new Error('Download failed ('+res.status+')')
   const tot=+res.headers.get('content-length')||r.file_size,rd=res.body.getReader(),ch=[];let got=0
   for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;setP(Math.round(got/tot*100))}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch));a.download=`MOiNA-AI-${r.version}.apk`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   await sb.from('download_statistics').insert({release_id:r.id,platform:'android',event:'completed'})
   setMsg('Download finished.')
  }catch(e){setMsg('Could not download: '+e.message)}
  setP(null)
 }
 const label=platform==='android'?'Android':'iOS'
 if(!enabled||!r||(platform==='ios'&&!(r.store_url||r.testflight_url))||(platform==='android'&&!r.file_path&&!r.store_url))return<div className="card"><h3>{label}</h3><p className="mu">Coming soon.</p></div>
 return<div className="card"><h3>{label}</h3><p className="mu">Version {r.version} · {platform==='android'?fmt(r.file_size)+' · ':''}{new Date(r.released_at).toLocaleDateString()}{r.min_os&&` · Requires ${r.min_os}`}</p>
  <p style={{whiteSpace:'pre-wrap'}}>{r.notes}</p>
  <button className="btn" disabled={p!==null} onClick={go}>{p!==null?`Downloading ${p}%`:platform==='ios'?'Open on iOS':'Download APK'}</button>
  {p!==null&&<div className="bar" style={{marginTop:14}}><i style={{width:p+'%'}}/></div>}{msg&&<p className={msg.startsWith('Could')?'err':'okc'}>{msg}</p>}</div>
}
const Page=({t,text})=><div className="card"><h2>{t}</h2><p style={{whiteSpace:'pre-wrap'}}>{text||'Nothing published yet.'}</p></div>
function InstallWebsite(){
 const[prompt,setPrompt]=useState(null),[done,setDone]=useState(false)
 useEffect(()=>{
  const ready=e=>{e.preventDefault();setPrompt(e)}
  const installed=()=>{setDone(true);setPrompt(null)}
  addEventListener('beforeinstallprompt',ready)
  addEventListener('appinstalled',installed)
  return()=>{removeEventListener('beforeinstallprompt',ready);removeEventListener('appinstalled',installed)}
 },[])
 if(!prompt||done)return null
 return <button className="btn" type="button" onClick={async()=>{await prompt.prompt();setPrompt(null)}}>Install website</button>
}
function Welcome(){
 const[st,setSt]=useState(()=>{try{return sessionStorage.getItem('w')||location.pathname!=='/'||location.hash.length>1?'gone':'on'}catch{return'on'}})
 const done=()=>{try{sessionStorage.setItem('w','1')}catch{};setSt('out');setTimeout(()=>setSt('gone'),700)}
 useEffect(()=>{if(st!=='on')return;const t=setTimeout(done,2800);return()=>clearTimeout(t)},[])
 if(st==='gone')return null
 return<div className={'welcome '+(st==='out'?'out':'')} onClick={done}><Logo size={150}/><h1>MOiNA AI</h1><p className="mu">Welcome. Your intelligent AI companion.</p><div className="wbar"><i/></div></div>
}
export default function App(){
 const h=usePath(),site=useSite(),{c,s}=site
 useEffect(()=>{const pg=PAGES[h];document.title=h==='/'&&c.seo_title&&c.seo_title!=='MOiNA AI'?c.seo_title:pg?.t||'MOiNA AI';if(s.accent)document.documentElement.style.setProperty('--ac',s.accent)
  if(s.favicon_url){let l=document.querySelector('link[rel="icon"]');if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}l.href=s.favicon_url}
  if(s.og_image_url){let m=document.querySelector('meta[property="og:image"]');if(!m){m=document.createElement('meta');m.setAttribute('property','og:image');document.head.appendChild(m)}m.content=s.og_image_url}},[c,s,h])
 if(h==='/admin')return<Suspense fallback={<p className="w">Loading…</p>}><Admin/></Suspense>
 if(s.maintenance===true)return<div className="w"><div className="card" style={{marginTop:60}}><h2>We'll be back soon</h2><p className="mu">The site is under maintenance.</p></div></div>
 const latest=site.rel.find(r=>r.platform==='android'&&r.is_latest)
 let body
 const pg=PAGES[h]
 const text=k=>(pg.key&&c[pg.key])||pg.p.join('\n\n')
 const features=site.feat.length>0&&<div className="grid">{site.feat.map(f=><div className="card" key={f.id}><h2>{f.title}</h2><p className="mu">{f.description}</p></div>)}</div>
 const faqs=site.faq.map(f=><details key={f.id}><summary><b>{f.question}</b></summary><p className="mu">{f.answer}</p></details>)
 if(!pg)body=<div className="card"><h1>Page not found</h1><a href="/">Go to home page</a></div>
 else if(h!=='/')body=<><h1>{pg.h}</h1><div className="card"><p style={{whiteSpace:'pre-wrap'}}>{text()}</p></div>
  {h==='/download'&&<div className="grid"><Download site={site} platform="android"/><Download site={site} platform="ios"/></div>}
  {h==='/features'&&features}{h==='/premium'&&<Premium c={c}/>}{h==='/contact'&&<SupportForm/>}{h==='/faq'&&site.faq.length>0&&<div className="card">{faqs}</div>}
  {h==='/versions'&&<div className="card">{site.rel.length?<table><tbody>{site.rel.map(r=><tr key={r.id}><td>{r.platform}</td><td>{r.version}</td><td>{new Date(r.released_at).toLocaleDateString()}</td><td style={{whiteSpace:'pre-wrap'}}>{r.notes}</td></tr>)}</tbody></table>:<p className="mu">No releases yet.</p>}</div>}
  {h==='/contact'&&<p>{site.soc.map(l=><a key={l.id} href={l.url} rel="noopener" style={{marginRight:16}}>{l.label}</a>)}</p>}
  <p>{LINKS.filter(([u])=>u!==h).slice(0,4).map(([u,l])=><a key={u} href={u} style={{marginRight:16}}>{l}</a>)}</p></>
 else body=<>
  <section className="neo-hero">
   <div className="neo-copy">
    <span className="eyebrow"><i/> NEXT-GENERATION PERSONAL AI</span>
    <h1>{c.hero_title||'Meet MOiNA AI'}</h1>
    <h2>{c.hero_subtitle||'Your Smart AI Assistant for a Smarter Life'}</h2>
    <p>{c.description||'Chat, search, translate and get things done with your personal AI companion. Fast, helpful and always within reach.'}</p>
    <div className="neo-actions"><a className="btn primary" href="/download">⇩ &nbsp; Download APK</a><a className="btn secondary" href="/features">Explore Features&nbsp; →</a></div>
    <div className="neo-langs"><span>বাংলা</span><span>English</span><span>সিলেটি</span></div>
   </div>
   <div className="neo-visual">
    <div className="orbit orbit-a"></div><div className="orbit orbit-b"></div>
    <div className="neo-core"><div className="core-glow"></div><div className="core-letter">M</div><small>MOiNA AI</small></div>
    <div className="visual-chip chip-one">◉ &nbsp; Voice Assistant</div><div className="visual-chip chip-two">✧ &nbsp; Smart AI</div>
    {s.hero_image_url&&<img className="neo-custom-art" src={s.hero_image_url} alt="MOiNA AI assistant"/>}
   </div>
   <aside className="status-panel"><div className="status-head"><span className="status-dot"></span> AI SYSTEM <b>ONLINE</b></div><div className="status-line"><span>✦</span><div><small>Experience</small><b>Personal AI</b></div></div><div className="status-line"><span>◉</span><div><small>Languages</small><b>Bangla · English · Sylheti</b></div></div><div className="status-line"><span>⌁</span><div><small>Platform</small><b>Android Assistant</b></div></div></aside>
  </section>
  <section className="neo-feature-wrap"><div className="section-heading"><span>WHAT MOiNA CAN DO</span><h2>One assistant. More possibilities.</h2></div>
   <div className="neo-feature-grid">
    {(site.feat.length?site.feat:[{id:'chat',title:'Smart Chat',description:'Get helpful answers and ideas.'},{id:'voice',title:'Voice Assistant',description:'Speak naturally with MOiNA.'},{id:'language',title:'Multi Language',description:'Bangla, English and Sylheti support.'},{id:'control',title:'Personal Assistant',description:'Useful tools in one place.'},{id:'secure',title:'Privacy Focused',description:'Your experience, with control.'},{id:'premium',title:'Premium Features',description:'Unlock more capabilities.'}]).map((f,i)=><article className="neo-feature" key={f.id}><span className="feature-icon">{['◈','◉','文','⌘','⬡','◇'][i%6]}</span><h3>{f.title}</h3><p>{f.description}</p></article>)}
   </div>
  </section>
  {site.shots.length>0&&<section className="neo-section"><div className="section-heading"><span>APP PREVIEW</span><h2>See MOiNA in action</h2></div><div className="neo-shot-grid">{site.shots.map(x=><img key={x.id} src={x.url} alt="MOiNA AI app screenshot" loading="lazy"/>)}</div></section>}
  {latest&&<section className="neo-release"><div><span className="eyebrow">LATEST RELEASE</span><h2>MOiNA AI {latest.version}</h2><p>{latest.notes||'Explore the latest improvements and features.'}</p></div><a className="btn primary" href="/download">Get the latest version →</a></section>}
  {site.faq.length>0&&<section className="neo-section"><div className="section-heading"><span>HELP CENTER</span><h2>Frequently asked questions</h2></div><div className="card">{site.faq.map(f=><details key={f.id}><summary><b>{f.question}</b></summary><p className="mu">{f.answer}</p></details>)}</div></section>}
 </>
 return<LogoCtx.Provider value={s.logo_url||''}><Welcome/><div className="site-shell"><div className="site-topline"><span><i/> MOiNA AI IS READY TO HELP</span><span>YOUR PERSONAL AI ASSISTANT</span></div><header className="neo-nav"><a className="brand" href="/"><Logo size={44}/><span><b>{c.site_title||'MOiNA AI'}</b><small>Your Personal AI Assistant</small></span></a><nav><a href="/">Home</a><a href="/features">Features</a><a href="/download">Download</a><a href="/premium">♛ Premium</a><a href="/faq">FAQ</a><a href="/versions">Versions</a><a href="/contact">Support</a></nav><div className="nav-right"><a className="login-link" href="/admin">Admin</a><InstallWebsite/></div></header>
  <main className="site-content">
   {site.err&&<div className="card" role="status"><p className="mu">{site.err}</p><button className="btn" type="button" onClick={site.retry}>Retry connection</button></div>}
   <Banner/>{body}
  </main>
  <footer className="neo-footer"><div className="footer-brand"><Logo size={38}/><b>MOiNA AI</b><p>Your personal AI assistant.</p></div><div className="footer-links"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/android-ai-assistant">Android AI assistant</a><a href="/ai-voice-assistant">AI voice assistant</a><a href="/admin">Admin login</a></div><div className="footer-social">{site.soc.map(l=><a key={l.id} href={l.url} rel="noopener">{l.label}</a>)}</div><small>{c.footer_text||'© MOiNA AI. All rights reserved.'}</small></footer>
 </div></LogoCtx.Provider>
}
