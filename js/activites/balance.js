// Activité « balance » : obtenir une masse exacte avec des masses marquées de 100 g, 10 g et 1 g,
// puis l'écrire en fraction de kilogramme (1 kg = 1000 g).
// Exercice : { type: 'balance', masse (en grammes, moins de 1000), objet ('le paquet'),
//              ecrire: 'fraction' (x/1000 de kg) ou 'decomposition' (a/10 + b/100 + c/1000 de kg), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger } = D6.outils;
  const MASSES = [100, 10, 1];

  function dessinMasse(g) {
    const t = { 100: [30, 34], 10: [22, 26], 1: [15, 18] }[g];
    return svg('svg', { viewBox: '0 0 40 44', class: 'masse masse-' + g, 'aria-hidden': 'true' }, [
      svg('rect', { x: 20 - t[0] / 2, y: 44 - t[1], width: t[0], height: t[1], rx: 4, class: 'masse-corps' }),
      svg('rect', { x: 17, y: 44 - t[1] - 5, width: 6, height: 6, rx: 2, class: 'masse-corps' }),
      svg('text', { x: 20, y: 44 - t[1] / 2 + 4, 'text-anchor': 'middle', class: 'masse-texte' }, `${g} g`)
    ]);
  }

  D6.ajouterActivite('balance', {
    erreurs: {
      'pesee-fausse': 'Se trompe en composant une masse',
      'millieme-centieme': 'Confond centième et millième',
      'centieme-dixieme': 'Confond dixième et centième'
    },

    creer(zone, ex) {
      const cible = ex.masse;
      const nb = { 100: 0, 10: 0, 1: 0 };
      let fini = false;
      const total = () => nb[100] * 100 + nb[10] * 10 + nb[1];

      const plateau = el('div', { class: 'plateau-balance' });
      const aiguille = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      zone.appendChild(el('div', { class: 'balance' }, [
        el('div', { class: 'plateau-gauche' }, [el('p', { class: 'legende-figure', text: ex.objet ? `${ex.objet[0].toUpperCase()}${ex.objet.slice(1)} : ${cible} g` : `${cible} g` })]),
        plateau
      ]));
      const boutons = MASSES.map(g => {
        const ajouter = el('button', { type: 'button', class: 'btn', text: `Poser ${g} g` });
        const enlever = el('button', { type: 'button', class: 'btn btn-discret', text: `Enlever ${g} g` });
        ajouter.addEventListener('click', () => { if (!fini && total() + g <= 1100) { nb[g] += 1; dessiner(); } });
        enlever.addEventListener('click', () => { if (!fini && nb[g]) { nb[g] -= 1; dessiner(); } });
        zone.appendChild(el('div', { class: 'ligne-manip' }, [dessinMasse(g), ajouter, enlever]));
        return { ajouter, enlever, g };
      });
      zone.appendChild(el('div', { class: 'ligne-manip' }, [aiguille]));

      function dessiner() {
        vider(plateau);
        MASSES.forEach(g => { for (let i = 0; i < nb[g]; i++) plateau.appendChild(dessinMasse(g)); });
        if (!total()) plateau.appendChild(el('p', { class: 'muet', text: 'Posez les masses ici.' }));
        const ecart = total() - cible;
        aiguille.textContent = `Masses posées : ${total()} g. ` + (ecart === 0 ? 'La balance est en équilibre.' : ecart < 0 ? 'Les masses sont trop légères.' : 'Les masses sont trop lourdes.');
        plateau.classList.toggle('penche-gauche', ecart < 0);
        plateau.classList.toggle('penche-droite', ecart > 0);
        boutons.forEach(b => { b.ajouter.disabled = fini; b.enlever.disabled = fini || !nb[b.g]; });
      }
      dessiner();

      const decomposition = ex.ecrire === 'decomposition';
      const a = Math.floor(cible / 100), b = Math.floor(cible / 10) % 10, c = cible % 10;
      const fracTrous = (n, d) => el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, n), el('span', { class: 'frac-den' }, d)]);
      const empl = libelle => el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle });
      let cases, attendus, valeurs;
      if (decomposition) {
        cases = [empl('dixièmes'), empl('centièmes'), empl('millièmes')];
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [`${cible} g = `,
          fracTrous(cases[0], el('span', { text: '10' })), ' + ', fracTrous(cases[1], el('span', { text: '100' })), ' + ', fracTrous(cases[2], el('span', { text: '1000' })), ' de kg']));
        attendus = [a, b, c];
        valeurs = [a, b, c, a * 100, b * 10, 10];
      } else {
        cases = [empl('numérateur'), empl('dénominateur')];
        zone.appendChild(el('p', { class: 'phrase-trous' }, [`${cible} g, c'est `, fracTrous(cases[0], cases[1]), ' de kilogramme.']));
        attendus = [cible, 1000];
        valeurs = [cible, 1000, 100, 10];
      }
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: cases, infini: true, etiquettes: melanger([...new Set(valeurs.filter(v => v > 0))]).map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!total()) return { vide: true, message: 'Posez des masses sur le plateau.' };
          if (total() !== cible) return { ok: false, erreur: 'pesee-fausse', message: 'La balance n\'est pas en équilibre. Ajoutez ou enlevez des masses.' };
          if (cases.some(e => val(e) === null) && !(decomposition && cases.every((e, i) => val(e) !== null || attendus[i] === 0))) return { vide: true, message: 'Complétez toutes les cases.' };
          const v = cases.map(e => val(e) || 0);
          if (v.every((x, i) => x === attendus[i])) return { ok: true };
          if (decomposition) {
            if (v[0] === a * 100 || v[1] === b * 10) return { ok: false, erreur: 'centieme-dixieme', message: '100 g, c\'est un dixième de kilogramme : comptez les masses de 100 g, pas les grammes.' };
            return { ok: false, erreur: 'pesee-fausse', message: 'Les masses de 100 g sont les dixièmes, celles de 10 g les centièmes, celles de 1 g les millièmes.' };
          }
          if (v[1] === 100) return { ok: false, erreur: 'millieme-centieme', message: '1 kilogramme, c\'est 1000 grammes : un gramme est un millième de kilogramme.' };
          return { ok: false, erreur: 'pesee-fausse', message: '1 kilogramme, c\'est 1000 grammes.' };
        },
        aide() {
          return ['1 kg = 1000 g : 100 g, c\'est ', { f: [1, 10] }, ' de kg, 10 g, c\'est ', { f: [1, 100] }, ' de kg, et 1 g, c\'est ', { f: [1, 1000] }, ' de kg.'];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          nb[100] = a; nb[10] = b; nb[1] = c;
          cases.forEach((e, i) => { if (attendus[i]) place.poser(e, attendus[i]); });
          place.bloquer();
          fini = true;
          dessiner();
          return [`${a} ${pluriel(a, 'masse')} de 100 g, ${b} de 10 g et ${c} de 1 g font ${cible} g : `]
            .concat(decomposition ? [{ f: [a, 10] }, ' + ', { f: [b, 100] }, ' + ', { f: [c, 1000] }, ' de kg. '] : [{ f: [cible, 1000] }, ' de kg. '])
            .concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
