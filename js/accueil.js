/* =========================================================
   LE SSERAFIM – accueil.js
   Choisit quel membre est à l'honneur
   ========================================================= */

const scenes = Array.from(document.querySelectorAll('.scene'));
const minis  = Array.from(document.querySelectorAll('.mini'));

let courant = 0;           // 0 = Sakura, 1 = Chaewon, ...
let minuteur = null;       // le défilement automatique

function aller(numero) {
  courant = (numero + scenes.length) % scenes.length;
  scenes.forEach((scene, i) => scene.classList.toggle('actif', i === courant));
  minis.forEach((mini, i)  => mini.classList.toggle('actif', i === courant));
}

/* ----- Défilement automatique, jusqu'à ce que la personne intervienne ----- */
function demarrerAuto() {
  minuteur = setInterval(() => aller(courant + 1), 4500);
}
function arreterAuto() {
  clearInterval(minuteur);
  minuteur = null;
}
demarrerAuto();

/* ----- Les vignettes : un clic (ou un tapotement) choisit le membre ----- */
minis.forEach((mini, i) => {
  mini.addEventListener('click', () => { arreterAuto(); aller(i); });
});

/* ----- Le clavier : ← → pour changer, Entrée pour ouvrir la fiche ----- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { arreterAuto(); aller(courant + 1); }
  if (e.key === 'ArrowLeft')  { arreterAuto(); aller(courant - 1); }
  if (e.key === 'Enter' && document.activeElement === document.body) {
    window.location.href = scenes[courant].querySelector('.vedette').href;
  }
});

/* ----- Le doigt : balayer change de membre ----- */
let departX = null;
document.addEventListener('touchstart', (e) => { departX = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (departX === null) return;
  const difference = e.changedTouches[0].clientX - departX;
  if (Math.abs(difference) > 60) {
    arreterAuto();
    aller(courant + (difference < 0 ? 1 : -1));
  }
  departX = null;
}, { passive: true });

/* Petit signal pour la page : ce script est bien chargé */
window.accueilPret = true;
