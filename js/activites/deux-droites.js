// Activité « deux-droites » : deux droites graduées l'une sous l'autre (en tiers et en sixièmes, par exemple).
// L'élève clique sur les graduations de la seconde droite qui tombent pile sous une graduation de la première,
// puis complète une égalité.
// Exercice : { type: 'deux-droites', max, dens: [d1, d2], question: g1 (graduation de la première droite), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, melanger, fractionEl, pluriel } = D6.outils;

  D6.ajouterActivite('deux-droites', {
    erreurs: { 'fraction-egale': 'Ne reconnaît pas ou ne trouve pas une fraction égale' },

    creer(zone, ex) {
      const [d1, d2] = ex.dens;
      const T2 = ex.max * d2;
      // Graduations de la seconde droite (sans les nombres entiers) qui sont sous une graduation de la première
      const enFace = [];
      for (let g = 1; g < T2; g++) if (g % d2 && (g * d1) % d2 === 0) enFace.push(g);
      const marques = new Set();
      let aide = false;
      let fini = false;

      const haut = el('div', { class: 'support-bande droite-haut' });
      const bas = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      zone.appendChild(haut);
      zone.appendChild(bas);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      function dessiner() {
        vider(haut).appendChild(D6.droite.dessiner({ max: ex.max, den: d1, etiquettes: true }));
        vider(bas).appendChild(D6.droite.dessiner({
          max: ex.max, den: d2, etiquettes: fini,
          points: [...marques].map(g => ({ g, classe: 'point-marque' }))
            .concat(aide ? enFace.filter(g => !marques.has(g)).map(g => ({ g, classe: 'point-doux' })) : []),
          surClic: fini ? null : g => {
            if (!(g % d2)) return;
            if (marques.has(g)) marques.delete(g); else marques.add(g);
            dessiner();
          }
        }));
        info.textContent = `${marques.size} ${pluriel(marques.size, 'graduation marquée', 'graduations marquées')}`;
      }
      dessiner();

      const g1 = ex.question;
      const reponse = g1 * d2 / d1;
      const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
      const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [fractionEl(g1, d1), ' = ',
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)])]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const valeurs = melanger([...new Set([reponse, d2, g1, d1, reponse + 1, g1 + d2 - d1].filter(v => v > 0))]);
      const place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!marques.size) return { vide: true, message: 'Cliquez sur les graduations de la droite du bas qui sont pile sous une graduation de la droite du haut.' };
          const manquantes = enFace.filter(g => !marques.has(g)).length;
          const enTrop = [...marques].filter(g => !enFace.includes(g)).length;
          if (enTrop) return { ok: false, erreur: 'fraction-egale', message: `${enTrop} ${pluriel(enTrop, 'graduation marquée n\'est', 'graduations marquées ne sont')} pas pile sous une graduation du haut. Cliquez dessus pour l'enlever.` };
          if (manquantes) return { ok: false, erreur: 'fraction-egale', message: `Il manque ${manquantes} ${pluriel(manquantes, 'graduation')}.` };
          if (val(eNum) === null || val(eDen) === null) return { vide: true, message: 'Complétez l\'égalité.' };
          if (val(eNum) === reponse && val(eDen) === d2) return { ok: true };
          return { ok: false, erreur: 'fraction-egale', message: 'Regardez la graduation de la droite du bas qui est sous ' + D6.outils.nomFraction(g1, d1) + '.' };
        },
        aide() {
          aide = true;
          dessiner();
          return ['J\'ai montré en gris les graduations du bas qui sont sous une graduation du haut.'];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          enFace.forEach(g => marques.add(g));
          place.poser(eNum, reponse);
          place.poser(eDen, d2);
          place.bloquer();
          fini = true;
          dessiner();
          return [{ f: [g1, d1] }, ' et ', { f: [reponse, d2] }, ' sont au même endroit sur la droite : ils sont égaux. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
