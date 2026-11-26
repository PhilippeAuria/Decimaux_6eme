// Activité « retenir » : une carte « Je retiens » qui fixe ce que l'élève vient de manipuler. Elle n'est pas notée.
// Exercice : { type: 'retenir', consigne, figure (options de D6.bande.figure), droite (options de D6.droite.dessiner), lignes: [segments, ...] }
'use strict';
(function (D6) {
  const { el, texte } = D6.outils;

  D6.ajouterActivite('retenir', {
    nonNote: true,
    creer(zone, ex) {
      const carte = el('div', { class: 'carte-retenir' });
      if (ex.figure) carte.appendChild(el('div', { class: 'support-bande' }, D6.bande.figure(ex.figure)));
      if (ex.droite) carte.appendChild(el('div', { class: 'support-bande' }, D6.droite.dessiner(ex.droite)));
      (ex.lignes || []).forEach(l => carte.appendChild(el('p', {}, texte(l))));
      zone.appendChild(carte);
      return {
        verifier() { return { ok: true }; },
        oral() { return (ex.lignes || []).map(D6.outils.oral).join(' '); }
      };
    }
  });
})(window.D6);
