// Activité « superposer » : l'élève colorie une fraction sur chacune des deux bandes (même unité), puis superpose
// les bandes pour voir laquelle des deux parties coloriées est la plus longue.
// Exercice : { type: 'superposer', a: [k, n], b: [k, n], consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, texte, pluriel } = D6.outils;
  const F = D6.fractions;

  D6.ajouterActivite('superposer', {
    erreurs: {
      'nombre-colorie': 'Ne colorie pas le bon nombre de parts',
      'comparaison': 'Se trompe en comparant deux fractions'
    },

    creer(zone, ex) {
      const fr = [ex.a, ex.b];
      const colories = [[], []];
      let superposees = false;
      let choisi = null;
      let fini = false;

      const supports = fr.map(() => el('div', { class: 'support-bande' }));
      const infos = fr.map(() => el('span', { class: 'muet' }));
      fr.forEach((f, i) => {
        zone.appendChild(el('p', { class: 'legende-figure' }, [texte(['Bande ', i ? 'B' : 'A', ' : coloriez ', F.segment(f), '. ']), infos[i]]));
        zone.appendChild(supports[i]);
      });
      const pile = el('div', { class: 'support-bande superpose' });
      const boutonSup = el('button', { type: 'button', class: 'btn', text: 'Superposer les bandes' });
      boutonSup.addEventListener('click', () => {
        if (fini) return;
        superposees = !superposees;
        dessiner();
        if (superposees) requestAnimationFrame(() => requestAnimationFrame(() => pile.classList.add('posee')));
      });
      zone.appendChild(el('div', { class: 'ligne-manip' }, [boutonSup]));
      zone.appendChild(pile);
      const legende = el('p', { class: 'legende-superpose' }, ['Par-dessus, en ', el('span', { class: 'bleu', text: 'bleu' }), ' : la bande A. Dessous, en ', el('span', { class: 'orange', text: 'orange' }), ' : la bande B.']);
      zone.appendChild(legende);

      const groupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Quelle partie coloriée est la plus longue ?' });
      const options = [
        { valeur: 'A', texte: ['La bande A : ', F.segment(ex.a)] },
        { valeur: 'B', texte: ['La bande B : ', F.segment(ex.b)] },
        { valeur: '=', texte: ['Elles sont égales'] }
      ];
      const boutons = options.map(o => {
        const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false' }, texte(o.texte));
        b.addEventListener('click', () => { if (!fini) { choisi = o.valeur; boutons.forEach((x, j) => x.setAttribute('aria-checked', String(options[j].valeur === choisi))); } });
        return b;
      });
      boutons.forEach(b => groupe.appendChild(b));
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Quelle partie coloriée est la plus longue ?' }));
      zone.appendChild(groupe);

      function figure(i, avecClic) {
        const [, n] = fr[i];
        return D6.bande.dessiner({
          longueur: n, coupes: Array.from({ length: n - 1 }, (_, j) => j + 1), objet: 'bande', colories: colories[i],
          surClicPart: avecClic && !fini ? j => {
            colories[i] = colories[i].includes(j) ? colories[i].filter(c => c !== j) : colories[i].concat([j]);
            dessiner();
          } : null
        });
      }

      function dessiner() {
        fr.forEach((f, i) => {
          vider(supports[i]).appendChild(figure(i, true));
          infos[i].textContent = `(${colories[i].length} ${pluriel(colories[i].length, 'part coloriée', 'parts coloriées')})`;
        });
        vider(pile);
        pile.classList.remove('posee');
        pile.hidden = !superposees;
        legende.hidden = !superposees;
        if (superposees) { pile.appendChild(figure(1, false)); pile.appendChild(figure(0, false)); }
        boutonSup.textContent = superposees ? 'Séparer les bandes' : 'Superposer les bandes';
        boutonSup.disabled = fini;
        boutons.forEach(b => { b.disabled = fini; });
      }
      dessiner();

      const bonne = () => ({ '-1': 'B', 0: '=', 1: 'A' })[F.comparer(ex.a, ex.b)];

      return {
        verifier() {
          for (let i = 0; i < 2; i++) {
            if (colories[i].length !== fr[i][0]) {
              return { ok: false, erreur: 'nombre-colorie', message: `Sur la bande ${i ? 'B' : 'A'}, vous avez colorié ${colories[i].length} ${pluriel(colories[i].length, 'part')}. Relisez ce qui est demandé.` };
            }
          }
          if (choisi === null) return { vide: true, message: 'Superposez les bandes, puis choisissez une réponse.' };
          if (choisi === bonne()) return { ok: true };
          return { ok: false, erreur: 'comparaison', message: 'Superposez les bandes et regardez laquelle des parties coloriées dépasse.' };
        },
        aide() {
          if (!superposees) { superposees = true; dessiner(); requestAnimationFrame(() => requestAnimationFrame(() => pile.classList.add('posee'))); }
          return ['J\'ai superposé les bandes : la bande A est par-dessus, en bleu.'];
        },
        reussite() { fini = true; dessiner(); pile.classList.add('posee'); return ex.apres || null; },
        solution() {
          colories[0] = Array.from({ length: ex.a[0] }, (_, j) => j);
          colories[1] = Array.from({ length: ex.b[0] }, (_, j) => j);
          superposees = true;
          choisi = bonne();
          boutons.forEach((x, j) => x.setAttribute('aria-checked', String(options[j].valeur === choisi)));
          fini = true;
          dessiner();
          pile.classList.add('posee');
          const s = F.signe(ex.a, ex.b);
          return [F.segment(ex.a), ` ${s} `, F.segment(ex.b), '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
