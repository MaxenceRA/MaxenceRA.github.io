/* =============================================
   Portfolio Maxence RANC – petits scripts
   ============================================= */

// 1. Menu sur téléphone : le bouton ☰ ouvre / ferme le menu
const bouton = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');

if (bouton && menu) {
  bouton.addEventListener('click', () => {
    const ouvert = menu.classList.toggle('ouvert');
    bouton.setAttribute('aria-expanded', ouvert);
    bouton.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    bouton.innerHTML = ouvert ? '&#10005;' : '&#9776;';
  });

  // On referme le menu quand on clique sur un lien
  menu.querySelectorAll('a').forEach((lien) => {
    lien.addEventListener('click', () => {
      menu.classList.remove('ouvert');
      bouton.setAttribute('aria-expanded', 'false');
      bouton.innerHTML = '&#9776;';
    });
  });
}

// 1 bis. Thème sombre / clair : le bouton lune/soleil change le thème
//        et le choix est mémorisé pour les prochaines visites
const boutonTheme = document.querySelector('.theme-toggle');

function appliquerTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (boutonTheme) {
    boutonTheme.setAttribute('aria-label', theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre');
  }
}

appliquerTheme(document.documentElement.getAttribute('data-theme') || 'light');

if (boutonTheme) {
  boutonTheme.addEventListener('click', () => {
    const nouveau = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    appliquerTheme(nouveau);
    try { localStorage.setItem('theme', nouveau); } catch (e) { /* navigation privée */ }
  });
}

// 2. L'année du pied de page se met à jour toute seule
const annee = document.getElementById('annee');
if (annee) annee.textContent = new Date().getFullYear();

// 3. Les blocs apparaissent en douceur quand on fait défiler la page
const blocs = document.querySelectorAll('section, .projet-card, .competence-card, .Usine, .hero-stat, .acces-carte');
const animationsOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && animationsOK) {
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (entree.isIntersecting) {
        entree.target.classList.add('visible');
        observateur.unobserve(entree.target);
      }
    });
  }, { threshold: 0.08 });

  blocs.forEach((bloc) => {
    bloc.classList.add('apparition');
    observateur.observe(bloc);
  });
}

// 3 bis. Accueil : fond animé « réseau »
//        Des points (les machines) dérivent lentement ; quand deux points sont
//        proches, une ligne les relie. La souris devient aussi un point du réseau.
const toile = document.querySelector('.hero-reseau');

if (toile && toile.getContext) {
  const ctx = toile.getContext('2d');
  const bandeau = toile.parentElement;
  const DISTANCE = 140;          // distance max (en pixels) pour relier deux points
  let points = [];
  let largeur = 0;
  let hauteur = 0;
  let souris = null;
  let enCours = false;
  let visible = true;

  function preparer() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    largeur = bandeau.clientWidth;
    hauteur = bandeau.clientHeight;
    toile.width = largeur * ratio;
    toile.height = hauteur * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // Le nombre de points dépend de la taille du bandeau
    const nombre = Math.round(Math.min(70, Math.max(18, (largeur * hauteur) / 9000)));
    points = [];
    for (let i = 0; i < nombre; i++) {
      points.push({
        x: Math.random() * largeur,
        y: Math.random() * hauteur,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() < 0.12 ? 2.6 : 1.6,   // quelques « serveurs » un peu plus gros
      });
    }
  }

  function dessiner() {
    ctx.clearRect(0, 0, largeur, hauteur);
    const tous = souris ? points.concat([souris]) : points;

    // Les liens
    for (let i = 0; i < tous.length; i++) {
      for (let j = i + 1; j < tous.length; j++) {
        const dx = tous[i].x - tous[j].x;
        const dy = tous[i].y - tous[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < DISTANCE) {
          const lienSouris = tous[i] === souris || tous[j] === souris;
          const force = 1 - d / DISTANCE;
          ctx.strokeStyle = lienSouris
            ? 'rgba(233, 69, 96, ' + (force * 0.55) + ')'
            : 'rgba(95, 211, 207, ' + (force * 0.32) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(tous[i].x, tous[i].y);
          ctx.lineTo(tous[j].x, tous[j].y);
          ctx.stroke();
        }
      }
    }

    // Les points
    points.forEach((p) => {
      ctx.fillStyle = p.r > 2 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(95, 211, 207, 0.75)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function avancer() {
    points.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > largeur) p.vx *= -1;
      if (p.y < 0 || p.y > hauteur) p.vy *= -1;
    });
  }

  function boucle() {
    if (!visible || document.hidden) { enCours = false; return; }
    avancer();
    dessiner();
    requestAnimationFrame(boucle);
  }

  function demarrer() {
    if (!animationsOK) { dessiner(); return; }   // animations désactivées : image fixe
    if (!enCours) { enCours = true; requestAnimationFrame(boucle); }
  }

  preparer();
  dessiner();
  demarrer();

  // On recalcule si la taille change (rotation du téléphone, fenêtre redimensionnée)
  let attente;
  window.addEventListener('resize', () => {
    clearTimeout(attente);
    attente = setTimeout(() => { preparer(); dessiner(); }, 150);
  });

  // On met l'animation en pause quand le bandeau n'est plus à l'écran (économie de batterie)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entrees) => {
      visible = entrees[0].isIntersecting;
      if (visible) demarrer();
    }).observe(bandeau);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) demarrer(); });

  // La souris devient un point du réseau
  bandeau.addEventListener('pointermove', (e) => {
    const zone = bandeau.getBoundingClientRect();
    souris = { x: e.clientX - zone.left, y: e.clientY - zone.top, vx: 0, vy: 0, r: 0 };
    if (!animationsOK) dessiner();
  });
  bandeau.addEventListener('pointerleave', () => {
    souris = null;
    if (!animationsOK) dessiner();
  });
}

// 3 ter. Visionneuse : un clic sur une image l'ouvre en grand.
//        On la ferme en cliquant n'importe où, avec la croix ou la touche Échap.
const imagesAgrandissables = document.querySelectorAll(
  'main img:not(#PhotoDeMoi):not(.competence-logo img), section img'
);

if (imagesAgrandissables.length && 'HTMLDialogElement' in window) {
  const visionneuse = document.createElement('dialog');
  visionneuse.className = 'visionneuse';
  visionneuse.innerHTML =
    '<button type="button" class="visionneuse-fermer" aria-label="Fermer l\'image">&#10005;</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(visionneuse);

  const grandeImage = visionneuse.querySelector('img');
  const legende = visionneuse.querySelector('figcaption');

  function ouvrir(image) {
    grandeImage.src = image.currentSrc || image.src;
    grandeImage.alt = image.alt;
    legende.textContent = image.alt;
    visionneuse.showModal();
  }

  imagesAgrandissables.forEach((image) => {
    image.classList.add('agrandissable');
    image.tabIndex = 0;                       // accessible au clavier
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', 'Agrandir l\'image : ' + (image.alt || 'image'));
    image.addEventListener('click', () => ouvrir(image));
    image.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(image); }
    });
  });

  // Un clic n'importe où (fond, image ou croix) ferme la visionneuse
  visionneuse.addEventListener('click', () => visionneuse.close());
}

// 4. Bouton « retour en haut » qui apparaît quand on descend
const haut = document.createElement('button');
haut.className = 'retour-haut';
haut.type = 'button';
haut.setAttribute('aria-label', 'Retour en haut de la page');
haut.innerHTML = '&#8593;';
document.body.appendChild(haut);

window.addEventListener('scroll', () => {
  haut.classList.toggle('visible', window.scrollY > 600);
}, { passive: true });

haut.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
