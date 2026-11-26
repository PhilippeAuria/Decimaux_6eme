// Activité « replier » : la partie coloriée d'une bande ne change pas, mais son écriture change.
// Deux modes :
//   plier : on plie encore la bande en deux (un demi devient deux quarts, puis quatre huitièmes) ;
//           { type: 'replier', mode: 'plier', a: [k, n], fois (nombre de plis attendus), consigne, apres }
//   regrouper : on regroupe les parts (six huitièmes deviennent trois quarts) : c'est simplifier ;
//           { type: 'replier', mode: 'regrouper', a: [k, n], par (parts regroupées ensemble), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, melanger, fractionEl, enLettres } = D6.outils;

  function emplacement(libelle) { return el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle }); }
  const fracTrous = (a, b) => el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, a), el('span', { class: 'frac-den' }, b)]);

  D6.ajouterActivite('replier', {
    erreurs: {
      'fraction-egale': 'Ne reconnaît pas ou ne trouve pas une fraction égale',
      'multiplie-un-seul': 'Ne multiplie que le numérateur ou que le dénominateur',
      'simplification': 'Se trompe en simplifiant une fraction'
    },

    creer(zone, ex) {
      const regrouper = ex.mode === 'regrouper';
      const [k, n] = ex.a;
      const etapes = regrouper ? 1 : ex.fois;
      // Les fractions successives : [k, n], puis [2k, 2n]... ou [k / par, n / par]
      const suite = Array.from({ length: etapes + 1 }, (_, i) => (regrouper
        ? (i ? [k / ex.par, n / ex.par] : [k, n])
        : [k * 2 ** i, n * 2 ** i]));
      let niveau = 0;
      let fini = false;

      const support = el('div', { class: 'support-bande' + (regrouper ? ' regroupee' : ' plis') });
      const bouton = el('button', { type: 'button', class: 'btn', text: regrouper ? `Regrouper les parts ${ex.par === 2 ? 'deux' : enLettres(ex.par, true)} par ${ex.par === 2 ? 'deux' : enLettres(ex.par, true)}` : 'Plier encore en deux' });
      const annuler = el('button', { type: 'button', class: 'btn btn-discret', text: 'Recommencer' });
      bouton.addEventListener('click', () => { if (!fini && niveau < etapes) { niveau += 1; dessiner(); } });
      annuler.addEventListener('click', () => { if (!fini) { niveau = 0; dessiner(); } });
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [bouton, annuler]));

      function dessiner() {
        const [kk, nn] = suite[niveau];
        vider(support).appendChild(D6.bande.dessiner({
          longueur: nn, coupes: Array.from({ length: nn - 1 }, (_, j) => j + 1), objet: 'bande',
          colories: Array.from({ length: kk }, (_, j) => j)
        }));
        bouton.disabled = fini || niveau >= etapes;
        annuler.disabled = fini || niveau === 0;
      }
      dessiner();

      // La chaîne d'égalités : la première fraction est écrite, les suivantes sont à compléter
      const cases = suite.slice(1).map((_, i) => [emplacement(`numérateur ${i + 2}`), emplacement(`dénominateur ${i + 2}`)]);
      const morceaux = [fractionEl(k, n)];
      cases.forEach(([a, b]) => morceaux.push(' = ', fracTrous(a, b)));
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, morceaux));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres :' }));
      zone.appendChild(reserve);
      const justes = suite.slice(1).flat();
      const pieges = [k, n].concat(suite.slice(1).flatMap(([a, b]) => [a + 1, b + 1]));
      const valeurs = melanger([...new Set(justes.concat(pieges).filter(v => v > 0))]);
      const place = D6.placement({ reserve, emplacements: cases.flat(), infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      const explication = () => (regrouper
        ? ['En regroupant les parts ', ex.par === 2 ? 'deux par deux' : `${ex.par} par ${ex.par}`, ', on divise le numérateur et le dénominateur par ', String(ex.par), ' : ',
          { f: [k, n] }, ' = ', { f: suite[1] }, '. On a simplifié la fraction.']
        : ['À chaque pli, il y a deux fois plus de parts, et deux fois plus de parts coloriées : ']
          .concat(suite.flatMap((f, i) => (i ? [' = ', { f }] : [{ f }])), ['.']));

      return {
        verifier() {
          if (niveau < etapes) return { vide: true, message: regrouper ? 'Commencez par regrouper les parts.' : `Pliez la bande ${etapes === 1 ? 'une fois' : `${enLettres(etapes)} fois`}, en complétant au fur et à mesure.` };
          if (cases.flat().some(e => val(e) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
          for (let i = 0; i < cases.length; i++) {
            const [a, b] = [val(cases[i][0]), val(cases[i][1])];
            const [ja, jb] = suite[i + 1];
            if (a === ja && b === jb) continue;
            const [pa, pb] = suite[i];
            if ((a === pa && b === jb) || (a === ja && b === pb)) {
              return { ok: false, erreur: 'multiplie-un-seul', message: 'Le numérateur et le dénominateur changent tous les deux : regardez la bande.' };
            }
            return {
              ok: false, erreur: regrouper ? 'simplification' : 'fraction-egale',
              message: regrouper ? 'Comptez les nouvelles parts, puis les parts coloriées.' : `Après le pli ${i + 1}, comptez toutes les parts, puis les parts coloriées.`
            };
          }
          return { ok: true };
        },
        aide() {
          return regrouper
            ? [`Après le regroupement, chaque nouvelle part contient ${ex.par} anciennes parts.`]
            : ['Après un pli, chaque part est coupée en deux : il y a deux fois plus de parts en tout, et deux fois plus de parts coloriées.'];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || explication(); },
        solution() {
          niveau = etapes;
          cases.forEach(([a, b], i) => { place.poser(a, suite[i + 1][0]); place.poser(b, suite[i + 1][1]); });
          place.bloquer();
          fini = true;
          dessiner();
          return explication().concat(ex.apres ? [' '].concat(ex.apres) : []);
        }
      };
    }
  });
})(window.D6);
