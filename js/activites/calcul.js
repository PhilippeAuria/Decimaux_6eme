// Activité « calcul » : une addition ou une soustraction de nombres décimaux, résultat écrit avec les étiquettes.
// La solution détaille le calcul rang par rang, avec les échanges (retenues).
// Exercice : { type: 'calcul', a: '3,45', signe: '+' ou '-', b: '1,8', consigne, apres }
'use strict';
(function (D6) {
  const NOMS = ['millièmes', 'centièmes', 'dixièmes', 'unités', 'dizaines', 'centaines'];
  const UN = ['millième', 'centième', 'dixième', 'unité', 'dizaine', 'centaine', 'millier'];

  D6.ajouterActivite('calcul', {
    erreurs: {
      'retenue': 'Oublie un échange (une retenue) dans une addition ou une soustraction',
      'alignement': 'N\'aligne pas les virgules (additionne les dixièmes avec les centièmes)'
    },

    creer(zone, ex) {
      const moins = ex.signe === '-';
      const signe = moins ? '−' : '+';
      const parts = [ex.a, ex.b].map(t => { const [e, d = ''] = t.split(','); return { e, d }; });
      const nd = Math.max(...parts.map(p => p.d.length));
      const ne = Math.max(...parts.map(p => p.e.length));
      const P = 10 ** nd;
      const entier = p => Number(p.e + p.d.padEnd(nd, '0'));      // valeur en 1/P
      const [A, B] = parts.map(entier);
      const R = moins ? A - B : A + B;
      const t = v => D6.decimaux.valeurTexte(0, v, P);
      const attendu = t(R);
      const saisie = D6.decimaux.saisie(zone, attendu, { avant: `${ex.a} ${signe} ${ex.b} = ` });

      // Chiffres alignés (de droite à gauche) : rang 0 = dernier rang décimal
      const chiffres = v => String(v).padStart(ne + nd, '0').split('').reverse().map(Number);
      const ca = chiffres(A), cb = chiffres(B);
      // Résultat sans échange : chaque colonne calculée seule
      const sansEchange = () => {
        const c = ca.map((x, i) => (moins ? Math.abs(x - cb[i]) : (x + cb[i]) % 10));
        return t(Number(c.reverse().join('')));
      };
      // Virgules non alignées : les chiffres calés à droite
      const decale = () => {
        const [x, y] = parts.map(p => Number(p.e + p.d));
        const v = moins ? x - y : x + y;
        return v < 0 ? null : t(v);
      };

      function detail() {
        const lignes = [];
        let retenue = 0;
        for (let i = 0; i < ne + nd; i++) {
          const rang = NOMS[i + (3 - nd)];
          if (i === nd && nd) lignes.push('on écrit la virgule');
          if (!moins) {
            const s = ca[i] + cb[i] + retenue;
            const plus = retenue ? ' + 1' : '';
            if (s >= 10) lignes.push(`${rang} : ${ca[i]} + ${cb[i]}${plus} = ${s}, on écrit ${s - 10} et on échange 10 ${rang} contre 1 ${UN[i + (3 - nd) + 1]} (la retenue)`);
            else if (i < nd || ca[i] + cb[i] + retenue > 0 || i === nd) lignes.push(`${rang} : ${ca[i]} + ${cb[i]}${plus} = ${s}`);
            retenue = s >= 10 ? 1 : 0;
          } else {
            const haut = ca[i] - retenue;
            if (haut < cb[i]) lignes.push(`${rang} : on ne peut pas enlever ${cb[i]} de ${haut}, on casse 1 ${UN[i + (3 - nd) + 1]} en 10 ${rang} : ${haut + 10} − ${cb[i]} = ${haut + 10 - cb[i]}`);
            else if (i < nd || ca[i] > 0 || i === nd) lignes.push(`${rang} : ${haut} − ${cb[i]} = ${haut - cb[i]}`);
            retenue = haut < cb[i] ? 1 : 0;
          }
        }
        if (retenue && !moins) lignes.push('la dernière retenue donne 1 de plus à gauche');
        return lignes;
      }

      return {
        verifier() {
          const r = saisie.verifier();
          if (r.ok || r.vide) return r;
          const e = saisie.ecrit();
          if (nd && parts.some(p => p.d.length !== nd) && e === decale()) {
            return { ok: false, erreur: 'alignement', message: `Les dixièmes s'ajoutent aux dixièmes, pas aux centièmes. Écrivez les deux nombres avec ${nd} chiffres après la virgule, puis calculez.` };
          }
          if (e === sansEchange() && e !== attendu) {
            return moins
              ? { ok: false, erreur: 'retenue', message: 'Dans une colonne, vous avez enlevé le petit chiffre du grand. Quand il n\'y a pas assez, on casse 1 du rang à gauche en 10.' }
              : { ok: false, erreur: 'retenue', message: 'Une colonne fait 10 ou plus : on n\'écrit que son dernier chiffre (13 donne 3) et on échange 10 contre 1 du rang à gauche.' };
          }
          return r;
        },
        aide() {
          const memes = parts.map(p => `${p.e},${p.d.padEnd(nd, '0')}`);
          return [`${nd && parts.some(p => p.d.length !== nd) ? `Écrivez d'abord ${memes[0]} ${signe} ${memes[1]}. ` : ''}Calculez rang par rang, en commençant par la droite, comme avec les jetons : ${moins ? 'quand il n\'y a pas assez, on casse 1 du rang à gauche en 10' : '10 d\'un rang font 1 du rang à gauche'}.`];
        },
        reussite() { saisie.bloquer(); return ex.apres || null; },
        solution() {
          saisie.solution();
          return [`${detail().join(' ; ')}. ${ex.a} ${signe} ${ex.b} = ${attendu}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
