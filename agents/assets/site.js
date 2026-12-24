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
      if (el.closest('.heros, .carrousel')) return;               // le haut de page a déjà son animation
      el.classList.add('revele');
      var parent = el.parentElement;                    // léger décalage entre éléments voisins
      var i = groupes[parent && parent.className] = ((groupes[parent && parent.className] || 0) + 1);
      el.style.setProperty('--delai', Math.min(i - 1, 4) * 0.08 + 's');
      if (observateur) observateur.observe(el); else el.classList.add('vu');
    });
  }
  preparerRevele();

  // Pas de compte en ligne : l'inscription à l'essai est retenue sur cet appareil (ra-inscrit).
  // Une fois inscrit, la page d'essai montre « Écho est prêt » à la place du formulaire.
  var FORM_ESSAI = 'EqX0W4', CLE_INSCRIT = 'ra-inscrit', ESSAI_JOURS = 14, inscritVisite = null;
  function lireInscrit() {
    try { return JSON.parse(localStorage.getItem(CLE_INSCRIT) || 'null') || inscritVisite; } catch (e) { return inscritVisite; }
  }
  function garderInscrit(i) {
    inscritVisite = i;
    try { if (i) localStorage.setItem(CLE_INSCRIT, JSON.stringify(i)); else localStorage.removeItem(CLE_INSCRIT); } catch (e) {}
  }
  function chargerFormulaire() {
    var f = document.querySelector('iframe[data-tally-src]:not([src])');
    if (!f || doc.dataset.inscrit) return;
    if (window.Tally) window.Tally.loadEmbeds(); else f.src = f.dataset.tallySrc;
  }
  function preparerCompte() {
    var i = lireInscrit();
    if (i) doc.dataset.inscrit = '1'; else delete doc.dataset.inscrit;
    document.querySelectorAll('a.bouton[href="essai.html"]').forEach(function (a) {
      if (!a.dataset.texte) a.dataset.texte = a.textContent;
      a.textContent = i ? (a.closest('#menu') ? 'Mon Écho' : "Voir l'adresse d'Écho") : a.dataset.texte;
    });
    var bloc = document.getElementById('bloc-pret');
    if (!bloc) return;
    bloc.hidden = !i;
    document.getElementById('bloc-essai').hidden = !!i;
    if (!i) { chargerFormulaire(); return; }
    var el = function (n) { return bloc.querySelector('[data-pret="' + n + '"]'); };
    var fin = i.date ? new Date(i.date) : null;
    if (fin) fin.setDate(fin.getDate() + ESSAI_JOURS);
    var jour = fin && fin.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    if (fin) fin.setHours(23, 59, 59);
    var termine = fin && new Date() > fin;
    el('titre').textContent = termine ? 'Votre essai est terminé.' : (i.email ? 'Écho est prêt.' : "L'adresse d'Écho");
    el('intro').textContent = termine
      ? 'Si vous êtes abonné, rien ne change : gardez cette adresse en copie (Cc) de vos factures.'
      : 'Mettez cette adresse en copie (Cc) quand vous envoyez une facture à un client.';
    el('email').hidden = !i.email;
    el('email').querySelector('b').textContent = i.email || '';
    el('fin').hidden = !jour;
    el('fin').textContent = '';
    if (jour && termine) {
      var a = document.createElement('a'); a.href = 'tarifs.html'; a.textContent = 'Voir les tarifs';
      el('fin').append('Pas encore abonné ? ', a);
    } else if (jour) el('fin').textContent = "L'essai dure 14 jours à partir de votre première inscription.";
    el('mail').hidden = !i.email || !!termine;
    el('autre').textContent = i.email ? "Ce n'est pas vous ?" : 'Pas encore inscrit ?';
  }
  // Tally prévient la page quand l'inscription est bien envoyée
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://tally.so' || typeof e.data !== 'string' || e.data.indexOf('Tally.FormSubmitted') === -1) return;
    var p;
    try { p = JSON.parse(e.data).payload; } catch (er) { return; }
    if (!p || p.formId !== FORM_ESSAI) return;
    var champ = (p.fields || []).filter(function (f) { return f.type === 'INPUT_EMAIL'; })[0];
    var v = champ && champ.answer && (champ.answer.value || champ.answer.raw);
    garderInscrit({ email: typeof v === 'string' ? v.trim() : '', date: new Date().toISOString() });
    preparerCompte();
    window.scrollTo(0, 0);
    var t = document.querySelector('[data-pret="titre"]');
    if (t) t.focus({ preventScroll: true });
  });
  // Modèles de relance : copie l'objet et le texte
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copier]');
    if (!b) return;
    var m = document.getElementById(b.dataset.copier), corps = m.querySelector('[data-corps]');
    var dire = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copier ce modèle'; }, 2500); };
    var choisir = function () { var s = getSelection(), r = document.createRange(); r.selectNodeContents(corps); s.removeAllRanges(); s.addRange(r); dire('Texte sélectionné : Ctrl + C'); };
    if (navigator.clipboard) navigator.clipboard.writeText('Objet : ' + m.querySelector('[data-objet]').textContent + '\n\n' + corps.textContent).then(function () { dire('Copié'); }, choisir); else choisir();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-echo]');
    if (!b) return;
    if (b.dataset.echo === 'copier') {
      var ad = document.getElementById('adresse-echo');
      var dire = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copier'; }, 2000); };
      var choisir = function () { var s = getSelection(); s.removeAllRanges(); var r = document.createRange(); r.selectNodeContents(ad); s.addRange(r); dire('Ctrl + C'); };
      if (navigator.clipboard) navigator.clipboard.writeText(ad.textContent).then(function () { dire('Copiée'); }, choisir); else choisir();
      return;
    }
    if (b.dataset.echo === 'voir') inscritVisite = {};   // seulement pour cette visite
    if (b.dataset.echo === 'oublier') garderInscrit(null);
    preparerCompte();
    window.scrollTo(0, 0);
  });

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

  preparerCompte();

  // Accueil en slides : l'équipe, puis un agent par diapo (chacun sa couleur)
  var FORM_PREVENIR = 'DqN8gX';
  function preparerCarrousel() {
    var c = document.querySelector('.carrousel');
    if (!c || c.dataset.pret) return;
    c.dataset.pret = '1';
    var piste = c.querySelector('.piste');
    var diapos = [].slice.call(c.querySelectorAll('.diapo'));
    var zone = c.closest('.zone') || c;
    var onglets = [].slice.call(zone.querySelectorAll('.onglet'));
    var volets = [].slice.call(zone.querySelectorAll('.volet'));
    var points = [].slice.call(c.querySelectorAll('.points span'));
    var prec = c.querySelector('.fleche[data-pas="-1"]');
    var suiv = c.querySelector('.fleche[data-pas="1"]');
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var actuel = -1;
    if (reduit) c.querySelectorAll('svg').forEach(function (sv) { if (sv.pauseAnimations) sv.pauseAnimations(); });

    function couleur(d) { return getComputedStyle(d).getPropertyValue('--c').trim() || '#1F4D3A'; }
    function activer(i) {
      if (i === actuel || !diapos[i]) return;
      actuel = i;
      diapos.forEach(function (d, k) { d.classList.toggle('actif', k === i); });
      onglets.forEach(function (o, k) { o.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      points.forEach(function (p, k) { p.classList.toggle('on', k === i); });
      c.style.setProperty('--fond-actif', diapos[i].dataset.fond || '#F7F5F0');
      c.dataset.actif = (diapos[i].className.match(/agent-(\w+)/) || [])[1] || 'echo';
      volets.forEach(function (v) { var on = v.dataset.agent === diapos[i].id; v.hidden = !on; if (on) { v.classList.remove('apparait'); void v.offsetWidth; v.classList.add('apparait'); } });
      if (prec) prec.disabled = i === 0;
      if (suiv) suiv.disabled = i === diapos.length - 1;
      var o = onglets[i];
      if (o && o.parentElement.scrollWidth > o.parentElement.clientWidth) {
        o.parentElement.scrollTo({ left: o.offsetLeft - 16, behavior: reduit ? 'auto' : 'smooth' });
      }
    }
    function aller(i, doux) {
      i = Math.max(0, Math.min(diapos.length - 1, i));
      piste.scrollTo({ left: diapos[i].offsetLeft - piste.offsetLeft, behavior: (doux && !reduit) ? 'smooth' : 'auto' });
      activer(i);
    }
    c._aller = aller;
    c._index = function (id) { for (var k = 0; k < diapos.length; k++) if (diapos[k].id === id) return k; return -1; };

    var attente = null;
    piste.addEventListener('scroll', function () {
      if (attente) return;
      attente = requestAnimationFrame(function () {
        attente = null;
        activer(Math.round(piste.scrollLeft / Math.max(1, piste.clientWidth)));
      });
    }, { passive: true });

    zone.addEventListener('click', function (e) {
      var a = e.target.closest('[data-aller]');
      if (a) {
        aller(parseInt(a.dataset.aller, 10), true);
        // Changement d'agent depuis le bas de la page : on remonte en haut de sa carte
        var haut = zone.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > haut + 40) window.scrollTo({ top: haut, behavior: reduit ? 'auto' : 'smooth' });
        return;
      }
      var f = e.target.closest('[data-pas]');
      if (f) { aller(actuel + parseInt(f.dataset.pas, 10), true); return; }
      var p = e.target.closest('[data-prevenir]');
      if (p) ouvrirFenetre(p.dataset.prevenir);
    });
    piste.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); aller(actuel + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); aller(actuel - 1, true); }
    });
    // Un élément focalisé au clavier dans une autre diapo : on y va
    piste.addEventListener('focusin', function (e) {
      var d = e.target.closest('.diapo');
      var k = diapos.indexOf(d);
      if (k !== -1 && k !== actuel) aller(k, true);
    });
    window.addEventListener('resize', function () { if (actuel >= 0) aller(actuel, false); });

    // Lien direct vers un agent : index.html#ardoise
    var depart = location.hash ? c._index(location.hash.slice(1)) : -1;
    if (depart > 0) { aller(depart, false); c.scrollIntoView(); } else activer(0);

    // Fenêtre « me prévenir »
    var fen = c.querySelector('.fenetre');
    function ouvrirFenetre(agent) {
      if (!fen) return;
      var idee = agent === 'idee';
      var d = idee ? diapos[diapos.length - 1] : diapos.filter(function (x) { return x.id === agent.toLowerCase(); })[0];
      fen.style.setProperty('--c-fenetre', d ? couleur(d) : '#1F4D3A');
      fen.querySelector('h2').textContent = idee ? 'Proposer une tâche' : 'Être prévenu pour ' + agent;
      fen.querySelector('.fenetre-texte').textContent = idee
        ? "Laissez votre e-mail et décrivez la tâche que vous aimeriez confier à un agent."
        : "Un seul e-mail, le jour où " + agent + " est prêt. Rien d'autre.";
      var params = 'agent=' + encodeURIComponent(agent);
      fen.querySelector('iframe').src = 'https://tally.so/embed/' + FORM_PREVENIR + '?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1&' + params;
      fen.querySelector('.fenetre-lien').href = 'https://tally.so/r/' + FORM_PREVENIR + '?' + params;
      if (fen.showModal) fen.showModal(); else location.href = 'https://tally.so/r/' + FORM_PREVENIR + '?' + params;
    }
    if (fen) {
      fen.querySelector('.fermer').addEventListener('click', function () { fen.close(); });
      fen.addEventListener('click', function (e) { if (e.target === fen) fen.close(); });   // clic à côté
      fen.addEventListener('close', function () { fen.querySelector('iframe').removeAttribute('src'); });
    }
  }
  preparerCarrousel();
  window.addEventListener('hashchange', function () {
    var c = document.querySelector('.carrousel');
    if (!c || !c._index) return;
    var k = c._index(location.hash.slice(1));
    if (k !== -1) { c._aller(k, true); c.scrollIntoView({ behavior: 'smooth' }); }
  });

  // Animation d'arrivée : une seule fois par visite
  try {
    if (!sessionStorage.getItem('ra-vu')) { doc.classList.add('arrivee'); sessionStorage.setItem('ra-vu', '1'); }
  } catch (e) {}

  // En-tête : ombre au défilement
  var entete = document.querySelector('.entete');
  function ombre() { if (entete) entete.classList.toggle('defile', window.scrollY > 8); }
  window.addEventListener('scroll', ombre, { passive: true });
  ombre();

  // Mode clair / sombre (retenu sur cet appareil)
  function majTheme() {
    var sombre = doc.dataset.theme === 'sombre';
    document.querySelectorAll('.theme').forEach(function (b) { b.setAttribute('aria-label', sombre ? 'Passer en mode clair' : 'Passer en mode sombre'); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', sombre ? '#1B1D20' : '#F4EFE6');
  }
  if (!doc.dataset.theme) doc.dataset.theme = 'sombre';
  majTheme();
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.theme')) return;
    doc.dataset.theme = doc.dataset.theme === 'sombre' ? 'clair' : 'sombre';
    try { localStorage.setItem('ra-theme', doc.dataset.theme); } catch (er) {}
    majTheme();
  });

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
    preparerCarrousel();
    preparerCompte();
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
