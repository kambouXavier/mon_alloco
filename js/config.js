/* ==========================================================
   MON ALLOCO : TOUTES LES DONNÉES MODIFIABLES SONT ICI
   Pour changer un prix, un texte, un lien ou le numéro
   WhatsApp, modifiez uniquement ce fichier.
   ========================================================== */
window.MON_ALLOCO = {
  marque: 'Mon Alloco',
  adresse: 'Cocody Faya, Abidjan, Côte d’Ivoire',

  /* À CONFIRMER avec Mon Alloco : deux numéros apparaissent sur les flyers.
     Format sans « + » ni espaces : indicatif pays + numéro.
     Option 1 : 2250759827603  (+225 07 59 82 76 03)
     Option 2 : 2250718661479  (+225 07 18 66 14 79) */
  numeroWhatsApp: '2250759827603',
  numeroAffiche: '+225 07 59 82 76 03',

  reseaux: {
    facebook: { nom: 'Mon Alloco', url: 'https://www.facebook.com/profile.php?id=61575805907235&_rdc=1&_rdr#' },   /* À COMPLÉTER : lien exact de la page */
    tiktok:   { nom: 'Mon_Alloco', url: 'https://www.tiktok.com/@Mon_Alloco' },
    instagram:{ nom: '@mon_Alloco', url: 'https://www.instagram.com/mon_Alloco/' } /* À CONFIRMER */
  },

  /* Poids d’une portion (2 personnes) : À VALIDER avec Mon Alloco.
     Sert seulement au « format conseillé », qui reste indicatif. */
  grammesParPortion: 500,
  personnesParPortion: 2,

  minuteurSecondes: 300, /* 5 minutes de friture */

  /* Les 4 formats. « grammes » sert au conseil de quantité. */
  formats: [
    { id: '500g',  etiquette: '500 g',   titre: 'Le petit format',     prix: 2000,  grammes: 500,  mention: 'À découvrir',     image: 'images/produit-500g.webp',  alt: 'Sachet Mon Alloco de 500 g à côté d’un bol d’alloco et de bananes plantain' },
    { id: '1kg',   etiquette: '1 kg',    titre: 'Le format classique', prix: 3500,  grammes: 1000, mention: 'Pour le quotidien', image: 'images/produit-1kg.webp',   alt: 'Sachet Mon Alloco de 1 kg à côté d’un bol d’alloco et de bananes plantain' },
    { id: '3x1kg', etiquette: '3 × 1 kg', titre: 'Le lot de trois',    prix: 10000, grammes: 3000, mention: 'À partager',      image: 'images/produit-3x1kg.webp', alt: 'Lot de trois sachets Mon Alloco de 1 kg' },
    { id: '2-5kg', etiquette: '2,5 kg',  titre: 'Le grand format',     prix: 8000,  grammes: 2500, mention: 'Le plus avantageux', image: 'images/produit-2-5kg.webp', alt: 'Sachet Mon Alloco de 2,5 kg à côté d’un bol d’alloco et de bananes plantain' }
  ]
};
