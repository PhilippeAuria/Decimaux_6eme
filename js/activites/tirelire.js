// Activité « tirelire » : l'élève met des pièces de 10 centimes dans une tirelire jusqu'à avoir 1 euro,
// puis écrit qu'une pièce est un dixième d'euro.
// Exercice : { type: 'tirelire', piece (10 centimes par défaut), pieces (nombre de pièces disponibles, 13), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger } = D6.outils;

  function dessinPiece(valeur) {
    return svg('svg', { viewBox: '0 0 44 44', class: 'piece', 'aria-hidden': 'true' }, [
      svg('circle', { cx: 22, cy: 22, r: 20, class: 'piece-bord' }),
      svg('circle', { cx: 22, cy: 22, r: 15, class: 'piece-centre' }),
      svg('text', { x: 22, y: 27, 'text-anchor': 'middle', class: 'piece-texte' }, `${valeur} c`)
    ]);
  }

  D6.ajouterActivite('tirelire', {
    erreurs: {
      'unite-reconstituee': 'Ne retrouve pas l\'unité à partir d\'une de ses parts',
      'inversion': 'Inverse le numérateur et le dénominateur',
      'dixieme-dizaine': 'Confond dixième et dizaine'
    },

    creer(zone, ex) {
      const p = ex.piece || 10;
      const n = 100 / p;                 // pièces pour 1 euro
      const dispo = ex.pieces || n + 3;
      let dedans = 0;
      let fini = false;

      const tas = el('div', { class: 'tas-bonbons tas-pieces', 'aria-label': 'Pièces à mettre dans la tirelire' });
      const tirelire = el('div', { class: 'tirelire' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const reprendre = el('button', { type: 'button', class: 'btn btn-discret', text: 'Reprendre une pièce' });
      reprendre.addEventListener('click', () => { if (!fini && dedans > 0) { dedans -= 1; dessiner(); } });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Cliquez sur une pièce pour la mettre dans la tirelire :' }));
      zone.appendChild(tas);
      zone.appendChild(tirelire);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, reprendre]));

      function dessiner() {
        vider(tas);
        for (let i = dedans; i < dispo; i++) {
          const b = el('button', { type: 'button', class: 'bonbon-bouton', 'aria-label': `Mettre une pièce de ${p} centimes dans la tirelire` }, dessinPiece(p));
          b.disabled = fini;
          b.addEventListener('click', () => { if (!fini) { dedans += 1; dessiner(); } });
          tas.appendChild(b);
        }
        vider(tirelire);
        for (let i = 0; i < dedans; i++) tirelire.appendChild(dessinPiece(p));
        info.textContent = `Dans la tirelire : ${dedans} ${pluriel(dedans, 'pièce')}, soit ${dedans * p} centimes.`;
        reprendre.disabled = fini || dedans === 0;
      }
      dessiner();

      const eNb = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'nombre de pièces' });
      const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
      const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
      zone.appendChild(el('p', { class: 'phrase-trous' }, ['Il faut ', eNb, ' pièces pour faire 1 euro.']));
      zone.appendChild(el('p', { class: 'phrase-trous' }, [`Une pièce de ${p} centimes, c'est `,
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]), ' d\'euro.']));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const valeurs = melanger([...new Set([1, n, p, 100, n - 1, n + 1])]);
      const place = D6.placement({ reserve, emplacements: [eNb, eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!dedans) return { vide: true, message: 'Mettez des pièces dans la tirelire.' };
          if (dedans !== n) {
            return { ok: false, erreur: 'unite-reconstituee', message: `Il y a ${dedans * p} centimes dans la tirelire. Est-ce 1 euro, c'est-à-dire 100 centimes ?` };
          }
          if ([eNb, eNum, eDen].some(e => val(e) === null)) return { vide: true, message: 'Complétez les deux phrases.' };
          if (val(eNb) !== n) return { ok: false, erreur: 'unite-reconstituee', message: 'Comptez les pièces dans la tirelire.' };
          if (val(eNum) === 1 && val(eDen) === n) return { ok: true };
          if (val(eNum) === n && val(eDen) === 1) return { ok: false, erreur: 'inversion', message: 'Les deux nombres sont bons, mais ils ne sont pas à la bonne place.' };
          return { ok: false, erreur: 'dixieme-dizaine', message: `1 euro est partagé en ${n} pièces égales : une pièce, c'est une part sur ${n}.` };
        },
        aide() { return [`1 euro, c'est 100 centimes. Avec des pièces de ${p} centimes, combien en faut-il ?`]; },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          dedans = n;
          place.poser(eNb, n); place.poser(eNum, 1); place.poser(eDen, n);
          place.bloquer();
          fini = true;
          dessiner();
          return [`Il faut ${n} pièces de ${p} centimes pour faire 1 euro : une pièce, c'est `, { f: [1, n] }, ' d\'euro. '].concat(ex.apres || []);
        }
      };
    }
  });
  D6.dessinPiece = dessinPiece;
})(window.D6);
