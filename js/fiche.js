/* ============================================================
   MODÈLE UNIQUE DES FICHES
   Construit la page d'un membre à partir de ses données
   (js/fiches/<membre>.js). Pour changer la mise en page de
   TOUTES les fiches, il suffit de modifier ce fichier.
   ============================================================ */
(function () {
  'use strict';

  var id = document.body.id;
  var d = (window.FICHES || {})[id];

  if (!d) {
    document.body.insertAdjacentHTML('afterbegin',
      '<p style="padding:2em;font:16px sans-serif">Fiche introuvable : données manquantes pour « ' + id + ' ».</p>');
    return;
  }

  /* Inclinaison, durée et décalage des polaroïds (répétés en boucle) */
  var ANIM = [[-4, 7, 0], [3, 8, -1.5], [-5, 6.5, -3], [4, 9, -2], [-3, 7.5, -4],
              [5, 8.5, -0.5], [-6, 6, -2.5], [3, 7, -1], [-4, 8, -3.5], [5, 6.5, -2], [-4, 7, 0]];

  /* Échappe un texte placé dans un attribut HTML */
  function att(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function polaroid(p, i) {
    var a = ANIM[i % ANIM.length];
    var style = '--r:' + a[0] + 'deg;--t:' + a[1] + 's;--d:' + a[2] + 's';
    var pos = p.pos ? ' style="--pos:' + att(p.pos) + '"' : '';
    var legende = p.legende ? '<figcaption>' + p.legende + '</figcaption>' : '';
    return '<figure class="polaroid' + (p.large ? ' large' : '') + '" style="' + style + '">' +
           '<img src="' + att(p.src) + '" alt="' + att(p.alt) + '" loading="lazy"' + pos + '>' +
           legende + '</figure>';
  }

  function rangee(r) {
    return '<div class="rangee-bloc">' +
      '<div class="rangee-entete">' +
        '<div><h4>' + r.titre + '</h4><p>' + r.sous_titre + '</p></div>' +
        '<div class="fleches">' +
          '<button type="button" data-dir="-1" aria-label="Photos précédentes (' + att(r.titre.toLowerCase()) + ')">&#10094;</button>' +
          '<button type="button" data-dir="1" aria-label="Photos suivantes (' + att(r.titre.toLowerCase()) + ')">&#10095;</button>' +
        '</div>' +
      '</div>' +
      '<div class="rangee" tabindex="0" aria-label="Photos ' + att(r.titre.toLowerCase()) + '">' +
        r.photos.map(polaroid).join('') +
      '</div>' +
    '</div>';
  }

  function cartes(liste) {
    return '<div class="cartes">' + liste.map(function (c) {
      return '<article class="carte' + (c.large ? ' large' : '') + '"><h4>' + c.titre + '</h4><p>' + c.texte + '</p></article>';
    }).join('') + '</div>';
  }

  function bloc(idSection, titre, contenu) {
    return '<section class="bloc" id="' + idSection + '"><h3>' + titre + '</h3>' + contenu + '</section>';
  }

  /* Petit tableau de classements par année (facultatif, utilisé par Sakura) */
  function classement(c) {
    if (!c) return '';
    return '<h4>' + c.titre + '</h4>' +
      '<ul class="classements" aria-label="' + att(c.libelle) + '">' +
      c.valeurs.map(function (v) { return '<li><b>' + v.annee + '</b><span>' + v.rang + '</span></li>'; }).join('') +
      '</ul>';
  }

  var chapeau = function (t) { return t ? '<p class="chapeau">' + t + '</p>' : ''; };

  var html =
    '<a class="retour" href="slides.html#' + id + '" aria-label="Retour à la slide ' + att(d.retour) + '">&#10094;</a>' +

    /* ----- En-tête ----- */
    '<header class="entete">' +
      '<div class="entete-texte">' +
        '<p class="etiquette">LE SSERAFIM · Fiche membre</p>' +
        '<h1 class="nom">' + d.nom + '</h1>' +
        '<h2 class="prenom">' + d.prenom + '</h2>' +
        '<p class="intro">' + d.intro + '</p>' +
        '<p class="slogan">FEARLESS SINCE 2022</p>' +
      '</div>' +
      '<div class="entete-photo">' +
        '<img class="fond" src="' + att(d.image_fond) + '" alt="">' +
        '<img class="membre" src="' + att(d.image_membre) + '" alt="' + att(d.alt_membre) + '">' +
      '</div>' +
    '</header>' +

    '<main class="contenu">' +

      /* ----- Identité ----- */
      bloc('identite', 'Identité',
        '<dl class="identite">' + d.identite.map(function (x) {
          return '<div' + (x.large ? ' class="large"' : '') + '><dt>' + x.label + '</dt><dd>' + x.valeur + '</dd></div>';
        }).join('') + '</dl>') +

      /* ----- Galerie ----- */
      '<section class="bloc galerie" id="galerie"><h3>Galerie</h3>' + d.galerie.map(rangee).join('') + '</section>' +

      /* ----- Parcours ----- */
      bloc('parcours', 'Parcours',
        chapeau(d.parcours.chapeau) +
        '<ol class="frise">' + d.parcours.etapes.map(function (e) {
          return '<li' + (e.fort ? ' class="point-fort"' : '') + '><time>' + e.date + '</time><p>' + e.texte + '</p></li>';
        }).join('') + '</ol>' +
        classement(d.parcours.classement)) +

      /* ----- LE SSERAFIM ----- */
      bloc('groupe', 'LE SSERAFIM', chapeau(d.groupe.chapeau) + cartes(d.groupe.cartes)) +

      /* ----- Talents et centres d'intérêt ----- */
      bloc('talents', 'Talents et centres d\'intérêt', chapeau(d.talents.chapeau) + cartes(d.talents.cartes)) +

      /* ----- Anecdotes ----- */
      bloc('anecdotes', 'Anecdotes et histoire personnelle', chapeau(d.anecdotes.chapeau) + cartes(d.anecdotes.cartes)) +

      '<footer class="pied"><a class="retour-slide" href="slides.html#' + id + '">&#10094; Retour à la slide ' + d.retour + '</a></footer>' +

    '</main>';

  document.body.insertAdjacentHTML('afterbegin', html);
  if (d.titre) document.title = d.titre;

  /* Flèches des rangées de photos */
  document.querySelectorAll('.rangee-bloc').forEach(function (bloc) {
    var r = bloc.querySelector('.rangee');
    bloc.querySelectorAll('.fleches button').forEach(function (b) {
      b.addEventListener('click', function () {
        r.scrollBy({ left: Number(b.dataset.dir) * r.clientWidth * 0.8, behavior: 'smooth' });
      });
    });
  });
})();
