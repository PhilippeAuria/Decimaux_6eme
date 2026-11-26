// Activité « convertir » : des unités entières et un morceau (2 rubans et un tiers). L'élève coupe chaque unité
// entière en parts, puis écrit le tout avec une seule fraction (2 + un tiers = sept tiers).
// Exercice : { type: 'convertir', n, entiers, reste, objet ('ruban'), nomUnite ('ruban'), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, melanger, nomFraction, enLettres, pluriel } = D6.outils;

  D6.ajouterActivite('convertir', {
    erreurs: {
      'conversion': 'Oublie de compter les parts des unités entières',
      'denominateur': 'Se trompe de dénominateur',
      'numerateur': 'Se trompe de numérateur'
    },

    creer(zone, ex) {
      const n = ex.n, E = ex.entiers, r = ex.reste;
      const k = E * n + r;
      const objet = ex.objet || 'ruban';
      const nomUnite = ex.nomUnite || 'ruban';
      const coupes = Array(E).fill(false);
      let fini = false;

      const support = el('div', { class: 'support-bande pile-unites assemblage' });
      zone.appendChild(support);

      function dessiner() {
        vider(support);
        coupes.forEach((coupe, i) => {
          const figure = D6.bande.dessiner({
            longueur: n, coupes: coupe ? Array.from({ length: n - 1 }, (_, j) => j + 1) : [], objet,
            colories: coupe ? Array.from({ length: n }, (_, j) => j) : [0]
          });
          if (coupe || fini) { support.appendChild(figure); return; }
          const b = el('button', { type: 'button', class: 'unite-a-couper', 'aria-label': `Couper le ${nomUnite} ${i + 1} en ${n} parts égales` }, figure);
          b.addEventListener('click', () => { if (!fini) { coupes[i] = true; dessiner(); } });
          support.appendChild(b);
        });
        support.appendChild(D6.bande.dessiner({
          longueur: n, coupes: Array.from({ length: n - 1 }, (_, j) => j + 1), objet,
          colories: Array.from({ length: r }, (_, j) => j)
        }));
      }
      dessiner();

      const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
      const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [
        `${E} + `, D6.outils.fractionEl(r, n), ' = ',
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)])
      ]));
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres, ou cliquez sur un nombre puis sur une case :' }));
      zone.appendChild(reserve);
      const valeurs = [...new Set([k, n, E + r, E * n, r, k + 1].filter(v => v > 0))];
      const place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: melanger(valeurs).map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (coupes.includes(false)) return { vide: true, message: `Cliquez sur chaque ${nomUnite} entier pour le couper en ${nomFraction(n, n).split(' ').pop()}.` };
          const a = val(eNum), b = val(eDen);
          if (a === null || b === null) return { vide: true, message: 'Complétez la fraction.' };
          if (a === k && b === n) return { ok: true };
          if (b !== n) return { ok: false, erreur: 'denominateur', message: `Le nombre du bas dit en combien de parts on a coupé un ${nomUnite}.` };
          if (a === E + r) return { ok: false, erreur: 'conversion', message: `Chaque ${nomUnite} entier compte pour ${n} parts, pas pour une seule.` };
          return { ok: false, erreur: 'numerateur', message: 'Comptez toutes les parts : celles des unités entières et celles du morceau.' };
        },
        aide() {
          return [`Un ${nomUnite} entier, c'est ${nomFraction(n, n)} : `, { f: [n, n] }, ` = 1. Avec ${enLettres(E)} ${pluriel(E, nomUnite)} entiers, cela fait combien de parts ?`];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          coupes.fill(true);
          fini = true;
          place.poser(eNum, k);
          place.poser(eDen, n);
          place.bloquer();
          dessiner();
          return [`${E} ${pluriel(E, nomUnite)} entiers font ${E * n} parts, plus ${r} : ${k} parts en tout. ${E} + `, { f: [r, n] }, ' = ', { f: [k, n] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
