# Mon Alloco : site web

Site statique (HTML5, CSS3, JavaScript), sans framework ni bibliothèque. Poids de l'accueil : environ 260 Ko hors galerie.

## Ouvrir le site
Double-cliquez sur `index.html`, ou lancez `python3 -m http.server` dans ce dossier.

## Modifier le contenu : un seul fichier
Tout est dans `js/config.js` : prix, formats, numéro WhatsApp, réseaux sociaux, poids d'une portion, durée du minuteur.

## À confirmer avec Mon Alloco
- Numéro officiel : deux numéros sur les flyers (`numeroWhatsApp` dans config.js).
- Lien exact de la page Facebook, compte Instagram, destination du QR code.
- Poids d'une portion (`grammesParPortion`, 500 g par défaut) : sert au format conseillé, indicatif.
- Textes légaux (`mentions-legales.html`, `confidentialite.html`).
- Remplacer `URL-DU-SITE` dans `index.html`, `robots.txt` et `sitemap.xml` par l'adresse réelle.
- Photos : reprises de la maquette (basse définition). Les remplacer par les originaux si possible.

## Animations
Apparition au défilement, texte d'accueil, soulignement, image flottante, cartes au survol, total animé, minuteur.
Toutes sont coupées si l'appareil demande « réduire les animations ».

## Mise en ligne
GitHub Pages, Netlify, Vercel ou Cloudflare Pages : déposer le dossier tel quel (HTTPS inclus).
