// Module 5 : fabrication des exercices « barres » (modèle en barres), partagée par les séances du module.
// Les nombres sont des entiers en dixièmes (den 10), en centièmes (den 100) ou en centimes (euros).
//   partieTout   : une barre coupée en 2 ou 3 parties, le total sous l'accolade
//   comparaison  : deux barres l'une sous l'autre (la petite, puis la grande avec l'écart)
//   partsEgales  : n parts égales, le total sous l'accolade (le nombre se place dans la première part)
//   foisPlus     : « n fois plus », la petite barre et la grande faite de n petites barres
//   resteApres, achatsMixtes, ensemble : problèmes à deux étapes (calculs: [étape 1, étape 2])
'use strict';
(function (D6) {
  // Un nombre en euros a deux chiffres après la virgule, sauf un nombre entier d'euros
  function ecrire(k, den, euros) {
    if (euros) return k % 100 === 0 ? String(k / 100) : D6.decimaux.decimal(k, 100);
    return D6.decimaux.valeurTexte(0, k, den);
  }
  const option = (texte, juste, message, erreur) => (juste ? { texte, juste: true } : { texte, message, erreur });

  // parts : les longueurs des parties (ou a et b) ; inconnu : 't' (le total), un numéro de partie, ou 'a' / 'b'
  // piege : l'énoncé contient un mot qui pousse vers la mauvaise opération
  function partieTout(o) {
    const parts = o.parts || [o.a, o.b];
    const inconnu = o.inconnu === 'a' ? 0 : o.inconnu === 'b' ? 1 : o.inconnu;
    const den = o.den || 10, e = k => ecrire(k, den, o.euros);
    const t = parts.reduce((s, p) => s + p, 0);
    const cles = parts.map((_, i) => 'p' + i);
    const valeurs = { t: e(t) };
    parts.forEach((p, i) => { valeurs[cles[i]] = e(p); });
    valeurs[inconnu === 't' ? 't' : cles[inconnu]] = '?';
    const connues = parts.filter((_, i) => i !== inconnu).map(e);
    let options;
    if (inconnu === 't') {
      options = [option(parts.map(e).join(' + '), true)];
      if (parts.length > 2) options.push(option(parts.slice(0, -1).map(e).join(' + '), false, 'Il faut réunir toutes les parties.'));
      else options.push(option(`${e(Math.max(...parts))} − ${e(Math.min(...parts))}`, false, 'On cherche le tout, la barre entière : on réunit les parties.'));
    } else {
      options = [option(`${e(t)} − ${connues.join(' − ')}`, true), option(`${e(t)} + ${connues.join(' + ')}`, false, `On cherche une partie : elle est plus petite que le tout, ${e(t)}. On enlève les parties connues.`)];
      if (connues.length > 1) options.push(option(`${e(t)} − ${connues[0]} + ${connues[1]}`, false, 'Il faut enlever toutes les parties connues, pas seulement la première.'));
    }
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [{ nom: o.nom || '', segments: parts.map((p, i) => ({ v: p, cle: cles[i] })) }],
      accolades: [{ ligne: 0, de: 0, a: parts.length - 1, cle: 't' }],
      valeurs, echangeables: [cles], intrus: o.intrus, explication: o.explication, apres: o.apres,
      calcul: { options, resultat: e(inconnu === 't' ? t : parts[inconnu]), unite: o.unite || '' }
    };
  }

  // x : la petite valeur, d : l'écart ; inconnu : 'g' (la grande), 'x' (la petite) ou 'd' (l'écart)
  function comparaison(o) {
    const { x, d, inconnu } = o;
    const g = x + d, e = k => ecrire(k, o.den || 10, o.euros);
    const valeurs = { x: e(x), d: e(d), g: e(g) };
    valeurs[inconnu] = '?';
    const piege = o.piege ? 'mot-inducteur' : undefined;
    const options = {
      g: [option(`${e(x)} + ${e(d)}`, true), option(`${e(Math.max(x, d))} − ${e(Math.min(x, d))}`, false, `${o.piege ? 'Ne vous fiez pas au mot « moins » : regardez le schéma. ' : ''}La grande barre, c'est la petite et encore ${e(d)} : on ajoute.`, piege)],
      x: [option(`${e(g)} − ${e(d)}`, true), option(`${e(g)} + ${e(d)}`, false, `${o.piege ? 'Ne vous fiez pas au mot « plus » : regardez le schéma. ' : ''}On cherche la petite barre : c'est la grande sans l'écart. On enlève.`, piege)],
      d: [option(`${e(g)} − ${e(x)}`, true), option(`${e(g)} + ${e(x)}`, false, 'On cherche l\'écart, le morceau qui dépasse : on enlève la petite barre de la grande.')]
    }[inconnu];
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [{ nom: o.petit, segments: [{ v: x, cle: 'x' }] }, { nom: o.grand, segments: [{ v: x }, { v: d, cle: 'd' }] }],
      accolades: [{ ligne: 1, de: 0, a: 1, cle: 'g' }],
      valeurs, intrus: o.intrus, explication: o.explication, apres: o.apres,
      calcul: { options, resultat: e({ g, x, d }[inconnu]), unite: o.unite || '' }
    };
  }

  function partsEgales(o) {
    const { p, n } = o;
    const den = o.den || 100, euros = o.euros !== false, e = k => ecrire(k, den, euros);
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [{ nom: o.nom || '', segments: Array.from({ length: n }, (_, i) => (i ? { v: p, plein: true } : { v: p, cle: 'p' })) }],
      accolades: [{ ligne: 0, de: 0, a: n - 1, cle: 't' }],
      valeurs: { p: e(p), t: '?' }, intrus: [String(n)], explication: o.explication, apres: o.apres,
      calcul: { options: [option(`${e(p)} × ${n}`, true), option(`${e(p)} + ${n}`, false, `Il y a ${n} parts égales de ${e(p)} : on prend ${n} fois ${e(p)}.`)], resultat: e(p * n), unite: o.unite === undefined ? '€' : o.unite }
    };
  }

  // « n fois plus » : la petite barre x, la grande faite de n barres comme la petite
  function foisPlus(o) {
    const { x, n } = o, e = k => ecrire(k, o.den || 100, o.euros);
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [{ nom: o.petit, segments: [{ v: x, cle: 'x' }] }, { nom: o.grand, segments: Array.from({ length: n }, () => ({ v: x, plein: true })) }],
      accolades: [{ ligne: 1, de: 0, a: n - 1, cle: 'g' }],
      valeurs: { x: e(x), g: '?' }, intrus: [String(n)], explication: o.explication, apres: o.apres,
      calcul: { options: [option(`${e(x)} × ${n}`, true), option(`${e(x)} + ${n}`, false, `« ${n} fois plus » : la grande barre est faite de ${n} barres comme la petite. On multiplie.`)], resultat: e(x * n), unite: o.unite || '' }
    };
  }

  // Deux étapes : n objets à p, payés avec T ; on cherche ce qui reste (r)
  function resteApres(o) {
    const { p, n, T } = o, e = k => ecrire(k, o.den || 100, o.euros !== false), r = T - p * n, c = p * n;
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [{ nom: o.nom || '', segments: Array.from({ length: n }, (_, i) => (i ? { v: p, plein: true } : { v: p, cle: 'p' })).concat([{ v: r, cle: 'r' }]) }],
      accolades: [{ ligne: 0, de: 0, a: n - 1, cle: 'c' }, { ligne: 0, de: 0, a: n, cle: 't' }],
      valeurs: { p: e(p), c: '?', r: '?', t: e(T) }, intrus: [String(n)], explication: o.explication, apres: o.apres,
      calculs: [
        { question: `Étape 1 : ${o.etape1}`, resultat: e(c), unite: o.unite || '€', options: [
          option(`${e(p)} × ${n}`, true),
          option(`${e(p)} + ${n}`, false, `Il y a ${n} parts égales de ${e(p)} : on multiplie.`),
          option(`${e(T)} − ${e(p)}`, false, `Il manque une étape : il n'y a pas un seul objet à ${e(p)}, mais ${n}. Cherchez d'abord ce qu'ils coûtent ensemble.`, 'etape-oubliee')] },
        { question: `Étape 2 : ${o.etape2}`, resultat: e(r), unite: o.unite || '€', options: [
          option(`${e(T)} − ${e(c)}`, true),
          option(`${e(T)} + ${e(c)}`, false, `Ce qui reste est une partie de ${e(T)} : on enlève.`)] }
      ]
    };
  }

  // Deux étapes : n objets à p et un objet à q ; on cherche le total
  function achatsMixtes(o) {
    const { p, n, q } = o, e = k => ecrire(k, o.den || 100, o.euros !== false), c = p * n;
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [{ nom: o.nom || '', segments: Array.from({ length: n }, (_, i) => (i ? { v: p, plein: true } : { v: p, cle: 'p' })).concat([{ v: q, cle: 'q' }]) }],
      accolades: [{ ligne: 0, de: 0, a: n - 1, cle: 'c' }, { ligne: 0, de: 0, a: n, cle: 't' }],
      valeurs: { p: e(p), q: e(q), c: '?', t: '?' }, intrus: [String(n)], explication: o.explication, apres: o.apres,
      calculs: [
        { question: `Étape 1 : ${o.etape1}`, resultat: e(c), unite: o.unite || '€', options: [
          option(`${e(p)} × ${n}`, true),
          option(`${e(p)} + ${n}`, false, `Il y a ${n} parts égales de ${e(p)} : on multiplie.`),
          option(`${e(p)} + ${e(q)}`, false, `Il manque une étape : il n'y a pas un seul objet à ${e(p)}, mais ${n}.`, 'etape-oubliee')] },
        { question: 'Étape 2 : combien faut-il payer en tout ?', resultat: e(c + q), unite: o.unite || '€', options: [
          option(`${e(c)} + ${e(q)}`, true),
          option(`${e(c)} − ${e(q)}`, false, 'On cherche le total : on réunit les deux parties.')] }
      ]
    };
  }

  // Deux étapes : le petit x, le grand a d de plus ; on cherche ce qu'ils ont ensemble
  function ensemble(o) {
    const { x, d } = o, e = k => ecrire(k, o.den || 100, o.euros), g = x + d;
    return {
      type: 'barres', consigne: o.consigne,
      lignes: [
        { nom: o.petit, segments: [{ v: x, cle: 'x' }] },
        { nom: o.grand, segments: [{ v: x }, { v: d, cle: 'd' }] },
        { nom: 'ensemble', segments: [{ v: x, plein: true }, { v: x, plein: true }, { v: d, plein: true }] }
      ],
      accolades: [{ ligne: 1, de: 0, a: 1, cle: 'g' }, { ligne: 2, de: 0, a: 2, cle: 't' }],
      valeurs: { x: e(x), d: e(d), g: '?', t: '?' }, explication: o.explication, apres: o.apres,
      calculs: [
        { question: `Étape 1 : ${o.etape1}`, resultat: e(g), unite: o.unite || '', options: [
          option(`${e(x)} + ${e(d)}`, true),
          option(`${e(Math.max(x, d))} − ${e(Math.min(x, d))}`, false, `« De plus » : la barre ${de(o.grand)} est celle ${de(o.petit)} et encore ${e(d)}.`)] },
        { question: 'Étape 2 : combien en tout, ensemble ?', resultat: e(x + g), unite: o.unite || '', options: [
          option(`${e(x)} + ${e(g)}`, true),
          option(`${e(x)} + ${e(d)} + ${e(x)} + ${e(d)}`, false, `Regardez la barre « ensemble » : elle contient deux fois ${e(x)}, mais une seule fois ${e(d)}.`, 'modele-barres'),
          option(`${e(g)} − ${e(x)}`, false, "On cherche ce qu'ils ont ensemble : on réunit.")] }
      ]
    };
  }

  // Le même exercice, sans le calcul (seulement le schéma)
  function sansCalcul(ex) {
    return Object.assign({}, ex, { calcul: undefined, calculs: undefined, consigne: [ex.consigne[0].replace(' Placez les nombres sur le schéma, puis calculez.', ' Placez les nombres sur le schéma.')].concat(ex.consigne.slice(1)) });
  }

  const PRENOMS = ['Lina', 'Hugo', 'Inès', 'Malik', 'Jade', 'Rayan', 'Emma', 'Nathan'];
  const ELLES = ['Lina', 'Inès', 'Jade', 'Emma'];
  const il = p => (ELLES.includes(p) ? 'elle' : 'il');
  const Il = p => (ELLES.includes(p) ? 'Elle' : 'Il');
  const de = p => (/^[AEIOUÉ]/.test(p) ? `d'${p}` : `de ${p}`);
  const que = p => (/^[AEIOUÉ]/.test(p) ? `qu'${p}` : `que ${p}`);
  function sansDix(min, max) { let v; do { v = D6.outils.hasard(min, max); } while (v % 10 === 0); return v; }

  D6.modelesBarres = { ecrire, partieTout, comparaison, partsEgales, foisPlus, resteApres, achatsMixtes, ensemble, sansCalcul, PRENOMS, il, Il, de, que, sansDix };
})(window.D6);
