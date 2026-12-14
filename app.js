const CATS=['Trains','Luxury Travel','Indian Railways','UK Travel','Train Shorts'];
const DEF={siteName:'VidPress',siteUrl:'https://your-site.netlify.app',desc:'Best luxury train & travel videos daily: Pullman, Indian Railways, UK rail journeys and train shorts.',keywords:'luxury train, British Pullman, Indian Railways, UK train travel, train videos',ga:'',suffix:' | VidPress - Luxury Train Videos',about:'VidPress is a video blog about luxury trains, scenic rail journeys and travel. Every post pairs a video with an original summary and quick answers.',email:'contact@example.com',q:'luxury train journey',max:10,interval:'Manual',tpl:'In this video...'};
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const cfg=()=>({...DEF,...ld('vp_cfg',{})});
const saveCfg=c=>{localStorage.setItem('vp_cfg',JSON.stringify(c));push({cfg:c})};
const push=o=>sessionStorage.vpp&&api('posts',o).catch(()=>{});
const getPosts=()=>{let p=ld('vp_posts',null);if(!p){p=seed();savePosts(p)}return p};
const savePosts=p=>{localStorage.setItem('vp_posts',JSON.stringify(p));push({posts:p})};
async function api(fn,body){const r=await fetch('/.netlify/functions/api?a='+fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,pass:sessionStorage.vpp||''})});const j=await r.json().catch(()=>({error:'Function not reachable. Deploy to Netlify first.'}));if(!r.ok||j.error)throw new Error(j.error||'Request failed');return j}
async function loadPosts(){try{const r=await fetch('/.netlify/functions/api?a=posts');if(!r.ok)return false;const j=await r.json();let ch=false;[['posts','vp_posts'],['cfg','vp_cfg']].forEach(([a,k])=>{if(j[a]&&JSON.stringify(j[a])!==localStorage.getItem(k)){localStorage.setItem(k,JSON.stringify(j[a]));ch=true}});return ch}catch(e){return false}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const topic=t=>t.split(/[|–—]|\s-\s/)[0].trim();
const wc=s=>s.trim().split(/\s+/).length;
const cat=t=>{t=t.toLowerCase();return /short/.test(t)?'Train Shorts':/india/.test(t)?'Indian Railways':/\buk\b|london/.test(t)?'UK Travel':/luxury|pullman/.test(t)?'Luxury Travel':'Trains'};
function summary(t,c){const x=topic(t);let a=[`In this video, you explore ${x}, a ${c.toLowerCase()} story that rewards slow, curious viewing.`,
`You will see the carriages, the platforms and the landscapes passing by the window, filmed so that you feel as if you are travelling along.`,
`The footage shows small details that most travellers miss, such as the polished fittings, the staff preparing for departure and the rhythm of the journey itself.`,
`${x} is interesting because it mixes engineering, history and everyday human moments in one experience.`,
`Trains like this show how people once travelled, and how that tradition is kept alive today for new passengers.`,
`While watching, you will learn how the route is planned, what makes the experience different from an ordinary trip, and what to expect if you want to try it yourself.`,
`You will also pick up practical ideas, from the best time to travel to what to notice when you board.`,
`The pace is relaxed, so it works well on a phone during a break or on a big screen in the evening.`,
`If you enjoy rail travel, scenery or simply learning how things work, this video gives you a clear and enjoyable picture of the journey.`,
`Watch it to the end, then read the questions below for quick answers about ${x}.`];
while(wc(a.join(' '))>220)a.splice(a.length-2,1);return a.join(' ')}
const faqs=t=>{const x=topic(t);return[{q:`What is ${x}?`,a:`${x} is the subject of this video, a rail travel feature that shows the journey, the train and the places along the route. It gives viewers a close look without needing to travel.`},{q:`Why is ${x} worth watching?`,a:`It combines real footage, history and travel ideas in one short watch. You learn what makes the experience special and what to look for if you ever travel this way.`},{q:`Where can I find more videos like this?`,a:`Browse the related posts on this page or use the category filters on the VidPress homepage. New luxury train and travel videos are added regularly.`}]};
const tags=t=>[...new Set(topic(t).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>3)),'train video','travel'].slice(0,8);
const svgThumb=t=>'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#0f1115"/><text x="320" y="170" font-size="70" text-anchor="middle">🚂</text><text x="320" y="240" font-size="22" fill="#fff" text-anchor="middle" font-family="Arial">${esc(topic(t).slice(0,34))}</text></svg>`);
function mkPost(title,id,desc,date,author,thumb){const c=cat(title),s=summary(title,c),cf=cfg();return{slug:slug(title),title,category:c,date:date||new Date().toISOString().slice(0,10),author:author||'VidPress Team',videoId:id||'',thumb:thumb||svgThumb(title),ytDesc:desc||'',summary:s,faqs:faqs(title),tags:tags(title),seoTitle:title+cf.suffix,metaDesc:s.slice(0,155)}}
function seed(){return['British Pullman Luxury Train Full Journey','Indian Railways VIP Journey in a Palace-Style Coach','Scenic UK Train Ride from London to the Highlands','Inside the Orient Express Luxury Sleeper Cabin','Train Shorts: Steam Engine Leaving the Station','Vande Bharat Express India High Speed Train Tour'].map((t,i)=>mkPost(t,'','Example post. Add a YouTube API key in the admin panel to load real videos.',`2026-12-${String(10-i).padStart(2,'0')}`))}
const dec=s=>{const e=document.createElement('textarea');e.innerHTML=s;return e.value};
async function fetchYT(q,max){return (await api('yt',{q,max})).items||[]}
async function generate(q){const c=cfg();const items=await fetchYT(q||c.q,c.max),p=getPosts();let n=0;items.forEach(v=>{const s=v.snippet,id=v.id.videoId;if(!id||p.some(x=>x.videoId===id))return;const post=mkPost(dec(s.title),id,s.description,s.publishedAt.slice(0,10),s.channelTitle,s.thumbnails.high?.url||s.thumbnails.default.url);if(p.some(x=>x.slug===post.slug))post.slug+='-'+id.slice(0,4);p.unshift(post);n++});savePosts(p);return n}
function sitemap(){const c=cfg(),b=c.siteUrl.replace(/\/$/,'');return`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${b}/</loc></url>\n`+['about','contact','privacy','terms'].map(p=>`<url><loc>${b}/#/p/${p}</loc></url>\n`).join('')+getPosts().map(p=>`<url><loc>${b}/#/post/${p.slug}</loc><lastmod>${p.date}</lastmod></url>\n`).join('')+'</urlset>'}

const S={cat:'All',q:''},$=s=>document.querySelector(s),C=cfg(),base=()=>C.siteUrl.replace(/\/$/,'');
const menu=[['Home','#/'],['Trains','#/c/Trains'],['Luxury Travel','#/c/Luxury Travel'],['Indian Railways','#/c/Indian Railways'],['UK Travel','#/c/UK Travel'],['Train Shorts','#/c/Train Shorts'],['About','#/p/about'],['Contact','#/p/contact']];
$('#nav').innerHTML=menu.map(m=>`<a href="${m[1]}">${m[0]}</a>`).join('');
$('#fl').innerHTML=[['About Us','about'],['Contact Us','contact'],['Privacy Policy','privacy'],['Terms','terms'],['Copyright','copyright'],['Sitemap','sitemap']].map(m=>`<a href="#/p/${m[1]}">${m[0]}</a>`).join('');
$('#copy').textContent=`© ${new Date().getFullYear()} ${C.siteName}. All rights reserved.`;
if(C.ga){const s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+C.ga;document.head.append(s);window.dataLayer=[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',C.ga)}
function meta(title,desc,img,url,ld){document.title=title;const set=(sel,attr,v)=>{let e=$(sel);if(!e){e=document.createElement(sel.startsWith('link')?'link':'meta');const m=sel.match(/\[(\w+:?\w*)="([^"]+)"\]/);e.setAttribute(m[1],m[2]);document.head.append(e)}e.setAttribute(attr,v)};
set('meta[name="description"]','content',desc);set('meta[name="keywords"]','content',C.keywords);set('link[rel="canonical"]','href',url);set('meta[property="og:title"]','content',title);set('meta[property="og:description"]','content',desc);set('meta[property="og:image"]','content',img||'');$('#ld').textContent=JSON.stringify(ld)}
const card=p=>`<a class="card" href="#/post/${p.slug}"><img loading="lazy" src="${esc(p.thumb)}" alt="${esc(p.title)}"><div class="b"><span class="badge">${esc(p.category)}</span><h3>${esc(p.title)}</h3><small>${p.date} · ${esc(p.author)}</small><p>${esc(p.summary.slice(0,110))}...</p></div></a>`;
function grid(){const q=S.q.toLowerCase(),l=getPosts().filter(p=>(S.cat=='All'||p.category==S.cat)&&(!q||(p.title+p.summary+p.tags.join(' ')).toLowerCase().includes(q)));$('#grid').innerHTML=l.map(card).join('')||'<p>No videos match. Try another word or category.</p>';document.querySelectorAll('.pills button').forEach(b=>b.classList.toggle('on',b.dataset.c==S.cat))}
function home(){meta(`${C.siteName} - Luxury Train & Travel Video Blog`,C.desc,'',base()+'/',{'@context':'https://schema.org','@type':'WebSite',name:C.siteName,url:base()+'/',potentialAction:{'@type':'SearchAction',target:base()+'/?q={q}','query-input':'required name=q'}});
$('#app').innerHTML=`<div class="hero"><h1>Best Luxury Train & Travel Videos Daily</h1><input id="s" type="search" placeholder="Search trains, routes, journeys..." value="${esc(S.q)}"></div><div class="pills">${['All',...CATS].map(c=>`<button data-c="${c}">${c}</button>`).join('')}</div><div class="grid" id="grid"></div>`;
$('#s').oninput=e=>{S.q=e.target.value;grid()};document.querySelectorAll('.pills button').forEach(b=>b.onclick=()=>{S.cat=b.dataset.c;grid()});grid()}
function post(sl){const all=getPosts(),i=all.findIndex(p=>p.slug==sl),p=all[i];if(!p)return $('#app').innerHTML='<p>Post not found. <a href="#/">Back to home</a></p>';
const url=`${base()}/#/post/${p.slug}`,rel=all.filter(x=>x.category==p.category&&x!==p).slice(0,3),pr=all[i-1],nx=all[i+1],enc=encodeURIComponent;
meta(p.seoTitle,p.summary.slice(0,155),p.thumb,url,[{'@context':'https://schema.org','@type':'Article',headline:p.title,image:p.thumb,datePublished:p.date,author:{'@type':'Person',name:p.author},publisher:{'@type':'Organization',name:C.siteName},description:p.summary.slice(0,155),mainEntityOfPage:url},{'@context':'https://schema.org','@type':'FAQPage',mainEntity:p.faqs.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))}]);
$('#app').innerHTML=`<article><h1>${esc(p.title)}</h1><p class="meta"><span class="badge">${esc(p.category)}</span> ${p.date} · ${esc(p.author)}</p>
<div class="vid">${p.videoId?`<iframe src="https://www.youtube.com/embed/${p.videoId}" title="${esc(p.title)}" allowfullscreen loading="lazy" allow="accelerometer;encrypted-media;picture-in-picture"></iframe>`:'<div>Example post. Add a YouTube API key in the admin panel to load real videos.</div>'}</div>
<h2>Summary</h2><p>${esc(p.summary)}</p>
<details class="yt"><summary>Original YouTube Description</summary><p>${esc(p.ytDesc)||'Not available.'}</p></details>
<p>${p.tags.map(t=>`<span class="tag">#${esc(t)}</span>`).join('')}</p>
<p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${enc(p.title+' '+url)}">WhatsApp</a><a class="btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc(p.title)}&url=${enc(url)}">X</a><a class="btn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}">Facebook</a><button class="btn" id="cp">Copy Link</button></p>
<h2>FAQ</h2>${p.faqs.map(f=>`<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
<div class="nav2"><span>${pr?`<a href="#/post/${pr.slug}">← Previous</a>`:''}</span><span>${nx?`<a href="#/post/${nx.slug}">Next →</a>`:''}</span></div>
<h2>Related Posts</h2><div class="grid">${rel.map(r=>`<a class="card" href="#/post/${r.slug}"><img loading="lazy" src="${esc(r.thumb)}" alt="${esc(r.title)}"><div class="b"><h3>${esc(r.title)}</h3></div></a>`).join('')||'<p>No related posts yet.</p>'}</div></article>`;
$('#cp').onclick=e=>{navigator.clipboard?.writeText(url);e.target.textContent='Copied!'}}
function page(n){const T={about:['About Us',`<p>${esc(C.about)}</p><p>Our summaries and FAQs are written originally for each video. Videos play from YouTube and belong to their creators.</p>`],
contact:['Contact Us',`<p>Questions, video suggestions or removal requests? Email us at <a href="mailto:${esc(C.email)}"><b>${esc(C.email)}</b></a>. We reply within a few days.</p>`],
privacy:['Privacy Policy','<p>We do not ask for accounts or personal details. Your browser may store preferences locally. Embedded YouTube videos and optional Google Analytics may set cookies under their own policies.</p><p>We never sell personal data. Contact us to ask about any data question.</p>'],
terms:['Terms of Use','<p>Content here is for information and entertainment. Videos are owned by their creators and embedded through YouTube. Do not copy our original text without permission. We may change or remove content at any time.</p>'],
copyright:['Copyright',`<p>© ${new Date().getFullYear()} ${esc(C.siteName)}. Original summaries and FAQs are protected. Video content belongs to the respective YouTube channels. To request removal, email ${esc(C.email)}.</p>`],
sitemap:['Sitemap','<ul>'+menu.map(m=>`<li><a href="${m[1]}">${m[0]}</a></li>`).join('')+getPosts().map(p=>`<li><a href="#/post/${p.slug}">${esc(p.title)}</a></li>`).join('')+'</ul><p><a href="sitemap.xml">sitemap.xml</a></p>']}[n]||['Not found','<p>Page not found.</p>'];
meta(`${T[0]} | ${C.siteName}`,C.desc,'',`${base()}/#/p/${n}`,{'@context':'https://schema.org','@type':'WebPage',name:T[0]});$('#app').innerHTML=`<article><h1>${T[0]}</h1>${T[1]}</article>`}
function adminRoute(){if(!$('meta[name=robots]'))document.head.insertAdjacentHTML('beforeend','<meta name="robots" content="noindex">');document.title='Admin | VidPress';sessionStorage.vpa?dash():login()}
function route(){const h=location.hash.slice(2).split('/'),a=decodeURIComponent(h.slice(1).join('/'));scrollTo(0,0);
if(h[0]=='admin')adminRoute();else if(h[0]=='post')post(a);else if(h[0]=='p')page(a);else{if(h[0]=='c')S.cat=a;else if(!h[0])S.cat='All';home()}}
addEventListener('hashchange',route);route();loadPosts().then(c=>c&&location.reload());

let tab='seo';
const say=(t,ok)=>{$('#msg').className='msg '+(ok?'ok':'err');$('#msg').textContent=t};
function login(){$('#app').innerHTML='<div class="box"><h2>Login</h2><input id="pw" type="password" placeholder="Password"><p><button class="btn" id="go">Login</button></p><div class="msg err" id="e"></div></div>';
$('#go').onclick=async()=>{try{sessionStorage.vpp=$('#pw').value;await api('posts',{});await loadPosts();sessionStorage.vpa=1;dash()}catch(e){sessionStorage.removeItem('vpp');$('#e').textContent=e.message}};$('#pw').onkeydown=e=>e.key=='Enter'&&$('#go').click()}
function f(id,l,v,t){return`<label>${l}</label><${t=='ta'?`textarea id="${id}">${esc(v)}</textarea>`:`input id="${id}" value="${esc(v)}">`}`}
function dash(){const names={seo:'SEO Settings',yt:'YouTube API',gen:'Post Generator',all:'All Posts'};
$('#app').innerHTML=`<div class="tabs">${Object.keys(names).map(k=>`<button data-t="${k}" class="${k==tab?'on':''}">${names[k]}</button>`).join('')}<button id="lo">Logout</button></div><div class="box" id="b"></div>`;
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;dash()});$('#lo').onclick=()=>{sessionStorage.clear();login()};
const c=cfg(),b=$('#b');
if(tab=='seo'){b.innerHTML=f('siteName','Site Name',c.siteName)+f('siteUrl','Site URL (no trailing slash)',c.siteUrl)+f('desc','Meta Description',c.desc,'ta')+f('keywords','Keywords',c.keywords)+f('ga','Google Analytics ID (G-XXXX)',c.ga)+f('suffix','SEO Suffix',c.suffix)+f('about','About text',c.about,'ta')+f('email','Contact email',c.email)+'<p><button class="btn" id="sv">Save</button> <button class="btn g" id="sm">Download sitemap.xml</button></p><div id="msg"></div>';
$('#sv').onclick=()=>{const n={...c};['siteName','siteUrl','desc','keywords','ga','suffix','about','email'].forEach(k=>n[k]=$('#'+k).value.trim());saveCfg(n);say('Saved.',1)};
$('#sm').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([sitemap()],{type:'application/xml'}));a.download='sitemap.xml';a.click()}}
if(tab=='yt'){b.innerHTML='<p>The YouTube API key is stored privately in Netlify (YOUTUBE_API_KEY), not in this page.</p>'+f('q','Search Keyword or Channel ID',c.q)+`<label>Max Results</label><select id="max">${[5,10,20,50].map(n=>`<option ${n==c.max?'selected':''}>${n}</option>`).join('')}</select><label>Auto Post Interval (runs while this admin page is open)</label><select id="interval">${['Manual','1hr','6hrs','24hrs'].map(n=>`<option ${n==c.interval?'selected':''}>${n}</option>`).join('')}</select>`+f('tpl','Post Template (summary opening)',c.tpl)+'<p><button class="btn" id="sv">Save</button> <button class="btn g" id="ts">Test API Connection</button></p><div id="msg"></div>';
$('#sv').onclick=()=>{saveCfg({...c,q:$('#q').value.trim(),max:+$('#max').value,interval:$('#interval').value,tpl:$('#tpl').value});say('Saved.',1);auto()};
$('#ts').onclick=async()=>{say('Testing...',1);try{await fetchYT('train',1);say('Success: the server key works.',1)}catch(e){say('Error: '+e.message,0)}}}
if(tab=='gen'){b.innerHTML=f('q','Search Keyword',c.q)+'<p><button class="btn" id="g">Generate Posts from YouTube</button></p><div id="msg"></div>';
$('#g').onclick=async()=>{say('Fetching...',1);try{const n=await generate($('#q').value.trim());say(`Done: ${n} new post(s) added.`,1)}catch(e){say('Error: '+e.message,0)}}}
if(tab=='all'){const p=getPosts();b.innerHTML='<p><button class="btn" id="rg">Regenerate SEO for All Posts</button></p><div id="msg"></div>'+p.map((x,i)=>`<div class="row"><b>${esc(x.title)}</b> (${esc(x.category)})<br><button class="btn g" data-e="${i}">Edit</button> <button class="btn" data-d="${i}">Delete</button><div id="ed${i}"></div></div>`).join('');
$('#rg').onclick=()=>{const s=cfg(),l=getPosts().map(x=>({...x,summary:summary(x.title,x.category),faqs:faqs(x.title),tags:tags(x.title),seoTitle:x.title+s.suffix}));l.forEach(x=>x.metaDesc=x.summary.slice(0,155));savePosts(l);say('SEO regenerated for '+l.length+' posts.',1)};
document.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{if(confirm('Delete this post?')){p.splice(+x.dataset.d,1);savePosts(p);dash()}});
document.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{const i=+x.dataset.e,o=p[i];$('#ed'+i).innerHTML=f('t'+i,'Title',o.title)+`<label>Category</label><select id="c${i}">${CATS.map(k=>`<option ${k==o.category?'selected':''}>${k}</option>`).join('')}</select>`+f('s'+i,'Summary',o.summary,'ta')+`<p><button class="btn" id="u${i}">Update</button></p>`;
$('#u'+i).onclick=()=>{o.title=$('#t'+i).value;o.category=$('#c'+i).value;o.summary=$('#s'+i).value;o.metaDesc=o.summary.slice(0,155);o.seoTitle=o.title+cfg().suffix;savePosts(p);dash();say('Updated.',1)}})}}
let timer;function auto(){clearInterval(timer);const h={'1hr':1,'6hrs':6,'24hrs':24}[cfg().interval];if(h)timer=setInterval(()=>generate().catch(()=>{}),h*36e5)}
auto();
const ov=document.createElement('div');ov.className='ov';ov.innerHTML='<div><b>Admin Login</b><input id="op" type="password" placeholder="Password"><button class="btn" id="og">Login</button><button class="btn g" id="oc">Cancel</button><p class="msg err" id="oe"></p></div>';document.body.append(ov);
$('#al').onclick=()=>{if(sessionStorage.vpa)location.hash='#/admin';else{ov.classList.add('on');$('#op').focus()}};
$('#oc').onclick=()=>ov.classList.remove('on');
$('#og').onclick=async()=>{try{sessionStorage.vpp=$('#op').value;await api('posts',{});await loadPosts();sessionStorage.vpa=1;ov.classList.remove('on');$('#op').value='';location.hash='#/admin';route()}catch(e){sessionStorage.removeItem('vpp');$('#oe').textContent=e.message}};
$('#op').onkeydown=e=>e.key=='Enter'&&$('#og').click();
