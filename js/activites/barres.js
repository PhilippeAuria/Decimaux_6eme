// Activité « barres » : le modèle en barres (méthode de Singapour). L'élève place les nombres de l'énoncé et le « ? »
// sur le schéma, puis (facultatif) choisit le calcul et écrit le résultat.
// Exercice : {
//   type: 'barres',
//   lignes: [{ nom: 'Tom', segments: [{ v: 17, cle: 'a' }, { v: 8, cle: 'b' }, { v: 5 } (segment vide, en pointillés),
//     { v: 8, plein: true } (segment colorié, sans case)] }],
//   accolades: [{ ligne: 0, de: 0, a: 1, cle: 't' }]   (sous la ligne, des segments de à a compris),
//   valeurs: { a: '1,7', b: '?', t: '2,5' },   (ce qu'il faut placer dans chaque case ; plusieurs cases peuvent avoir la même clé)
//   intrus: ['4,2'],                             (étiquettes en plus)
//   echangeables: [['a', 'b']],                  (des cases que l'on peut remplir dans n'importe quel ordre)
//   Une option de calcul peut avoir sa propre erreur (option.erreur), sinon 'choix-operation'.
//   calcul: { options: [{ texte: '2,5 − 1,7', juste: true }, { texte: '2,5 + 1,7', message }], resultat: '0,8', unite: 'm' },
//   ou calculs: [{ question, options, resultat, unite }, ...] pour un problème en plusieurs étapes,
//   consigne, explication (dans la correction), apres
// }
// v sert seulement au dessin : les longueurs des segments sont proportionnelles à v.
'use strict';
(function (D6) {
  const { el, melanger } = D6.outils;
  const PART_MIN = 0.16;

  D6.ajouterActivite('barres', {
    erreurs: {
      'modele-barres': 'Représente mal un problème avec le modèle en barres',
      'choix-operation': 'Choisit la mauvaise opération pour résoudre un problème',
      'etape-oubliee': 'Oublie une étape dans un problème à deux étapes',
      'mot-inducteur': 'Choisit l\'opération d\'après un mot de l\'énoncé (« plus » donc addition, « moins » donc soustraction)'
    },

    creer(zone, ex) {
      // Les barres ne sont pas tout à fait à l'échelle : une part très petite est agrandie (au moins PART_MIN de la
      // plus longue barre affichée) pour que sa case reste lisible. Le schéma est une grille : les colonnes sont toutes les
      // limites de segments, si bien que les accolades tombent exactement sous les segments qu'elles entourent.
      // Seuil : PART_MIN de la plus longue barre telle qu'elle est affichée (point fixe, atteint en quelques tours)
      let seuil = 0;
      for (let k = 0; k < 30; k++) seuil = PART_MIN * Math.max(...ex.lignes.map(l => l.segments.reduce((s, g) => s + Math.max(g.v, seuil), 0)));
      const aff = g => Math.max(g.v, seuil);
      const bornes = ex.lignes.map(l => l.segments.reduce((b, g) => b.concat([b[b.length - 1] + aff(g)]), [0]));
      const arrondi = x => Math.round(x * 1e6) / 1e6;
      const limites = [...new Set(bornes.flat().map(arrondi))].sort((a, b) => a - b);
      const colonne = x => limites.indexOf(arrondi(x)) + 2;   // la colonne 1 est celle des noms
      const largeurs = limites.slice(1).map((x, k) => x - limites[k]);
      const cases = [];   // { trou, cle }
      const trou = cle => {
        const t = el('button', { type: 'button', class: 'emplacement emplacement-barre', 'aria-label': 'Nombre à placer sur le schéma' });
        cases.push({ trou: t, cle });
        return t;
      };
      const figure = el('div', { class: 'figure-barres' });
      figure.style.gridTemplateColumns = 'var(--nom-l) ' + largeurs.map(w => `minmax(0, ${(w / limites[limites.length - 1] * 100).toFixed(3)}fr)`).join(' ');
      let rang = 1;
      const poser = (n, de, a) => { n.style.gridRow = String(rang); n.style.gridColumn = `${colonne(de)} / ${colonne(a)}`; figure.appendChild(n); };
      ex.lignes.forEach((ligne, i) => {
        const nom = el('div', { class: 'nom-barre', text: ligne.nom || '' });
        nom.style.gridRow = String(rang);
        figure.appendChild(nom);
        ligne.segments.forEach((g, k) => {
          const seg = el('div', { class: 'seg' + (k ? ' seg-suite' : '') + (g.cle === undefined && !g.plein ? ' seg-vide' : k % 2 ? ' seg-impair' : '') }, g.cle === undefined ? [] : [trou(g.cle)]);
          poser(seg, bornes[i][k], bornes[i][k + 1]);
        });
        rang += 1;
        (ex.accolades || []).filter(a => a.ligne === i).forEach(a => {
          poser(el('div', { class: 'accolade' }, [trou(a.cle)]), bornes[i][a.de], bornes[i][a.a + 1]);
          rang += 1;
        });
      });
      zone.appendChild(figure);

      const valeurs = [...new Set(Object.values(ex.valeurs).concat(ex.intrus || []))];
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer sur le schéma' });
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: cases.map(c => c.trou), infini: true, etiquettes: melanger(valeurs).map(v => ({ valeur: v, contenu: () => v })) });

      // Le calcul, puis le résultat. Avec ex.calculs (plusieurs étapes), chaque étape n'apparaît
      // qu'une fois la précédente réussie.
      const etapes = (ex.calculs || (ex.calcul ? [ex.calcul] : [])).map((c, i, tous) => {
        const juste = c.options.find(o => o.juste);
        const bloc = el('div', { class: 'etape-calcul', hidden: i > 0 });
        const titre = c.question || (tous.length > 1 ? `Étape ${i + 1}` : 'Quel calcul donne le nombre « ? » ?');
        bloc.appendChild(el('p', { class: 'consigne-reserve titre-etape', text: titre }));
        const trou = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'Calcul à choisir' });
        bloc.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, ['Le calcul : ', trou]));
        const reserveCalcul = el('div', { class: 'reserve', 'aria-label': 'Calculs' });
        bloc.appendChild(reserveCalcul);
        const choix = D6.placement({ reserve: reserveCalcul, emplacements: [trou], infini: true, etiquettes: melanger(c.options).map(o => ({ valeur: o.texte, contenu: () => o.texte })) });
        bloc.appendChild(el('p', { class: 'consigne-reserve', text: 'Écrivez le résultat :' }));
        const saisie = D6.decimaux.saisie(bloc, c.resultat, { avant: `${juste.texte} = `, apres: c.unite ? ` ${c.unite}` : '' });
        zone.appendChild(bloc);
        return { c, juste, bloc, trou, choix, saisie };
      });

      function verifierSchema() {
        if (cases.some(c => place.valeur(c.trou) === null)) return { vide: true, message: 'Placez un nombre (ou le « ? ») dans chaque case du schéma.' };
        // Les parties d'une même barre peuvent être placées dans n'importe quel ordre
        const justes = new Set();
        (ex.echangeables || []).forEach(groupe => {
          const cs = cases.filter(c => groupe.includes(c.cle));
          const mis = cs.map(c => place.valeur(c.trou)).sort().join('|'), voulu = cs.map(c => ex.valeurs[c.cle]).sort().join('|');
          if (mis === voulu) cs.forEach(c => justes.add(c));
        });
        const fausse = cases.find(c => !justes.has(c) && place.valeur(c.trou) !== ex.valeurs[c.cle]);
        if (!fausse) return null;
        const v = place.valeur(fausse.trou);
        if (v === '?' || ex.valeurs[fausse.cle] === '?') return { ok: false, erreur: 'modele-barres', message: 'Le « ? » marque ce que l\'on cherche. Relisez la question : que demande-t-on ?' };
        const estTout = (ex.accolades || []).some(a => a.cle === fausse.cle);
        const vientDuTout = (ex.accolades || []).some(a => ex.valeurs[a.cle] === v);
        if (!estTout && vientDuTout) return { ok: false, erreur: 'modele-barres', message: `${v}, c'est le total : sa place est sous l'accolade, qui entoure toute la barre.` };
        return { ok: false, erreur: 'modele-barres', message: estTout ? `L'accolade représente toute la barre qu'elle entoure. Quel nombre de l'énoncé correspond à ce total ?` : `${v} n'est pas à sa place. Relisez l'énoncé : à quoi correspond cette partie de la barre ?` };
      }

      return {
        verifier() {
          const r = verifierSchema();
          if (r) return r;
          for (let i = 0; i < etapes.length; i++) {
            const e = etapes[i];
            const c = e.choix.valeur(e.trou);
            if (c === null) return { vide: true, message: i ? `L'étape ${i} est juste. Choisissez maintenant le calcul de l'étape ${i + 1}.` : 'Le schéma est juste. Choisissez maintenant le calcul.' };
            if (c !== e.juste.texte) {
              const o = e.c.options.find(x => x.texte === c);
              return { ok: false, erreur: o.erreur || 'choix-operation', message: o.message || 'Regardez le schéma : cherche-t-on le tout, ou une partie ?' };
            }
            const r2 = e.saisie.verifier();
            if (!r2.ok) return r2;
            if (i + 1 < etapes.length && etapes[i + 1].bloc.hidden) {
              etapes[i + 1].bloc.hidden = false;
              return { vide: true, message: `L'étape ${i + 1} est juste. Passez à l'étape ${i + 2}, en dessous.` };
            }
          }
          return { ok: true };
        },
        aide() {
          return ['Une barre entière, c\'est un tout. Quand on la coupe, chaque morceau est une partie. L\'accolade sous une barre donne la longueur de tout ce qu\'elle entoure. Placez d\'abord les nombres que vous connaissez, puis le « ? ».'];
        },
        reussite() { place.bloquer(); etapes.forEach(e => { e.choix.bloquer(); e.saisie.bloquer(); }); return ex.apres || null; },
        solution() {
          cases.forEach(c => place.poser(c.trou, ex.valeurs[c.cle]));
          place.bloquer();
          const texte = [].concat(ex.explication || []);
          etapes.forEach((e, i) => {
            e.bloc.hidden = false;
            e.choix.poser(e.trou, e.juste.texte); e.choix.bloquer(); e.saisie.solution();
            texte.push(`${etapes.length > 1 ? `Étape ${i + 1} : ` : ''}${e.juste.texte} = ${e.c.resultat}${e.c.unite ? ` ${e.c.unite}` : ''}.`);
          });
          return [texte.join(' ') + ' '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
