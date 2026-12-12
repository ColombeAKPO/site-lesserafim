/* =========================================================
   LE SSERAFIM – slides.js
   Rend le diaporama interactif : flèches, points, clavier, doigt
   ========================================================= */

const diaporama = document.querySelector('.diaporama');
const slides    = Array.from(document.querySelectorAll('.slide'));
const btnPrec   = document.querySelector('.precedent');
const btnSuiv   = document.querySelector('.suivant');
const zonePoints = document.querySelector('.points');

const DUREE_MS = 900;      // doit correspondre à --duree dans style.css (0.9s)
let index = 0;             // numéro de la slide affichée (0 = la première)
let enCours = false;       // vrai pendant un glissement, pour éviter les clics en rafale

/* ----- Le voile de transition (créé ici, pas besoin de le mettre dans le HTML) ----- */
const voile = document.createElement('div');
voile.className = 'voile';
diaporama.appendChild(voile);

/* ----- Les points : un par slide, créés automatiquement ----- */
zonePoints.innerHTML = '';
const points = slides.map((slide, i) => {
  const point = document.createElement('button');
  point.className = 'point';
  const prenom = slide.querySelector('.prenom');
  point.setAttribute('aria-label', prenom ? prenom.textContent : 'Slide ' + (i + 1));
  point.addEventListener('click', () => allerA(i));
  zonePoints.appendChild(point);
  return point;
});

/* ----- Affichage initial ----- */
// Si l'adresse finit par #chaewon (par exemple), on commence par cette slide
const demandee = slides.findIndex((slide) => '#' + slide.id === window.location.hash);
if (demandee > 0) index = demandee;

slides.forEach((slide, i) => {
  slide.style.transform = i === index ? 'translateX(0)' : 'translateX(100%)';
});
slides[index].classList.add('visible');
points[index].classList.add('actif');
if (slides.length < 2) document.body.classList.add('sans-navigation');

/* ----- La couleur douce autour de la slide change avec le membre ----- */
function colorerLaPage(slide) {
  const style = getComputedStyle(slide);
  document.body.style.setProperty('--page-1', style.getPropertyValue('--page-1').trim());
  document.body.style.setProperty('--page-2', style.getPropertyValue('--page-2').trim());
  // les icônes qui flottent : seul le groupe du membre affiché est visible
  document.querySelectorAll('.groupe').forEach((g) => g.classList.toggle('actif', g.id === 'fl-' + slide.id));
}
// au chargement, la couleur s'applique tout de suite (sans fondu depuis le rose de Sakura)
document.body.style.transition = 'none';
colorerLaPage(slides[index]);
void document.body.offsetWidth;
document.body.style.transition = '';

/* ----- Aller vers une slide ----- */
function allerA(nouveau, sens) {
  if (enCours || nouveau === index) return;

  // sens : 1 = on avance (la nouvelle arrive de la droite), -1 = on recule
  if (sens === undefined) sens = nouveau > index ? 1 : -1;
  enCours = true;

  const sortante = slides[index];
  const entrante = slides[nouveau];

  // 1. la nouvelle slide se place hors écran, sans animation
  entrante.style.transition = 'none';
  entrante.style.transform = `translateX(${sens * 100}%)`;
  entrante.classList.add('visible');
  void entrante.offsetWidth;            // oblige le navigateur à appliquer ce placement

  // 2. les deux slides glissent
  entrante.style.transition = '';
  entrante.style.transform = 'translateX(0)';
  sortante.style.transform = `translateX(${-sens * 100}%)`;

  // 3. le voile (la photo de transition de la slide qui arrive) traverse l'écran
  const photo = entrante.dataset.transition;      // lue dans data-transition du HTML
  if (photo) voile.style.backgroundImage = `url(${photo})`;
  voile.className = 'voile';
  void voile.offsetWidth;
  voile.classList.add(sens === 1 ? 'avant' : 'arriere');

  // 4. la couleur de la page
  colorerLaPage(entrante);

  // 5. les points
  points[index].classList.remove('actif');
  points[nouveau].classList.add('actif');

  // 6. fin du glissement
  setTimeout(() => {
    sortante.classList.remove('visible');
    voile.className = 'voile';
    enCours = false;
  }, DUREE_MS);

  index = nouveau;
}

const suivante   = () => allerA((index + 1) % slides.length, 1);
const precedente = () => allerA((index - 1 + slides.length) % slides.length, -1);

/* ----- Les flèches à l'écran ----- */
btnSuiv.addEventListener('click', suivante);
btnPrec.addEventListener('click', precedente);

/* ----- Les flèches du clavier ----- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') suivante();
  if (e.key === 'ArrowLeft')  precedente();
});

/* ----- Le balayage du doigt (téléphone) ----- */
let departX = null;
document.addEventListener('touchstart', (e) => { departX = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (departX === null) return;
  const difference = e.changedTouches[0].clientX - departX;
  if (Math.abs(difference) > 50) {            // il faut balayer d'au moins 50 pixels
    if (difference < 0) suivante(); else precedente();
  }
  departX = null;
}, { passive: true });

/* ----- Si l'adresse change (#yunjin...), on va à la slide demandée ----- */
window.addEventListener('hashchange', () => {
  diaporama.scrollLeft = 0;                       // le navigateur essaie de "défiler" vers la slide : on annule
  const numero = slides.findIndex((slide) => '#' + slide.id === window.location.hash);
  if (numero >= 0) allerA(numero);
});

/* =========================================================
   Transition « remplissage floral » : bouton « Veux-tu en savoir davantage ? »
   Les icônes du membre (fleurs, oursons...), de l'écume blanche et rose et des paillettes tombent
   du haut de l'écran et s'accumulent au fond, comme dans une boîte invisible
   que l'on remplit. Quand l'écran est plein, un éclair rose éclate et la
   fiche s'ouvre.

   Réglages :
     DUREE_REMPLISSAGE : durée visée pour remplir tout l'écran
     TAILLE            : taille des éléments (1 = normal, 1.3 = plus gros, donc plus rapide)
   ========================================================= */
const DUREE_REMPLISSAGE = 3300;   // millisecondes
const TAILLE = 1.2;
let transitionEnCours = false;

document.querySelectorAll('.bouton-fiche').forEach((lien) => {
  lien.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;   // clic spécial : lien normal
    e.preventDefault();
    lancerRemplissage(lien);
  });
});

function lancerRemplissage(lien) {
  if (transitionEnCours) return;
  transitionEnCours = true;

  const destination = lien.href;
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduit) { window.location.href = destination; return; }

  // les couleurs de l'animation : celles du membre (variables définies dans style.css)
  const styleSlide = getComputedStyle(lien.closest('.slide'));
  const lire = (nom) => styleSlide.getPropertyValue(nom).trim();
  const rvb = (nom) => lire(nom).split(',').map(Number);
  const palette = {
    teinte: lire('--teinte'),
    haloBlanc: rvb('--ecume-halo'), haloTeinte: rvb('--ecume-halo-teinte'),
    lueur: rvb('--lueur'), contour: rvb('--contour'), bulle: rvb('--bulle'), ombre: rvb('--ombre'),
    tasHaut: lire('--tas-haut'), tasBas: lire('--tas-bas'),
    saturation: parseFloat(lire('--saturation')) || 1.45,
  };

  const toile = document.createElement('canvas');  // écume, paillettes et fleurs
  toile.className = 'sillage';
  const eclair = document.createElement('div');    // l'éclair rose (même aspect que l'arrivée sur la fiche)
  eclair.className = 'eclair-fiche';
  ['--flash-1', '--flash-2', '--flash-3', '--flash-4'].forEach((nom) => eclair.style.setProperty(nom, lire(nom)));
  document.body.append(toile, eclair);

  // la fleur du membre (fleur de Sakura, ourson de Chaewon...) : la même image que les icônes du site
  const fleur = new Image();
  const demarrer = (ok) => animerRemplissage({ toile, eclair, destination, palette, fleur: ok ? fleur : null });
  fleur.onload = () => demarrer(true);
  fleur.onerror = () => demarrer(false);        // image introuvable : on dessine une fleur simple à la place
  fleur.src = lien.dataset.fleur || '';
  if (!lien.dataset.fleur) demarrer(false);
}

/* ---------- Petites images pré-dessinées (rapides à afficher) ---------- */

function analyserCouleur(texte) {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const g = c.getContext('2d');
  g.fillStyle = '#ff6fb5';
  g.fillStyle = texte;                      // si la couleur est invalide, on garde le rose par défaut
  g.fillRect(0, 0, 1, 1);
  const d = g.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

// Une tache d'écume : plusieurs cercles flous qui se chevauchent = contour irrégulier
function faireEcume(coeur, halo) {
  const T = 160;
  const c = document.createElement('canvas');
  c.width = c.height = T;
  const g = c.getContext('2d');
  const n = 6 + Math.floor(Math.random() * 4);
  const taches = Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * T * 0.22;
    return { x: T / 2 + Math.cos(a) * d * 1.25, y: T / 2 + Math.sin(a) * d * 0.8, r: T * (0.13 + Math.random() * 0.10) };
  });
  const peindre = (couleur, k, a0, a1) => taches.forEach((t) => {
    const gr = g.createRadialGradient(t.x, t.y, 0, t.x, t.y, t.r * k);
    gr.addColorStop(0, `rgba(${couleur},${a0})`);
    gr.addColorStop(0.6, `rgba(${couleur},${a1})`);
    gr.addColorStop(1, `rgba(${couleur},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.arc(t.x, t.y, t.r * k, 0, 7); g.fill();
  });
  peindre(halo.join(','), 1.6, 0.22, 0.12);   // léger contour rose pour que l'écume se voie sur le blanc
  peindre(coeur.join(','), 1.0, 0.95, 0.75);
  return c;
}

function faireBulle(contour) {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(24, 24, 18, 0, 7); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fill();
  g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke();
  g.beginPath(); g.arc(24, 24, 20.5, 0, 7); g.lineWidth = 1.5; g.strokeStyle = `rgba(${contour.join(',')},0.55)`; g.stroke();
  return c;
}

function faireEtoile(lueurRvb, contourRvb) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const lueur = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  lueur.addColorStop(0, 'rgba(255,255,255,0.9)');
  lueur.addColorStop(0.25, `rgba(${lueurRvb.join(',')},0.45)`);
  lueur.addColorStop(1, `rgba(${lueurRvb.join(',')},0)`);
  g.fillStyle = lueur; g.fillRect(0, 0, 64, 64);
  g.beginPath();
  g.moveTo(32, 3); g.quadraticCurveTo(32, 32, 61, 32);
  g.quadraticCurveTo(32, 32, 32, 61); g.quadraticCurveTo(32, 32, 3, 32);
  g.quadraticCurveTo(32, 32, 32, 3);
  const or = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  or.addColorStop(0, '#ffffff'); or.addColorStop(0.5, '#fff1b8'); or.addColorStop(1, '#ffc94d');
  g.fillStyle = or; g.fill();
  g.lineWidth = 1.2; g.strokeStyle = `rgba(${contourRvb.join(',')},0.85)`; g.stroke();
  return c;
}

/* ---------- L'animation ---------- */

// Une fleur de Sakura : l'image du site, ou à défaut une fleur dessinée
function faireFleur(image, saturee, saturation = 1.45) {
  const T = 160;
  const c = document.createElement('canvas');
  c.width = c.height = T;
  const g = c.getContext('2d');
  if (image) {
    if (saturee) g.filter = `saturate(${saturation}) brightness(0.97)`;   // variante un peu plus rose
    const h = T * (image.naturalHeight / image.naturalWidth || 1);
    g.drawImage(image, 0, (T - h) / 2, T, h);
    return c;
  }
  g.translate(T / 2, T / 2);
  for (let i = 0; i < 5; i++) {
    g.rotate(Math.PI * 2 / 5);
    const gr = g.createRadialGradient(0, -T * 0.28, 4, 0, -T * 0.28, T * 0.3);
    gr.addColorStop(0, saturee ? '#ff9fc9' : '#ffc4e0');
    gr.addColorStop(1, saturee ? '#ff7fb8' : '#ffe3f1');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(0, -T * 0.28, T * 0.17, T * 0.24, 0, 0, 7); g.fill();
  }
  g.fillStyle = '#ffd36e';
  g.beginPath(); g.arc(0, 0, T * 0.06, 0, 7); g.fill();
  return c;
}

function faireOmbre(rvbOmbre) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  const o = rvbOmbre.join(',');
  gr.addColorStop(0, `rgba(${o},0.32)`);
  gr.addColorStop(0.6, `rgba(${o},0.14)`);
  gr.addColorStop(1, `rgba(${o},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return c;
}

function animerRemplissage({ toile, eclair, destination, palette, fleur }) {
  const L = window.innerWidth;
  const H = window.innerHeight;
  const D = Math.hypot(L, H);                       // diagonale de l'écran
  const ks = Math.max(D / 1400, 0.8) * TAILLE;      // taille des éléments, adaptée à l'écran
  const pixel = Math.min(window.devicePixelRatio || 1, 1.5);

  toile.width = Math.round(L * pixel);
  toile.height = Math.round(H * pixel);
  const ctx = toile.getContext('2d');

  // le tas est dessiné une seule fois sur une 2e toile : les éléments posés ne coûtent plus rien
  const tasToile = document.createElement('canvas');
  tasToile.width = toile.width;
  tasToile.height = toile.height;
  const tctx = tasToile.getContext('2d');

  const lisse = (x) => x * x * (3 - 2 * x);
  const borne = (x) => Math.max(0, Math.min(1, x));
  const alea = (a, b) => a + Math.random() * (b - a);
  const choisir = (liste) => liste[Math.floor(Math.random() * liste.length)];

  // images d'écume, de bulles et d'étoile : exactement celles du sillage
  const rose = analyserCouleur(palette.teinte).map((v) => Math.round(v + (255 - v) * 0.35));
  const blancs = Array.from({ length: 6 }, () => faireEcume([255, 255, 255], palette.haloBlanc));
  const roses = Array.from({ length: 5 }, () => faireEcume(rose, palette.haloTeinte));
  const bulles = Array.from({ length: 3 }, () => faireBulle(palette.bulle));
  const etoile = faireEtoile(palette.lueur, palette.contour);
  const fleurs = [faireFleur(fleur, false), faireFleur(fleur, true, palette.saturation)];
  const ombre = faireOmbre(palette.ombre);

  /* --- le tas : hauteur du remplissage en chaque point de la largeur --- */
  const lc = Math.max(6, Math.round(L / 160));      // largeur d'une colonne
  const ncVisible = Math.ceil(L / lc);
  const nc = ncVisible + 1;
  const h = new Float32Array(nc);                   // hauteur (en pixels depuis le bas)
  const colonne = (x) => Math.max(0, Math.min(nc - 1, Math.floor(x / lc)));
  const hauteurSous = (x, re) => {
    let m = 0;
    const c1 = colonne(x + re * 0.7);
    for (let c = colonne(x - re * 0.7); c <= c1; c++) if (h[c] > m) m = h[c];
    return m;
  };
  const somme = (a, b) => { let s = 0; for (let c = a; c <= b; c++) s += h[c]; return s * lc; };

  const enChute = [];     // éléments qui tombent
  const enPose = [];      // éléments qui viennent de toucher le tas et se calent
  const etincelles = [];  // paillettes
  let enVol = 0;          // surface « promise » par les éléments en chute
  let kappa = 0.55;       // surface réellement ajoutée au tas par rapport à la taille d'un élément (apprise en route)

  function creer(maintenant) {
    // on vise le point le plus bas parmi deux tirages : le niveau monte de façon régulière
    let x = alea(0, L);
    const x2 = alea(0, L);
    if (h[colonne(x2)] < h[colonne(x)]) x = x2;

    const estFleur = Math.random() < 0.22;
    const prof = 0.78 + 0.34 * Math.random();       // profondeur : certains éléments paraissent plus loin
    let spr, taille, bulle = false;
    if (estFleur) {
      spr = choisir(fleurs);
      taille = alea(34, 100) * ks * prof;
    } else {
      const r = Math.random();
      bulle = r < 0.12;
      spr = bulle ? choisir(bulles) : (r < 0.45 ? choisir(roses) : choisir(blancs));
      taille = bulle ? alea(8, 18) * ks : alea(28, 66) * ks * prof;
    }
    const re = taille * (estFleur ? 0.42 : bulle ? 0.4 : 0.34);   // rayon « réel » de l'élément
    const surfaceEstimee = kappa * 2 * re * re;
    enVol += surfaceEstimee;
    enChute.push({
      x, x0: x, y: -taille * 0.6, vy: alea(80, 200),
      vmax: (estFleur ? alea(420, 620) : alea(700, 1000)) * Math.max(0.75, Math.min(1.3, H / 810)),
      dx: alea(-20, 20) * ks, sway: alea(6, 26) * ks, freq: alea(1.2, 3.2), phase: alea(0, 6.28),
      rot: alea(0, 6.28), rotv: alea(-1.3, 1.3), flip: alea(1.2, 3.2),
      taille, re, spr, estFleur, bulle,
      alpha: estFleur ? 1 : (bulle ? alea(0.7, 0.95) : alea(0.6, 0.95)),
      naissance: maintenant, surfaceEstimee,
    });
  }

  // un élément touche le tas : il roule un peu vers le côté le plus bas, puis se cale
  function poser(e, yContact, maintenant) {
    const a = (maintenant - e.naissance) / 1000;
    const hs = hauteurSous(e.x, e.re);
    const gauche = hauteurSous(e.x - e.re * 0.9, e.re * 0.5);
    const droite = hauteurSous(e.x + e.re * 0.9, e.re * 0.5);
    const bas = Math.min(gauche, droite);
    let roule = 0;
    if (hs - bas > e.re * 0.5) roule = (gauche < droite ? -1 : 1) * Math.min(e.re * 0.9, (hs - bas) * 0.8);
    const xF = Math.max(0, Math.min(L, e.x + roule));
    const yF = H - hauteurSous(xF, e.re) - e.re * 0.35;

    // le tas monte là où l'élément s'est posé
    const c0 = colonne(xF - e.re), c1 = colonne(xF + e.re);
    const a0 = Math.max(0, c0 - 8), a1 = Math.min(nc - 1, c1 + 8);
    const avant = somme(a0, a1);
    for (let c = c0; c <= c1; c++) {
      const dx = (c + 0.5) * lc - xF;
      if (Math.abs(dx) >= e.re) continue;
      const haut = H - (yF - 0.85 * Math.sqrt(e.re * e.re - dx * dx));
      if (haut > h[c]) h[c] = haut;
    }
    const pente = lc * 1.15;                         // pas de pics trop raides : le tas s'éboule doucement
    for (let p = 0; p < 3; p++) {
      for (let c = Math.max(1, a0); c <= Math.min(nc - 2, a1); c++) {
        const m = Math.min(h[c - 1], h[c + 1]) + pente;
        if (h[c] > m) h[c] = m;
      }
    }
    const ajout = (somme(a0, a1) - avant) / (2 * e.re * e.re);
    kappa = 0.93 * kappa + 0.07 * Math.max(0.05, Math.min(1.6, ajout));
    enVol -= e.surfaceEstimee;

    const sx = 0.4 + 0.6 * Math.abs(Math.cos(e.flip * a + e.phase));
    enPose.push({
      e, t0: maintenant, duree: roule ? 320 : 120,
      x0: e.x, y0: yContact, x1: xF, y1: yF,
      r0: e.rot + e.rotv * a, r1: e.rot + e.rotv * a + Math.sign(roule || 1) * (0.2 + 0.5 * Math.abs(roule) / e.re),
      sx0: e.estFleur ? sx : 1,
    });
  }

  // dessin d'un élément (sur l'écran ou sur le tas)
  function dessiner(g, e, x, y, r, sx, alpha) {
    const c = Math.cos(r) * pixel, s = Math.sin(r) * pixel;
    g.globalAlpha = alpha;
    g.setTransform(c * sx, s * sx, -s, c, x * pixel, y * pixel);
    g.drawImage(e.spr, -e.taille / 2, -e.taille / 2, e.taille, e.taille);
  }

  // l'élément est définitivement posé : on le « cuit » dans le tas, avec une ombre douce dessous
  function cuire(p) {
    const e = p.e;
    if (!e.bulle) {
      tctx.globalAlpha = 0.6;
      tctx.setTransform(pixel, 0, 0, pixel, p.x1 * pixel, (p.y1 + e.taille * 0.1) * pixel);
      tctx.drawImage(ombre, -e.taille * 0.55, -e.taille * 0.55, e.taille * 1.1, e.taille * 1.1);
    }
    dessiner(tctx, e, p.x1, p.y1, p.r1, 1, e.alpha);
  }

  function ajouterEtincelle(maintenant, niveau) {
    const x = alea(0, L);
    const surface = H - h[colonne(x)];
    const enHaut = Math.random() < 0.3;
    etincelles.push({
      x0: x,
      y0: enHaut ? alea(0, Math.max(10, surface)) : surface + alea(-50, 40) * ks,
      dy: alea(8, 26) * ks, dx: alea(-10, 10) * ks,
      naissance: maintenant,
      vie: alea(0.9, 1.9),
      taille: alea(7, 17) * ks * (Math.random() < 0.3 ? 1.4 : 1),
      freq: alea(9, 18), phase: alea(0, 6.28), rot: alea(0, 1.6),
    });
  }

  const debut = performance.now();
  let dernier = debut;
  let accEtinc = 0;
  let credit = 0;
  let tPlein = null;     // instant où l'écran est entièrement rempli
  let fini = false;

  function image(maintenant) {
    if (fini) return;
    const t = maintenant - debut;
    const dt = Math.min((maintenant - dernier) / 1000, 0.05);
    dernier = maintenant;

    /* --- niveau actuel du remplissage --- */
    let total = 0, minH = Infinity;
    for (let c = 0; c < nc; c++) total += h[c];
    for (let c = 0; c < ncVisible; c++) if (h[c] < minH) minH = h[c];
    const surfaceTas = total * lc;

    /* --- débit régulier : le niveau monte à vitesse constante --- */
    if (tPlein === null && enChute.length < 1100) {
      const debit = (H * L * 1.12) / (DUREE_REMPLISSAGE / 1000);           // surface à apporter par seconde
      credit = Math.min(credit + debit * dt, debit * 0.15);
      while (credit > 0) {
        const avantVol = enVol;
        creer(maintenant);
        credit -= enVol - avantVol;
      }
      if (enChute.length < 30) { for (let i = 0; i < 3; i++) creer(maintenant); }   // pour finir de combler les derniers creux
    }
    if (tPlein === null && (minH >= H * 0.96 || t > 8000)) tPlein = t;

    if (tPlein === null || t - tPlein < 1000) {
      accEtinc += (130 + 150 * borne(t / DUREE_REMPLISSAGE)) * dt;
      while (accEtinc >= 1) { accEtinc -= 1; ajouterEtincelle(maintenant); }
    }

    /* --- chute : les éléments s'accélèrent, balancent, tournent, jusqu'à toucher le tas --- */
    for (let i = enChute.length - 1; i >= 0; i--) {
      const e = enChute[i];
      const a = (maintenant - e.naissance) / 1000;
      e.vy = Math.min(e.vmax, e.vy + 2200 * dt);
      e.y += e.vy * dt;
      e.x = e.x0 + e.dx * a + e.sway * Math.sin(e.freq * a + e.phase);
      const yContact = H - hauteurSous(e.x, e.re) - e.re * 0.35;
      if (e.y >= yContact) { poser(e, yContact, maintenant); enChute.splice(i, 1); }
    }

    /* --- dessin --- */
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, L, H);

    // le « corps » du tas : un fond rose pâle, plus soutenu en bas, qui donne de la matière entre les éléments
    const marge = 26 * ks * (1 - borne((total / nc / H - 0.85) / 0.15));
    const fond = ctx.createLinearGradient(0, 0, 0, H);
    fond.addColorStop(0, `rgba(${palette.tasHaut},0.94)`);
    fond.addColorStop(1, `rgba(${palette.tasBas},0.96)`);
    ctx.fillStyle = fond;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let c = 0; c < nc; c++) {
      const lisseH = (h[Math.max(0, c - 1)] + h[c] + h[Math.min(nc - 1, c + 1)]) / 3;
      ctx.lineTo(c * lc, H - Math.max(0, lisseH - marge));
    }
    ctx.lineTo(L, H);
    ctx.closePath();
    ctx.fill();

    // les éléments déjà posés
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(tasToile, 0, 0);
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);

    // ceux qui se calent
    for (let i = enPose.length - 1; i >= 0; i--) {
      const p = enPose[i];
      const q = borne((maintenant - p.t0) / p.duree);
      if (q >= 1) { cuire(p); enPose.splice(i, 1); continue; }
      const f = 1 - Math.pow(1 - q, 3);
      dessiner(ctx, p.e, p.x0 + (p.x1 - p.x0) * f, p.y0 + (p.y1 - p.y0) * f, p.r0 + (p.r1 - p.r0) * f, p.sx0 + (1 - p.sx0) * f, p.e.alpha);
    }

    // ceux qui tombent : écume et bulles d'abord, puis les fleurs par-dessus
    for (const e of enChute) {
      if (e.estFleur) continue;
      const a = (maintenant - e.naissance) / 1000;
      dessiner(ctx, e, e.x, e.y, e.rot + e.rotv * 0.5 * a, 1, e.alpha * Math.min(1, a / 0.1));
    }
    for (const e of enChute) {
      if (!e.estFleur) continue;
      const a = (maintenant - e.naissance) / 1000;
      const sx = 0.4 + 0.6 * Math.abs(Math.cos(e.flip * a + e.phase));   // la fleur se retourne en tombant
      dessiner(ctx, e, e.x, e.y, e.rot + e.rotv * a, sx, Math.min(1, a / 0.1));
    }

    // les paillettes scintillent chacune à son rythme
    for (let i = etincelles.length - 1; i >= 0; i--) {
      if ((maintenant - etincelles[i].naissance) / 1000 > etincelles[i].vie) etincelles.splice(i, 1);
    }
    for (const e of etincelles) {
      const a = (maintenant - e.naissance) / 1000;
      const f = a / e.vie;
      const x = e.x0 + e.dx * a;
      const y = e.y0 + e.dy * a;
      const scint = 0.55 + 0.45 * Math.sin(a * e.freq + e.phase);
      const alpha = Math.sin(Math.PI * f) * scint;
      const taille = e.taille * (0.7 + 0.5 * scint);
      const r = e.rot + a * 0.8, c = Math.cos(r) * pixel, s = Math.sin(r) * pixel;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.setTransform(c, s, -s, c, x * pixel, y * pixel);
      ctx.drawImage(etoile, -taille / 2, -taille / 2, taille, taille);
    }
    ctx.globalAlpha = 1;

    /* --- écran plein : l'éclair rose, puis la fiche --- */
    if (tPlein !== null) {
      const q = t - tPlein;
      eclair.style.opacity = lisse(borne(q / 160));
      if (q >= 330) { fini = true; window.location.href = destination; return; }
    }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

/* Si on revient en arrière depuis la fiche, on retire l'animation */
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  document.querySelectorAll('.eclair-fiche, .sillage').forEach((el) => el.remove());
  transitionEnCours = false;
});
