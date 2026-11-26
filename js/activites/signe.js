// Activité « signe » : compléter avec <, > ou = entre deux fractions (ou une fraction et un nombre entier).
// Exercice : { type: 'signe', a: [k, n], b: [k, n] ([n, 1] pour un entier), figure (vrai : les deux bandes sont
//              dessinées ; faux : elles n'apparaissent qu'avec l'aide), consigne, apres }
'use strict';
(function (D6) {
  const { el, fractionEl } = D6.outils;
  const F = D6.fractions;

  const ecrire = ([a, b]) => (b === 1 ? el('span', { class: 'nombre-entier', text: String(a) }) : fractionEl(a, b));

  D6.ajouterActivite('signe', {
    erreurs: {
      'grand-denominateur': 'Pense que plus le dénominateur est grand, plus la fraction est grande',
      'compare-num-sans-den': 'Compare les numérateurs sans regarder les dénominateurs',
      'signe-inverse': 'Confond les signes < et >',
      'comparaison': 'Se trompe en comparant deux fractions'
    },

    creer(zone, ex) {
      const { a, b } = ex;
      const bon = F.signe(a, b);
      const figures = el('div', {});
      zone.appendChild(figures);
      function montrerFigures() {
        if (figures.firstChild) return false;
        [a, b].forEach((f, i) => {
          const unites = Math.max(1, Math.ceil(f[0] / f[1]));
          const maxU = Math.max(...[a, b].map(x => Math.max(1, Math.ceil(x[0] / x[1]))));
          figures.appendChild(el('div', { class: 'support-bande figure-legendee' }, [
            el('p', { class: 'legende-figure' }, [i ? 'B : ' : 'A : ', ecrire(f)]),
            D6.bande.figure({ parts: f[1], unites: Math.max(unites, maxU), colories: Array.from({ length: f[0] }, (_, j) => j) })
          ]));
        });
        return true;
      }
      if (ex.figure) montrerFigures();

      const eSigne = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'signe' });
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [ecrire(a), ' ', eSigne, ' ', ecrire(b)]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Signes à placer' });
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: [eSigne], infini: true, etiquettes: ['<', '=', '>'].map(v => ({ valeur: v, contenu: () => v })) });

      function diagnostic(s) {
        const memeNum = a[0] === b[0] && a[1] !== b[1];
        if (memeNum && s === (a[1] > b[1] ? '>' : '<')) {
          return { erreur: 'grand-denominateur', message: 'Attention : plus on partage en beaucoup de parts, plus chaque part est petite.' };
        }
        const parNum = a[0] > b[0] ? '>' : a[0] < b[0] ? '<' : '=';
        if (a[1] !== b[1] && s === parNum) {
          return { erreur: 'compare-num-sans-den', message: 'Vous avez comparé les numérateurs, mais les parts n\'ont pas la même taille : regardez aussi les dénominateurs.' };
        }
        if (s !== '=' && bon !== '=') {
          return { erreur: 'signe-inverse', message: 'Le signe est à l\'envers : la pointe du signe est du côté du plus petit nombre.' };
        }
        return { erreur: 'comparaison', message: 'Ce n\'est pas le bon signe. Comparez les longueurs coloriées.' };
      }

      return {
        verifier() {
          const s = place.valeur(eSigne);
          if (s === null) return { vide: true, message: 'Placez un signe.' };
          if (s === bon) return { ok: true };
          return Object.assign({ ok: false }, diagnostic(s));
        },
        aide() {
          const montrees = montrerFigures();
          return [montrees ? 'Voici les deux fractions dessinées, avec la même unité. ' : '', 'La plus grande est celle dont la partie coloriée est la plus longue.'];
        },
        reussite() { place.bloquer(); return ex.apres || null; },
        solution() {
          place.poser(eSigne, bon);
          place.bloquer();
          montrerFigures();
          return [F.segment(a), ` ${bon} `, F.segment(b), '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
