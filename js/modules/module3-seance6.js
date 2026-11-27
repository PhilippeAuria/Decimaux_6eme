// Module 3, séance 6 : comparer et ranger des nombres décimaux (grands carrés, tableau, droite graduée).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s6.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const F = D6.fractions;
  const frac = t => D6.decimaux.fraction(t);
  const PERSONNES = [{ nom: 'Léa', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Inès', il: 'elle' }, { nom: 'Noah', il: 'il' }];

  // Deux nombres décimaux différents, avec un piège fréquent
  function paire() {
    const e = hasard(0, 9), d = hasard(1, 8), x = hasard(d + 1, 9), c = hasard(1, 9);
    const cas = choisir([
      [`${e},${d}${c}`, `${e},${x}`],                         // le plus long est le plus petit
      [`${e},${d}`, `${e},${d}${c}`],                         // mêmes dixièmes
      [`${hasard(1, 9)},${d}${c}`, `${hasard(10, 19)},${x}`], // parties entières différentes
      [`${e},${d}${c}`, `${e},${x}${hasard(0, 9)}`],
      [`${e},${d}${hasard(0, 8)}${c}`, `${e},${d}${hasard(0, 8) + 1}`]
    ]);
    if (F.signe(frac(cas[0]), frac(cas[1])) === '=') return paire();
    return Math.random() < 0.5 ? cas : [cas[1], cas[0]];
  }

  // Des nombres proches, tous différents, dont le rangement « naïf » est faux
  function nombresARanger(combien, millemes) {
    const e = hasard(0, 9);
    const choix = () => {
      const k = hasard(1, millemes ? 3 : 2);
      let s = '';
      for (let i = 0; i < k; i++) s += hasard(0, 9);
      s = s.replace(/0+$/, '');
      return s ? `${e},${s}` : String(e + choisir([0, 1]));
    };
    for (let essai = 0; essai < 200; essai++) {
      const t = Array.from({ length: combien }, choix);
      const cles = t.map(x => frac(x)).map(f => f[0] * (1000 / f[1]));
      if (new Set(cles).size < combien) continue;
      const longueurs = new Set(t.map(x => (x.split(',')[1] || '').length));
      if (longueurs.size < 2) continue;
      return t;
    }
    return [`${e},7`, `${e},65`, `${e},8`, `${e},605`].slice(0, combien);
  }

  function genSigne() {
    const [t1, t2] = paire();
    return { type: 'signe', a: frac(t1), b: frac(t2), textes: [t1, t2], consigne: ['Complétez avec le signe <, > ou =.'] };
  }
  function genComparer() {
    return { type: 'comparer', nombres: paire(), consigne: ['Comparez ces deux nombres rang par rang.'] };
  }
  function genRanger(combien, millemes) {
    return { type: 'ranger', nombres: nombresARanger(combien || 4, millemes), consigne: ['Rangez ces nombres du plus petit au plus grand.'] };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const e = hasard(1, 9), d = hasard(1, 8), x = hasard(d + 1, 9), c = hasard(1, 9);
    const faux = Math.random() < 0.6;
    const [long, court] = [`${e},${d}${c}`, `${e},${x}`];
    const phrase = faux
      ? `« ${long} est plus grand que ${court}, car ${d}${c} est plus grand que ${x}. »`
      : `« ${court} est plus grand que ${long}, car ${x} dixièmes, c'est plus que ${d} dixièmes. »`;
    return {
      type: 'choix',
      consigne: [`${p.nom} dit : ${phrase} A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !faux, erreur: 'decimale-longue', message: 'Comparez les chiffres des dixièmes des deux nombres.' },
        { texte: `Non, ${p.il} a tort.`, juste: faux, erreur: 'choix-faux', message: 'Comparez d\'abord les unités, puis les dixièmes.' }
      ],
      explication: [`${court} = ${e},${x}0 : ${x}0 centièmes, c'est plus que ${d}${c} centièmes. Donc ${court} > ${long}.`]
    };
  }
  function genPlacer() {
    const debut = hasard(0, 8);
    const g = melanger([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    return {
      type: 'placer', decimal: true, debut, max: 1, den: 10, cibles: g.map(k => [k, 10]),
      consigne: ['Placez ces trois nombres sur la droite. Lequel est le plus à gauche ?'],
      apres: [`Le plus petit est le plus à gauche : ${g.slice().sort((a, b) => a - b).map(k => D6.decimaux.valeurTexte(debut, k, 10)).join(' < ')}.`]
    };
  }
  // Défi : trouver le plus grand de quatre nombres
  function genPlusGrand() {
    const t = nombresARanger(4, true);
    const ordre = t.slice().sort((a, b) => F.comparer(frac(a), frac(b)));
    const max = ordre[3];
    const decimales = x => (x.split(',')[1] || '').length;
    return {
      type: 'choix',
      consigne: ['Défi : quel est le plus grand de ces quatre nombres ?'],
      options: melanger(t.map(x => (x === max ? { texte: x, juste: true }
        : { texte: x, juste: false, erreur: decimales(x) > decimales(max) ? 'decimale-longue' : 'comparaison', message: `${x} n'est pas le plus grand. Comparez les unités, puis les dixièmes, puis les centièmes.` }))),
      aide: ['Écrivez dans votre tête les quatre nombres avec trois chiffres après la virgule.'],
      explication: [`Rangés : ${ordre.join(' < ')}. Le plus grand est ${max}.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s6',
    titre: 'Comparer et ranger',
    resume: 'Avec le grand carré et la droite graduée.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'carre', mode: 'colorier', cible: 40, egalite: [4, 10],
            consigne: ['Coloriez 0,4 du grand carré, c\'est-à-dire 4 dixièmes. Puis complétez l\'égalité.'],
            apres: ['4 dixièmes, ce sont 40 centièmes : 0,4 = 0,40.']
          },
          {
            type: 'carre', mode: 'colorier', cible: 35,
            consigne: ['Coloriez maintenant 0,35 du grand carré : 3 dixièmes et 5 centièmes.'],
            apres: ['0,35, ce sont 35 petits carrés : 35 centièmes.']
          },
          {
            type: 'signe', a: [4, 10], b: [35, 100], textes: ['0,4', '0,35'], carres: true,
            consigne: ['Voici 0,4 et 0,35 en grands carrés. Complétez avec le signe <, > ou =.'],
            apres: ['0,4 = 0,40 : 40 centièmes, c\'est plus que 35 centièmes. 0,4 > 0,35, même si 0,35 a plus de chiffres.']
          },
          {
            type: 'comparer', nombres: ['3,47', '3,5'],
            consigne: ['Comparez 3,47 et 3,5 dans le tableau.']
          },
          {
            type: 'comparer', nombres: ['12,3', '9,87'],
            consigne: ['Comparez 12,3 et 9,87 dans le tableau.'],
            apres: ['12,3 a 1 dizaine et 9,87 n\'en a aucune : 12,3 > 9,87. On regarde d\'abord la partie entière.']
          },
          {
            type: 'placer', decimal: true, debut: 0, max: 2, den: 10, cibles: [[12, 10], [9, 10], [17, 10]],
            consigne: ['Placez ces trois nombres sur la droite graduée.'],
            apres: ['Sur la droite, le plus petit est le plus à gauche : 0,9 < 1,2 < 1,7.']
          },
          {
            type: 'ranger', nombres: ['0,7', '0,65', '0,8', '0,605'],
            consigne: ['Rangez ces nombres du plus petit au plus grand.'],
            apres: ['Avec trois chiffres après la virgule : 0,605 < 0,650 < 0,700 < 0,800.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            droite: { max: 1, den: 10, debut: 2, etiquettes: true, decimales: true, points: [{ g: 3, texte: '2,3' }, { g: 8, texte: '2,8' }] },
            lignes: [
              ['Pour comparer deux nombres décimaux, on compare d\'abord les ', { g: 'parties entières' }, '.'],
              ['Si elles sont égales, on compare les chiffres ', { g: 'rang par rang' }, ' : les dixièmes, puis les centièmes, puis les millièmes.'],
              ['On peut ajouter des zéros à la fin pour avoir autant de chiffres : 0,4 = 0,40, et 40 centièmes > 35 centièmes, donc 0,4 > 0,35.'],
              ['Le nombre qui a le plus de chiffres n\'est pas forcément le plus grand.'],
              ['Sur une droite graduée, le plus petit nombre est le plus à gauche : 2,3 < 2,8.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Léa dit : « 2,15 est plus grand que 2,5, car 15 est plus grand que 5. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'decimale-longue', message: 'Comparez les chiffres des dixièmes : 1 et 5.' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['2,5 = 2,50 : 50 centièmes, c\'est plus que 15 centièmes. Donc 2,5 > 2,15.']
          },
          {
            type: 'signe', a: [6, 10], b: [58, 100], textes: ['0,6', '0,58'], carres: true,
            consigne: ['Complétez avec le signe <, > ou =.']
          },
          { type: 'comparer', nombres: ['5,09', '5,1'], consigne: ['Comparez 5,09 et 5,1 dans le tableau.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'signe', a: [509, 100], b: [51, 10], textes: ['5,09', '5,1'], consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [73, 10], b: [730, 100], textes: ['7,3', '7,30'], consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [124, 10], b: [999, 100], textes: ['12,4', '9,99'], consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [125, 1000], b: [13, 100], textes: ['0,125', '0,13'], consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'ranger', nombres: ['3,4', '3,09', '3,41', '3,1', '3'], consigne: ['Rangez ces nombres du plus petit au plus grand.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genSigne(), genSigne(), genComparer(), genRanger(4), genQuiARaison(), genPlacer()])
      },
      { phase: 'defi', generer: () => [genPlusGrand(), genRanger(5, true)] }
    ]
  });
})(window.D6);
