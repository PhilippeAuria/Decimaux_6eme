// Activité « intercaler » : trouver un nombre entre deux nombres qui se suivent sur la droite (2,3 et 2,4).
// L'élève regarde à la loupe l'espace entre les deux, clique sur une graduation, puis écrit le nombre choisi.
// Exercice : { type: 'intercaler', a: '2,3', b: '2,4' (b = a + une graduation du dernier rang de a), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider } = D6.outils;
  const L = 600, M = 30, Y = 70;
  const RANG = { 10: ['dixièmes', 'un dixième'], 100: ['centièmes', 'un centième'], 1000: ['millièmes', 'un millième'] };

  D6.ajouterActivite('intercaler', {
    erreurs: { 'intercaler': 'Ne trouve pas de nombre entre deux nombres décimaux' },

    creer(zone, ex) {
      const fa = D6.decimaux.fraction(ex.a), fb = D6.decimaux.fraction(ex.b);
      const P = Math.max(fa[1], fb[1]);
      const A = fa[0] * (P / fa[1]), B = fb[0] * (P / fb[1]);
      const S = Math.floor(A / 10) * 10;
      const t = (v, den) => D6.decimaux.valeurTexte(0, v, den);
      const [rang, unRang] = RANG[10 * P];
      let loupe = false, choix = null, fini = false, saisie = null, montrer = false;

      const titre = el('p', { class: 'legende-figure', 'aria-live': 'polite' });
      const support = el('div', { class: 'support-bande' });
      const retour = el('button', { type: 'button', class: 'btn btn-discret', text: 'Enlever la loupe' });
      const zoneSaisie = el('div', {});
      retour.addEventListener('click', () => { if (!fini && loupe) { loupe = false; choix = null; vider(zoneSaisie); saisie = null; dessiner(); } });
      zone.appendChild(titre);
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [retour]));
      zone.appendChild(zoneSaisie);

      function cliquable(racine, attrs, agir) {
        const r = svg('rect', Object.assign({ tabindex: 0, role: 'button' }, attrs));
        r.addEventListener('click', agir);
        r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } });
        racine.appendChild(r);
      }

      function choisir(k) {
        choix = k;
        vider(zoneSaisie);
        saisie = D6.decimaux.saisie(zoneSaisie, t(A * 10 + k, 10 * P), { avant: 'Le nombre choisi s\'écrit : ' });
        dessiner();
      }

      function dessiner() {
        const u = (L - 2 * M) / 10, x = j => M + j * u;
        const racine = svg('svg', { viewBox: `0 0 ${L} 140`, class: 'droite loupe', role: 'group', 'aria-label': 'Droite graduée' });
        racine.appendChild(svg('line', { x1: x(0) - 8, x2: x(10) + 8, y1: Y, y2: Y, class: 'axe' }));
        for (let j = 0; j <= 10; j++) {
          const bord = j === 0 || j === 10;
          racine.appendChild(svg('line', { x1: x(j), x2: x(j), y1: Y - (bord ? 13 : 9), y2: Y + (bord ? 13 : 9), class: bord ? 'grad grad-entier' : 'grad' }));
        }
        const marque = (j, texte, dessus) => racine.appendChild(svg('text', { x: x(j), y: dessus ? Y - 22 : Y + 38, class: dessus ? 'nom-point' : 'marque', 'text-anchor': 'middle' }, texte));
        if (!loupe) {
          marque(0, t(S, P)); marque(10, t(S + 10, P));
          [A, B].forEach((v, i) => { racine.appendChild(svg('circle', { cx: x(v - S), cy: Y, r: 6, class: 'point point-a-lire' })); marque(v - S, i ? ex.b : ex.a, true); });
          if (!fini) {
            for (let j = 0; j < 10; j++) {
              cliquable(racine, { x: x(j) + 1, y: Y - 30, width: u - 2, height: 60, class: 'espace-loupe', 'aria-label': `Regarder à la loupe l'espace ${j + 1}` }, () => {
                if (S + j === A) { loupe = true; dessiner(); } else titre.textContent = `Cet espace n'est pas entre ${ex.a} et ${ex.b}. Cherchez l'espace entre les deux points.`;
              });
            }
          }
          titre.textContent = `Il n'y a pas de graduation entre ${ex.a} et ${ex.b}. Cliquez sur l'espace entre les deux pour le regarder à la loupe.`;
        } else {
          marque(0, ex.a); marque(10, ex.b);
          if (choix !== null) {
            racine.appendChild(svg('circle', { cx: x(choix), cy: Y, r: 8, class: 'point' }));
            if (montrer) marque(choix, t(A * 10 + choix, 10 * P), true);
          }
          if (!fini) {
            for (let j = 1; j < 10; j++) cliquable(racine, { x: x(j) - u / 2, y: Y - 30, width: u, height: 60, class: 'cible-grad', 'aria-label': `Graduation ${j}` }, () => choisir(j));
          }
          titre.textContent = `À la loupe : de ${ex.a} à ${ex.b}, graduée en ${rang}. Cliquez sur une graduation entre les deux.`;
        }
        retour.disabled = fini || !loupe;
        vider(support).appendChild(racine);
      }
      dessiner();

      const autres = k => [2, 5, 8].filter(j => j !== k).slice(0, 2).map(j => t(A * 10 + j, 10 * P));

      return {
        verifier() {
          if (!loupe) return { vide: true, message: `Cliquez sur l'espace entre ${ex.a} et ${ex.b} pour le regarder à la loupe.` };
          if (choix === null) return { vide: true, message: `Cliquez sur une graduation entre ${ex.a} et ${ex.b}.` };
          return saisie.verifier();
        },
        aide() {
          montrer = true;
          dessiner();
          return [`${choix !== null ? 'J\'ai écrit au-dessus du point le nombre que vous avez choisi. ' : ''}À la loupe, l'espace entre ${ex.a} et ${ex.b} est partagé en 10 : chaque graduation ajoute ${unRang}. Par exemple, la première graduation après ${ex.a} est ${t(A * 10 + 1, 10 * P)}.`];
        },
        reussite() {
          fini = true; saisie.bloquer(); dessiner();
          return ex.apres || [`${ex.a} < ${t(A * 10 + choix, 10 * P)} < ${ex.b}. Il y en a d'autres : ${autres(choix).join(' ; ')}...`];
        },
        solution() {
          loupe = true;
          choisir(5);
          saisie.solution();
          fini = true; montrer = true;
          dessiner();
          const n = t(A * 10 + 5, 10 * P);
          return [`On regarde à la loupe entre ${ex.a} et ${ex.b}, graduée en ${rang}. Par exemple ${ex.a} < ${n} < ${ex.b}. On pouvait choisir une autre graduation : ${autres(5).join(' ; ')}... `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
