// Activité « calcul » : une addition ou une soustraction de nombres décimaux, résultat écrit avec les étiquettes.
// La solution détaille le calcul rang par rang, avec les échanges (retenues).
// Exercice : { type: 'calcul', a: '3,45', signe: '+' ou '-', b: '1,8', consigne, apres }
// Avec signe: '×' et b entier ('3') : un décimal multiplié par un entier, en dixièmes ou centièmes (unite : « € »...).
// D6.calculs.analyse(a, signe, b) sert aussi à l'activité « poser » (opération posée en colonnes).
'use strict';
(function (D6) {
  const NOMS = ['millièmes', 'centièmes', 'dixièmes', 'unités', 'dizaines', 'centaines'];
  const UN = ['millième', 'centième', 'dixième', 'unité', 'dizaine', 'centaine', 'millier'];

  // Tout ce qu'il faut savoir sur a + b ou a − b, calculé sans virgule (en 1/P)
  function analyse(a, signeOp, b) {
    const moins = signeOp === '-';
    const signe = moins ? '−' : '+';
    const parts = [a, b].map(t => { const [e, d = ''] = t.split(','); return { e, d }; });
    const nd = Math.max(...parts.map(p => p.d.length));
    const ne = Math.max(...parts.map(p => p.e.length));
    const P = 10 ** nd;
    const entier = p => Number(p.e + p.d.padEnd(nd, '0'));      // valeur en 1/P
    const [A, B] = parts.map(entier);
    const R = moins ? A - B : A + B;
    const t = v => D6.decimaux.valeurTexte(0, v, P);
    // Chiffres alignés (de droite à gauche) : rang 0 = dernier rang décimal
    const chiffres = v => String(v).padStart(ne + nd, '0').split('').reverse().map(Number);
    const ca = chiffres(A), cb = chiffres(B);
    // Résultat sans échange : chaque colonne calculée seule
    const sansEchange = () => {
      const c = ca.map((x, i) => (moins ? Math.abs(x - cb[i]) : (x + cb[i]) % 10));
      return Number(c.reverse().join(''));
    };
    // Virgules non alignées : les chiffres calés à droite
    const decale = () => {
      const [x, y] = parts.map(p => Number(p.e + p.d));
      const v = moins ? x - y : x + y;
      return v < 0 ? null : t(v);
    };
    // Retenues : retenues[i] = 1 si la colonne i reçoit une retenue (addition) ou doit en rendre une (soustraction)
    const retenues = [0];
    for (let i = 0; i < ne + nd; i++) {
      const r = retenues[i];
      retenues.push(moins ? (ca[i] - r < cb[i] ? 1 : 0) : (ca[i] + cb[i] + r >= 10 ? 1 : 0));
    }

    function detail() {
      const lignes = [];
      for (let i = 0; i < ne + nd; i++) {
        const rang = NOMS[i + (3 - nd)], au = UN[i + (3 - nd) + 1];
        const retenue = retenues[i];
        if (i === nd && nd) lignes.push('on écrit la virgule');
        if (!moins) {
          const s = ca[i] + cb[i] + retenue;
          const plus = retenue ? ' + 1' : '';
          if (s >= 10) lignes.push(`${rang} : ${ca[i]} + ${cb[i]}${plus} = ${s}, on écrit ${s - 10} et on échange 10 ${rang} contre 1 ${au} (la retenue)`);
          else if (i <= nd || s > 0) lignes.push(`${rang} : ${ca[i]} + ${cb[i]}${plus} = ${s}`);
        } else {
          const haut = ca[i] - retenue;
          const casse = retenue ? `il reste ${haut} (on en a cassé 1), ` : '';
          if (haut < cb[i]) lignes.push(`${rang} : ${casse}on ne peut pas enlever ${cb[i]} de ${haut}, on casse 1 ${au} en 10 ${rang} : ${haut + 10} − ${cb[i]} = ${haut + 10 - cb[i]}`);
          else if (i <= nd || ca[i] > 0) lignes.push(`${rang} : ${casse}${haut} − ${cb[i]} = ${haut - cb[i]}`);
        }
      }
      if (retenues[ne + nd] && !moins) lignes.push('la dernière retenue donne 1 de plus à gauche');
      return lignes;
    }

    return { moins, signe, parts, nd, ne, P, A, B, R, t, attendu: t(R), ca, cb, sansEchange, decale, retenues, detail };
  }

  const MESSAGE_RETENUE = {
    plus: 'Une colonne fait 10 ou plus : on n\'écrit que son dernier chiffre (13 donne 3) et on échange 10 contre 1 du rang à gauche.',
    moins: 'Dans une colonne, vous avez enlevé le petit chiffre du grand. Quand il n\'y a pas assez, on casse 1 du rang à gauche en 10.'
  };
  D6.calculs = { analyse, MESSAGE_RETENUE };

  const NOM_DEN = { 1: 'unités', 10: 'dixièmes', 100: 'centièmes', 1000: 'millièmes' };

  // Un décimal multiplié par un entier : 2,35 × 3, c'est 235 centièmes × 3 = 705 centièmes
  function produit(zone, ex) {
    const [num, den] = D6.decimaux.fraction(ex.a);
    const n = Number(ex.b), prod = num * n;
    const attendu = D6.decimaux.valeurTexte(0, prod, den);
    const saisie = D6.decimaux.saisie(zone, attendu, { avant: `${ex.a} × ${ex.b} = `, apres: ex.unite ? ` ${ex.unite}` : '' });
    const enParts = `${ex.a} = ${num} ${NOM_DEN[den]}. ${num} × ${n} = ${prod}, donc ${ex.a} × ${n} = ${prod} ${NOM_DEN[den]} = ${attendu}${ex.unite ? ` ${ex.unite}` : ''}.`;
    return {
      verifier() {
        const r = saisie.verifier();
        if (r.ok || r.vide) return r;
        return { ok: false, erreur: 'produit-decimal', message: `Pensez en ${NOM_DEN[den]} : ${ex.a}, c'est ${num} ${NOM_DEN[den]}. Combien font ${num} ${NOM_DEN[den]} × ${n} ?` };
      },
      aide() { return [`Écrivez ${ex.a} en ${NOM_DEN[den]}, multipliez par ${n}, puis revenez à l'écriture à virgule : 10 dixièmes font 1 unité, 10 centièmes font 1 dixième.`]; },
      reussite() { saisie.bloquer(); return ex.apres || null; },
      solution() { saisie.solution(); return [enParts + ' '].concat(ex.apres || []); }
    };
  }

  D6.ajouterActivite('calcul', {
    erreurs: {
      'retenue': 'Oublie un échange (une retenue) dans une addition ou une soustraction',
      'alignement': 'N\'aligne pas les virgules (additionne les dixièmes avec les centièmes)',
      'produit-decimal': 'Se trompe en multipliant un nombre décimal par un nombre entier (rang des chiffres, virgule)'
    },

    creer(zone, ex) {
      if (ex.signe === '×') return produit(zone, ex);
      const c = analyse(ex.a, ex.signe, ex.b);
      const saisie = D6.decimaux.saisie(zone, c.attendu, { avant: `${ex.a} ${c.signe} ${ex.b} = ` });

      return {
        verifier() {
          const r = saisie.verifier();
          if (r.ok || r.vide) return r;
          const e = saisie.ecrit();
          if (c.nd && c.parts.some(p => p.d.length !== c.nd) && e === c.decale()) {
            return { ok: false, erreur: 'alignement', message: `Les dixièmes s'ajoutent aux dixièmes, pas aux centièmes. Écrivez les deux nombres avec ${c.nd} chiffres après la virgule, puis calculez.` };
          }
          if (e === c.t(c.sansEchange()) && e !== c.attendu) {
            return { ok: false, erreur: 'retenue', message: c.moins ? MESSAGE_RETENUE.moins : MESSAGE_RETENUE.plus };
          }
          return r;
        },
        aide() {
          const memes = c.parts.map(p => `${p.e},${p.d.padEnd(c.nd, '0')}`);
          return [`${c.nd && c.parts.some(p => p.d.length !== c.nd) ? `Écrivez d'abord ${memes[0]} ${c.signe} ${memes[1]}. ` : ''}Calculez rang par rang, en commençant par la droite, comme avec les jetons : ${c.moins ? 'quand il n\'y a pas assez, on casse 1 du rang à gauche en 10' : '10 d\'un rang font 1 du rang à gauche'}.`];
        },
        reussite() { saisie.bloquer(); return ex.apres || null; },
        solution() {
          saisie.solution();
          return [`${c.detail().join(' ; ')}. ${ex.a} ${c.signe} ${ex.b} = ${c.attendu}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
