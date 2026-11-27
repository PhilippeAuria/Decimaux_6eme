// Module 3, séance 7 : encadrer un nombre décimal et intercaler un nombre entre deux autres.
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s7.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const RANG = { 1: 'entre deux nombres entiers qui se suivent', 10: 'entre deux dixièmes qui se suivent', 100: 'entre deux centièmes qui se suivent' };
  const PERSONNES = [{ nom: 'Tom', il: 'il' }, { nom: 'Emma', il: 'elle' }, { nom: 'Yanis', il: 'il' }, { nom: 'Sofia', il: 'elle' }];

  // Un nombre dont le dernier chiffre n'est pas 0, avec « decimales » chiffres après la virgule
  function nombre(decimales) {
    let s = '';
    for (let i = 0; i < decimales; i++) s += i === decimales - 1 ? hasard(1, 9) : hasard(0, 9);
    return `${hasard(0, 15)},${s}`;
  }

  function genEncadrer() {
    const precision = choisir([1, 10, 100]);
    const avecDroite = Math.random() < 0.5;
    const rangs = String(precision).length;   // 1 -> 1 chiffre après la virgule, 10 -> 2, 100 -> 3
    const n = nombre(avecDroite ? rangs : hasard(rangs, 3));
    return {
      type: 'encadrer', nombre: n, precision, droite: avecDroite,
      consigne: [`Encadrez ${n} ${RANG[precision]}.`]
    };
  }
  // Deux nombres qui se suivent : a et a + une graduation (P = 1, 10 ou 100)
  // strict : aucun des deux n'est un nombre entier (pour écrire 2,35 à partir de 2,3)
  function paireQuiSeSuit(P, strict) {
    let A;
    do { A = hasard(0, 15 * P); } while (strict && P > 1 && (A % 10 === 0 || (A + 1) % 10 === 0));
    return [vt(A, P), vt(A + 1, P)];
  }
  function genIntercaler(P) {
    const [a, b] = paireQuiSeSuit(P || choisir([1, 10, 10, 100]));
    return { type: 'intercaler', a, b, consigne: [`Trouvez un nombre compris entre ${a} et ${b}.`] };
  }
  function genCocher() {
    const e = hasard(0, 9), d = hasard(1, 8);
    const a = `${e},${d}`, b = `${e},${d + 1}`;
    const x = melanger([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const options = melanger([
      { texte: `${e},${d}${x[0]}`, juste: true },
      { texte: `${e},${d}${x[1]}${hasard(1, 9)}`, juste: true },
      { texte: `${e},${d}0${x[2]}`, juste: true },
      { texte: `${e},${d + 1}${x[3]}`, juste: false, erreur: 'intercaler', message: `${e},${d + 1}${x[3]} est plus grand que ${b}.` },
      { texte: `${e},0${d}`, juste: false, erreur: 'decimale-longue', message: `${e},0${d} est plus petit que ${a} : il n'a aucun dixième.` },
      { texte: `${e + 1},${d}${x[4]}`, juste: false, erreur: 'intercaler', message: `${e + 1},${d}${x[4]} a ${e + 1} unités : il est plus grand que ${b}.` }
    ]);
    return {
      type: 'choix', multiple: true,
      consigne: [`Cochez tous les nombres compris entre ${a} et ${b}.`],
      options,
      erreurOubli: 'intercaler', messageOubli: `Il manque des nombres : tous ceux qui commencent par ${a} et ont d'autres chiffres après sont entre ${a} et ${b}.`,
      aide: [`Écrivez ${a} et ${b} avec trois chiffres après la virgule : ${a}00 et ${b}00.`],
      explication: [`Les nombres entre ${a} et ${b} commencent par ${a}, avec d'autres chiffres après : ${options.filter(o => o.juste).map(o => o.texte).join(' ; ')}.`]
    };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const [a, b] = paireQuiSeSuit(choisir([10, 100]), true);
    const faux = Math.random() < 0.6;
    const milieu = `${a}5`;
    return {
      type: 'choix',
      consigne: [faux ? `${p.nom} dit : « Il n'y a aucun nombre entre ${a} et ${b}, car ils se suivent. » A-t-${p.il} raison ?`
        : `${p.nom} dit : « ${milieu} est compris entre ${a} et ${b}. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !faux, erreur: 'intercaler', message: `Regardez l'espace entre ${a} et ${b} à la loupe : il y a des graduations.` },
        { texte: `Non, ${p.il} a tort.`, juste: faux, erreur: 'choix-faux', message: `Comparez ${milieu} avec ${a}, puis avec ${b}.` }
      ],
      explication: [`${a} = ${a}0 et ${b} = ${b}0. ${milieu} est entre les deux : ${a} < ${milieu} < ${b}. Ils se suivent sur une droite, mais à la loupe on trouve des nombres entre eux.`]
    };
  }
  function genCombien() {
    const [a, b] = paireQuiSeSuit(10, true);
    return {
      type: 'choix',
      consigne: [`Défi : combien de nombres peut-on écrire entre ${a} et ${b} ?`],
      options: [
        { texte: 'Aucun.', juste: false, erreur: 'intercaler', message: `Pensez à ${a}5.` },
        { texte: `9 : de ${a}1 à ${a}9.`, juste: false, erreur: 'intercaler', message: `Et entre ${a}1 et ${a}2, avec la loupe des millièmes ?` },
        { texte: 'Autant qu\'on veut.', juste: true }
      ],
      explication: [`Il y a ${a}1, ${a}2... puis à la loupe ${a}01, ${a}02... puis ${a}001... On peut toujours regarder plus près : on en trouve autant qu'on veut.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s7',
    titre: 'Encadrer et intercaler',
    resume: 'Trouver un nombre entre deux autres.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'encadrer', nombre: '5,8', precision: 1, droite: true,
            consigne: ['Encadrez 5,8 entre deux nombres entiers qui se suivent.'],
            apres: ['5 < 5,8 < 6 : 5,8 est entre 5 et 6, plus près de 6.']
          },
          {
            type: 'encadrer', nombre: '3,47', precision: 10, droite: true,
            consigne: ['Encadrez 3,47 entre deux dixièmes qui se suivent.']
          },
          {
            type: 'encadrer', nombre: '0,472', precision: 100, droite: true,
            consigne: ['Encadrez 0,472 entre deux centièmes qui se suivent.']
          },
          {
            type: 'intercaler', a: '2,3', b: '2,4',
            consigne: ['Trouvez un nombre compris entre 2,3 et 2,4.']
          },
          {
            type: 'intercaler', a: '0,45', b: '0,46',
            consigne: ['Trouvez un nombre compris entre 0,45 et 0,46.']
          },
          {
            type: 'intercaler', a: '1,9', b: '2',
            consigne: ['Trouvez un nombre compris entre 1,9 et 2.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            droite: { max: 1, den: 10, debut: 3, etiquettes: true, decimales: true, points: [{ g: 4, texte: '3,4' }, { g: 5, texte: '3,5' }] },
            lignes: [
              ['', { g: 'Encadrer' }, ' 3,47 entre deux dixièmes qui se suivent : 3,4 < 3,47 < 3,5.'],
              ['On garde les chiffres jusqu\'au rang demandé, puis on ajoute 1 à ce rang.'],
              ['', { g: 'Intercaler' }, ' : entre 2,3 et 2,4, on trouve toujours des nombres, par exemple 2,35. À la loupe, il y en a autant qu\'on veut.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Tom dit : « Il n\'y a aucun nombre entre 2,3 et 2,4, car 3 et 4 se suivent. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'intercaler', message: 'Regardez l\'espace entre 2,3 et 2,4 à la loupe.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['2,3 = 2,30 et 2,4 = 2,40 : entre les deux, il y a 2,31 ; 2,32 ;... ; 2,39, et encore d\'autres à la loupe.']
          },
          {
            type: 'encadrer', nombre: '12,6', precision: 1, droite: true,
            consigne: ['Encadrez 12,6 entre deux nombres entiers qui se suivent.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'encadrer', nombre: '7,26', precision: 10, consigne: ['Encadrez 7,26 entre deux dixièmes qui se suivent.'] },
          { type: 'encadrer', nombre: '7,26', precision: 1, consigne: ['Encadrez maintenant 7,26 entre deux nombres entiers qui se suivent.'] },
          { type: 'encadrer', nombre: '0,307', precision: 100, consigne: ['Encadrez 0,307 entre deux centièmes qui se suivent.'] },
          { type: 'intercaler', a: '4,7', b: '4,8', consigne: ['Trouvez un nombre compris entre 4,7 et 4,8.'] },
          genCocher()
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genEncadrer(), genEncadrer(), genEncadrer(), genIntercaler(), genCocher(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genCombien(), genIntercaler(100), genEncadrer()] }
    ]
  });
})(window.D6);
