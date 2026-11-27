// Module 3, séance 4 : les zéros utiles et inutiles (2,50 = 2,5 mais 2,05 n'est pas égal à 2,5).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s4.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;

  // Un nombre avec des zéros inutiles autour : 0 ou 00 devant, 0 ou 00 derrière
  function avecZeros() {
    const e = String(hasard(1, 99)), d = String(hasard(1, 99)).replace(/0$/, '1');
    const avant = choisir(['', '0', '00']), apres = choisir(['0', '00', '0']);
    const milieu = Math.random() < 0.4 ? '0' + d.slice(0, 1) : d;     // parfois un zéro utile après la virgule
    return `${avant}${e},${milieu}${apres}`;
  }

  // Générateurs pour l'entraînement et le défi
  function genBarrer() {
    return { type: 'zeros', nombre: avecZeros(), consigne: ['Barrez les zéros inutiles de ce nombre.'] };
  }
  function genSigne() {
    const e = hasard(1, 9), d = hasard(1, 9);
    const cas = choisir([
      [`${e},${d}0`, `${e},${d}`, [e * 100 + d * 10, 100], [e * 10 + d, 10]],
      [`${e},0${d}`, `${e},${d}`, [e * 100 + d, 100], [e * 10 + d, 10]],
      [`${e},${d}`, `${e},${d}00`, [e * 10 + d, 10], [e * 1000 + d * 100, 1000]],
      [`${e},0${d}`, `${e},${d}0`, [e * 100 + d, 100], [e * 100 + d * 10, 100]]
    ]);
    const [t1, t2, a, b] = Math.random() < 0.5 ? cas : [cas[1], cas[0], cas[3], cas[2]];
    return { type: 'signe', a, b, textes: [t1, t2], consigne: ['Complétez avec le signe <, > ou =.'] };
  }
  function genMonnaie() {
    const e = hasard(1, 9), d = hasard(1, 9);
    const utile = Math.random() < 0.5;
    return {
      type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: utile ? { U: e, d: 0, c: d } : { U: e, d, c: 0 }, figure: { monnaie: utile ? [e, 0, d] : [e, d, 0] },
      consigne: ['Placez les chiffres de cette somme dans le tableau, en euros.']
    };
  }
  function genQuiARaison() {
    const e = hasard(1, 9), d = hasard(1, 9);
    const p = choisir([{ nom: 'Léa', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Inès', il: 'elle' }]);
    return {
      type: 'choix',
      consigne: [`${p.nom} dit : « ${e},${d}0 est plus grand que ${e},${d}, car ${d}0 est plus grand que ${d}. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'zero-fin', message: `Combien de dixièmes, et combien de centièmes, dans chacun des deux nombres ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`${e},${d}0 et ${e},${d} ont tous les deux ${e} unités, ${d} dixièmes et 0 centième : ils sont égaux.`]
    };
  }

  function genEgaux() {
    const e = hasard(1, 9), d = hasard(1, 9);
    const ref = `${e},${d}`;
    const options = melanger([
      { texte: `${e},${d}0`, juste: true },
      { texte: `0${e},${d}`, juste: true },
      { texte: `${e},${d}00`, juste: true },
      { texte: `${e},0${d}`, juste: false, erreur: 'zero-utile', message: `Dans ${e},0${d}, le ${d} est passé au rang des centièmes : ce n'est plus le même nombre.` },
      { texte: `${e}0,${d}`, juste: false, erreur: 'zero-utile', message: `${e}0,${d} a ${e} dizaines : ce n'est plus le même nombre.` }
    ]);
    return {
      type: 'choix', multiple: true,
      consigne: [`Défi : cochez tous les nombres égaux à ${ref}.`],
      options,
      erreurOubli: 'zero-fin', messageOubli: 'Il manque des nombres égaux : les zéros du début ou de la fin ne changent rien.',
      aide: ['Barrez dans votre tête les zéros inutiles de chaque nombre, puis comparez.'],
      explication: [`Les zéros au début ou à la fin ne changent pas le nombre ; un zéro entre deux chiffres change le rang des chiffres.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s4',
    titre: 'Les zéros utiles et inutiles',
    resume: 'Pourquoi 2,50 = 2,5 alors que 2,05 ≠ 2,5.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], cible: '2,50',
            consigne: ['Placez des jetons pour représenter 2,50.'],
            apres: ['Il n\'y a aucun jeton en centièmes : on peut écrire 2,50 ou 2,5, c\'est le même nombre.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], cible: '2,05',
            consigne: ['Placez maintenant des jetons pour représenter 2,05.'],
            apres: ['Cette fois, il n\'y a aucun jeton en dixièmes, et 5 en centièmes : 2,05 n\'est pas égal à 2,5. Le zéro garde la place des dixièmes.']
          },
          {
            type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: 3, d: 5, c: 0 }, figure: { monnaie: [3, 5, 0] },
            consigne: ['Placez les chiffres de cette somme dans le tableau, en euros.'],
            apres: ['3 euros et 5 pièces de 10 centimes : 3,50 €, que l\'on peut aussi écrire 3,5 €.']
          },
          {
            type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: 3, d: 0, c: 5 }, figure: { monnaie: [3, 0, 5] },
            consigne: ['Et celle-ci ?'],
            apres: ['3 euros et 5 pièces de 1 centime : 3,05 €. Ici, le zéro est indispensable.']
          },
          {
            type: 'carre', mode: 'colorier', cible: 50, egalite: [5, 10],
            consigne: ['Coloriez ', { f: [5, 10] }, ' du grand carré, puis comptez les petits carrés.'],
            apres: ['0,5 et 0,50 : la même partie du grand carré est coloriée. Ce sont deux écritures du même nombre.']
          },
          {
            type: 'zeros', nombre: '02,500',
            consigne: ['Barrez les zéros inutiles de ce nombre.'],
            apres: ['02,500 = 2,5 : on peut enlever les zéros du début et de la fin, sans changer le nombre.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Les zéros ', { g: 'à la fin de la partie décimale' }, ' et ', { g: 'au début de la partie entière' }, ' sont inutiles : 2,50 = 2,5 et 03,7 = 3,7.'],
              ['Un zéro ', { g: 'entre deux chiffres' }, ' est utile : il garde la place d\'un rang vide. 2,05 n\'est pas égal à 2,5.'],
              ['Avant la virgule, on garde toujours un chiffre : 0,7 et pas ,7.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Malik dit : « 2,05 = 2,5, car on peut enlever le zéro. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'zero-utile', message: 'Placez les deux nombres dans un tableau de numération : ont-ils les mêmes chiffres aux mêmes rangs ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['2,05 a 0 dixième et 5 centièmes ; 2,5 a 5 dixièmes. Le zéro de 2,05 est utile : 2,05 < 2,5.']
          },
          {
            type: 'choix',
            consigne: ['Léa dit : « 3,40 est plus grand que 3,4, car 40 est plus grand que 4. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'zero-fin', message: 'Combien de dixièmes, et combien de centièmes, dans chacun des deux nombres ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['3,40 et 3,4 ont tous les deux 3 unités, 4 dixièmes et 0 centième : ils sont égaux.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'zeros', nombre: '010,20', consigne: ['Barrez les zéros inutiles de ce nombre.'] },
          { type: 'zeros', nombre: '0,050', consigne: ['Barrez les zéros inutiles de ce nombre.'] },
          { type: 'zeros', nombre: '7,300', consigne: ['Barrez les zéros inutiles de ce nombre.'] },
          { type: 'signe', a: [250, 100], b: [25, 10], textes: ['2,50', '2,5'], consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [205, 100], b: [25, 10], textes: ['2,05', '2,5'], consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [31, 10], b: [301, 100], textes: ['3,1', '3,01'], consigne: ['Complétez avec le signe <, > ou =.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genBarrer(), genBarrer(), genSigne(), genSigne(), genSigne(), genMonnaie(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genEgaux(), genBarrer()] }
    ]
  });
})(window.D6);
