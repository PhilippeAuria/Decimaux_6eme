// Activité « loupe » : une droite de 0 à 1 graduée en dixièmes. On clique sur un espace pour le regarder à la loupe :
// il apparaît graduée en centièmes ; une seconde loupe montre les millièmes.
// Deux modes :
//   placer : arriver jusqu'aux millièmes et placer le point ; { type: 'loupe', mode: 'placer', cible (en millièmes), consigne }
//   lire : le point A est marqué ; regarder à la loupe et écrire sa fraction ; { type: 'loupe', mode: 'lire', cible, consigne }
'use strict';
(function (D6) {
  const { el, svg, vider, melanger } = D6.outils;
  const nomFraction = (a, b) => (a ? D6.outils.nomFraction(a, b) : '0');
  const L = 600, M = 30, Y = 70;

  function fractionSvg(x, y, a, b) {
    return svg('g', { class: 'frac-svg frac-loupe' }, [
      svg('text', { x, y: y + 14, 'text-anchor': 'middle' }, String(a)),
      svg('line', { x1: x - 16, x2: x + 16, y1: y + 19, y2: y + 19 }),
      svg('text', { x, y: y + 35, 'text-anchor': 'middle' }, String(b))
    ]);
  }

  D6.ajouterActivite('loupe', {
    erreurs: {
      'millieme-centieme': 'Confond centième et millième',
      'compte-traits': 'Compte les traits au lieu des espaces sur la droite graduée',
      'position-fausse': 'Place une fraction au mauvais endroit sur la droite'
    },

    creer(zone, ex) {
      const lire = ex.mode === 'lire';
      const cible = ex.cible;                    // en millièmes
      const chemin = [];                         // espaces choisis : dixième, puis centième
      let place = null;                          // millième placé (mode placer)
      let fini = false;

      const titre = el('p', { class: 'legende-figure', 'aria-live': 'polite' });
      const support = el('div', { class: 'support-bande' });
      const retour = el('button', { type: 'button', class: 'btn btn-discret', text: 'Enlever la loupe' });
      retour.addEventListener('click', () => { if (!fini && chemin.length) { chemin.pop(); place = null; dessiner(); } });
      zone.appendChild(titre);
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [retour]));

      // Début de la vue courante, en millièmes, et pas d'une graduation
      const debut = () => (chemin[0] || 0) * 100 + (chemin[1] || 0) * 10;
      const pas = () => [100, 10, 1][chemin.length];
      const denVue = () => [10, 100, 1000][chemin.length];

      function dessiner() {
        const niveau = chemin.length;
        const d = debut(), p = pas();
        const u = (L - 2 * M) / 10;
        const x = k => M + k * u;
        const racine = svg('svg', { viewBox: `0 0 ${L} 140`, class: 'droite loupe', role: 'group', 'aria-label': 'Droite graduée vue à la loupe' });
        racine.appendChild(svg('line', { x1: x(0) - 8, x2: x(10) + 8, y1: Y, y2: Y, class: 'axe' }));
        for (let k = 0; k <= 10; k++) {
          const bord = k === 0 || k === 10;
          racine.appendChild(svg('line', { x1: x(k), x2: x(k), y1: Y - (bord ? 13 : 9), y2: Y + (bord ? 13 : 9), class: bord ? 'grad grad-entier' : 'grad' }));
        }
        // Les deux bouts de la vue, écrits en fractions
        const ecrire = (k, m) => {
          const valeur = (d + k * p) / (1000 / denVue());
          if (niveau === 0) return svg('text', { x: x(k), y: Y + 36, class: 'marque', 'text-anchor': 'middle' }, String(k / 10));
          if (ex.decimal) return svg('text', { x: x(k), y: Y + 36, class: 'marque', 'text-anchor': 'middle' }, D6.decimaux.valeurTexte(0, d + k * p, 1000));
          return fractionSvg(x(k), Y + 16, valeur, m);
        };
        racine.appendChild(ecrire(0, denVue()));
        racine.appendChild(ecrire(10, denVue()));
        // Le point à lire, s'il est dans la vue
        if (lire && cible >= d && cible <= d + 10 * p) {
          const pos = (cible - d) / p;
          racine.appendChild(svg('circle', { cx: x(pos), cy: Y, r: 7, class: 'point point-a-lire' }));
          racine.appendChild(svg('text', { x: x(pos), y: Y - 20, class: 'nom-point point-a-lire', 'text-anchor': 'middle' }, 'A'));
        }
        if (place !== null) racine.appendChild(svg('circle', { cx: x(place - d), cy: Y, r: 8, class: 'point' }));
        // Zones cliquables : des espaces (pour zoomer), puis des graduations (pour placer)
        if (!fini) {
          for (let k = 0; k < (niveau < 2 ? 10 : 11); k++) {
            const zoomer = niveau < 2;
            const cibleClic = svg('rect', {
              x: zoomer ? x(k) + 1 : x(k) - u / 2, y: Y - 30, width: u - (zoomer ? 2 : 0), height: 60, class: zoomer ? 'espace-loupe' : 'cible-grad',
              tabindex: 0, role: 'button',
              'aria-label': zoomer ? `Regarder à la loupe l'espace ${k + 1}` : `Graduation ${k}`
            });
            const agir = () => {
              if (zoomer) { chemin.push(k); place = null; } else if (!lire) { place = d + k; }
              dessiner();
            };
            cibleClic.addEventListener('click', agir);
            cibleClic.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } });
            racine.appendChild(cibleClic);
          }
        }
        vider(support).appendChild(racine);
        const vt = m => D6.decimaux.valeurTexte(0, m, 1000);
        if (ex.decimal) {
          titre.textContent = niveau === 0 ? 'Droite de 0 à 1, graduée en dixièmes. Cliquez sur un espace pour le voir à la loupe.'
            : `À la loupe : de ${vt(d)} à ${vt(d + 10 * p)}, graduée en ${niveau === 1 ? 'centièmes' : 'millièmes'}.`;
          retour.disabled = fini || !chemin.length;
          return;
        }
        titre.textContent = niveau === 0 ? 'Droite de 0 à 1, graduée en dixièmes. Cliquez sur un espace pour le voir à la loupe.'
          : niveau === 1 ? `À la loupe : de ${nomFraction(d / 100, 10)} à ${nomFraction(d / 100 + 1, 10)}, graduée en centièmes.`
            : `À la loupe : de ${nomFraction(d / 10, 100)} à ${nomFraction(d / 10 + 1, 100)}, graduée en millièmes.`;
        retour.disabled = fini || !chemin.length;
      }
      dessiner();

      const dix = Math.floor(cible / 100), cent = Math.floor(cible / 10) % 10, mil = cible % 10;
      const ecritDecimal = D6.decimaux.valeurTexte(0, cible, 1000);
      // Nombre à virgule (mode decimal) : saisie avec les étiquettes chiffres et virgule
      let saisie = null, eNum = null, eDen = null, placement = null;
      if (ex.decimal) {
        saisie = D6.decimaux.saisie(zone, ecritDecimal, { avant: lire ? 'Le point A correspond à ' : 'Le point correspond à ' });
        placement = { bloquer: () => saisie.bloquer(), poser: () => {} };
      } else {
        // Fraction à écrire
        eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
        eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
        zone.appendChild(el('p', { class: 'phrase-trous' }, [lire ? 'Le point A correspond à ' : 'Le point correspond à ',
          el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]), '.']));
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserve);
        const valeurs = melanger([...new Set([cible, 1000, 100, 10, dix * 100 + cent * 10 + (mil + 1) % 10, dix + cent + mil].filter(v => v > 0))]);
        placement = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      }
      const val = e => { const v = placement.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!lire) {
            if (place === null) return { vide: true, message: chemin.length < 2 ? 'Utilisez la loupe deux fois pour voir les millièmes.' : 'Cliquez sur une graduation pour placer le point.' };
            if (place !== cible) {
              if (Math.abs(place - cible) === 1) return { ok: false, erreur: 'compte-traits', message: 'Le point est une graduation à côté. Comptez les espaces à partir du début de la loupe.' };
              return { ok: false, erreur: 'position-fausse', message: `Regardez entre quels dixièmes, puis entre quels centièmes se trouve ${ex.decimal ? ecritDecimal : nomFraction(cible, 1000)}.` };
            }
          }
          if (saisie) return saisie.verifier();
          const a = val(eNum), b = val(eDen);
          if (a === null || b === null) return { vide: true, message: 'Complétez la fraction.' };
          if (a === cible && b === 1000) return { ok: true };
          if (b === 100) return { ok: false, erreur: 'millieme-centieme', message: 'Avec la seconde loupe, l\'unité est partagée en 1000 : on compte en millièmes.' };
          if (b !== 1000) return { ok: false, erreur: 'position-fausse', message: 'Le nombre du bas dit en combien de parts on partage l\'unité : regardez la seconde loupe.' };
          return { ok: false, erreur: 'position-fausse', message: `Le point est entre ${nomFraction(Math.floor(cible / 10), 100)} et ${nomFraction(Math.floor(cible / 10) + 1, 100)} : combien de millièmes après ?` };
        },
        aide() {
          if (ex.decimal) {
            const vt = m => D6.decimaux.valeurTexte(0, m, 1000);
            return [`Le point est entre ${vt(dix * 100)} et ${vt(dix * 100 + 100)} : cliquez sur cet espace. Puis entre ${vt(dix * 100 + cent * 10)} et ${vt(dix * 100 + cent * 10 + 10)}.`];
          }
          return [`Le point est entre ${nomFraction(dix, 10)} et ${nomFraction(dix + 1, 10)} : cliquez sur cet espace. Puis entre `, { f: [dix * 10 + cent, 100] }, ' et ', { f: [dix * 10 + cent + 1, 100] }, '.'];
        },
        reussite() {
          fini = true; placement.bloquer(); dessiner();
          if (ex.decimal) return ex.apres || [`${ecritDecimal} : ${dix} dixièmes, ${cent} centièmes et ${mil} millièmes.`];
          return ex.apres || [{ f: [cible, 1000] }, ` : ${dix} dixièmes, ${cent} centièmes et ${mil} millièmes.`];
        },
        solution() {
          chemin.length = 0; chemin.push(dix, cent);
          if (!lire) place = cible;
          if (saisie) saisie.solution(); else { placement.poser(eNum, cible); placement.poser(eDen, 1000); }
          placement.bloquer();
          fini = true;
          dessiner();
          if (ex.decimal) {
            const vt = m => D6.decimaux.valeurTexte(0, m, 1000);
            return [`Entre ${vt(dix * 100)} et ${vt(dix * 100 + 100)}, puis entre ${vt(dix * 100 + cent * 10)} et ${vt(dix * 100 + cent * 10 + 10)} : le point est à ${ecritDecimal}. `].concat(ex.apres || []);
          }
          return ['Entre ',{ f: [dix, 10] }, ' et ', { f: [dix + 1, 10] }, ', puis entre ', { f: [dix * 10 + cent, 100] }, ' et ', { f: [dix * 10 + cent + 1, 100] }, ` : le point est à `, { f: [cible, 1000] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
