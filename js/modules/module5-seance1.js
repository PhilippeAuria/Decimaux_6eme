// Module 5, séance 1 : le modèle en barres. Représenter un problème par des barres (partie-tout, comparaison,
// parts égales), y placer les nombres de l'énoncé et le « ? », puis choisir le calcul.
// Ce fichier est chargé après module5-problemes.js : il remplace la séance annoncée m5s1.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const PRENOMS = ['Lina', 'Hugo', 'Inès', 'Malik', 'Jade', 'Rayan', 'Emma', 'Nathan'];
  const ELLES = ['Lina', 'Inès', 'Jade', 'Emma'];
  const il = p => (ELLES.includes(p) ? 'elle' : 'il');
  const de = p => (/^[AEIOUÉ]/.test(p) ? `d'${p}` : `de ${p}`);
  const sansDix = (min, max) => { let v; do { v = hasard(min, max); } while (v % 10 === 0); return v; };

  // Écriture d'un nombre : en euros (centimes) avec deux chiffres après la virgule, sauf pour un nombre entier d'euros
  function ecrire(k, den, euros) {
    if (euros) return k % 100 === 0 ? String(k / 100) : D6.decimaux.decimal(k, 100);
    return D6.decimaux.valeurTexte(0, k, den);
  }

  // Partie-tout : une barre coupée en deux parties a et b, le tout t sous l'accolade. inconnu : 'a', 'b' ou 't'.
  function partieTout({ a, b, den = 10, euros = false, unite = '', inconnu, nom = '', consigne, explication, apres }) {
    const t = a + b, e = k => ecrire(k, den, euros);
    const valeurs = { a: e(a), b: e(b), t: e(t) };
    valeurs[inconnu] = '?';
    const connue = inconnu === 'a' ? b : a;
    const options = inconnu === 't'
      ? [{ texte: `${e(a)} + ${e(b)}`, juste: true }, { texte: `${e(Math.max(a, b))} − ${e(Math.min(a, b))}`, message: 'On cherche le tout, la barre entière : on réunit les deux parties.' }]
      : [{ texte: `${e(t)} − ${e(connue)}`, juste: true }, { texte: `${e(t)} + ${e(connue)}`, message: `On cherche une partie : elle est plus petite que le tout, ${e(t)}. On enlève la partie connue.` }];
    return {
      type: 'barres', consigne,
      lignes: [{ nom, segments: [{ v: a, cle: 'a' }, { v: b, cle: 'b' }] }],
      accolades: [{ ligne: 0, de: 0, a: 1, cle: 't' }],
      valeurs, echangeables: [['a', 'b']], explication, apres,
      calcul: { options, resultat: e(inconnu === 't' ? t : inconnu === 'a' ? a : b), unite }
    };
  }

  // Comparaison : la petite barre x, la grande barre = x (en pointillés) + l'écart d ; la grande valeur g sous l'accolade.
  // inconnu : 'g' (« ... de plus ») ou 'd' (« combien de plus ? »)
  function comparaison({ x, d, den = 10, euros = false, unite = '', inconnu, petit, grand, consigne, explication, apres }) {
    const g = x + d, e = k => ecrire(k, den, euros);
    const valeurs = { x: e(x), d: e(d), g: e(g) };
    valeurs[inconnu] = '?';
    const options = inconnu === 'g'
      ? [{ texte: `${e(x)} + ${e(d)}`, juste: true }, { texte: `${e(Math.max(x, d))} − ${e(Math.min(x, d))}`, message: `La grande barre, c'est la petite barre et encore ${e(d)} : on ajoute.` }]
      : [{ texte: `${e(g)} − ${e(x)}`, juste: true }, { texte: `${e(g)} + ${e(x)}`, message: 'On cherche l\'écart, le morceau qui dépasse : on enlève la petite barre de la grande.' }];
    return {
      type: 'barres', consigne,
      lignes: [{ nom: petit, segments: [{ v: x, cle: 'x' }] }, { nom: grand, segments: [{ v: x }, { v: d, cle: 'd' }] }],
      accolades: [{ ligne: 1, de: 0, a: 1, cle: 'g' }],
      valeurs, explication, apres,
      calcul: { options, resultat: e(inconnu === 'g' ? g : d), unite }
    };
  }

  // Parts égales : n parts de p, le total sous l'accolade
  function partsEgales({ p, n, den = 100, euros = true, unite = '€', nom = '', consigne, explication, apres }) {
    const e = k => ecrire(k, den, euros);
    return {
      type: 'barres', consigne,
      lignes: [{ nom, segments: Array.from({ length: n }, () => ({ v: p, cle: 'p' })) }],
      accolades: [{ ligne: 0, de: 0, a: n - 1, cle: 't' }],
      valeurs: { p: e(p), t: '?' }, intrus: [String(n)], explication, apres,
      calcul: { options: [{ texte: `${e(p)} × ${n}`, juste: true }, { texte: `${e(p)} + ${n}`, message: `Il y a ${n} parts égales de ${e(p)} : on prend ${n} fois ${e(p)}.` }], resultat: e(p * n), unite }
    };
  }

  // Générateurs
  function genRuban() {
    const T = sansDix(25, 95), a = sansDix(8, T - 8), b = T - a;
    if (b % 10 === 0) return genRuban();
    return partieTout({ a, b, unite: 'm', inconnu: 'b', nom: 'ruban',
      consigne: [`Un ruban de ${ecrire(T, 10)} m est coupé en deux morceaux. Le premier mesure ${ecrire(a, 10)} m. Combien mesure le second ? Placez les nombres sur le schéma, puis calculez.`] });
  }
  function genPorteMonnaie() {
    const p = choisir(PRENOMS), T = choisir([1000, 2000, 5000]), a = sansDix(105, T / 2);
    return partieTout({ a, b: T - a, euros: true, unite: '€', inconnu: 'b', nom: 'argent',
      consigne: [`${p} a ${T / 100} €. ${il(p) === 'elle' ? 'Elle' : 'Il'} achète un livre à ${ecrire(a, 100, true)} €. Combien d'argent lui reste-t-il ? Placez les nombres sur le schéma, puis calculez.`] });
  }
  function genCourses() {
    const p = choisir(PRENOMS), a = sansDix(105, 995), b = sansDix(105, 495);
    const [o1, o2] = melanger(['un livre', 'une trousse', 'un cahier', 'une gourde', 'un classeur']).slice(0, 2);
    return partieTout({ a, b, euros: true, unite: '€', inconnu: 't', nom: 'prix',
      consigne: [`${p} achète ${o1} à ${ecrire(a, 100, true)} € et ${o2} à ${ecrire(b, 100, true)} €. Combien paie-t-${il(p)} en tout ? Placez les nombres sur le schéma, puis calculez.`] });
  }
  function genTaille() {
    const [p1, p2] = melanger(PRENOMS).slice(0, 2), x = sansDix(121, 165), d = sansDix(4, 35);
    return comparaison({ x, d, den: 100, unite: 'm', inconnu: 'g', petit: p1, grand: p2,
      consigne: [`${p1} mesure ${ecrire(x, 100)} m. ${p2} mesure ${ecrire(d, 100)} m de plus. Combien mesure ${p2} ? Placez les nombres sur le schéma, puis calculez.`] });
  }
  function genSacs() {
    const [p1, p2] = melanger(PRENOMS).slice(0, 2), x = sansDix(15, 60), d = sansDix(5, 30);
    return comparaison({ x, d, unite: 'kg', inconnu: 'd', petit: p1, grand: p2,
      consigne: [`Le sac ${de(p2)} pèse ${ecrire(x + d, 10)} kg, celui ${de(p1)} pèse ${ecrire(x, 10)} kg. Combien de kilogrammes de plus pèse le sac ${de(p2)} ? Placez les nombres sur le schéma, puis calculez.`] });
  }
  function genFois() {
    const n = hasard(2, 5), p = sansDix(105, 395);
    const objet = choisir([['cahier', 'cahiers'], ['stylo', 'stylos'], ['croissant', 'croissants'], ['ticket de bus', 'tickets de bus']]);
    return partsEgales({ p, n, nom: 'prix',
      consigne: [`Un ${objet[0]} coûte ${ecrire(p, 100, true)} €. Combien coûtent ${n} ${objet[1]} ? Placez les nombres sur le schéma, puis calculez.`] });
  }
  // Seulement le schéma, sans le calcul
  const sansCalcul = ex => Object.assign({}, ex, { calcul: undefined, consigne: [ex.consigne[0].replace(' Placez les nombres sur le schéma, puis calculez.', ' Placez les nombres sur le schéma.')] });
  function genQuelCalcul() {
    const T = sansDix(30, 95), A = sansDix(8, T - 8), t = ecrire(T, 10), a = ecrire(A, 10);
    return {
      type: 'choix',
      consigne: [`Sur un schéma en barres, le tout vaut ${t} et une partie vaut ${a}. Quel calcul donne l'autre partie ?`],
      options: melanger([
        { texte: `${t} − ${a}`, juste: true },
        { texte: `${t} + ${a}`, juste: false, erreur: 'choix-operation', message: `L'autre partie est plus petite que le tout, ${t}. Une addition donnerait plus que ${t}.` },
        { texte: `${a} + ${a}`, juste: false, erreur: 'choix-operation', message: 'Les deux parties ne sont pas forcément égales. Le tout moins la partie connue donne l\'autre partie.' }
      ]),
      explication: [`Le tout, moins la partie connue, donne l'autre partie : ${t} − ${a} = ${ecrire(T - A, 10)}.`]
    };
  }

  D6.ajouterSeance('m5', {
    id: 'm5s1',
    titre: 'Le modèle en barres',
    resume: 'Représenter un problème avec des barres.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          partieTout({ a: 17, b: 8, unite: 'm', inconnu: 'b', nom: 'ruban',
            consigne: ['Un ruban de 2,5 m est coupé en deux morceaux. Le premier mesure 1,7 m. Combien mesure le second ?', ' La barre représente le ruban entier. Placez 2,5, 1,7 et le « ? » (ce que l\'on cherche), puis choisissez le calcul.'],
            explication: ['Le ruban entier (2,5 m) est le tout ; on connaît une partie (1,7 m). On cherche l\'autre partie : on enlève.'],
            apres: ['Quand on connaît le tout et une partie, on trouve l\'autre partie par une soustraction.'] }),
          partieTout({ a: 850, b: 235, euros: true, unite: '€', inconnu: 't', nom: 'prix',
            consigne: ['Malik achète un livre à 8,50 € et un stylo à 2,35 €. Combien paie-t-il en tout ? Placez les nombres sur le schéma, puis choisissez le calcul.'],
            explication: ['Les deux prix sont les parties ; on cherche le tout : on réunit.'],
            apres: ['Quand on connaît les deux parties, on trouve le tout par une addition.'] }),
          comparaison({ x: 148, d: 25, den: 100, unite: 'm', inconnu: 'g', petit: 'Inès', grand: 'Yanis',
            consigne: ['Inès mesure 1,48 m. Son frère Yanis mesure 0,25 m de plus. Combien mesure Yanis ?', ' Il y a une barre pour chacun. La barre de Yanis commence comme celle d\'Inès (en pointillés), et dépasse de 0,25.'],
            explication: ['La barre de Yanis, c\'est la taille d\'Inès et encore 0,25 m.'],
            apres: ['« De plus » : la grande barre est la petite barre et un morceau en plus.'] }),
          comparaison({ x: 32, d: 14, unite: 'kg', inconnu: 'd', petit: 'Jade', grand: 'Léo',
            consigne: ['Le sac de Léo pèse 4,6 kg, celui de Jade pèse 3,2 kg. Combien de kilogrammes de plus pèse le sac de Léo ?', ' Cette fois, le « ? » est le morceau qui dépasse.'],
            explication: ['On cherche l\'écart entre les deux barres : la grande moins la petite.'],
            apres: ['« Combien de plus ? » : on cherche l\'écart, par une soustraction.'] }),
          partsEgales({ p: 135, n: 3, nom: 'prix',
            consigne: ['Un cahier coûte 1,35 €. Combien coûtent 3 cahiers ?', ' La barre est faite de 3 parts égales : une par cahier.'],
            explication: ['3 parts égales de 1,35 € : on prend 3 fois 1,35.'],
            apres: ['Des parts égales : on multiplie le prix d\'une part par le nombre de parts.'] }),
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Le ', { g: 'modèle en barres' }, ' aide à comprendre un problème : chaque nombre de l\'énoncé a sa place sur le schéma, et le « ? » marque ce que l\'on cherche.'],
              ['Une barre entière est un ', { g: 'tout' }, ', ses morceaux sont des ', { g: 'parties' }, '. Tout inconnu : on additionne les parties. Partie inconnue : on soustrait.'],
              ['Pour comparer, on dessine deux barres l\'une sous l\'autre. « De plus » : on ajoute l\'écart. « Combien de plus ? » : on cherche l\'écart, par une soustraction.'],
              ['Des parts égales : on multiplie.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          sansCalcul(partieTout({ a: 6, b: 9, unite: 'L', inconnu: 'b', nom: 'bouteille',
            consigne: ['Une bouteille contient 1,5 L d\'eau. On en boit 0,6 L. Combien en reste-t-il ? Placez les nombres sur le schéma, puis calculez.'] })),
          genQuelCalcul(),
          sansCalcul(comparaison({ x: 85, d: 12, den: 100, inconnu: 'g', petit: 'Emma', grand: 'Rayan',
            consigne: ['Emma a couru 0,85 km. Rayan a couru 0,12 km de plus. Quelle distance Rayan a-t-il courue ? Placez les nombres sur le schéma, puis calculez.'] }))
        ]
      },
      {
        phase: 'ecrire', exercices: [
          partieTout({ a: 735, b: 1265, euros: true, unite: '€', inconnu: 'b', nom: 'argent',
            consigne: ['Lina a 20 €. Elle achète un livre à 7,35 €. Combien d\'argent lui reste-t-il ?'] }),
          comparaison({ x: 27, d: 18, unite: 'kg', inconnu: 'd', petit: 'chat', grand: 'chien',
            consigne: ['Le chien pèse 4,5 kg et le chat 2,7 kg. Combien de kilogrammes de plus pèse le chien ?'] }),
          partsEgales({ p: 215, n: 4, nom: 'prix', consigne: ['Un ticket de bus coûte 2,15 €. Combien coûtent 4 tickets ?'] })
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genRuban(), genPorteMonnaie(), genCourses(), genTaille(), genSacs(), genFois(), genQuelCalcul()])
      },
      { phase: 'defi', generer: () => [sansCalcul(choisir([genSacs, genTaille])()), choisir([genPorteMonnaie, genCourses])(), genFois()] }
    ]
  });
})(window.D6);
