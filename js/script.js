// Petit Polisson, vestiaire brodé

// Menu burger (mobile)
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => {
  const ouvert = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!ouvert));
  burger.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
  menu.classList.toggle('ouvert', !ouvert);
});
menu.querySelectorAll('a').forEach((lien) => lien.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Ouvrir le menu');
  menu.classList.remove('ouvert');
}));

// Atelier de broderie : aperçu en direct
const COULEURS = { bleu: '#9ED2EA', creme: '#FAF1DE', cacao: '#301918', jaune: '#F6CE7C' };
const NOMS = { bleu: 'bleu', creme: 'crème', cacao: 'cacao' };
const ARTICLES = { pull: 'Pull', tee: 'Tee-shirt', bonnet: 'Bonnet' };
const HAUTEUR = { pull: '44%', tee: '50%', bonnet: '62%' };
const etat = { article: 'pull', couleur: 'bleu', fil: 'creme' };

const champ = document.getElementById('prenom');
const image = document.getElementById('apercu-img');
const nom = document.getElementById('apercu-nom');

function majApercu() {
  const texte = champ.value.trim().toLowerCase();
  nom.textContent = texte;
  nom.style.color = COULEURS[etat.fil];
  nom.style.top = HAUTEUR[etat.article];
  const taille = etat.article === 'bonnet' ? 46 : 56;
  nom.style.fontSize = Math.min(etat.article === 'bonnet' ? 9 : 11, taille / Math.max(1, texte.length)).toFixed(2) + 'cqw';
  image.src = `assets/img/${etat.article}-${etat.couleur}.jpg`;
  image.alt = `${ARTICLES[etat.article]} ${NOMS[etat.couleur]}${texte ? ' brodé ' + texte : ''}`;
  document.querySelectorAll('.choix').forEach((groupe) => {
    groupe.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.valeur === etat[groupe.dataset.groupe]));
    });
  });
}

document.querySelectorAll('.choix').forEach((groupe) => {
  groupe.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const g = groupe.dataset.groupe;
    etat[g] = b.dataset.valeur;
    // le fil ne doit pas disparaître sur un vêtement de la même couleur
    if (g === 'couleur' && etat.fil === etat.couleur) etat.fil = etat.couleur === 'creme' ? 'cacao' : 'creme';
    if (g === 'fil' && etat.fil === etat.couleur) etat.couleur = etat.fil === 'creme' ? 'bleu' : 'creme';
    majApercu();
  });
});
champ.addEventListener('input', majApercu);

// précharge les images de l'aperçu
['pull', 'tee', 'bonnet'].forEach((a) => ['bleu', 'creme', 'cacao'].forEach((c) => { new Image().src = `assets/img/${a}-${c}.jpg`; }));
majApercu();

// Lettre d'information (maquette : aucun envoi réel)
document.getElementById('lettre').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('merci').hidden = false;
  e.target.reset();
});

// Apparition douce des sections
const sections = document.querySelectorAll('.section, .atelier, .cadeau__carte, .histoire');
if ('IntersectionObserver' in window) {
  sections.forEach((s) => s.classList.add('reveler'));
  const obs = new IntersectionObserver((entrees) => {
    entrees.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); obs.unobserve(en.target); } });
  }, { threshold: .12 });
  sections.forEach((s) => obs.observe(s));
}
