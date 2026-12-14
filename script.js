/* Les Petites Fivoises — script partagé */
{
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const sousMenus = [...document.querySelectorAll('.sous')];
  const mobile = () => window.matchMedia('(max-width: 1000px)').matches;

  // Header au scroll
  const majHeader = () => header && header.classList.toggle('scrolle', window.scrollY > 12);
  majHeader();
  window.addEventListener('scroll', majHeader, { passive: true });

  // Menu burger
  const fermerNav = () => {
    if (!nav) return;
    nav.classList.remove('ouvert');
    burger && burger.setAttribute('aria-expanded', 'false');
    burger && burger.setAttribute('aria-label', 'Ouvrir le menu');
  };
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const ouvert = nav.classList.toggle('ouvert');
      burger.setAttribute('aria-expanded', String(ouvert));
      burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    });
  }

  // Sous-menus : clic / clavier, survol géré en CSS sur desktop
  const fermerSous = (sauf) => sousMenus.forEach((s) => {
    if (s === sauf) return;
    s.classList.remove('ouvert');
    s.querySelector('button').setAttribute('aria-expanded', 'false');
  });
  sousMenus.forEach((s) => {
    const bouton = s.querySelector('button');
    bouton.addEventListener('click', () => {
      const ouvert = !s.classList.contains('ouvert');
      fermerSous(s);
      s.classList.toggle('ouvert', ouvert);
      bouton.setAttribute('aria-expanded', String(ouvert));
    });
    s.addEventListener('mouseenter', () => { if (!mobile()) bouton.setAttribute('aria-expanded', 'true'); });
    s.addEventListener('mouseleave', () => { if (!mobile() && !s.classList.contains('ouvert')) bouton.setAttribute('aria-expanded', 'false'); });
    s.addEventListener('focusout', (e) => {
      if (!mobile() && !s.contains(e.relatedTarget)) { s.classList.remove('ouvert'); bouton.setAttribute('aria-expanded', 'false'); }
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.sous')) fermerSous(null);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const ouvert = sousMenus.find((s) => s.classList.contains('ouvert'));
    fermerSous(null);
    if (ouvert) ouvert.querySelector('button').focus();
    else if (nav && nav.classList.contains('ouvert')) { fermerNav(); burger.focus(); }
  });

  // Apparitions au défilement
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aApparaitre = document.querySelectorAll('.apparait, .cascade, .grappe, .grappe-zone, .decoupe');
  if (reduit || !('IntersectionObserver' in window)) {
    aApparaitre.forEach((el) => el.classList.add('vu'));
  } else {
    const obsApparition = new IntersectionObserver((entrees) => {
      entrees.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('vu'); obsApparition.unobserve(en.target); } });
    }, { threshold: 0.15 });
    aApparaitre.forEach((el) => obsApparition.observe(el));
  }

  // Parallaxe : uniquement transform, éléments visibles, desktop, sans mouvement réduit
  const elements = [...document.querySelectorAll('[data-vitesse]')];
  const visibles = new Set();
  let enAttente = false;
  const parallaxeActive = () => !reduit && window.innerWidth > 768;
  const appliquer = () => {
    enAttente = false;
    const actif = parallaxeActive();
    const milieu = window.innerHeight / 2;
    visibles.forEach((el) => {
      if (!actif) { el.style.translate = ''; el.style.scale = ''; return; }
      const r = el.getBoundingClientRect();
      const ecart = r.top + r.height / 2 - milieu;
      const v = parseFloat(el.dataset.vitesse) || 0;
      const y = Math.max(-60, Math.min(60, ecart * v));
      const zoom = el.tagName === 'IMG' ? 1 + Math.min(0.06, Math.abs(ecart) / 12000) : 1;
      el.style.translate = `0 ${y.toFixed(1)}px`;
      if (el.tagName === 'IMG') el.style.scale = zoom.toFixed(3);
    });
  };
  const demander = () => { if (!enAttente) { enAttente = true; requestAnimationFrame(appliquer); } };
  if ('IntersectionObserver' in window && elements.length) {
    const obsParallaxe = new IntersectionObserver((entrees) => {
      entrees.forEach((en) => { if (en.isIntersecting) visibles.add(en.target); else visibles.delete(en.target); });
      demander();
    }, { rootMargin: '120px 0px' });
    elements.forEach((el) => obsParallaxe.observe(el));
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
  }
}

/* Formulaires : rien n'est envoyé depuis cette maquette, on confirme seulement la saisie */
{
  document.querySelectorAll('form[data-form]').forEach((form) => {
    const etat = form.querySelector('.etat');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        if (etat) { etat.className = 'etat erreur'; etat.textContent = 'Merci de compléter les champs obligatoires.'; }
        return;
      }
      if (etat) {
        etat.className = 'etat ok';
        etat.textContent = 'Merci ! Votre message est prêt. L’envoi en ligne sera branché à la mise en ligne du site : en attendant, écrivez à lespetitesfivoises@gmail.com.';
      }
    });
  });
}

/* Damier : le motif glisse plus lentement que la page */
{
  const fonds = [...document.querySelectorAll('[data-fond]')];
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fonds.length && !reduit) {
    let attente = false;
    const maj = () => {
      attente = false;
      fonds.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        el.style.setProperty('--decal', `${(r.top * (parseFloat(el.dataset.fond) || 0)).toFixed(1)}px`);
      });
    };
    window.addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }
}
