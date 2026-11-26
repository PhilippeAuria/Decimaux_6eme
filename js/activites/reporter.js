// Activité « reporter » : un petit morceau de bande (une fraction de l'unité) est reporté bout à bout.
// Deux modes :
//   unite : retrouver la bande entière à partir d'un morceau qui en est 1/n ;
//           { type: 'reporter', mode: 'unite', n, consigne, apres }
//   mesurer : mesurer un ruban avec le morceau, puis écrire sa longueur en fraction d'unité ;
//           { type: 'reporter', mode: 'mesurer', n, k (le ruban mesure k/n), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger, nomFraction, enLettres } = D6.outils;
  const HAUT = 40;

  D6.ajouterActivite('reporter', {
    erreurs: {
      'unite-reconstituee': 'Ne retrouve pas l\'unité à partir d\'une de ses parts',
      'mesure-fausse': 'Mesure mal une longueur avec une part de l\'unité',
      'inversion': 'Inverse le numérateur et le dénominateur',
      'denominateur': 'Se trompe de dénominateur',
      'numerateur': 'Se trompe de numérateur'
    },

    creer(zone, ex) {
      const mesurer = ex.mode === 'mesurer';
      const n = ex.n, k = ex.k || n;
      const attendu = mesurer ? k : n;
      const maxCopies = attendu + 3;
      const w = 572 / maxCopies;          // largeur d'un morceau, à la même échelle partout
      let copies = 0;
      let fini = false;

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const ajouter = el('button', { type: 'button', class: 'btn', text: 'Reporter le morceau' });
      const enlever = el('button', { type: 'button', class: 'btn btn-discret', text: 'Enlever le dernier' });
      ajouter.addEventListener('click', () => { if (!fini && copies < maxCopies) { copies += 1; dessiner(); } });
      enlever.addEventListener('click', () => { if (!fini && copies > 0) { copies -= 1; dessiner(); } });
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, ajouter, enlever]));

      function ligne(y, titre, elements) {
        return svg('g', {}, [svg('text', { x: 14, y: y - 6, class: 'legende-reporter' }, titre)].concat(elements));
      }

      function dessiner() {
        const lignes = [];
        let y = 22;
        if (mesurer) {
          lignes.push(ligne(y, '1 unité', [svg('rect', { x: 14, y, width: n * w, height: HAUT, rx: 4, class: 'part' })]));
          y += HAUT + 30;
        }
        lignes.push(ligne(y, `Le morceau${mesurer ? '' : ` : ${nomFraction(1, n)} de la bande`}`,
          [svg('rect', { x: 14, y, width: w, height: HAUT, rx: 4, class: 'part coloriee' })]));
        y += HAUT + 30;
        const elements = [];
        if (mesurer) elements.push(svg('rect', { x: 14, y, width: k * w, height: HAUT, rx: 4, class: 'ruban-a-mesurer' }));
        for (let i = 0; i < copies; i++) {
          elements.push(svg('rect', { x: 14 + i * w, y: mesurer ? y + HAUT + 4 : y, width: w, height: mesurer ? 18 : HAUT, rx: 3, class: 'part coloriee copie' }));
        }
        lignes.push(ligne(y, mesurer ? 'Le ruban à mesurer' : 'Les morceaux mis bout à bout', elements));
        y += HAUT + (mesurer ? 30 : 10);
        vider(support).appendChild(svg('svg', {
          viewBox: `0 0 600 ${y}`, class: 'bande obj-bande reporter', role: 'img',
          'aria-label': `${copies} ${pluriel(copies, 'morceau reporté', 'morceaux reportés')} bout à bout.`
        }, lignes));
        info.textContent = `${copies} ${pluriel(copies, 'morceau', 'morceaux')}`;
        ajouter.disabled = fini || copies >= maxCopies;
        enlever.disabled = fini || copies === 0;
      }
      dessiner();

      // En mode mesurer : la longueur à écrire en fraction
      let place = null, eNum = null, eDen = null;
      if (mesurer) {
        eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
        eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(el('p', { class: 'phrase-trous' }, ['Le ruban mesure ',
          el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]),
          ' d\'unité.']));
        zone.appendChild(reserve);
        const valeurs = [...new Set([k, n, k + n, k - n, 1].filter(v => v > 0))];
        place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: melanger(valeurs).map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      }
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!copies) return { vide: true, message: 'Cliquez sur « Reporter le morceau ».' };
          if (!mesurer) {
            if (copies === n) return { ok: true };
            return {
              ok: false, erreur: 'unite-reconstituee',
              message: `Le morceau est ${nomFraction(1, n)} de la bande. Avec ${copies} ${pluriel(copies, 'morceau', 'morceaux')}, a-t-on la bande entière ?`
            };
          }
          if (copies !== k) {
            return {
              ok: false, erreur: 'mesure-fausse',
              message: copies < k ? 'Il reste du ruban qui n\'est pas recouvert par les morceaux.' : 'Les morceaux dépassent du bout du ruban.'
            };
          }
          const a = val(eNum), b = val(eDen);
          if (a === null || b === null) return { vide: true, message: 'Complétez la fraction.' };
          if (a === k && b === n) return { ok: true };
          if (a === n && b === k) return { ok: false, erreur: 'inversion', message: 'Les deux nombres sont bons, mais ils ne sont pas à la bonne place.' };
          if (b !== n) return { ok: false, erreur: 'denominateur', message: 'Le nombre du bas dit combien de morceaux il faut pour faire une unité.' };
          return { ok: false, erreur: 'numerateur', message: 'Le nombre du haut dit combien de morceaux on a reportés.' };
        },
        aide() {
          return mesurer
            ? [`Il faut ${enLettres(n)} morceaux pour faire une unité : un morceau vaut `, { f: [1, n] }, ' d\'unité. Recouvrez tout le ruban, sans dépasser.']
            : [`Le morceau est `, { f: [1, n] }, ` de la bande : la bande est partagée en ${enLettres(n, true)} parts égales comme lui.`];
        },
        reussite() {
          fini = true;
          if (place) place.bloquer();
          dessiner();
          return ex.apres || null;
        },
        solution() {
          copies = attendu;
          fini = true;
          if (place) { place.poser(eNum, k); place.poser(eDen, n); place.bloquer(); }
          dessiner();
          return (mesurer
            ? [`On reporte le morceau ${k} fois. Comme il en faut ${n} pour une unité, le ruban mesure `, { f: [k, n] }, ' d\'unité. ']
            : [`Il faut ${enLettres(n)} morceaux : `, { f: [n, n] }, ' = 1, c\'est la bande entière. ']).concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
