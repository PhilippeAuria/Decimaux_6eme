// Export pour un tableur : un classeur Excel (.xlsx) à cinq onglets, qui s'ouvre aussi dans LibreOffice.
//   Synthèse   : une ligne par élève, le taux de réussite de chaque séance faite (meilleur essai) et la moyenne de chaque module
//   Par séance : une ligne par séance faite, pour repérer celles qui ont posé problème à la classe
//   Séances    : une ligne par séance faite (chaque essai compte)
//   Exercices  : une ligne par exercice noté (enregistré depuis la version 2026.11.27-17)
//   Erreurs    : pour chaque élève, combien de fois il a fait chaque erreur
// Pour ajouter une colonne, il suffit d'ajouter une ligne dans une des listes de colonnes ci-dessous.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const B = () => D6.bilans;
  const date = iso => (iso ? new Date(iso).toLocaleDateString('fr-FR') : '');
  const heure = iso => (iso ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '');
  const pct = t => (t === null || t === undefined ? '' : { v: Math.round(1000 * t) / 1000, style: 'pct-' + B().niveau(t) });

  function erreursEnClair(erreurs, max) {
    return Object.keys(erreurs || {}).map(t => ({ t, n: erreurs[t] })).sort((a, b) => b.n - a.n).slice(0, max || 3)
      .map(x => `${D6.libelleErreur(x.t)} (${x.n})`).join(', ');
  }

  const IDENTITE = [
    { titre: 'Nom', largeur: 16, valeur: e => e.nom || '' },
    { titre: 'Prénom', largeur: 14, valeur: e => e.prenom || '' },
    { titre: 'Classe', largeur: 9, valeur: e => e.classe || '' }
  ];
  const trier = eleves => eleves.slice().sort((a, b) => (a.classe || '').localeCompare(b.classe || '', 'fr') ||
    (a.nom || '').localeCompare(b.nom || '', 'fr') || (a.prenom || '').localeCompare(b.prenom || '', 'fr'));

  function feuilleSynthese(eleves, parEleve, groupes) {
    const colonnes = IDENTITE.concat([{ titre: 'Code', largeur: 8 }]);
    groupes.forEach(g => {
      g.seances.forEach(s => colonnes.push({ titre: `${s.code} ${s.seance.titre}`, largeur: 13 }));
      colonnes.push({ titre: `Moyenne module ${g.numero}`, largeur: 12 });
    });
    colonnes.push({ titre: 'Séances faites', largeur: 10 }, { titre: 'Réussite moyenne', largeur: 11 }, { titre: 'Étoiles', largeur: 8 },
      { titre: 'Temps de travail (min)', largeur: 12 }, { titre: 'Dernière séance le', largeur: 12 });
    const lignes = eleves.map(e => {
      const essais = parEleve.get(e.id) || new Map();
      const ligne = IDENTITE.map(c => c.valeur(e)).concat([e.code || '']);
      const tous = [];
      let etoiles = 0, duree = 0, derniere = '';
      groupes.forEach(g => {
        const t = g.seances.map(s => {
          const r = B().resume(essais.get(s.seance.id));
          if (r) { tous.push(r.meilleur); etoiles += r.etoiles; duree += r.duree; if (r.date > derniere) derniere = r.date; }
          return r ? r.meilleur : null;
        });
        t.forEach(x => ligne.push(pct(x)));
        ligne.push(pct(B().moyenne(t)));
      });
      return ligne.concat([tous.length, pct(B().moyenne(tous)), etoiles, B().minutes(duree) || '', date(derniere)]);
    });
    return { nom: 'Synthèse', colonnes, lignes };
  }

  function feuilleParSeance(eleves, parEleve, groupes, historique) {
    const ids = new Set(eleves.map(e => e.id));
    const lignes = [];
    groupes.forEach(g => g.seances.forEach(s => {
      const resumes = eleves.map(e => B().resume((parEleve.get(e.id) || new Map()).get(s.seance.id))).filter(Boolean);
      const erreurs = B().erreursFrequentes(historique.filter(h => h.seanceId === s.seance.id && ids.has(h.eleveId)), 1)[0];
      lignes.push([g.module.titre, `${s.code} ${s.seance.titre}`, resumes.length, pct(B().moyenne(resumes.map(r => r.meilleur))),
        resumes.length ? B().minutes(B().moyenne(resumes.map(r => r.duree / r.nb))) : '',
        erreurs ? `${D6.libelleErreur(erreurs.type)} (${erreurs.eleves.size} ${erreurs.eleves.size > 1 ? 'élèves' : 'élève'})` : '']);
    }));
    return {
      nom: 'Par séance',
      colonnes: [{ titre: 'Module', largeur: 22 }, { titre: 'Séance', largeur: 34 }, { titre: 'Élèves qui l\'ont faite', largeur: 12 },
        { titre: 'Réussite moyenne', largeur: 11 }, { titre: 'Durée moyenne (min)', largeur: 11 }, { titre: 'Erreur la plus répandue', largeur: 60 }],
      lignes
    };
  }

  // Les essais de tous les élèves, rangés par élève puis par date
  function essaisRanges(eleves, parEleve) {
    return eleves.flatMap(e => [...(parEleve.get(e.id) || new Map()).values()].flat()
      .sort((a, b) => String(a.date).localeCompare(String(b.date))).map(l => ({ e, l })));
  }

  function feuilleSeances(liste) {
    return {
      nom: 'Séances',
      colonnes: IDENTITE.concat([{ titre: 'Date', largeur: 11 }, { titre: 'Heure', largeur: 7 }, { titre: 'Séance', largeur: 34 },
        { titre: 'Essai n°', largeur: 7 }, { titre: 'Réussite', largeur: 9 }, { titre: 'Réussis du premier coup', largeur: 11 },
        { titre: 'Exercices notés', largeur: 9 }, { titre: 'Étoiles', largeur: 7 }, { titre: 'Durée (min)', largeur: 8 }, { titre: 'Erreurs principales', largeur: 70 }]),
      lignes: liste.map(({ e, l }) => IDENTITE.map(c => c.valeur(e)).concat([date(l.date), heure(l.date), l.seanceTitre || l.seanceId, l.essai,
        pct(B().taux(l)), l.reussisPremierCoup, l.nbExercices, l.etoiles, B().minutes(l.duree) || '', erreursEnClair(l.erreurs, 5)]))
    };
  }

  function feuilleExercices(liste) {
    const STYLE = { premier: 'haut', apres: 'moyen', solution: 'bas' };
    const lignes = liste.flatMap(({ e, l }) => (l.exercices || []).map(x => IDENTITE.map(c => c.valeur(e)).concat([
      date(l.date), l.seanceTitre || l.seanceId, l.essai, x.numero, x.phase ? (D6.phase(x.phase) || {}).nom || x.phase : '', x.consigne || '',
      { v: B().resultatEnClair(x), style: STYLE[x.resultat] }, (x.erreurs || []).map(t => D6.libelleErreur(t)).join(' ; ')
    ])));
    if (!lignes.length) lignes.push(['Pas encore de détail par exercice : il est enregistré pour les séances terminées à partir de la version 2026.11.27-17.']);
    return {
      nom: 'Exercices',
      colonnes: IDENTITE.concat([{ titre: 'Date', largeur: 11 }, { titre: 'Séance', largeur: 30 }, { titre: 'Essai n°', largeur: 7 },
        { titre: 'Exercice n°', largeur: 9 }, { titre: 'Étape', largeur: 14 }, { titre: 'Consigne', largeur: 60 }, { titre: 'Résultat', largeur: 22 },
        { titre: 'Erreurs faites', largeur: 70 }]),
      lignes
    };
  }

  function feuilleErreurs(eleves, parEleve) {
    const lignes = eleves.flatMap(e => {
      const parType = new Map();
      [...(parEleve.get(e.id) || new Map()).values()].flat().forEach(l => Object.keys(l.erreurs || {}).forEach(t => {
        if (!parType.has(t)) parType.set(t, { n: 0, seances: new Set() });
        parType.get(t).n += l.erreurs[t];
        parType.get(t).seances.add(l.seanceTitre || l.seanceId);
      }));
      return [...parType.entries()].sort((a, b) => b[1].n - a[1].n)
        .map(([t, x]) => IDENTITE.map(c => c.valeur(e)).concat([D6.libelleErreur(t), x.n, [...x.seances].join(' ; ')]));
    });
    return { nom: 'Erreurs', colonnes: IDENTITE.concat([{ titre: 'Erreur', largeur: 60 }, { titre: 'Nombre de fois', largeur: 10 }, { titre: 'Séances concernées', largeur: 70 }]), lignes };
  }

  // eleves : { id, nom, prenom, classe, code } ; historique : lignes { date, eleveId, seanceId, seanceTitre, etoiles, ... }
  function classeur(elevesBruts, historique) {
    const eleves = trier(elevesBruts);
    const ids = new Set(eleves.map(e => e.id));
    const utiles = historique.filter(h => ids.has(h.eleveId));
    const parEleve = B().essais(utiles);
    // Seules les séances faites par au moins un élève ont leur colonne (et les modules correspondants)
    const faites = new Set(utiles.map(h => h.seanceId));
    const groupes = B().modules().map(g => Object.assign({}, g, { seances: g.seances.filter(s => faites.has(s.seance.id)) })).filter(g => g.seances.length);
    const liste = essaisRanges(eleves, parEleve);
    return D6.xlsx.classeur([
      feuilleSynthese(eleves, parEleve, groupes),
      feuilleParSeance(eleves, parEleve, groupes, utiles),
      feuilleSeances(liste),
      feuilleExercices(liste),
      feuilleErreurs(eleves, parEleve)
    ]);
  }

  // Mode autonome : pas d'historique complet, on reconstitue une ligne par séance (dernier essai)
  function historiqueDepuisResultats(eleves) {
    return eleves.flatMap(e => Object.keys(e.resultats || {}).map(sid => {
      const r = e.resultats[sid];
      const trouve = D6.trouverSeance(sid);
      return {
        eleveId: e.id, seanceId: sid, seanceTitre: trouve ? trouve.seance.titre : sid, date: r.date,
        etoiles: r.dernier, reussisPremierCoup: r.reussisPremierCoup, nbExercices: r.nbExercices, duree: r.duree, erreurs: r.erreurs
      };
    }));
  }

  function telecharger(nomFichier, octets) {
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(new Blob([octets], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    lien.download = nomFichier;
    document.body.appendChild(lien);
    lien.click();
    setTimeout(() => { URL.revokeObjectURL(lien.href); lien.remove(); }, 1000);
  }

  function nomFichier(classe) {
    const jour = new Date().toISOString().slice(0, 10);
    const suffixe = classe ? '-' + classe.replace(/[^\p{L}\d]+/gu, '') : '';
    return `decimaux-resultats${suffixe}-${jour}.xlsx`;
  }

  D6.exports = { classeur, historiqueDepuisResultats, telecharger, nomFichier, erreursEnClair };
})(window.D6);
