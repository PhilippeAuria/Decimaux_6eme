// Activité « nommer » : l'élève glisse des nombres pour compléter une phrase, puis écrire la fraction.
// Exercice : { type: 'nommer', parts, colories (indices) ou nbColories, phrase (vrai par défaut), consigne, apres }
// Plusieurs unités (fractions plus grandes que 1) : unites (nombre de bandes), nomUnite ('bande' par défaut) ;
// les parts coloriées sont alors numérotées à la suite d'une bande à l'autre.
'use strict';
(function (D6) {
  const { el, pluriel, melanger, nomFraction } = D6.outils;

  // Nombres proposés : les bons, et ceux des erreurs les plus courantes
  function etiquettesNombres(n, k, total) {
    const valeurs = new Set(total > n ? [k, n, total, k - n] : [k, n, n - k, n + k]);
    return melanger([...valeurs].filter(v => v > 0)).map(v => ({ valeur: String(v), contenu: () => String(v) }));
  }

  function emplacement(libelle) {
    return el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle });
  }

  D6.ajouterActivite('nommer', {
    erreurs: {
      'phrase-parts': 'Compte mal le nombre de parts égales',
      'phrase-colories': 'Compte mal le nombre de parts coloriées',
      'inversion': 'Inverse le numérateur et le dénominateur',
      'complement': 'Écrit la fraction de la partie non coloriée',
      'denominateur': 'Se trompe de dénominateur',
      'numerateur': 'Se trompe de numérateur',
      'denominateur-total': 'Prend comme dénominateur le nombre de parts de toutes les unités'
    },

    creer(zone, ex) {
      const n = ex.parts;
      const unites = ex.unites || 1;
      const total = n * unites;
      const plusieurs = unites > 1;
      const nomUnite = ex.nomUnite || 'bande';
      const colories = ex.colories || Array.from({ length: ex.nbColories }, (_, i) => i);
      const k = colories.length;
      const avecPhrase = ex.phrase !== false;

      zone.appendChild(el('div', { class: 'support-bande' }, D6.bande.figure({
        parts: n, unites, objet: ex.objet || 'bande', colories
      })));

      const ePartsTotal = emplacement('nombre de parts égales');
      const eColories = emplacement('nombre de parts coloriées');
      const eNum = emplacement('numérateur');
      const eDen = emplacement('dénominateur');
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });

      if (avecPhrase) {
        zone.appendChild(el('p', { class: 'phrase-trous' }, [
          plusieurs ? `Chaque ${nomUnite} est partagée en ` : `La ${nomUnite} est partagée en `, ePartsTotal, ' parts égales.'
        ]));
        zone.appendChild(el('p', { class: 'phrase-trous' }, ['On a colorié ', eColories, ` ${pluriel(k, 'part')}${plusieurs ? ' en tout' : ''}.`]));
      }
      zone.appendChild(el('p', { class: 'phrase-trous' }, [
        'La partie coloriée représente ',
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]),
        plusieurs ? ` de ${nomUnite}.` : ` de la ${nomUnite}.`
      ]));
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres, ou cliquez sur un nombre puis sur une case :' }));
      zone.appendChild(reserve);

      const emplacements = avecPhrase ? [ePartsTotal, eColories, eNum, eDen] : [eNum, eDen];
      const place = D6.placement({ reserve, emplacements, etiquettes: etiquettesNombres(n, k, total), infini: true });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };
      const messageTotal = `Vous avez compté les parts de toutes les ${nomUnite}s. Le dénominateur compte les parts d'une seule ${nomUnite} : une ${nomUnite} entière, c'est l'unité.`;

      function finir() { place.bloquer(); }

      return {
        verifier() {
          if (emplacements.some(e => val(e) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
          if (avecPhrase && plusieurs && val(ePartsTotal) === total) return { ok: false, erreur: 'denominateur-total', message: messageTotal };
          if (avecPhrase && val(ePartsTotal) !== n) {
            return { ok: false, erreur: 'phrase-parts', message: `Comptez encore les parts d'une ${nomUnite}, coloriées ou non.` };
          }
          if (avecPhrase && val(eColories) !== k) {
            return { ok: false, erreur: 'phrase-colories', message: 'Comptez encore les parts coloriées.' };
          }
          const a = val(eNum), b = val(eDen);
          if (a === k && b === n) return { ok: true };
          if (a === n && b === k) return { ok: false, erreur: 'inversion', message: 'Les deux nombres sont bons, mais ils ne sont pas à la bonne place.' };
          if (plusieurs && a === k && b === total) return { ok: false, erreur: 'denominateur-total', message: messageTotal };
          if (!plusieurs && a === n - k && b === n) return { ok: false, erreur: 'complement', message: 'Cette fraction correspond à la partie qui n\'est pas coloriée.' };
          if (b !== n) {
            return { ok: false, erreur: 'denominateur', message: `Le nombre du bas doit dire en combien de parts égales on a partagé ${plusieurs ? 'chaque' : 'la'} ${nomUnite}.` };
          }
          return { ok: false, erreur: 'numerateur', message: 'Le nombre du haut doit dire combien de parts sont coloriées.' };
        },
        aide() {
          return ['Le nombre du bas, le dénominateur, dit en combien de parts égales on partage ',
            plusieurs ? `une seule ${nomUnite}. ` : `la ${nomUnite}. `,
            'Le nombre du haut, le numérateur, dit combien de parts on prend en tout.'];
        },
        reussite() {
          finir();
          return ex.apres || [`On lit « ${nomFraction(k, n)} ».`];
        },
        solution() {
          if (avecPhrase) { place.poser(ePartsTotal, n); place.poser(eColories, k); }
          place.poser(eNum, k);
          place.poser(eDen, n);
          finir();
          if (plusieurs) {
            return [`Chaque ${nomUnite} a ${n} parts égales et ${k} parts sont coloriées en tout : la partie coloriée représente `,
              { f: [k, n] }, ` de ${nomUnite}.`];
          }
          return [`La ${nomUnite} a ${n} parts égales et ${k} ${pluriel(k, 'est coloriée', 'sont coloriées')} : la partie coloriée représente `,
            { f: [k, n] }, ` de la ${nomUnite}.`];
        }
      };
    }
  });
})(window.D6);
