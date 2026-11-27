// Activité « estimer » : trouver un ordre de grandeur d'une somme, d'une différence ou d'un produit de décimaux,
// puis s'en servir pour reconnaître le bon résultat parmi des nombres qui ne diffèrent que par la virgule.
// Étapes (chacune avec ses propres étiquettes) : a ≈ ?, b ≈ ?, a op b ≈ ?, puis le résultat exact.
// Exercice : { type: 'estimer', a: '4,8', signe: '+', '-' ou '×', b: '3,1', consigne, apres }
//   Chaque nombre est arrondi à l'unité la plus proche (éviter un chiffre des dixièmes égal à 5) ; pour '-', a > b ;
//   pour '×', au plus 3 chiffres après la virgule en tout.
'use strict';
(function (D6) {
  const { el, melanger } = D6.outils;
  const SIGNE = { '+': '+', '-': '−', '×': '×' };

  // num / 10^p écrit avec une virgule, sans zéro inutile à la fin
  function texte(num, p) {
    if (p <= 0) return String(num * 10 ** -p);
    let s = D6.decimaux.decimal(num, 10 ** p);
    if (s.includes(',')) s = s.replace(/0+$/, '').replace(/,$/, '');
    return s;
  }
  const puissance = den => String(den).length - 1;
  const calculer = (x, s, y) => (s === '+' ? x + y : s === '-' ? x - y : x * y);

  // Le résultat exact, sous la forme num / 10^p
  function exact(a, s, b) {
    const [na, da] = D6.decimaux.fraction(a), [nb, db] = D6.decimaux.fraction(b);
    if (s === '×') return { num: na * nb, p: puissance(da) + puissance(db) };
    const D = Math.max(da, db);
    return { num: calculer(na * (D / da), s, nb * (D / db)), p: puissance(D) };
  }

  D6.ajouterActivite('estimer', {
    erreurs: {
      'estimation': 'Ne se sert pas d\'un ordre de grandeur pour contrôler un résultat'
    },

    creer(zone, ex) {
      const s = SIGNE[ex.signe];
      const [na, da] = D6.decimaux.fraction(ex.a), [nb, db] = D6.decimaux.fraction(ex.b);
      const ra = Math.round(na / da), rb = Math.round(nb / db);
      const est = calculer(ra, ex.signe, rb);
      const r = exact(ex.a, ex.signe, ex.b);
      const juste = texte(r.num, r.p);

      const etapes = [];
      function etape(morceaux, attendu, cas) {
        const trou = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'Nombre à placer' });
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, morceaux(trou)));
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserve);
        const uniques = cas.filter((c, i) => cas.findIndex(d => d.valeur === c.valeur) === i);
        const place = D6.placement({ reserve, emplacements: [trou], infini: true, etiquettes: melanger(uniques).map(c => ({ valeur: c.valeur, contenu: () => c.valeur })) });
        etapes.push({ trou, place, attendu, cas: uniques });
      }

      // Arrondir un nombre : l'entier juste en dessous, juste au-dessus, et le nombre sans sa virgule
      function arrondis(t, n, d, rond) {
        const bas = Math.floor(n / d), haut = Math.ceil(n / d), sansVirgule = String(n);
        return [{ valeur: String(rond) }].concat(
          [bas, haut].filter(v => v !== rond).map(v => ({ valeur: String(v), erreur: 'arrondi', message: `${t} est plus proche de ${rond} que de ${v}. Regardez le chiffre des dixièmes.` })),
          sansVirgule !== String(rond) && t.includes(',') ? [{ valeur: sansVirgule, erreur: 'arrondi', message: `${sansVirgule} est bien plus grand que ${t} : n'oubliez pas la virgule.` }] : []
        );
      }
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Arrondissez chaque nombre à l\'unité la plus proche :' }));
      etape(trou => [`${ex.a} ≈ `, trou], String(ra), arrondis(ex.a, na, da, ra));
      etape(trou => [`${ex.b} ≈ `, trou], String(rb), arrondis(ex.b, nb, db, rb));

      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Calculez de tête avec les nombres arrondis :' }));
      const autre = ex.signe === '×' ? ra + rb : ra * rb;
      etape(trou => [`${ex.a} ${s} ${ex.b} ≈ `, trou], String(est), [
        { valeur: String(est) },
        { valeur: String(autre), erreur: 'estimation', message: `Calculez ${ex.signe === '×' ? 'le produit' : ex.signe === '+' ? 'la somme' : 'la différence'} des nombres arrondis.` },
        { valeur: String(est * 10), erreur: 'estimation', message: `C'est dix fois trop. Calculez de tête avec les nombres arrondis.` }
      ].filter(c => Number(c.valeur) >= 0));

      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Sans poser le calcul, retrouvez le résultat exact :' }));
      const pourquoi = v => `${v} n'est pas proche de votre estimation. Lequel de ces nombres est proche de l'estimation ?`;
      etape(trou => [`${ex.a} ${s} ${ex.b} = `, trou], juste, [
        { valeur: juste },
        { valeur: texte(r.num, r.p - 1), erreur: 'estimation', message: pourquoi(texte(r.num, r.p - 1)) },
        { valeur: texte(r.num, r.p + 1), erreur: 'estimation', message: pourquoi(texte(r.num, r.p + 1)) }
      ]);

      return {
        verifier() {
          if (etapes.some(e => e.place.valeur(e.trou) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
          for (const e of etapes) {
            const v = e.place.valeur(e.trou);
            if (v === e.attendu) continue;
            const c = e.cas.find(x => x.valeur === v);
            return { ok: false, erreur: c.erreur, message: c.message };
          }
          return { ok: true };
        },
        aide() {
          return ['Pour arrondir à l\'unité, regardez le chiffre des dixièmes : de 0 à 4, on garde l\'unité ; de 6 à 9, on passe à l\'unité suivante. Ensuite le calcul se fait de tête, avec des nombres entiers.'];
        },
        reussite() { etapes.forEach(e => e.place.bloquer()); return ex.apres || null; },
        solution() {
          etapes.forEach(e => { e.place.poser(e.trou, e.attendu); e.place.bloquer(); });
          return [`${ex.a} ≈ ${ra} et ${ex.b} ≈ ${rb}, donc ${ex.a} ${s} ${ex.b} ≈ ${ra} ${s} ${rb} = ${est}. Parmi les nombres proposés, seul ${juste} est proche de ${est}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
