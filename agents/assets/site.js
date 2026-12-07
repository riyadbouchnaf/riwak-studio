/* Riwak Agents — navigation fluide, menu mobile, en-tête */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Apparition douce des blocs au défilement
  var SELECTION = 'main h2, main .intro, .etape, .liste li, .agent, .offre, .jalon, .faq details, .appel, .courrier, .texte-long > *, .formulaire';
  var observateur = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); observateur.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function preparerRevele() {
    var groupes = {};
    document.querySelectorAll(SELECTION).forEach(function (el) {
      if (el.closest('.heros')) return;                 // le haut de page a déjà son animation
      el.classList.add('revele');
      var parent = el.parentElement;                    // léger décalage entre éléments voisins
      var i = groupes[parent && parent.className] = ((groupes[parent && parent.className] || 0) + 1);
      el.style.setProperty('--delai', Math.min(i - 1, 4) * 0.08 + 's');
      if (observateur) observateur.observe(el); else el.classList.add('vu');
    });
  }
  preparerRevele();

  // Vidéo de présentation : lecture muette quand elle est visible, bouton pour le son
  var obsVideo = null;
  function preparerVideo() {
    var v = document.querySelector('.video-echo');
    if (!v || v.dataset.pret) return;
    v.dataset.pret = '1';
    var cadre = v.closest('.video-cadre');
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window && !reduit) {
      obsVideo = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
          if (cadre.classList.contains('son')) { if (!e.isIntersecting) v.pause(); return; }
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      }, { threshold: 0.35 });
      obsVideo.observe(v);
    }
    var bouton = cadre.querySelector('.video-son');
    bouton.addEventListener('click', function () {
      cadre.classList.add('son');
      v.loop = false; v.muted = false; v.controls = true; v.currentTime = 0;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  preparerVideo();

  // Animation d'arrivée : une seule fois par visite
  try {
    if (!sessionStorage.getItem('ra-vu')) { doc.classList.add('arrivee'); sessionStorage.setItem('ra-vu', '1'); }
  } catch (e) {}

  // En-tête : ombre au défilement
  var entete = document.querySelector('.entete');
  function ombre() { if (entete) entete.classList.toggle('defile', window.scrollY > 8); }
  window.addEventListener('scroll', ombre, { passive: true });
  ombre();

  // Menu mobile
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  function fermerMenu() {
    if (!menu) return;
    menu.classList.remove('ouvert');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var ouvert = menu.classList.toggle('ouvert');
      burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      document.body.style.overflow = ouvert ? 'hidden' : '';
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerMenu(); });
  }

  // Lien actif dans le menu
  function marquerActif() {
    var page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('#menu a').forEach(function (a) {
      var cible = (a.getAttribute('href') || '').split('#')[0] || 'index.html';
      if (cible === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  marquerActif();

  // Navigation sans rechargement entre les pages du site
  var cache = {};
  function interne(a) {
    if (!a || a.target || a.hasAttribute('download')) return false;
    var href = a.getAttribute('href') || '';
    if (!/^[a-z0-9-]+\.html(#.*)?$/i.test(href)) return false;   // seulement les pages du site (ex. tarifs.html)
    return true;
  }
  function charger(url) {
    if (!cache[url]) cache[url] = fetch(url, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    });
    return cache[url];
  }
  function remplacer(html, url, hash) {
    var nouveau = new DOMParser().parseFromString(html, 'text/html');
    var main = nouveau.querySelector('main');
    if (!main) throw new Error('pas de main');
    document.querySelector('main').replaceWith(main);
    document.title = nouveau.title;
    var desc = nouveau.querySelector('meta[name="description"]');
    var actuelle = document.querySelector('meta[name="description"]');
    if (desc && actuelle) actuelle.setAttribute('content', desc.getAttribute('content'));
    marquerActif();
    preparerRevele();
    preparerVideo();
    fermerMenu();
    var cible = hash && document.getElementById(hash.slice(1));
    if (cible) cible.scrollIntoView(); else window.scrollTo(0, 0);
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }
  function aller(url, ajouter) {
    var hash = url.indexOf('#') !== -1 ? url.slice(url.indexOf('#')) : '';
    var page = url.split('#')[0];
    return charger(page).then(function (html) {
      var faire = function () { remplacer(html, page, hash); };
      if (document.startViewTransition) document.startViewTransition(faire); else faire();
      if (ajouter) history.pushState({}, '', url);
    }).catch(function () { location.href = url; });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!interne(a) || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    var href = a.getAttribute('href');
    var page = href.split('#')[0];
    var actuelle = location.pathname.split('/').pop() || 'index.html';
    if (page === actuelle && href.indexOf('#') !== -1) { fermerMenu(); return; }   // ancre sur la même page
    e.preventDefault();
    aller(href, true);
  });
  window.addEventListener('popstate', function () {
    var page = location.pathname.split('/').pop() || 'index.html';
    aller(page + location.hash, false);
  });
  // Préchargement au survol
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (interne(a)) charger(a.getAttribute('href').split('#')[0]).catch(function () {});
  });
})();
