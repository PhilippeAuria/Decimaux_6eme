// Activité « grenouilles » : deux grenouilles sautent sur la même droite, l'une par demis, l'autre par quarts
// (par exemple). L'élève les fait sauter jusqu'à ce qu'elles se retrouvent au même endroit.
// Exercice : { type: 'grenouilles', max, pas: [dA, dB] (dénominateurs des sauts), noms: ['verte', 'bleue'], consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel } = D6.outils;
  const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);

  D6.ajouterActivite('grenouilles', {
    erreurs: { 'nombre-sauts': 'Arrête la grenouille au mauvais endroit' },

    creer(zone, ex) {
      const [dA, dB] = ex.pas;
      const den = dA * dB / pgcd(dA, dB);
      const T = ex.max * den;
      const pasA = den / dA, pasB = den / dB;
      const noms = ex.noms || ['verte', 'bleue'];
      const sauts = [0, 0];
      let fini = false;

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const boutons = [0, 1].map(i => {
        const b = el('button', { type: 'button', class: 'btn grenouille-' + i, text: `Faire sauter la ${noms[i]}` });
        b.addEventListener('click', () => {
          const pas = i ? pasB : pasA;
          if (!fini && (sauts[i] + 1) * pas <= T) { sauts[i] += 1; dessiner(); }
        });
        return b;
      });
      const recommencer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Recommencer' });
      recommencer.addEventListener('click', () => { if (!fini) { sauts[0] = 0; sauts[1] = 0; dessiner(); } });
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [boutons[0], boutons[1], recommencer]));
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      const gA = () => sauts[0] * pasA, gB = () => sauts[1] * pasB;

      function dessiner() {
        vider(support).appendChild(D6.droite.dessiner({
          max: ex.max, den, marques: undefined,
          trajets: [
            { sauts: sauts[0], pas: pasA, classe: 'saut-0', haut: 52 },
            { sauts: sauts[1], pas: pasB, classe: 'saut-1', haut: 30 }
          ],
          grenouilles: [{ g: gA(), classe: 'grenouille-0', monte: gA() === gB() ? 26 : 0 }, { g: gB(), classe: 'grenouille-1' }],
          etiquettes: fini
        }));
        info.textContent = `Grenouille ${noms[0]} : ${sauts[0]} ${pluriel(sauts[0], 'saut')}. Grenouille ${noms[1]} : ${sauts[1]} ${pluriel(sauts[1], 'saut')}.`;
        boutons[0].disabled = fini || (sauts[0] + 1) * pasA > T;
        boutons[1].disabled = fini || (sauts[1] + 1) * pasB > T;
        recommencer.disabled = fini;
      }
      dessiner();

      const bilan = () => [`La grenouille ${noms[0]} a fait ${sauts[0]} ${pluriel(sauts[0], 'saut')} d'`, { f: [1, dA] }, ` et la ${noms[1]} ${sauts[1]} ${pluriel(sauts[1], 'saut')} d'`, { f: [1, dB] },
        ' : ', { f: [sauts[0], dA] }, ' et ', { f: [sauts[1], dB] }, ', c\'est le même endroit. '];

      return {
        verifier() {
          if (!sauts[0] || !sauts[1]) return { vide: true, message: 'Faites sauter les deux grenouilles.' };
          if (gA() === gB()) return { ok: true };
          return { ok: false, erreur: 'nombre-sauts', message: 'Les deux grenouilles ne sont pas au même endroit.' };
        },
        aide() {
          return [`Une grenouille saute de `, { f: [1, dA] }, ' d\'unité, l\'autre de ', { f: [1, dB] }, ' d\'unité. Faites sauter la plus lente plusieurs fois.'];
        },
        reussite() { fini = true; dessiner(); return bilan().concat(ex.apres || []); },
        solution() {
          // Premier endroit commun après 0 : le plus petit multiple commun des deux pas
          const rencontre = pasA * pasB / pgcd(pasA, pasB);
          sauts[0] = rencontre / pasA;
          sauts[1] = rencontre / pasB;
          fini = true;
          dessiner();
          return bilan().concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
