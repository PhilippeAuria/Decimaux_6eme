// Activité « comparer » : deux nombres décimaux l'un sous l'autre, dans un tableau de numération.
// L'élève clique sur le premier rang (en partant de la gauche) où les chiffres sont différents, puis choisit le plus grand.
// Exercice : { type: 'comparer', nombres: ['3,47', '3,5'] (différents), consigne, apres }
'use strict';
(function (D6) {
  const { el } = D6.outils;
  const RANGS = [['D', 'dizaines'], ['U', 'unités'], ['d', 'dixièmes'], ['c', 'centièmes'], ['m', 'millièmes']];

  D6.ajouterActivite('comparer', {
    erreurs: {
      'rang-par-rang': 'Ne compare pas les chiffres rang par rang, en partant de la gauche',
      'decimale-longue': 'Pense que le nombre qui a le plus de décimales est le plus grand',
      'comparaison': 'Se trompe en comparant deux nombres décimaux'
    },

    creer(zone, ex) {
      const nombres = ex.nombres;
      const parties = nombres.map(t => { const [e, d = ''] = t.split(','); return { e, d }; });
      const nbEnt = Math.max(...parties.map(p => p.e.length));
      const nbDec = Math.max(...parties.map(p => p.d.length));
      const rangs = RANGS.slice(2 - nbEnt, 2 + nbDec);
      // Chiffre de chaque nombre à chaque rang (null si la case est vide)
      const chiffre = (p, i) => {
        const r = i - (nbEnt - p.e.length);
        if (i < nbEnt) return r >= 0 ? p.e[r] : null;
        return p.d[i - nbEnt] || null;
      };
      const vrai = (p, i) => chiffre(p, i) || '0';
      const bonRang = rangs.findIndex((_, i) => vrai(parties[0], i) !== vrai(parties[1], i));
      const comp = D6.fractions.signe(D6.decimaux.fraction(nombres[0]), D6.decimaux.fraction(nombres[1]));
      const grand = comp === '>' ? 0 : 1;
      let colonne = null, choisi = null, zeros = false, fini = false;

      const table = el('table', { class: 'tableau-numeration tableau-comparer' });
      zone.appendChild(table);
      const groupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Le plus grand nombre' });
      const boutons = nombres.map((t, i) => {
        const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false' }, el('span', { class: 'nombre-decimal', text: t }));
        b.addEventListener('click', () => { if (!fini) { choisi = i; dessiner(); } });
        groupe.appendChild(b);
        return b;
      });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Puis choisissez le plus grand des deux nombres :' }));
      zone.appendChild(groupe);

      function dessiner() {
        const entete = el('tr', {});
        const lignes = parties.map(() => el('tr', {}));
        rangs.forEach(([, titre], i) => {
          const dec = i >= nbEnt;
          const classes = (dec ? 'col-decimale' : 'col-entiere') + (colonne === i ? ' colonne-choisie' : '') + (fini && i === bonRang ? ' colonne-juste' : '');
          const b = el('button', { type: 'button', class: `btn-rang titre-colonne rang-${titre}`, text: titre, 'aria-pressed': String(colonne === i) });
          b.disabled = fini;
          b.addEventListener('click', () => { colonne = i; dessiner(); });
          entete.appendChild(el('th', { scope: 'col', class: classes }, b));
          parties.forEach((p, j) => {
            const c = chiffre(p, i);
            lignes[j].appendChild(el('td', { class: classes + (c === null && zeros ? ' chiffre-ajoute' : ''), text: c !== null ? c : zeros ? '0' : '' }));
          });
          if (i === nbEnt - 1 && nbDec) {
            entete.appendChild(el('th', { class: 'col-virgule', 'aria-hidden': 'true' }));
            lignes.forEach(l => l.appendChild(el('td', { class: 'col-virgule', text: ',' })));
          }
        });
        table.replaceChildren(el('thead', {}, entete), el('tbody', {}, lignes));
        boutons.forEach((b, i) => { b.setAttribute('aria-checked', String(choisi === i)); b.disabled = fini; });
      }
      zone.insertBefore(el('p', { class: 'consigne-reserve', text: 'Cliquez sur le titre du premier rang, en partant de la gauche, où les deux chiffres sont différents.' }), table);
      dessiner();

      const nomRang = i => rangs[i][1];
      const conclusion = () => `Au rang des ${nomRang(bonRang)}, ${vrai(parties[grand], bonRang)} est plus grand que ${vrai(parties[1 - grand], bonRang)} : ${nombres[0]} ${comp} ${nombres[1]}.`;

      return {
        verifier() {
          if (colonne === null) return { vide: true, message: 'Cliquez d\'abord sur le titre d\'un rang.' };
          if (colonne !== bonRang) {
            if (vrai(parties[0], colonne) === vrai(parties[1], colonne)) return { ok: false, erreur: 'rang-par-rang', message: `Au rang des ${nomRang(colonne)}, les deux chiffres sont les mêmes : ce rang ne permet pas de décider.` };
            return { ok: false, erreur: 'rang-par-rang', message: 'Il y a un rang plus à gauche où les chiffres sont déjà différents. Partez de la gauche.' };
          }
          if (choisi === null) return { vide: true, message: 'Choisissez maintenant le plus grand des deux nombres.' };
          if (choisi === grand) return { ok: true };
          const longueur = parties[choisi].d.length > parties[1 - choisi].d.length;
          if (longueur) return { ok: false, erreur: 'decimale-longue', message: 'Ce nombre a plus de chiffres après la virgule, mais ce n\'est pas ce qui compte. Regardez le rang que vous avez trouvé.' };
          return { ok: false, erreur: 'comparaison', message: `Au rang des ${nomRang(bonRang)}, quel chiffre est le plus grand ?` };
        },
        aide() {
          zeros = true;
          dessiner();
          return ['J\'ai complété les cases vides avec des zéros, en gris : ils ne changent pas les nombres. Comparez les chiffres colonne par colonne, en partant de la gauche.'];
        },
        reussite() { fini = true; dessiner(); return ex.apres || [conclusion()]; },
        solution() {
          colonne = bonRang; choisi = grand; zeros = true; fini = true;
          dessiner();
          return [conclusion() + ' '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
