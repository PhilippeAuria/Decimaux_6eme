// Activité « comparer-parts » : deux pizzas identiques. L'élève coupe la première en n1 parts et la seconde en n2,
// puis dit quelle part est la plus grosse (un tiers ou un cinquième de pizza ?).
// Exercice : { type: 'comparer-parts', dens: [n1, n2], consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, texte, nomFraction } = D6.outils;
  const COUPES = [2, 3, 4, 5, 6, 8];

  D6.ajouterActivite('comparer-parts', {
    erreurs: {
      'nombre-parts': 'Ne fait pas autant de parts que de personnes',
      'grand-denominateur': 'Pense que plus le dénominateur est grand, plus la fraction est grande'
    },

    creer(zone, ex) {
      const [n1, n2] = ex.dens;
      const coupes = [0, 0];
      let choisi = null;
      let fini = false;

      const rangee = el('div', { class: 'deux-pizzas' });
      zone.appendChild(rangee);
      const colonnes = [0, 1].map(i => {
        const dessin = el('div', { class: 'pizza-seule' });
        const choix = el('div', { class: 'choix choix-petit', role: 'radiogroup', 'aria-label': `Couper la pizza ${i + 1} en` });
        const boutons = COUPES.map(k => {
          const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false', text: String(k) });
          b.addEventListener('click', () => { if (!fini) { coupes[i] = k; dessiner(); } });
          choix.appendChild(b);
          return b;
        });
        const titre = el('p', { class: 'legende-figure' }, texte(['Pizza ', String(i + 1), ' : une part doit être ', { f: [1, ex.dens[i]] }, ' de pizza.']));
        rangee.appendChild(el('div', { class: 'colonne-pizza' }, [titre, el('p', { class: 'consigne-reserve', text: 'Couper en :' }), choix, dessin]));
        return { dessin, boutons };
      });

      const groupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Quelle part est la plus grosse ?' });
      const options = [
        { valeur: 0, texte: ['La part de ', { f: [1, n1] }] },
        { valeur: 1, texte: ['La part de ', { f: [1, n2] }] },
        { valeur: 2, texte: ['Elles sont pareilles'] }
      ];
      const boutonsChoix = options.map(o => {
        const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false' }, texte(o.texte));
        b.addEventListener('click', () => { if (!fini) { choisi = o.valeur; boutonsChoix.forEach((x, j) => x.setAttribute('aria-checked', String(j === choisi))); } });
        return b;
      });
      boutonsChoix.forEach(b => groupe.appendChild(b));
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Quelle part est la plus grosse ?' }));
      zone.appendChild(groupe);

      function dessiner() {
        colonnes.forEach((c, i) => {
          const n = coupes[i];
          vider(c.dessin).appendChild(D6.dessinPizza(n, n ? [i].concat(Array(n - 1).fill(null)) : []));
          c.boutons.forEach((b, j) => { b.setAttribute('aria-checked', String(COUPES[j] === n)); b.disabled = fini; });
        });
        boutonsChoix.forEach(b => { b.disabled = fini; });
      }
      dessiner();

      const bonne = n1 < n2 ? 0 : n1 > n2 ? 1 : 2;

      return {
        verifier() {
          if (!coupes[0] || !coupes[1]) return { vide: true, message: 'Coupez d\'abord les deux pizzas.' };
          for (let i = 0; i < 2; i++) {
            if (coupes[i] !== ex.dens[i]) {
              return { ok: false, erreur: 'nombre-parts', message: `Pour avoir ${nomFraction(1, ex.dens[i])} de pizza, en combien de parts faut-il couper la pizza ${i + 1} ?` };
            }
          }
          if (choisi === null) return { vide: true, message: 'Choisissez la part la plus grosse.' };
          if (choisi === bonne) return { ok: true };
          return { ok: false, erreur: 'grand-denominateur', message: 'Regardez les parts colorées sur les pizzas : laquelle est la plus grosse ?' };
        },
        aide() { return ['Plus on coupe une pizza en beaucoup de parts, plus chaque part est petite.']; },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          coupes[0] = n1; coupes[1] = n2; choisi = bonne;
          boutonsChoix.forEach((x, j) => x.setAttribute('aria-checked', String(j === choisi)));
          fini = true;
          dessiner();
          return ['La pizza coupée en moins de parts a les plus grosses parts : ', { f: [1, Math.min(n1, n2)] }, ' > ', { f: [1, Math.max(n1, n2)] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
