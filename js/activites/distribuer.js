// Activité « distribuer » : des objets (des bonbons) sont partagés équitablement dans des assiettes,
// puis l'élève dit combien vaut une fraction de la quantité (un tiers de 12 bonbons...).
// Exercice : { type: 'distribuer', objets (nombre), noms: [...] (une assiette par nom), num (1 par défaut), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger, nomFraction, enLettres } = D6.outils;

  function bonbon() {
    return svg('svg', { viewBox: '0 0 40 24', class: 'bonbon', 'aria-hidden': 'true' }, [
      svg('path', { d: 'M2 4 L10 12 L2 20 Z', class: 'bonbon-papier' }),
      svg('path', { d: 'M38 4 L30 12 L38 20 Z', class: 'bonbon-papier' }),
      svg('ellipse', { cx: 20, cy: 12, rx: 11, ry: 9, class: 'bonbon-coeur' })
    ]);
  }
  const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);

  D6.ajouterActivite('distribuer', {
    erreurs: {
      'parts-inegales': 'Fait des parts qui ne sont pas égales',
      'fraction-quantite': 'Se trompe en calculant la fraction d\'une quantité'
    },

    creer(zone, ex) {
      const N = ex.objets, G = ex.noms.length, num = ex.num || 1;
      const reponse = N / G * num;
      const assiettes = ex.noms.map(() => 0);
      let fini = false;

      const tas = el('div', { class: 'tas-bonbons', 'aria-live': 'polite' });
      const rangee = el('div', { class: 'assiettes' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Cliquez sur « Donner » pour mettre un bonbon dans une assiette. Un bonbon de trop ? Cliquez sur « Reprendre ».' }));
      zone.appendChild(tas);
      zone.appendChild(rangee);

      function dessiner() {
        const restent = N - assiettes.reduce((a, b) => a + b, 0);
        vider(tas);
        for (let i = 0; i < restent; i++) tas.appendChild(bonbon());
        if (!restent) tas.appendChild(el('p', { class: 'muet', text: 'Tous les bonbons sont distribués.' }));
        vider(rangee);
        ex.noms.forEach((nom, i) => {
          const contenu = el('div', { class: 'assiette-contenu' });
          for (let j = 0; j < assiettes[i]; j++) {
            const b = el('button', { type: 'button', class: 'bonbon-bouton', 'aria-label': `Reprendre un bonbon de l'assiette de ${nom}` }, bonbon());
            b.disabled = fini;
            b.addEventListener('click', () => { if (!fini) { assiettes[i] -= 1; dessiner(); } });
            contenu.appendChild(b);
          }
          const donner = el('button', { type: 'button', class: 'btn btn-discret', text: 'Donner', 'aria-label': `Donner un bonbon à ${nom}` });
          donner.disabled = fini || restent === 0;
          donner.addEventListener('click', () => { if (!fini && restent > 0) { assiettes[i] += 1; dessiner(); } });
          // Reprendre : pour corriger une erreur (un bonbon de trop dans une assiette)
          const reprendre = el('button', { type: 'button', class: 'btn btn-discret', text: 'Reprendre', 'aria-label': `Reprendre un bonbon à ${nom}` });
          reprendre.disabled = fini || assiettes[i] === 0;
          reprendre.addEventListener('click', () => { if (!fini && assiettes[i] > 0) { assiettes[i] -= 1; dessiner(); } });
          const titre = el('p', { class: 'assiette-nom', text: `${nom} : ${assiettes[i]}` });
          titre.style.color = D6.bande.COULEURS[i % D6.bande.COULEURS.length];
          rangee.appendChild(el('div', { class: 'assiette' }, [titre, contenu, el('div', { class: 'boutons-assiette' }, [donner, reprendre])]));
        });
      }
      dessiner();

      const eRep = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'nombre de bonbons' });
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(el('p', { class: 'phrase-trous' }, [`${majuscule(nomFraction(num, G))} des ${N} bonbons, c'est `, eRep, ' bonbons.']));
      zone.appendChild(reserve);
      const valeurs = [...new Set([reponse, N, G, N / G, N - reponse, reponse + 1].filter(v => v > 0 && Number.isInteger(v)))];
      const place = D6.placement({ reserve, emplacements: [eRep], infini: true, etiquettes: melanger(valeurs).map(v => ({ valeur: String(v), contenu: () => String(v) })) });

      return {
        verifier() {
          const restent = N - assiettes.reduce((a, b) => a + b, 0);
          if (restent) return { vide: true, message: 'Distribuez d\'abord tous les bonbons.' };
          if (assiettes.some(a => a !== assiettes[0])) {
            return { ok: false, erreur: 'parts-inegales', message: 'Les assiettes n\'ont pas toutes le même nombre de bonbons. Ce n\'est pas un partage équitable.' };
          }
          if (place.valeur(eRep) === null) return { vide: true, message: 'Complétez la phrase.' };
          if (Number(place.valeur(eRep)) === reponse) return { ok: true };
          return {
            ok: false, erreur: 'fraction-quantite',
            message: num === 1 ? 'Regardez une seule assiette : combien a-t-elle de bonbons ?' : `Regardez ${enLettres(num, true)} assiettes : combien ont-elles de bonbons en tout ?`
          };
        },
        aide() {
          return [`Les ${N} bonbons sont partagés en ${G} parts égales : une assiette, c'est `, { f: [1, G] }, ' des bonbons.'];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          assiettes.fill(N / G);
          fini = true;
          place.poser(eRep, reponse);
          place.bloquer();
          dessiner();
          return [`Chaque assiette reçoit ${N / G} bonbons. `, { f: [num, G] }, ` des ${N} bonbons, c'est ${reponse} bonbons. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
