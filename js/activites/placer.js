// Activité « placer » : l'élève place une ou plusieurs fractions sur une droite graduée, en cliquant sur une graduation.
// Exercice : { type: 'placer', max, den, cibles: [[k, n], ...], marques, consigne, apres }
// Avec plusieurs fractions, l'élève choisit d'abord la fraction, puis clique sur la graduation.
'use strict';
(function (D6) {
  const { el, vider, fractionEl, enLettres, pluriel } = D6.outils;

  D6.ajouterActivite('placer', {
    erreurs: {
      'compte-traits': 'Compte les traits au lieu des espaces sur la droite graduée',
      'unite-fausse': 'Confond une graduation avec une unité',
      'position-fausse': 'Place une fraction au mauvais endroit sur la droite'
    },

    creer(zone, ex) {
      const den = ex.den;
      const cibles = ex.cibles.map(([k, n]) => ({ k, n, g: k * den / n }));
      const plusieurs = cibles.length > 1;
      const places = cibles.map(() => null);
      let choisie = plusieurs ? null : 0;
      let fini = false;
      let numeros = false;
      let fausses = [];

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      zone.appendChild(support);

      let boutons = [];
      if (plusieurs) {
        const groupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Fraction à placer' });
        boutons = cibles.map((c, i) => {
          const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false' }, fractionEl(c.k, c.n));
          b.addEventListener('click', () => { if (!fini) { choisie = i; dessiner(); } });
          groupe.appendChild(b);
          return b;
        });
        zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Choisissez une fraction, puis cliquez sur sa graduation :' }));
        zone.appendChild(groupe);
      }
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      function poser(g) {
        if (fini) return;
        if (choisie === null) { info.textContent = 'Choisissez d\'abord une fraction.'; return; }
        places[choisie] = g;
        fausses = [];
        dessiner();
      }

      function dessiner() {
        const points = cibles.map((c, i) => (places[i] === null ? null
          : { g: places[i], frac: [c.k, c.n], classe: fausses.includes(i) ? 'point-faux' : (fini ? 'point-juste' : '') })).filter(Boolean);
        vider(support).appendChild(D6.droite.dessiner({
          max: ex.max, den, marques: ex.marques, numeros, points, surClic: fini ? null : poser
        }));
        boutons.forEach((b, i) => {
          b.setAttribute('aria-checked', String(choisie === i));
          b.disabled = fini;
        });
        const restent = places.filter(p => p === null).length;
        info.textContent = plusieurs ? `${restent} ${pluriel(restent, 'fraction')} à placer` : '';
      }
      dessiner();

      function diagnostic(c, g) {
        if (Math.abs(g - c.g) === 1) {
          return {
            erreur: 'compte-traits',
            message: `Le point est une graduation trop ${g < c.g ? 'près de 0' : 'loin'}. Comptez les espaces entre les graduations, en partant de 0.`
          };
        }
        if (g === c.k * den && c.n !== 1) {
          return { erreur: 'unite-fausse', message: `Le point est sur ${c.k}, comme si chaque part valait une unité entière.` };
        }
        return { erreur: 'position-fausse', message: 'Ce n\'est pas la bonne graduation. En combien de parts égales chaque unité est-elle partagée ?' };
      }

      return {
        verifier() {
          if (places.every(p => p === null)) return { vide: true, message: 'Cliquez sur une graduation de la droite.' };
          if (places.some(p => p === null)) return { vide: true, message: 'Placez toutes les fractions.' };
          fausses = cibles.map((c, i) => (places[i] === c.g ? -1 : i)).filter(i => i >= 0);
          dessiner();
          if (!fausses.length) return { ok: true };
          const d = diagnostic(cibles[fausses[0]], places[fausses[0]]);
          const bilan = plusieurs ? `${fausses.length} ${pluriel(fausses.length, 'fraction est mal placée', 'fractions sont mal placées')} (en rouge). ` : '';
          return { ok: false, erreur: d.erreur, message: bilan + d.message };
        },
        aide() {
          numeros = true;
          dessiner();
          return [`J'ai numéroté les espaces à partir de 0. Chaque unité est partagée en ${enLettres(den, true)} parts égales : un espace vaut `, { f: [1, den] }, '.'];
        },
        reussite() { fini = true; fausses = []; dessiner(); return ex.apres || null; },
        solution() {
          cibles.forEach((c, i) => { places[i] = c.g; });
          fini = true;
          fausses = [];
          numeros = true;
          dessiner();
          return cibles.flatMap((c, i) => [i ? ' ' : '', 'Pour ', { f: [c.k, c.n] }, `, on avance de ${c.g} ${pluriel(c.g, 'espace')} à partir de 0.`])
            .concat(ex.apres ? [' '].concat(ex.apres) : []);
        }
      };
    }
  });
})(window.D6);
