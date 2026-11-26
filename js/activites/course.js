// Activité « course » : deux escargots avancent sur la droite graduée, chacun jusqu'à sa fraction ;
// l'élève dit ensuite lequel est devant.
// Exercice : { type: 'course', max, den, cibles: [g1, g2] (graduations), noms: ['rouge', 'jaune'], consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, texte } = D6.outils;

  D6.ajouterActivite('course', {
    erreurs: {
      'position-fausse': 'Place une fraction au mauvais endroit sur la droite',
      'comparaison': 'Se trompe en comparant deux fractions'
    },

    creer(zone, ex) {
      const T = ex.max * ex.den;
      const noms = ex.noms || ['rouge', 'jaune'];
      const pos = [0, 0];
      let choisi = null;
      let fini = false;

      const support = el('div', { class: 'support-bande' });
      zone.appendChild(support);
      const lignes = [0, 1].map(i => {
        const avancer = el('button', { type: 'button', class: 'btn escargot-' + i, text: `Avancer l'escargot ${noms[i]}` });
        const reculer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Reculer' });
        avancer.addEventListener('click', () => { if (!fini && pos[i] < T) { pos[i] += 1; dessiner(); } });
        reculer.addEventListener('click', () => { if (!fini && pos[i] > 0) { pos[i] -= 1; dessiner(); } });
        zone.appendChild(el('div', { class: 'ligne-manip' }, [
          el('span', { class: 'legende-figure' }, texte([`Escargot ${noms[i]} : jusqu'à `, { f: [ex.cibles[i], ex.den] }])), avancer, reculer
        ]));
        return { avancer, reculer };
      });

      const groupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Quel escargot est devant ?' });
      const options = [`L'escargot ${noms[0]}`, `L'escargot ${noms[1]}`, 'Ils sont au même endroit'];
      const boutons = options.map((t, j) => {
        const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false', text: t });
        b.addEventListener('click', () => { if (!fini) { choisi = j; boutons.forEach((x, k) => x.setAttribute('aria-checked', String(k === j))); } });
        return b;
      });
      boutons.forEach(b => groupe.appendChild(b));
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Quel escargot est devant ?' }));
      zone.appendChild(groupe);

      function dessiner() {
        vider(support).appendChild(D6.droite.dessiner({
          max: ex.max, den: ex.den, etiquettes: fini,
          escargots: [{ g: pos[0], classe: 'escargot-0', monte: 30 }, { g: pos[1], classe: 'escargot-1' }]
        }));
        lignes.forEach((l, i) => { l.avancer.disabled = fini || pos[i] >= T; l.reculer.disabled = fini || pos[i] === 0; });
        boutons.forEach(b => { b.disabled = fini; });
      }
      dessiner();

      const [g1, g2] = ex.cibles;
      const bonne = g1 > g2 ? 0 : g1 < g2 ? 1 : 2;

      return {
        verifier() {
          for (let i = 0; i < 2; i++) {
            if (pos[i] !== ex.cibles[i]) {
              return { ok: false, erreur: 'position-fausse', message: `L'escargot ${noms[i]} n'est pas arrivé à sa place. Comptez ses pas depuis 0.` };
            }
          }
          if (choisi === null) return { vide: true, message: 'Dites quel escargot est devant.' };
          if (choisi === bonne) return { ok: true };
          return { ok: false, erreur: 'comparaison', message: 'Regardez la droite : lequel est le plus loin de 0 ?' };
        },
        aide() { return ['Chaque pas fait ', { f: [1, ex.den] }, ' d\'unité. Le plus loin de 0 est devant.']; },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          pos[0] = g1; pos[1] = g2; choisi = bonne;
          boutons.forEach((x, k) => x.setAttribute('aria-checked', String(k === choisi)));
          fini = true;
          dessiner();
          return [{ f: [g1, ex.den] }, ` ${g1 > g2 ? '>' : g1 < g2 ? '<' : '='} `, { f: [g2, ex.den] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
