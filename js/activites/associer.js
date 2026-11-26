// Activité « associer » : l'élève place chaque fraction à côté de la bande qui lui correspond.
// Exercice : { type: 'associer', paires: [[k, n], ...], consigne }
// Une paire peut aussi être { figure: [k, n], fraction: [a, b] } : la bande est partagée en n et la fraction
// à placer est écrite autrement (fractions égales).
'use strict';
(function (D6) {
  const { el, melanger, fractionEl, indicesAuHasard } = D6.outils;

  D6.ajouterActivite('associer', {
    erreurs: { 'association': 'Associe une fraction à la mauvaise figure' },

    creer(zone, ex) {
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Fractions à placer' });
      const paires = ex.paires.map(p => (Array.isArray(p) ? { figure: p, fraction: p } : p));
      const lignes = paires.map(({ figure: [k, n], fraction }, i) => {
        const empl = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'Fraction de la figure ' + (i + 1) });
        const colories = ex.melanger ? indicesAuHasard(n, k) : Array.from({ length: k }, (_, j) => j);
        const ligne = el('div', { class: 'ligne-associer' }, [
          el('div', { class: 'support-bande' }, D6.bande.dessiner({
            longueur: n, coupes: Array.from({ length: n - 1 }, (_, j) => j + 1), objet: 'bande', colories
          })),
          empl
        ]);
        zone.appendChild(ligne);
        return { empl, ligne, valeur: fraction.join('/') };
      });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser chaque fraction à côté de sa bande :' }));
      zone.appendChild(reserve);

      const etiquettes = melanger(paires.map(({ fraction: [k, n] }) => ({ valeur: k + '/' + n, contenu: () => fractionEl(k, n) })));
      const place = D6.placement({
        reserve, emplacements: lignes.map(l => l.empl), etiquettes, infini: false,
        surChange: () => lignes.forEach(l => l.ligne.classList.remove('fausse'))
      });

      return {
        verifier() {
          if (lignes.some(l => place.valeur(l.empl) === null)) return { vide: true, message: 'Placez toutes les fractions.' };
          const fausses = lignes.filter(l => place.valeur(l.empl) !== l.valeur);
          if (!fausses.length) return { ok: true };
          fausses.forEach(l => l.ligne.classList.add('fausse'));
          const justes = lignes.length - fausses.length;
          const bilan = justes === 0 ? 'Aucune fraction n\'est bien placée.'
            : `${justes} ${justes > 1 ? 'fractions sont bien placées' : 'fraction est bien placée'} sur ${lignes.length}. Les autres sont entourées en rouge.`;
          return { ok: false, erreur: 'association', message: bilan };
        },
        aide() { return ['Pour chaque bande, comptez toutes les parts : cela donne le nombre du bas. Puis comptez les parts coloriées.']; },
        reussite() { place.bloquer(); return null; },
        solution() {
          lignes.forEach(l => { l.ligne.classList.remove('fausse'); place.poser(l.empl, l.valeur); });
          place.bloquer();
          return ['Voici les bonnes associations.'];
        }
      };
    }
  });
})(window.D6);
