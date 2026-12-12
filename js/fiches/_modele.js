/* ============================================================
   MODÈLE VIDE : copie ce fichier, renomme-le <membre>.js
   (en minuscules, sans accent) et remplace "membre" par ce
   même nom dans la ligne window.FICHES.membre plus bas.
   Dans le texte, tu peux utiliser <em>italique</em>,
   <sup>e</sup> ou <strong>gras</strong>.
   ============================================================ */
window.FICHES = window.FICHES || {};
window.FICHES.membre = {
  "titre": "Prénom Nom – Fiche | LE SSERAFIM",        // titre de l'onglet
  "retour": "de Prénom",                              // « Retour à la slide de Prénom » (ou « d'Eunchae »)
  "nom": "NOM",
  "prenom": "PRÉNOM",
  "intro": "Phrase d'accroche sous le nom.",
  "image_fond": "images/membre/fond.jpg",
  "image_membre": "images/membre/membre.png",
  "alt_membre": "Prénom Nom",

  "identite": [
    { "label": "Nom", "valeur": "…" },
    { "label": "Naissance", "valeur": "…" },
    { "label": "Agence", "valeur": "Source Music (HYBE)", "large": true }   // "large" = carte sur toute la largeur
  ],

  "galerie": [
    {
      "titre": "Ambiance pro",
      "sous_titre": "Shootings et looks soignés",
      "photos": [
        { "src": "images/membre/perso-1.jpg", "alt": "Description de la photo" },
        { "src": "images/membre/perso-2.jpg", "alt": "…", "pos": "center 25%", "legende": "Légende facultative" }
        // "pos" recadre la photo (utile pour les photos hautes) ; "legende" s'affiche sous le polaroïd
      ]
    },
    {
      "titre": "Ambiance cosy",
      "sous_titre": "Moments du quotidien",
      "photos": [
        { "src": "images/membre/perso-3.jpg", "alt": "…" }
      ]
    }
  ],

  "parcours": {
    "chapeau": "Résumé du parcours en deux phrases.",
    "etapes": [
      { "date": "2018", "texte": "…" },
      { "date": "2 mai 2022", "texte": "Débuts avec LE SSERAFIM.", "fort": true }   // "fort" = point plein sur la frise
    ]
  },

  "groupe": {
    "chapeau": "Présentation du groupe et de la place du membre.",
    "cartes": [
      { "titre": "Discographie", "texte": "…", "large": true },
      { "titre": "Scène et tournées", "texte": "…" }
    ]
  },

  "talents": {
    "cartes": [
      { "titre": "Danse", "texte": "…" }
    ]
  },

  "anecdotes": {
    "cartes": [
      { "titre": "Une anecdote", "texte": "…" }
    ]
  }
};
