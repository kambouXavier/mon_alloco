/* ==========================================================
   MON ALLOCO : comportement du site
   Sections : utilitaires, produits, commande, portions,
   formulaire, minuteur, animations, données structurées.
   Les données viennent de js/config.js.
   ========================================================== */
(function () {
  'use strict';

  var C = window.MON_ALLOCO;
  if (!C) { return; }

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- UTILITAIRES ---------- */
  function $(id) { return document.getElementById(id); }

  function fcfa(n) {
    // 7500 -> "7 500 F CFA" (espace insécable fine entre milliers)
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0F\u00a0CFA';
  }

  function lienWhatsApp(message) {
    return 'https://wa.me/' + C.numeroWhatsApp + '?text=' + encodeURIComponent(message);
  }

  function el(tag, classe, texte) {
    var e = document.createElement(tag);
    if (classe) { e.className = classe; }
    if (texte !== undefined) { e.textContent = texte; }
    return e;
  }

  function secouer(node) {
    if (reduit || !node) { return; }
    node.classList.remove('tape');
    void node.offsetWidth; // relance l'animation
    node.classList.add('tape');
  }

  /* ---------- ÉTAT DU PANIER ---------- */
  var panier = {};
  C.formats.forEach(function (f) { panier[f.id] = 0; });
  var MAX = 20;

  function total() {
    return C.formats.reduce(function (s, f) { return s + f.prix * panier[f.id]; }, 0);
  }
  function resume() {
    var parts = [];
    C.formats.forEach(function (f) { if (panier[f.id] > 0) { parts.push(panier[f.id] + ' × ' + f.etiquette); } });
    if (parts.length <= 1) { return parts.join(''); }
    return parts.slice(0, -1).join(', ') + ' et ' + parts[parts.length - 1];
  }
  function vide() { return total() === 0; }

  /* ---------- LIENS WHATSAPP GÉNÉRAUX ---------- */
  var messageGeneral = 'Bonjour Mon Alloco, j’aimerais passer commande.';
  Array.prototype.forEach.call(document.querySelectorAll('[data-whatsapp="general"]'), function (a) {
    a.href = lienWhatsApp(messageGeneral);
    a.target = '_blank';
  });

  /* ---------- PRODUITS ---------- */
  var liste = $('liste-produits');
  var lignes = $('lignes-commande');
  var valeurs = {};   // id -> <output>
  var moins = {}, plus = {};

  function construireProduits() {
    liste.textContent = '';
    C.formats.forEach(function (f, i) {
      var li = el('li', 'produit revele');
      li.style.setProperty('--i', i);

      var photo = el('div', 'produit__photo');
      var img = document.createElement('img');
      img.src = f.image; img.alt = f.alt; img.width = 480; img.height = 440; img.loading = 'lazy';
      photo.appendChild(img);
      photo.appendChild(el('span', 'produit__format', f.etiquette));

      var corps = el('div', 'produit__corps');
      corps.appendChild(el('h3', 'produit__titre', f.titre));
      corps.appendChild(el('p', 'produit__prix', fcfa(f.prix)));
      corps.appendChild(el('p', 'produit__kilo', fcfa(f.prix / (f.grammes / 1000)) + ' / kg'));
      corps.appendChild(el('p', 'produit__mention' + (f.mention.indexOf('avantageux') > -1 ? ' produit__mention--star' : ''), f.mention));

      var b = el('button', 'bouton bouton--jaune');
      b.type = 'button';
      b.setAttribute('aria-label', 'Commander ' + f.etiquette + ', ' + fcfa(f.prix));
      b.appendChild(el('span', null, 'Commander'));
      var fl = el('span', null, '↗'); fl.setAttribute('aria-hidden', 'true');
      b.appendChild(fl);
      b.addEventListener('click', function () { ajouterDepuisProduit(f); });
      corps.appendChild(b);

      li.appendChild(photo); li.appendChild(corps);
      liste.appendChild(li);
    });
  }

  function ajouterDepuisProduit(f) {
    if (panier[f.id] < MAX) { panier[f.id] += 1; }
    majCommande(f.id);
    $('commande').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
    $('annonce-total').textContent = f.etiquette + ' ajouté. Quantité : ' + panier[f.id] + '. Total : ' + fcfa(total()) + '.';
    var cible = valeurs[f.id];
    if (cible) { secouer(cible); }
  }

  /* ---------- COMMANDE ---------- */
  function construireLignes() {
    lignes.textContent = '';
    C.formats.forEach(function (f) {
      var li = el('li', 'ligne-commande');
      var nom = el('div');
      var n = el('span', 'ligne-commande__nom', f.etiquette);
      n.id = 'nom-' + f.id;
      nom.appendChild(n);
      nom.appendChild(el('span', 'ligne-commande__prix', fcfa(f.prix)));

      var cpt = el('div', 'compteur');
      cpt.setAttribute('role', 'group');
      cpt.setAttribute('aria-labelledby', 'nom-' + f.id);

      var bm = el('button', 'compteur__bouton', '−');
      bm.type = 'button'; bm.setAttribute('aria-label', 'Retirer un ' + f.etiquette);
      var out = el('output', 'compteur__valeur', '0');
      out.setAttribute('aria-live', 'off');
      var bp = el('button', 'compteur__bouton', '+');
      bp.type = 'button'; bp.setAttribute('aria-label', 'Ajouter un ' + f.etiquette);

      bm.addEventListener('click', function () { if (panier[f.id] > 0) { panier[f.id] -= 1; majCommande(f.id); } });
      bp.addEventListener('click', function () { if (panier[f.id] < MAX) { panier[f.id] += 1; majCommande(f.id); } });

      cpt.appendChild(bm); cpt.appendChild(out); cpt.appendChild(bp);
      li.appendChild(nom); li.appendChild(cpt);
      lignes.appendChild(li);
      valeurs[f.id] = out; moins[f.id] = bm; plus[f.id] = bp;
    });
  }

  var affiche = 0, rafId = null, annonceTimer = null;

  function animerTotal(de, vers) {
    var sortie = $('total');
    if (reduit || de === vers) { sortie.textContent = fcfa(vers); return; }
    var debut = null, duree = 450;
    if (rafId) { cancelAnimationFrame(rafId); }
    function pas(t) {
      if (debut === null) { debut = t; }
      var p = Math.min((t - debut) / duree, 1);
      var e = 1 - Math.pow(1 - p, 3);
      sortie.textContent = fcfa(de + (vers - de) * e);
      if (p < 1) { rafId = requestAnimationFrame(pas); } else { sortie.textContent = fcfa(vers); rafId = null; }
    }
    rafId = requestAnimationFrame(pas);
  }

  function majCommande(idModifie) {
    C.formats.forEach(function (f) {
      valeurs[f.id].textContent = panier[f.id];
      moins[f.id].disabled = panier[f.id] <= 0;
      plus[f.id].disabled = panier[f.id] >= MAX;
    });
    if (idModifie && valeurs[idModifie]) { secouer(valeurs[idModifie]); }

    var t = total();
    animerTotal(affiche, t);
    affiche = t;
    secouer($('total'));

    var envoyer = $('envoyer-total');
    var note = $('note-panier');
    if (vide()) {
      envoyer.setAttribute('aria-disabled', 'true');
      envoyer.removeAttribute('target');
      envoyer.setAttribute('href', '#commande');
      note.textContent = 'Votre panier est vide. Ajoutez un format avec « + » ou avec le bouton « Commander ». Exemple : 2 × 500 g + 1 × 1 kg.';
    } else {
      envoyer.setAttribute('aria-disabled', 'false');
      envoyer.setAttribute('href', lienWhatsApp(messagePanier('')));
      envoyer.target = '_blank';
      note.textContent = 'Votre commande : ' + resume() + '.';
    }

    // Annonce vocale du total, regroupée pour éviter le bavardage
    clearTimeout(annonceTimer);
    annonceTimer = setTimeout(function () {
      $('annonce-total').textContent = vide() ? 'Panier vide.' : 'Total estimé : ' + fcfa(t) + '.';
    }, 600);
  }

  function messagePanier(complement) {
    var m = 'Bonjour Mon Alloco, je souhaite ' + resume() + '. Total : ' + fcfa(total()).replace(/[\u202f\u00a0]/g, ' ') + '.';
    return m + (complement || '');
  }

  $('envoyer-total').addEventListener('click', function (e) {
    if (vide()) {
      e.preventDefault();
      $('annonce-total').textContent = 'Panier vide. Ajoutez au moins un format.';
      secouer($('total'));
    }
  });

  /* ---------- PORTIONS ---------- */
  var personnes = 2;
  function conseil(n) {
    var portions = Math.ceil(n / C.personnesParPortion);
    var g = portions * C.grammesParPortion;
    var tries = C.formats.slice().sort(function (a, b) { return a.grammes - b.grammes; });
    var choix = null;
    tries.forEach(function (f) { if (!choix && f.grammes >= g) { choix = f; } });
    if (choix) { return 'Format conseillé : ' + choix.etiquette + ', à titre indicatif.'; }
    var grand = tries.filter(function (f) { return f.id === '2-5kg'; })[0] || tries[tries.length - 1];
    var nb = Math.ceil(g / grand.grammes);
    return 'Format conseillé : ' + nb + ' × ' + grand.etiquette + ', à titre indicatif.';
  }
  function majPersonnes() {
    $('personnes').textContent = personnes;
    $('personnes-moins').disabled = personnes <= 1;
    $('personnes-plus').disabled = personnes >= 40;
    $('conseil').textContent = conseil(personnes);
    secouer($('conseil')); secouer($('personnes'));
  }
  $('personnes-moins').addEventListener('click', function () { if (personnes > 1) { personnes -= 1; majPersonnes(); } });
  $('personnes-plus').addEventListener('click', function () { if (personnes < 40) { personnes += 1; majPersonnes(); } });
  $('portion-texte').textContent = 'Une portion correspond à ' + C.personnesParPortion + ' personnes.';

  /* ---------- FORMULAIRE ---------- */
  $('formulaire').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('erreur-formulaire');
    if (vide()) {
      err.textContent = 'Votre panier est vide. Ajoutez au moins un format dans « Quantités par format ».';
      err.hidden = false;
      $('lignes-commande').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    err.hidden = true;
    var prenom = $('prenom').value.trim();
    var commune = $('commune').value.trim();
    var plus = '';
    if (prenom) { plus += ' Mon prénom : ' + prenom + '.'; }
    if (commune) { plus += ' Ma commune : ' + commune + '.'; }
    window.open(lienWhatsApp(messagePanier(plus)), '_blank', 'noopener');
  });

  /* ---------- MINUTEUR ---------- */
  var duree = C.minuteurSecondes || 300;
  var reste = duree, tic = null;
  var mn = $('minuteur'), btn = $('minuteur-bouton'), lib = $('minuteur-libelle');
  var temps = $('minuteur-temps'), prog = $('minuteur-progres'), annonce = $('minuteur-annonce');

  function mmss(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function etat(e, texteBouton) { mn.setAttribute('data-etat', e); lib.textContent = texteBouton; }
  function dessiner() {
    temps.textContent = mmss(reste);
    prog.style.transform = 'scaleX(' + (reste / duree) + ')';
  }
  function arreter() { if (tic) { clearInterval(tic); tic = null; } }

  function demarrer() {
    etat('en-cours', mmss(reste) + ' · Mettre en pause');
    annonce.textContent = 'Minuteur lancé. ' + Math.ceil(reste / 60) + ' minutes.';
    arreter();
    tic = setInterval(function () {
      reste -= 1;
      dessiner();
      lib.textContent = mmss(reste) + ' · Mettre en pause';
      if (reste > 0 && reste % 60 === 0) { annonce.textContent = 'Il reste ' + (reste / 60) + ' minute' + (reste / 60 > 1 ? 's' : '') + '.'; }
      if (reste <= 0) { arreter(); etat('fini', '00:00 · Relancer'); annonce.textContent = 'Minuteur terminé. Vos tranches sont prêtes.'; }
    }, 1000);
  }
  btn.addEventListener('click', function () {
    var e = mn.getAttribute('data-etat');
    if (e === 'pret') { reste = duree; dessiner(); demarrer(); }
    else if (e === 'en-cours') { arreter(); etat('pause', mmss(reste) + ' · Reprendre'); annonce.textContent = 'Minuteur en pause à ' + mmss(reste) + '.'; }
    else if (e === 'pause') { demarrer(); }
    else { reste = duree; dessiner(); demarrer(); }
  });
  dessiner();

  /* ---------- ANIMATIONS : apparition au défilement ---------- */
  function observerRevele() {
    var cibles = document.querySelectorAll('.revele');
    if (!('IntersectionObserver' in window) || reduit) {
      Array.prototype.forEach.call(cibles, function (c) { c.classList.add('est-visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('est-visible'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(cibles, function (c) { obs.observe(c); });
  }

  /* ---------- EN-TÊTE : ombre + lien actif ---------- */
  var entete = $('entete');
  function surDefilement() { entete.classList.toggle('entete--ombre', window.scrollY > 8); }
  window.addEventListener('scroll', surDefilement, { passive: true });
  surDefilement();

  var liens = document.querySelectorAll('.menu a');
  if ('IntersectionObserver' in window) {
    var carte = { accueil: 'Accueil', formats: 'Nos formats', contact: 'Contact' };
    var suivi = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var nom = carte[en.target.id];
        if (!nom) { return; }
        Array.prototype.forEach.call(liens, function (a) {
          if (a.textContent === nom) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['accueil', 'formats', 'contact'].forEach(function (id) { var s = $(id); if (s) { suivi.observe(s); } });
  }

  /* ---------- RÉSEAUX + DONNÉES STRUCTURÉES ---------- */
  (function () {
    var r = C.reseaux, p = $('reseaux');
    if (p) {
      p.textContent = '';
      [['Facebook', r.facebook], ['TikTok', r.tiktok]].forEach(function (x, i) {
        if (i) { p.appendChild(document.createTextNode(' / ')); }
        p.appendChild(document.createTextNode(x[0] + ' · '));
        var a = el('a', null, x[1].nom); a.href = x[1].url; a.rel = 'noopener'; a.target = '_blank';
        p.appendChild(a);
      });
    }
    var ig = $('pied-instagram');
    if (ig) { ig.href = r.instagram.url; ig.textContent = r.instagram.nom; }

    var json = {
      '@context': 'https://schema.org',
      '@graph': [{
        '@type': 'LocalBusiness',
        name: C.marque,
        telephone: C.numeroAffiche,
        address: { '@type': 'PostalAddress', addressLocality: 'Abidjan', streetAddress: 'Cocody Faya', addressCountry: 'CI' },
        sameAs: [r.facebook.url, r.tiktok.url, r.instagram.url],
        makesOffer: C.formats.map(function (f) {
          return {
            '@type': 'Offer', priceCurrency: 'XOF', price: f.prix, availability: 'https://schema.org/InStock',
            itemOffered: { '@type': 'Product', name: 'Mon Alloco, banane plantain surgelée ' + f.etiquette, description: 'Tranches de banane plantain surgelées, prêtes à frire. Ingrédients : banane plantain, huile de palme, sel.', brand: { '@type': 'Brand', name: C.marque } }
          };
        })
      }]
    };
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(json);
    document.head.appendChild(s);
  })();

  /* ---------- DÉMARRAGE ---------- */
  construireProduits();
  construireLignes();
  majCommande();
  majPersonnes();
  observerRevele();
})();
