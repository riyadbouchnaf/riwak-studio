const burger=document.querySelector('.burger'), menu=document.getElementById('menu'), entete=document.getElementById('entete');
const fermerMenu=()=>{menu.classList.remove('ouvert'); burger.classList.remove('croix'); burger.setAttribute('aria-expanded','false'); burger.setAttribute('aria-label','Ouvrir le menu');};
burger.addEventListener('click',()=>{if(menu.classList.contains('ouvert')) return fermerMenu(); menu.classList.add('ouvert'); burger.classList.add('croix'); burger.setAttribute('aria-expanded','true'); burger.setAttribute('aria-label','Fermer le menu');});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.classList.contains('ouvert')){fermerMenu(); burger.focus();}});
document.addEventListener('click',e=>{if(menu.classList.contains('ouvert') && !e.target.closest('#menu,.burger')) fermerMenu();});
const surDefile=()=>entete.classList.toggle('defile',window.scrollY>24);
addEventListener('scroll',surDefile,{passive:true});
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const extras=[];
function lancerPage(){
  surDefile();
  if(!calme && 'IntersectionObserver' in window){
    const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vu'); obs.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('main [data-anim]').forEach(el=>{
      const freres=[...el.parentElement.children].filter(x=>x.hasAttribute('data-anim'));
      el.style.setProperty('--d',(Math.min(freres.indexOf(el),6)*0.07)+'s');
      el.classList.add('anim'); obs.observe(el);
    });
  }
  /* loupe pour les galeries */
  const loupe=document.getElementById('loupe');
  if(loupe){
    const cases=[...document.querySelectorAll('main [data-loupe]')];
    const li=loupe.querySelector('img'), lp=loupe.querySelector('p'); let i=0;
    const vis=()=>cases.filter(f=>!f.closest('[hidden]'));
    const montrer=f=>{const im=f.querySelector('img'); li.style.opacity=0; li.onload=()=>li.style.opacity=1; li.src=f.dataset.loupe||im.src; li.alt=im.alt; lp.textContent=f.dataset.legende||im.alt;};
    cases.forEach(f=>f.addEventListener('click',()=>{i=vis().indexOf(f); montrer(f); loupe.showModal();}));
    const pas=d=>{const v=vis(); i=(i+d+v.length)%v.length; montrer(v[i]);};
    loupe.querySelector('.prec').onclick=()=>pas(-1); loupe.querySelector('.suiv').onclick=()=>pas(1); loupe.querySelector('.fermer').onclick=()=>loupe.close();
    loupe.onkeydown=e=>{if(e.key==='ArrowLeft')pas(-1); if(e.key==='ArrowRight')pas(1);};
    loupe.onclick=e=>{if(e.target===loupe) loupe.close();};
  }
  /* formulaire de démonstration : n'envoie rien */
  document.querySelectorAll('form[data-demo]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault(); const m=f.querySelector('.form-msg'); m.hidden=false; m.focus();}));
  extras.forEach(fn=>fn());
}
const cache={};
const charger=url=>cache[url]||(cache[url]=fetch(url).then(r=>{if(!r.ok) throw 0; return r.text();}));
async function aller(url, ajouter){
  let t; try{ t=await charger(url.split('#')[0]); }catch(e){ location.href=url; return; }
  const doc=new DOMParser().parseFromString(t,'text/html'), neuf=doc.querySelector('main');
  if(!neuf){ location.href=url; return; }
  const echanger=()=>{
    document.documentElement.classList.add('deja-vu');
    const ancienne=document.getElementById('loupe'); const nouvelle=doc.getElementById('loupe');
    document.querySelector('main').replaceWith(document.importNode(neuf,true));
    if(ancienne) ancienne.remove(); if(nouvelle) document.body.appendChild(document.importNode(nouvelle,true));
    document.title=doc.title;
    const d=doc.querySelector('meta[name=description]'); if(d) document.querySelector('meta[name=description]').content=d.content;
    document.body.className=doc.body.className;
    const page=new URL(url,location.href).pathname.split('/').pop()||'index.html';
    document.querySelectorAll('#menu a').forEach(a=>a.getAttribute('href')===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    if(ajouter) history.pushState({},'',url);
    const ancre=new URL(url,location.href).hash, cible=ancre&&document.querySelector(ancre);
    cible?cible.scrollIntoView():window.scrollTo(0,0);
    fermerMenu(); lancerPage();
    const h1=document.querySelector('main h1'); if(h1&&!cible){h1.setAttribute('tabindex','-1'); h1.focus({preventScroll:true});}
  };
  if(document.startViewTransition && !calme) document.startViewTransition(echanger); else echanger();
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a'); if(!a) return;
  const href=a.getAttribute('href');
  if(!href||href.startsWith('#')||/^(tel|mailto):/.test(href)||a.target||e.ctrlKey||e.metaKey||e.shiftKey||e.button) return;
  const u=new URL(a.href);
  if(u.origin!==location.origin||!/\.html$/.test(u.pathname)) return;
  e.preventDefault();
  if(u.pathname===location.pathname&&u.hash){document.querySelector(u.hash)?.scrollIntoView({behavior:calme?'auto':'smooth'}); history.pushState({},'',u.href); return;}
  aller(u.href,true);
});
addEventListener('popstate',()=>aller(location.href,false));
document.addEventListener('pointerover',e=>{const a=e.target.closest&&e.target.closest('a[href$=".html"]'); if(a&&new URL(a.href).origin===location.origin) charger(a.href).catch(()=>{});});
extras.push(()=>{const g=document.getElementById('galerie'); if(!g) return; const bs=[...document.querySelectorAll('.filtres button')], cs=[...g.querySelectorAll('figure')], tx=[...document.querySelectorAll('[data-cat-txt]')];
 const choisir=c=>{bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===c)); cs.forEach(f=>f.hidden=c!=='tout'&&f.dataset.cat!==c); tx.forEach(t=>t.hidden=t.dataset.catTxt!==c);};
 bs.forEach(b=>b.addEventListener('click',()=>choisir(b.dataset.cat))); const h=location.hash.slice(1); if(h&&bs.some(b=>b.dataset.cat===h)) choisir(h);
 cs.forEach(f=>f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click();}}));});
/* avant / après */
extras.push(()=>{document.querySelectorAll('.aa').forEach(b=>{const r=b.querySelector('input'); const maj=()=>b.style.setProperty('--p',r.value+'%'); r.addEventListener('input',maj); maj();});});

/* diagnostic du toit */
const PERILS=[{"t": "Les feuilles mortes", "p": "Les arbres proches de votre toiture déposent leur lot de feuilles mortes qui s'agglutinent dans les interstices et provoquent des remontées d'eau de pluie, d'où des infiltrations sur votre charpente.", "r": "Un nettoyage annuel en fin d'automne, pour faciliter l'écoulement de l'eau, ainsi qu'une visite de contrôle des chéneaux et gouttières."}, {"t": "Les mousses", "p": "Malgré le charme ancien qu'elles donnent à votre demeure, les mousses conservent l'humidité sur vos tuiles et les fragilisent en cas de gros froids.", "r": "Un nettoyage au jet d'eau sous pression ou à la brosse dure, suivi d'un traitement fongicide ou algicide qui empêche le retour de ces parasites."}, {"t": "Les problèmes mécaniques", "p": "Dilatations lors des grosses chaleurs, froid et humidité provoquent fissures et cassures. Le temps vient à bout des étanchéités, raccords, tours de cheminée et pièces de zinc.", "r": "Faire avec vous le point sur votre situation, chercher la solution technique la plus adaptée financièrement, et réaliser ces opérations d'entretien périlleuses au prix le plus juste."}, {"t": "La porosité", "p": "La surface de vos tuiles, en matériaux naturels, peut s'écailler ou voir apparaître des micro-fissures qui la rendent moins étanche.", "r": "L'application de produits d'étanchéité adaptés à votre couverture peut lui redonner une seconde jeunesse, en évitant un remplacement des tuiles souvent compliqué et onéreux."}];
extras.push(()=>{const bs=[...document.querySelectorAll('[data-peril]')]; if(!bs.length) return; const box=document.getElementById('remede');
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-selected',x===b)); const p=PERILS[i];
    box.innerHTML=`<span class="etq">Péril n° ${i+1}</span><h3>${esc(p.t)}</h3><p>${esc(p.p)}</p><div class="sol"><b>Le remède</b><span>${esc(p.r)}</span></div>`;
    box.removeAttribute('data-change'); void box.offsetWidth; box.setAttribute('data-change','');});});

lancerPage();
