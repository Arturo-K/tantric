/* Hash-routed single-page app. Hash routes work on GitHub Pages with no server rewrites. */
(()=>{
const {siteConfig:S,collections:C,poems:P,dispatches:N}=window.ANTHOLOGY;
const $=s=>document.querySelector(s), app=$('#app'), live=$('#live');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const col=id=>C.find(c=>c.id===id)||{};
const fmt=d=>{const x=new Date(d);return isNaN(x)?esc(d):x.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};
const say=m=>{live.textContent='';setTimeout(()=>live.textContent=m,50)};
const copy=async t=>{try{await navigator.clipboard.writeText(t);say('Copied')}catch(e){prompt('Copy:',t)}};
const link=id=>location.href.split('#')[0]+'#/poem/'+id;
const text=s=>s.map(l=>l.join('\n')).join('\n\n');

/* chrome */
$('#brand').textContent=S.title; document.title=S.title;
$('#advisory').textContent=S.advisory;
const th=$('#theme'); th.value=store.get('theme')||'light';
th.onchange=()=>{document.documentElement.dataset.theme=th.value;store.set('theme',th.value)};
const mb=$('#menuBtn'),setMenu=o=>{document.body.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'};
mb.onclick=()=>setMenu(!document.body.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);document.body.classList.remove('focus')}});
$('#nav').onclick=e=>{if(e.target.tagName==='A')setMenu(false)};

/* views */
const home=()=>{
 const c=col(S.featuredCollectionId)||C[0], sp=P[0], d=[...N].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
 return `<section><p class="meta">${esc(c.subtitle)}, ${esc(c.dateRange)}</p><h1>${esc(c.title)}</h1><p class="lede">${esc(S.statement)}</p><p class="lede" style="font-size:1.1rem">${esc(c.description)}</p><a class="btn" href="#/collections/${esc(c.id)}">Enter chapter</a></section>
 <section><h2>Collections</h2><div class="grid">${C.map(c=>`<a class="card" href="#/collections/${esc(c.id)}"><div class="cov" style="background:${esc(c.coverAccent)}"></div><p class="meta">${esc(c.subtitle)}</p><h3>${esc(c.title)}</h3><p>${P.filter(p=>p.collectionId===c.id).length} poems, ${esc(c.dateRange)}</p></a>`).join('')}</div></section>
 <section><h2>Spotlight</h2><blockquote class="quote">${esc(sp.stanzas[0].join('\n'))}</blockquote><p><a href="#/poem/${esc(sp.id)}">Read “${esc(sp.title)}”</a></p></section>
 <section><h2>Dispatches</h2><div class="grid">${d.map(x=>`<a class="card" href="#/dispatches/${esc(x.id)}"><p class="meta">${esc(x.category)}, ${fmt(x.date)}</p><h3>${esc(x.title)}</h3><p>${esc(x.excerpt)}</p></a>`).join('')}</div></section>
 <section><div class="split"><div class="cover" aria-hidden="true">${esc(S.chapbook.title)}</div><div><h2>${esc(S.chapbook.title)}</h2><p>${esc(S.chapbook.details)}</p><a class="btn" href="${esc(S.chapbook.url)}">Get the edition</a></div></div></section>`};

let fc='',ft='';
const listHTML=()=>P.filter(p=>(!fc||p.collectionId===fc)&&(!ft||p.tags.includes(ft))).map(p=>`<li><a href="#/poem/${esc(p.id)}"><strong>${esc(p.title)}</strong><span>${esc(col(p.collectionId).title)}</span><span>${fmt(p.date)}</span></a></li>`).join('')||'<li>No poems match these filters.</li>';
const index=a=>{if(a)fc=a;const tags=[...new Set(P.flatMap(p=>p.tags))].sort();
 return `<section><h1>${a?esc(col(a).title):'Index'}</h1><p class="lede">${a?esc(col(a).description):'Every poem, filterable.'}</p>
 <div class="filters"><label>Collection<select id="fc"><option value="">All</option>${C.map(c=>`<option value="${esc(c.id)}"${c.id===fc?' selected':''}>${esc(c.title)}</option>`).join('')}</select></label>
 <label>Theme, mood or form<select id="ft"><option value="">All</option>${tags.map(t=>`<option${t===ft?' selected':''}>${esc(t)}</option>`).join('')}</select></label></div><ul class="list" id="plist">${listHTML()}</ul></section>`};
const collections=()=>`<section><h1>Collections</h1><div class="grid">${C.map(c=>`<a class="card" href="#/collections/${esc(c.id)}"><div class="cov" style="background:${esc(c.coverAccent)}"></div><p class="meta">${esc(c.subtitle)}</p><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p></a>`).join('')}</div></section>`;

const reader=id=>{const p=P.find(x=>x.id===id); if(!p)return `<section><h1>Poem not found</h1><p><a href="#/index">Back to the index</a></p></section>`;
 const sib=P.filter(x=>x.collectionId===p.collectionId),i=sib.indexOf(p),pr=sib[i-1],nx=sib[i+1];
 return `<section><p class="meta nofocus"><a href="#/collections/${esc(p.collectionId)}">${esc(col(p.collectionId).title)}</a>, ${fmt(p.date)}</p><h1 style="font-size:clamp(2rem,6vw,4rem)">${esc(p.title)}</h1>${p.contentNote?`<p class="meta nofocus">Note: ${esc(p.contentNote)}</p>`:''}
 <div class="tools" role="toolbar" aria-label="Reading tools"><button id="fm" aria-pressed="false">Focus mode</button><button id="fd" aria-label="Smaller text">A-</button><button id="fu" aria-label="Larger text">A+</button><button id="cl">Copy link</button></div>
 <div class="poem">${p.stanzas.map((s,n)=>`<div class="st"><p>${esc(s.join('\n'))}</p></div>`).join('')}</div>
 <nav class="pn nofocus" aria-label="Poem navigation"><span>${pr?`<a href="#/poem/${esc(pr.id)}">Previous: ${esc(pr.title)}</a>`:''}</span><span>${nx?`<a href="#/poem/${esc(nx.id)}">Next: ${esc(nx.title)}</a>`:''}</span></nav></section>`};
const after={poem:id=>{const p=P.find(x=>x.id===id);if(!p)return;
 const sz=d=>{let v=Math.min(2,Math.max(.9,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs'))+d));document.documentElement.style.setProperty('--fs',v+'rem');store.set('fs',v)};
 $('#fd').onclick=()=>sz(-.1);$('#fu').onclick=()=>sz(.1);$('#cl').onclick=()=>copy(link(id));
 $('#fm').onclick=e=>{const f=document.body.classList.toggle('focus');e.target.setAttribute('aria-pressed',f);say(f?'Focus mode on. Press Escape to exit.':'Focus mode off')};
 },index:()=>{$('#fc').onchange=e=>{fc=e.target.value;$('#plist').innerHTML=listHTML()};$('#ft').onchange=e=>{ft=e.target.value;$('#plist').innerHTML=listHTML()}}};
after.collections=a=>{if(a)after.index()};
const disp=id=>{const x=N.find(n=>n.id===id);
 if(x)return `<section class="body"><p class="meta">${esc(x.category)}, ${fmt(x.date)}</p><h1 style="font-size:clamp(2rem,6vw,4rem)">${esc(x.title)}</h1>${String(x.body).split(/\n\s*\n/).map(p=>`<p>${esc(p)}</p>`).join('')}<p><a href="#/dispatches">All dispatches</a></p></section>`;
 return `<section><h1>Dispatches</h1><div class="grid">${[...N].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<a class="card" href="#/dispatches/${esc(x.id)}"><p class="meta">${esc(x.category)}, ${fmt(x.date)}</p><h3>${esc(x.title)}</h3><p>${esc(x.excerpt)}</p></a>`).join('')}</div></section>`};
const editions=()=>`<section><h1>Editions</h1><div class="split"><div class="cover" aria-hidden="true">${esc(S.chapbook.title)}</div><div><h2>${esc(S.chapbook.title)}</h2><p>${esc(S.chapbook.details)}</p><a class="btn" href="${esc(S.chapbook.url)}">Get the edition</a></div></div></section>`;
/* router */
const routes={'':[home],collections:[(a)=>a?index(a):collections()],index:[()=>index()],dispatches:[disp],editions:[editions],poem:[reader]};
function route(){
 const [r,a]=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('/'),rt=routes[r]||routes[''];
 document.body.classList.remove('focus');setMenu(false);
 app.innerHTML=rt[0](a);
 document.querySelectorAll('#nav a').forEach(l=>l.toggleAttribute('aria-current',l.getAttribute('href')==='#/'+(r==='poem'?'index':r)));
 (after[r]||(()=>{}))(a);
 const h=app.querySelector('h1');document.title=(h?h.textContent+' | ':'')+S.title;
 app.focus({preventScroll:true});scrollTo(0,0)}
const fs=store.get('fs');if(fs)document.documentElement.style.setProperty('--fs',fs+'rem');
addEventListener('hashchange',route);route();
})();