// Activité « signe » : compléter avec <, > ou = entre deux fractions (ou une fraction et un nombre entier).
// Exercice : { type: 'signe', a: [k, n], b: [k, n] ([n, 1] pour un entier), figure (vrai : les deux bandes sont
//              dessinées ; faux : elles n'apparaissent qu'avec l'aide), consigne, apres }
// textes: ['2,50', '2,5'] : les deux nombres sont affichés avec une virgule (a et b servent seulement à comparer).
// carres: vrai : avec textes, chaque nombre est dessiné en grands carrés (jusqu'aux centièmes, 3 unités au plus).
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
      'comparaison': 'Se trompe en comparant deux fractions',
      'zero-fin': 'Pense qu\'un zéro à la fin de la partie décimale change le nombre',
      'decimale-longue': 'Pense que le nombre qui a le plus de décimales est le plus grand'
    },

    creer(zone, ex) {
      const { a, b } = ex;
      const bon = F.signe(a, b);
      const figures = el('div', { class: ex.textes ? 'figures-signe' : '' });
      zone.appendChild(figures);
      // Nombres à virgule : les grands carrés, si les nombres s'y prêtent
      const enCentiemes = ex.textes ? ex.textes.map(t => { const f = D6.decimaux.fraction(t); return f[1] <= 100 ? f[0] * (100 / f[1]) : null; }) : [];
      const carresPossibles = enCentiemes.length && enCentiemes.every(c => c !== null && c <= 400);
      function montrerFigures() {
        if (figures.firstChild) return false;
        if (ex.textes) {
          if (!carresPossibles) return false;
          enCentiemes.forEach((c, i) => figures.appendChild(el('div', { class: 'figure-legendee' }, [
            el('p', { class: 'legende-figure' }, [i ? 'B : ' : 'A : ', ex.textes[i]]),
            D6.decimaux.grandsCarres(Math.floor(c / 100), c % 100)
          ])));
          return true;
        }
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
      if (ex.figure || ex.carres) montrerFigures();

      const montre = i => (ex.textes ? el('span', { class: 'nombre-decimal', text: ex.textes[i] }) : ecrire([a, b][i]));
      const eSigne = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'signe' });
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [montre(0), ' ', eSigne, ' ', montre(1)]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Signes à placer' });
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: [eSigne], infini: true, etiquettes: ['<', '=', '>'].map(v => ({ valeur: v, contenu: () => v })) });

      // Nombres à virgule : erreurs propres à l'écriture décimale
      function diagnosticDecimal(s) {
        const decimales = t => (t.split(',')[1] || '').length;
        if (bon === '=') return { erreur: 'zero-fin', message: 'Un zéro à la fin de la partie décimale ne change pas le nombre : il n\'ajoute aucun centième.' };
        const plusLong = decimales(ex.textes[0]) > decimales(ex.textes[1]) ? '>' : decimales(ex.textes[0]) < decimales(ex.textes[1]) ? '<' : null;
        if (plusLong && s === plusLong) return { erreur: 'decimale-longue', message: 'Le nombre qui a le plus de chiffres après la virgule n\'est pas forcément le plus grand. Comparez rang par rang : unités, puis dixièmes, puis centièmes.' };
        if (s !== '=') return { erreur: 'signe-inverse', message: 'Le signe est à l\'envers : la pointe du signe est du côté du plus petit nombre.' };
        return { erreur: 'comparaison', message: 'Ces deux nombres ne sont pas égaux. Comparez rang par rang : unités, puis dixièmes, puis centièmes.' };
      }

      function diagnostic(s) {
        if (ex.textes) return diagnosticDecimal(s);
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
          if (ex.textes) {
            const montrees = montrerFigures();
            const n = Math.max(...ex.textes.map(t => (t.split(',')[1] || '').length));
            const complet = t => { const [e, d = ''] = t.split(','); return n ? `${e},${d.padEnd(n, '0')}` : e; };
            return [montrees ? 'Voici les deux nombres en grands carrés. ' : '', `Avec le même nombre de chiffres après la virgule : ${complet(ex.textes[0])} et ${complet(ex.textes[1])}. Comparez les unités, puis les dixièmes, puis les centièmes.`];
          }
          const montrees = montrerFigures();
          return [montrees ? 'Voici les deux fractions dessinées, avec la même unité. ' : '', 'La plus grande est celle dont la partie coloriée est la plus longue.'];
        },
        reussite() { place.bloquer(); return ex.apres || null; },
        solution() {
          place.poser(eSigne, bon);
          place.bloquer();
          montrerFigures();
          if (ex.textes) return [`${ex.textes[0]} ${bon} ${ex.textes[1]}. `].concat(ex.apres || []);
          return [F.segment(a), ` ${bon} `, F.segment(b), '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
