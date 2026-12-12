/* =========================================================
   LE SSERAFIM – entree.js
   1) découpe le titre en lettres colorées
   2) dessine les pétales, étoiles et étincelles qui flottent
   3) lance l'animation de sortie quand on clique sur « Entrer »
   ========================================================= */

/* ---------- 1) Le titre : 2 lettres par membre ---------- */
const COULEURS_MEMBRES = ['#ff8cc8', '#e6b9a3', '#ff3b47', '#7fd4ff', '#ffd23f'];
let numeroLettre = 0;

document.querySelectorAll('.mot').forEach((mot) => {
  const texte = mot.textContent.trim();
  mot.textContent = '';
  for (const caractere of texte) {
    const lettre = document.createElement('span');
    lettre.className = 'lettre';
    lettre.textContent = caractere;
    lettre.style.setProperty('--i', numeroLettre);
    lettre.style.setProperty('--c', COULEURS_MEMBRES[Math.floor(numeroLettre / 2)]);
    mot.appendChild(lettre);
    numeroLettre++;
  }
});

/* ---------- 2) Les particules ---------- */
const canvas = document.getElementById('particules');
const ctx = canvas.getContext('2d');
const moinsDAnimation = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let largeur, hauteur, particules = [];
const souris = { x: -999, y: -999 };

const TYPES = [
  { forme: 'petale',    couleurs: ['#fff0f6', '#ffd3e6', '#ffffff'],   poids: 4 },
  { forme: 'etoile',    couleurs: ['#ffffff', '#ffe27a', '#fff0b3'],   poids: 2 },
  { forme: 'etincelle', couleurs: ['#ffffff', '#fff6d0', '#e8f6ff'],   poids: 3 },
  { forme: 'rond',      couleurs: ['#ffffff', '#ffe9a8', '#fff3c4'],   poids: 2 },
];
const BAG = TYPES.flatMap((t) => Array(t.poids).fill(t));

function aleatoire(min, max) { return min + Math.random() * (max - min); }

function creerParticule(departAuHasard = true) {
  const type = BAG[Math.floor(Math.random() * BAG.length)];
  const taille = aleatoire(6, 17);
  return {
    forme: type.forme,
    couleur: type.couleurs[Math.floor(Math.random() * type.couleurs.length)],
    taille,
    x: aleatoire(0, largeur),
    y: departAuHasard ? aleatoire(0, hauteur) : -taille * 2,
    vitesse: aleatoire(0.25, 0.9),
    balancement: aleatoire(0.5, 1.6),       // amplitude du va-et-vient
    phase: aleatoire(0, Math.PI * 2),
    angle: aleatoire(0, Math.PI * 2),
    rotation: aleatoire(-0.02, 0.02),
    scintille: aleatoire(0.02, 0.06),
    // les étincelles et les ronds montent doucement, les pétales et étoiles tombent
    sens: (type.forme === 'etincelle' || type.forme === 'rond') ? -0.5 : 1,
  };
}

function redimensionner() {
  const dpr = window.devicePixelRatio || 1;
  largeur = window.innerWidth;
  hauteur = window.innerHeight;
  canvas.width = largeur * dpr;
  canvas.height = hauteur * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const nombre = Math.min(110, Math.round((largeur * hauteur) / 14000));
  const cible = moinsDAnimation ? Math.round(nombre / 3) : nombre;
  while (particules.length < cible) particules.push(creerParticule());
  particules.length = Math.min(particules.length, cible);
}

/* --- les 4 dessins --- */
function dessinerPetale(s) {
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.95, -s * 0.5, s * 0.7, s * 0.8, 0, s);
  ctx.bezierCurveTo(-s * 0.7, s * 0.8, -s * 0.95, -s * 0.5, 0, -s);
  ctx.fill();
}
function dessinerEtoile(s) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? s : s * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}
function dessinerEtincelle(s) {
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
}
function dessinerRond(s) {
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2);
  ctx.fill();
}
const DESSINS = { petale: dessinerPetale, etoile: dessinerEtoile, etincelle: dessinerEtincelle, rond: dessinerRond };

function animer(temps) {
  ctx.clearRect(0, 0, largeur, hauteur);

  for (let i = 0; i < particules.length; i++) {
    const p = particules[i];

    // mouvement : chute (ou montée) + va-et-vient
    p.y += p.vitesse * p.sens;
    p.x += Math.sin(temps / 1000 * p.balancement + p.phase) * 0.45;
    p.angle += p.rotation;

    // la souris (ou le doigt) repousse doucement les particules proches
    const dx = p.x - souris.x, dy = p.y - souris.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 110 && distance > 0) {
      const force = (110 - distance) / 110;
      p.x += (dx / distance) * force * 3;
      p.y += (dy / distance) * force * 3;
    }

    // quand elle sort de l'écran, elle revient de l'autre côté
    if (p.sens > 0 && p.y > hauteur + 30) Object.assign(p, creerParticule(false));
    if (p.sens < 0 && p.y < -30) { Object.assign(p, creerParticule(false)); p.y = hauteur + 20; }
    if (p.x < -30) p.x = largeur + 20;
    if (p.x > largeur + 30) p.x = -20;

    // scintillement
    const eclat = 0.55 + 0.45 * Math.sin(temps * p.scintille * 0.1 + p.phase);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.forme === 'petale' ? 0.85 : eclat;
    ctx.fillStyle = p.couleur;
    DESSINS[p.forme](p.taille);
    if (p.forme !== 'petale') {               // petit halo (plus léger qu'un effet d'ombre)
      ctx.globalAlpha = eclat * 0.25;
      DESSINS[p.forme](p.taille * 1.8);
    }
    ctx.restore();
  }
  requestAnimationFrame(animer);
}

window.addEventListener('resize', redimensionner);
window.addEventListener('pointermove', (e) => { souris.x = e.clientX; souris.y = e.clientY; });
window.addEventListener('pointerleave', () => { souris.x = souris.y = -999; });

redimensionner();
requestAnimationFrame(animer);

/* ---------- 3) Le bouton « Entrer » ---------- */
const bouton = document.getElementById('entrer');

bouton.addEventListener('click', (e) => {
  e.preventDefault();                       // on garde la main pour jouer l'animation avant de partir
  const destination = bouton.href;

  // une gerbe de particules jaillit du bouton
  const zone = bouton.getBoundingClientRect();
  for (let i = 0; i < 45; i++) {
    const p = creerParticule(false);
    p.x = zone.left + zone.width / 2 + aleatoire(-zone.width / 3, zone.width / 3);
    p.y = zone.top + zone.height / 2;
    p.vitesse = aleatoire(1.5, 4);
    p.sens = -1 * (Math.random() < 0.7 ? 1 : -0.4);
    p.taille = aleatoire(8, 20);
    particules.push(p);
  }

  document.body.classList.add('sortie');    // fondu vers le noir (voir entree.css)
  setTimeout(() => { window.location.href = destination; }, 750);
});

/* ----- Retour sur cette page avec le bouton « précédent » du navigateur -----
   Le navigateur peut réafficher la page telle qu'on l'a quittée, c'est-à-dire
   en plein fondu de sortie (donc vide). On remet tout en état. */
window.addEventListener('pageshow', () => {
  document.body.classList.remove('sortie');
});
