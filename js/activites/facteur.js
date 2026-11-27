// Activité « facteur » : une égalité a × 10 (100 ou 1 000) = r, avec un trou à compléter par une étiquette.
// Exercice : { type: 'facteur', a: '2,45', facteur: 100, trou: 'resultat', 'facteur' ou 'nombre', unite, consigne, apres }
//   unite : texte écrit après le résultat (« € », « g »...).
// Les étiquettes proposées correspondent aux erreurs habituelles : un zéro écrit à la fin, un décalage d'un rang de trop
// ou de pas assez.
'use strict';
(function (D6) {
  const { el, melanger } = D6.outils;
  const RANGS = { 5: 'centaines de milliers', 4: 'dizaines de milliers', 3: 'milliers', 2: 'centaines', 1: 'dizaines', 0: 'unités', '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes' };
  const ECRIT = { 10: '10', 100: '100', 1000: '1 000' };
  const RANG_DE = { 10: 1, 100: 2, 1000: 3 };
  const deRangs = k => (k === 1 ? "d'un rang" : `de ${k} rangs`);

  // Nombres en millièmes (entiers), pour calculer sans erreur d'arrondi
  const mil = t => { const [n, d] = D6.decimaux.fraction(t); return n * (1000 / d); };
  const texte = v => (Number.isInteger(v) && v >= 0 ? D6.decimaux.valeurTexte(0, v, 1000) : null);
  // Le zéro écrit à la fin : 2,45 × 100 donne « 2,4500 »
  const avecZeros = (a, f) => a + '0'.repeat(RANG_DE[f]);

  // Rang du premier chiffre (le plus à gauche, non nul) d'un nombre écrit
  function premierRang(t) {
    const [e, d = ''] = t.split(',');
    if (Number(e) > 0) return { chiffre: String(Number(e))[0], rang: String(Number(e)).length - 1 };
    const i = [...d].findIndex(c => c !== '0');
    return { chiffre: d[i], rang: -(i + 1) };
  }

  D6.ajouterActivite('facteur', {
    erreurs: {
      'decalage': 'Ne décale pas les chiffres du bon nombre de rangs (× 10, × 100, × 1 000)',
      'multiplier-zero': 'Croit que multiplier un décimal par 10 revient à écrire un zéro à la fin'
    },

    creer(zone, ex) {
      const f = ex.facteur, k = RANG_DE[f];
      const r = texte(mil(ex.a) * f);
      const trou = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'Nombre à trouver' });
      const unite = ex.unite ? ` ${ex.unite}` : '';
      const morceaux = {
        nombre: [trou, ` × ${ECRIT[f]} = ${r}${unite}`],
        facteur: [`${ex.a} × `, trou, ` = ${r}${unite}`],
        resultat: [`${ex.a} × ${ECRIT[f]} = `, trou, unite]
      }[ex.trou || 'resultat'];
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, morceaux));

      // Les étiquettes : la bonne réponse et les erreurs habituelles, chacune avec son diagnostic
      const cas = [];
      const ajouter = (valeur, erreur, message) => { if (valeur && !cas.some(c => c.valeur === valeur)) cas.push({ valeur, erreur, message }); };
      let attendu;
      if (ex.trou === 'facteur') {
        attendu = ECRIT[f];
        [10, 100, 1000].forEach(g => ajouter(ECRIT[g], 'decalage', `Avec × ${ECRIT[g]}, les chiffres avancent ${deRangs(RANG_DE[g])} vers la gauche. Regardez de combien de rangs le chiffre ${premierRang(ex.a).chiffre} a avancé.`));
      } else if (ex.trou === 'nombre') {
        attendu = ex.a;
        ajouter(ex.a);
        ajouter(r, 'decalage', `${r} × ${ECRIT[f]} n'est pas égal à ${r}.`);
        ajouter(texte(mil(ex.a) * 10), 'decalage', `Essayez : multipliez ce nombre par ${ECRIT[f]}, obtenez-vous ${r} ?`);
        ajouter(texte(mil(ex.a) / 10), 'decalage', `Essayez : multipliez ce nombre par ${ECRIT[f]}, obtenez-vous ${r} ?`);
        ajouter(r, 'decalage', `${r} × ${ECRIT[f]} n'est pas égal à ${r}.`);
      } else {
        attendu = r;
        ajouter(r);
        if (ex.a.includes(',')) ajouter(avecZeros(ex.a, f), 'multiplier-zero', `${avecZeros(ex.a, f)}, c'est encore ${ex.a} : les zéros à la fin de la partie décimale ne changent pas le nombre. Ce sont les chiffres qui doivent changer de rang.`);
        ajouter(texte(mil(ex.a) * f / 10), 'decalage', `Multiplier par ${ECRIT[f]}, c'est décaler les chiffres ${deRangs(k)} vers la gauche. Ici, il en manque un.`);
        ajouter(texte(mil(ex.a) * f * 10), 'decalage', `Multiplier par ${ECRIT[f]}, c'est décaler les chiffres ${deRangs(k)} vers la gauche. Ici, il y en a un de trop.`);
      }
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: [trou], infini: true, etiquettes: melanger(cas).map(c => ({ valeur: c.valeur, contenu: () => c.valeur })) });

      const p = premierRang(ex.a);
      const explication = () => `× ${ECRIT[f]} : chaque chiffre avance ${deRangs(k)} vers la gauche. Le chiffre ${p.chiffre} des ${RANGS[p.rang]} devient le chiffre des ${RANGS[p.rang + k]}. ${ex.a} × ${ECRIT[f]} = ${r}${unite}.`;

      return {
        verifier() {
          const v = place.valeur(trou);
          if (v === null) return { vide: true, message: 'Placez une étiquette dans la case.' };
          if (v === attendu) return { ok: true };
          const c = cas.find(x => x.valeur === v);
          return { ok: false, erreur: c.erreur, message: c.message };
        },
        aide() {
          if (ex.trou === 'nombre') return [`On cherche un nombre qui, multiplié par ${ECRIT[f]}, donne ${r}. Ses chiffres sont ceux de ${r}, mais ${deRangs(k)} plus à droite. Vous pouvez aussi essayer chaque étiquette.`];
          return [`Multiplier par 10, c'est décaler chaque chiffre d'un rang vers la gauche : les unités deviennent des dizaines, les dixièmes des unités. Par 100, on décale de 2 rangs ; par 1 000, de 3 rangs. Le chiffre ${p.chiffre} est au rang des ${RANGS[p.rang]}.`];
        },
        reussite() { place.bloquer(); return ex.apres || null; },
        solution() {
          place.poser(trou, attendu);
          place.bloquer();
          return [explication() + ' '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
