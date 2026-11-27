// Activité « lire » : l'élève écrit la fraction qui correspond à un point de la droite graduée, avec des étiquettes.
// Exercice : { type: 'lire', max, den, g (graduation du point), nom ('A'), marques, decomposer (vrai : écrire aussi
//              « entier + fraction plus petite que 1 »), consigne, apres }
'use strict';
(function (D6) {
  const { el, melanger, enLettres, pluriel } = D6.outils;

  function emplacement(libelle) {
    return el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle });
  }
  function fracTrous(eNum, eDen) {
    return el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]);
  }

  // Nombres à virgule : { decimal: true, debut, max, den, g } ; le nombre se lit à partir de debut
  function lireDecimal(zone, ex) {
    const { den, g } = ex;
    const debut = ex.debut || 0;
    const nom = ex.nom || 'A';
    const texte = (gg) => D6.decimaux.valeurTexte(debut, gg, den);
    const attendu = texte(g);
    let numeros = false;
    const support = el('div', { class: 'support-bande' });
    zone.appendChild(support);
    function dessiner() {
      support.replaceChildren(D6.droite.dessiner({
        max: ex.max, den, debut, marques: ex.marques, numeros, points: [{ g, texte: nom, classe: 'point-a-lire' }]
      }));
    }
    dessiner();
    const saisie = D6.decimaux.saisie(zone, attendu, { avant: `Le point ${nom} correspond à ` });
    return {
      verifier() {
        const r = saisie.verifier();
        if (r.ok || r.vide) return r;
        const ecrit = saisie.ecrit();
        if (ecrit === texte(g - 1) || ecrit === texte(g + 1)) return { ok: false, erreur: 'compte-traits', message: `Comptez les espaces entre les graduations à partir de ${debut}, et pas les traits.` };
        return r;
      },
      aide() {
        numeros = true;
        dessiner();
        return [`J'ai numéroté les espaces à partir de ${debut}. Un espace vaut ${texte(1).replace(/^\d+/, '0')} : l'unité est partagée en ${den} parts égales.`];
      },
      reussite() { saisie.bloquer(); return ex.apres || null; },
      solution() {
        saisie.solution();
        numeros = true;
        dessiner();
        return [`Le point ${nom} est à ${g} ${pluriel(g, 'espace')} de ${debut}, et un espace vaut ${D6.decimaux.valeurTexte(0, 1, den)} : il correspond à ${attendu}. `].concat(ex.apres || []);
      }
    };
  }

  D6.ajouterActivite('lire', {
    erreurs: {
      'compte-traits': 'Compte les traits au lieu des espaces sur la droite graduée',
      'denominateur-total': 'Prend comme dénominateur le nombre de parts de toutes les unités',
      'inversion': 'Inverse le numérateur et le dénominateur',
      'denominateur': 'Se trompe de dénominateur',
      'numerateur': 'Se trompe de numérateur',
      'partie-entiere': 'Se trompe dans le nombre d\'unités entières',
      'reste-faux': 'Se trompe dans ce qui reste après les unités entières'
    },

    creer(zone, ex) {
      const den = ex.den, k = ex.g, T = ex.max * den;
      if (ex.decimal) return lireDecimal(zone, ex);
      const e = Math.floor(k / den), r = k % den;
      const nom = ex.nom || 'A';
      const avecDecomposition = ex.decomposer && e > 0 && r > 0;
      let numeros = false;

      const support = el('div', { class: 'support-bande' });
      zone.appendChild(support);
      function dessiner() {
        support.replaceChildren(D6.droite.dessiner({
          max: ex.max, den, marques: ex.marques, numeros, points: [{ g: k, texte: nom, classe: 'point-a-lire' }]
        }));
      }
      dessiner();

      const eNum = emplacement('numérateur'), eDen = emplacement('dénominateur');
      const eEnt = emplacement('nombre d\'unités entières'), eRNum = emplacement('numérateur de la fraction qui reste'), eRDen = emplacement('dénominateur de la fraction qui reste');
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [`Le point ${nom} correspond à `, fracTrous(eNum, eDen), '.']));
      if (avecDecomposition) {
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, ['On peut aussi écrire : ', eEnt, ' + ', fracTrous(eRNum, eRDen), '.']));
      }
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres, ou cliquez sur un nombre puis sur une case :' }));
      zone.appendChild(reserve);

      const emplacements = avecDecomposition ? [eNum, eDen, eEnt, eRNum, eRDen] : [eNum, eDen];
      const valeurs = [k, den, T, k - 1, k + 1].concat(avecDecomposition ? [e, r] : []);
      const place = D6.placement({
        reserve, emplacements, infini: true,
        etiquettes: melanger([...new Set(valeurs.filter(v => v > 0))]).map(v => ({ valeur: String(v), contenu: () => String(v) }))
      });
      const val = x => { const v = place.valeur(x); return v === null ? null : Number(v); };

      const explication = () => [`Chaque unité est partagée en ${enLettres(den, true)} parts égales, et le point ${nom} est à ${k} ${pluriel(k, 'part')} de 0 : il correspond à `, { f: [k, den] }, '.']
        .concat(avecDecomposition ? [` On a ${enLettres(e, true)} ${pluriel(e, 'unité entière', 'unités entières')} et encore `, { f: [r, den] }, ` : `, { f: [k, den] }, ` = ${e} + `, { f: [r, den] }, '.'] : []);

      return {
        verifier() {
          if (emplacements.some(x => val(x) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
          const a = val(eNum), b = val(eDen);
          if (b === T && T !== den) return { ok: false, erreur: 'denominateur-total', message: 'Vous avez compté les parts de toute la droite. Le dénominateur compte les parts d\'une seule unité, entre 0 et 1.' };
          if (a === den && b === k && k !== den) return { ok: false, erreur: 'inversion', message: 'Les deux nombres sont bons, mais ils ne sont pas à la bonne place.' };
          if (b !== den) return { ok: false, erreur: 'denominateur', message: 'Le nombre du bas dit en combien de parts égales on partage une unité : regardez entre 0 et 1.' };
          if (Math.abs(a - k) === 1) return { ok: false, erreur: 'compte-traits', message: 'Comptez les espaces entre les graduations, en partant de 0, et pas les traits.' };
          if (a !== k) return { ok: false, erreur: 'numerateur', message: `Le nombre du haut dit à combien de parts de 0 se trouve le point ${nom}.` };
          if (avecDecomposition) {
            if (val(eEnt) !== e) return { ok: false, erreur: 'partie-entiere', message: `Combien d'unités entières y a-t-il entre 0 et le point ${nom} ?` };
            if (val(eRDen) !== den || val(eRNum) !== r) return { ok: false, erreur: 'reste-faux', message: 'Après les unités entières, combien de parts reste-t-il ?' };
          }
          return { ok: true };
        },
        aide() {
          numeros = true;
          dessiner();
          return ['J\'ai numéroté les espaces à partir de 0. Comptez combien de parts égales il y a entre 0 et 1, puis entre 0 et le point.'];
        },
        reussite() { place.bloquer(); return ex.apres || explication(); },
        solution() {
          place.poser(eNum, k); place.poser(eDen, den);
          if (avecDecomposition) { place.poser(eEnt, e); place.poser(eRNum, r); place.poser(eRDen, den); }
          place.bloquer();
          numeros = true;
          dessiner();
          return explication();
        }
      };
    }
  });
})(window.D6);
