// Activité « verre » : une bouteille graduée (en dixièmes de litre, par exemple). L'élève la remplit jusqu'à une
// fraction de litre : à la souris ou au doigt (glisser vers le haut ou le bas), avec les flèches du clavier,
// ou avec les boutons « Verser » et « Enlever ».
// Exercice : { type: 'verre', den (10), cible (graduation attendue), unite ('litre'), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, nomFraction } = D6.outils;
  const HAUT = 20, BAS = 300, GAUCHE = 70, LARGE = 110;

  D6.ajouterActivite('verre', {
    erreurs: { 'niveau-faux': 'Lit mal une graduation sur un récipient' },

    creer(zone, ex) {
      const den = ex.den || 10;
      const unite = ex.unite || 'litre';
      const pas = (BAS - HAUT) / den;
      let niveau = 0;
      let numeros = false;
      let fini = false;

      const support = el('div', {
        class: 'support-verre', tabindex: 0, role: 'slider', 'aria-label': `Quantité d'eau dans la bouteille, en ${nomFraction(2, den).split(' ').pop()} de ${unite}`,
        'aria-valuemin': 0, 'aria-valuemax': den
      });
      const verser = el('button', { type: 'button', class: 'btn', text: 'Verser' });
      const enlever = el('button', { type: 'button', class: 'btn btn-discret', text: 'Enlever' });
      verser.addEventListener('click', () => aller(niveau + 1));
      enlever.addEventListener('click', () => aller(niveau - 1));
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [enlever, verser]));

      function aller(v) {
        if (fini) return;
        const n = Math.max(0, Math.min(den, v));
        if (n !== niveau) { niveau = n; dessiner(); }
      }

      function dessiner() {
        const racine = svg('svg', { viewBox: `0 0 260 ${BAS + 24}`, class: 'verre', 'aria-hidden': 'true' });
        racine.appendChild(svg('rect', { x: GAUCHE, y: HAUT, width: LARGE, height: BAS - HAUT, rx: 10, class: 'verre-fond' }));
        if (niveau) racine.appendChild(svg('rect', { x: GAUCHE + 3, y: BAS - niveau * pas, width: LARGE - 6, height: niveau * pas - 3, rx: 6, class: 'eau' }));
        for (let g = 0; g <= den; g++) {
          const y = BAS - g * pas;
          const entier = g === 0 || g === den;
          racine.appendChild(svg('line', { x1: GAUCHE + LARGE - (entier ? 40 : 24), x2: GAUCHE + LARGE, y1: y, y2: y, class: 'verre-grad' }));
          if (entier) racine.appendChild(svg('text', { x: GAUCHE + LARGE + 10, y: y + 6, class: 'verre-texte' }, g ? `1 ${unite}` : '0'));
          else if (numeros) racine.appendChild(svg('text', { x: GAUCHE + LARGE + 10, y: y + 5, class: 'verre-numero' }, String(g)));
        }
        racine.appendChild(svg('rect', { x: GAUCHE, y: HAUT, width: LARGE, height: BAS - HAUT, rx: 10, class: 'verre-bord' }));
        vider(support).appendChild(racine);
        support.setAttribute('aria-valuenow', niveau);
        support.setAttribute('aria-valuetext', niveau ? `${nomFraction(niveau, den)} de ${unite}` : 'vide');
        verser.disabled = fini || niveau >= den;
        enlever.disabled = fini || niveau === 0;
      }
      dessiner();

      function niveauDepuis(ev) {
        const r = support.querySelector('svg').getBoundingClientRect();
        const vy = (ev.clientY - r.top) * ((BAS + 24) / r.height);
        return Math.round((BAS - vy) / pas);
      }
      let glisse = false;
      support.addEventListener('pointerdown', ev => { if (fini) return; glisse = true; support.setPointerCapture(ev.pointerId); aller(niveauDepuis(ev)); });
      support.addEventListener('pointermove', ev => { if (glisse) aller(niveauDepuis(ev)); });
      support.addEventListener('pointerup', () => { glisse = false; });
      support.addEventListener('pointercancel', () => { glisse = false; });
      support.addEventListener('keydown', ev => {
        if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') { ev.preventDefault(); aller(niveau + 1); }
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') { ev.preventDefault(); aller(niveau - 1); }
      });

      return {
        verifier() {
          if (!niveau) return { vide: true, message: 'Versez de l\'eau dans la bouteille.' };
          if (niveau === ex.cible) return { ok: true };
          return { ok: false, erreur: 'niveau-faux', message: 'Ce n\'est pas le bon niveau. Comptez les graduations en partant du fond.' };
        },
        aide() {
          numeros = true;
          dessiner();
          return [`J'ai numéroté les graduations. Le litre est partagé en ${den} parts égales : une graduation, c'est `, { f: [1, den] }, ` de ${unite}.`];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          niveau = ex.cible;
          numeros = true;
          fini = true;
          dessiner();
          return [`Il fallait monter jusqu'à la graduation ${ex.cible} : `, { f: [ex.cible, den] }, ` de ${unite}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
