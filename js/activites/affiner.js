// Activité « affiner » : deux bandes partagées différemment (en tiers et en sixièmes). L'élève plie chaque part de
// la première pour avoir le même partage que la seconde, écrit la fraction égale, puis compare.
// Exercice : { type: 'affiner', a: [k, n], b: [k, m] (m multiple de n), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, melanger, fractionEl, nomFraction } = D6.outils;
  const F = D6.fractions;

  function emplacement(libelle) { return el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle }); }

  D6.ajouterActivite('affiner', {
    erreurs: {
      'fraction-egale': 'Ne trouve pas la fraction égale après un partage plus fin',
      'signe-inverse': 'Confond les signes < et >',
      'comparaison': 'Se trompe en comparant deux fractions'
    },

    creer(zone, ex) {
      const [k, n] = ex.a, [kb, m] = ex.b;
      const facteur = m / n;
      let plie = false;
      let fini = false;

      const supportA = el('div', { class: 'support-bande' });
      const supportB = el('div', { class: 'support-bande' });
      const plier = el('button', { type: 'button', class: 'btn', text: facteur === 2 ? 'Plier en deux chaque part de la bande A' : `Partager chaque part de la bande A en ${facteur}` });
      plier.addEventListener('click', () => { if (!fini) { plie = !plie; dessiner(); } });
      zone.appendChild(el('p', { class: 'legende-figure' }, ['Bande A : ', fractionEl(k, n)]));
      zone.appendChild(supportA);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [plier]));
      zone.appendChild(el('p', { class: 'legende-figure' }, ['Bande B : ', fractionEl(kb, m)]));
      zone.appendChild(supportB);

      const bande = (parts, colories) => D6.bande.dessiner({
        longueur: parts, coupes: Array.from({ length: parts - 1 }, (_, j) => j + 1), objet: 'bande',
        colories: Array.from({ length: colories }, (_, j) => j)
      });

      function dessiner() {
        vider(supportA).appendChild(plie ? bande(m, k * facteur) : bande(n, k));
        vider(supportB).appendChild(bande(m, kb));
        plier.textContent = plie ? 'Déplier la bande A' : (facteur === 2 ? 'Plier en deux chaque part de la bande A' : `Partager chaque part de la bande A en ${facteur}`);
        plier.disabled = fini;
      }
      dessiner();

      const eNum = emplacement('numérateur de la fraction égale'), eDen = emplacement('dénominateur de la fraction égale'), eSigne = emplacement('signe');
      const frac = (a, b) => el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, a), el('span', { class: 'frac-den' }, b)]);
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [fractionEl(k, n), ' = ', frac(eNum, eDen)]));
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [fractionEl(k, n), ' ', eSigne, ' ', fractionEl(kb, m)]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres et signes à placer' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres et le signe :' }));
      zone.appendChild(reserve);
      const valeurs = melanger([...new Set([k * facteur, m, k, n, k + facteur, kb].filter(v => v > 0).map(String))]).concat(['<', '=', '>']);
      const place = D6.placement({ reserve, emplacements: [eNum, eDen, eSigne], infini: true, etiquettes: valeurs.map(v => ({ valeur: v, contenu: () => v })) });
      const bonSigne = F.signe(ex.a, ex.b);

      return {
        verifier() {
          if (!plie) return { vide: true, message: 'Commencez par plier la bande A.' };
          if ([eNum, eDen, eSigne].some(e => place.valeur(e) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
          if (Number(place.valeur(eNum)) !== k * facteur || Number(place.valeur(eDen)) !== m) {
            return { ok: false, erreur: 'fraction-egale', message: 'Regardez la bande A pliée : en combien de parts est-elle partagée, et combien sont coloriées ?' };
          }
          const s = place.valeur(eSigne);
          if (s === bonSigne) return { ok: true };
          if (s !== '=' && bonSigne !== '=') return { ok: false, erreur: 'signe-inverse', message: 'Le signe est à l\'envers : la pointe du signe est du côté du plus petit nombre.' };
          return { ok: false, erreur: 'comparaison', message: 'Comparez les deux bandes, maintenant partagées de la même façon.' };
        },
        aide() {
          if (!plie) { plie = true; dessiner(); }
          return ['Les deux bandes ont maintenant des parts de la même taille : il suffit de compter les parts coloriées.'];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          plie = true;
          place.poser(eNum, String(k * facteur));
          place.poser(eDen, String(m));
          place.poser(eSigne, bonSigne);
          place.bloquer();
          fini = true;
          dessiner();
          return [{ f: [k, n] }, ' = ', { f: [k * facteur, m] }, ` : ${nomFraction(k * facteur, m)}, et ${nomFraction(kb, m)}. Donc `, { f: [k, n] }, ` ${bonSigne} `, { f: [kb, m] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
