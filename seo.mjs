// Runs after "vite build": writes a real HTML file per page, plus sitemap, robots, 404.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from 'node:fs'
import {PAGES,LINKS} from './pages.js'
const env=process.env
const SB=env.VITE_SUPABASE_URL||'https://hzrlheynaxjzenxkqfth.supabase.co',KEY=env.VITE_SUPABASE_ANON_KEY||'sb_publishable_o6ZBN_XNPHL2gYHx2nDUaQ_zFA2VJVs'
const get=async q=>{try{const r=await fetch(`${SB}/rest/v1/${q}`,{headers:{apikey:KEY},signal:AbortSignal.timeout(10000)});if(!r.ok)throw r.status;return await r.json()}catch(e){console.warn('SEO: could not read',q.split('?')[0],String(e));return[]}}
const kv=a=>Object.fromEntries(a.map(i=>[i.key,i.value]))
const [c,s,feat,faq,rel,soc]=await Promise.all([get('website_content?select=*').then(kv),get('app_settings?select=*').then(kv),get('app_features?select=*&order=sort'),get('faq_items?select=*&order=sort'),get('app_releases?select=*&is_published=eq.true&order=released_at.desc'),get('social_links?select=*&order=sort')])
let site=(c.site_url||env.SITE_URL||env.VERCEL_PROJECT_PRODUCTION_URL||env.URL||'https://moina-ai-website-alpha.vercel.app').trim().replace(/\/+$/,'')
if(site&&!/^https?:/.test(site))site='https://'+site
if(!site)console.warn('SEO: set SITE_URL, otherwise canonical and sitemap are skipped.')
const esc=x=>String(x??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))
const snap=JSON.stringify({c,s,rel,feat,faq,soc,shots:[]}).replace(/</g,'\\u003c')
const off=c.noindex==='yes',skip=(c.sitemap_exclude||'').split(/[\s,]+/)
const base=readFileSync('dist/index.html','utf8').replace(/<title>.*?<\/title>/s,'')
const image=s.og_image_url||(site&&site+'/og.png')
const para=t=>String(t).split(/\n+/).map(x=>`<p>${esc(x)}</p>`).join('')
function render(path,pg,noindex){
 const title=path==='/'&&c.seo_title&&c.seo_title!=='MOiNA AI'?c.seo_title:pg.t
 const desc=path==='/'&&c.seo_description?c.seo_description:pg.d
 const url=site&&site+path
 const meta=(a,n,v)=>v?`<meta ${a}="${n}" content="${esc(v)}">`:''
 let head=`<title>${esc(title)}</title>`+meta('name','description',desc)+meta('name','robots',noindex||off?'noindex,nofollow':'index,follow')
 if(!noindex){head+=(url?`<link rel="canonical" href="${esc(path==='/'&&c.canonical_url||url)}">`:'')+meta('property','og:type','website')+meta('property','og:site_name','MOiNA AI')+meta('property','og:title',title)+meta('property','og:description',desc)+meta('property','og:url',url)+meta('property','og:image',image)+meta('name','twitter:card','summary_large_image')+meta('name','twitter:title',title)+meta('name','twitter:description',desc)+meta('name','twitter:image',image)+meta('name','keywords',c.seo_keywords)}
 if(path==='/')head+=(base.includes('google-site-verification')?'':meta('name','google-site-verification',c.google_verification))+meta('name','msvalidate.01',c.bing_verification)
 if(path==='/'&&site){const org={'@type':'Organization',alternateName:['Moina AI','ময়না এআই'],'@id':site+'/#org',name:'MOiNA AI',url:site+'/',logo:s.logo_url||site+'/icon-512.png',sameAs:soc.map(l=>l.url).filter(u=>/^https:/.test(u))}
  const r=rel.find(x=>x.platform==='android'&&x.is_latest)
  const graph=[org,{'@type':'WebSite',name:'MOiNA AI',alternateName:['Moina AI','ময়না এআই'],url:site+'/',publisher:{'@id':org['@id']}}]
  if(r)graph.push({'@type':'SoftwareApplication',name:'MOiNA AI',operatingSystem:'Android',applicationCategory:'UtilitiesApplication',softwareVersion:r.version,...(r.min_os?{operatingSystem:r.min_os}:{}),downloadUrl:site+'/download'})
  head+=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script>`}
 let body=`<h1>${esc(path==='/'&&c.hero_title||pg.h)}</h1>`+(pg.key&&c[pg.key]?para(c[pg.key]):pg.p.map(para).join(''))
 if(path==='/'&&c.description)body+=para(c.description)
 if(path==='/'||path==='/features')body+=feat.map(f=>`<h2>${esc(f.title)}</h2><p>${esc(f.description)}</p>`).join('')
 if(path==='/faq')body+=faq.map(f=>`<h2>${esc(f.question)}</h2><p>${esc(f.answer)}</p>`).join('')
 if(path==='/versions'||path==='/download')body+=rel.map(r=>`<h2>Version ${esc(r.version)} (${esc(r.platform)})</h2>${r.file_size?`<p>Size: ${(r.file_size/1048576).toFixed(1)} MB${r.min_os?` · Requires ${esc(r.min_os)}`:''}</p>`:''}${para(r.notes||'')}${path==='/download'&&r.is_latest&&r.platform==='android'&&/^https:/.test(r.store_url||'')?`<p><a href="${esc(r.store_url)}">Download MOiNA AI APK ${esc(r.version)}</a></p>`:''}`).join('')
 if(path==='/contact')body+=soc.map(l=>`<p><a href="${esc(l.url)}">${esc(l.label)}</a></p>`).join('')
 body+=`<nav>${LINKS.map(([h,l])=>`<a href="${h}">${l}</a>`).join(' ')}</nav>`
 return base.replace('</head>',()=>head+`<script type="application/json" id="snap">${snap}</script></head>`).replace('<div id="root"></div>',()=>`<div id="root"><main class="w">${body}</main></div>`)
}
for(const [path,pg] of Object.entries(PAGES))writeFileSync(`dist/${path==='/'?'index':path.slice(1)}.html`,render(path,pg))
writeFileSync('dist/admin.html',render('/admin',{t:'Admin – MOiNA AI',h:'Admin',d:'',p:[]},true))
writeFileSync('dist/404.html',render('/404',{t:'Page not found – MOiNA AI',h:'Page not found',d:'',p:['This page does not exist.']},true))
writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\n${site?`Sitemap: ${site}/sitemap.xml\n`:''}`)
if(site)writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(PAGES).filter(p=>!off&&!skip.includes(p)).map(p=>`<url><loc>${esc(site+p)}</loc></url>`).join('\n')}\n</urlset>\n`)
for(const f of ['og.png','icon-512.png','icon-192.png','apple-touch-icon.png','favicon.png','site.webmanifest','sw.js'])if(existsSync(f))copyFileSync(f,'dist/'+f)
if(env.INDEXNOW_KEY&&/^[a-zA-Z0-9-]{8,128}$/.test(env.INDEXNOW_KEY))writeFileSync(`dist/${env.INDEXNOW_KEY}.txt`,env.INDEXNOW_KEY)
