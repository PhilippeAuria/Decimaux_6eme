// Bilans pour le professeur : taux de réussite, couleurs, moyennes, erreurs les plus fréquentes.
// Partagé par l'onglet « Résultats », la supervision et le fichier Excel.
// Le taux de réussite d'une séance = exercices réussis du premier coup / exercices notés (comme les étoiles).
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const SEUIL_HAUT = 0.8;
  const SEUIL_BAS = 0.5;

  const taux = l => (l && l.nbExercices ? l.reussisPremierCoup / l.nbExercices : null);
  const pourcent = t => (t === null || t === undefined ? '' : Math.round(100 * t) + ' %');
  // haut : 80 % ou plus ; moyen : de 50 à 79 % ; bas : moins de 50 %
  const niveau = t => (t === null || t === undefined ? 'vide' : t >= SEUIL_HAUT ? 'haut' : t >= SEUIL_BAS ? 'moyen' : 'bas');
  function moyenne(valeurs) {
    const v = valeurs.filter(x => x !== null && x !== undefined);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  }

  // Les séances disponibles, rangées par module : [{ module, numero, seances: [{ seance, numero, code }] }]
  function modules() {
    const groupes = [];
    D6.seancesDisponibles().forEach(({ module, seance }) => {
      let g = groupes.find(x => x.module.id === module.id);
      if (!g) { g = { module, numero: groupes.length + 1, seances: [] }; groupes.push(g); }
      g.seances.push({ seance, numero: g.seances.length + 1, code: `${g.numero}.${g.seances.length + 1}` });
    });
    return groupes;
  }

  // historique : lignes du serveur ; renvoie eleveId -> seanceId -> lignes (de la plus ancienne à la plus récente),
  // chaque ligne recevant son numéro d'essai
  function essais(historique) {
    const parEleve = new Map();
    historique.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).forEach(h => {
      if (!parEleve.has(h.eleveId)) parEleve.set(h.eleveId, new Map());
      const parSeance = parEleve.get(h.eleveId);
      if (!parSeance.has(h.seanceId)) parSeance.set(h.seanceId, []);
      const liste = parSeance.get(h.seanceId);
      liste.push(Object.assign({}, h, { essai: liste.length + 1 }));
    });
    return parEleve;
  }

  // Résumé d'une séance pour un élève, à partir de ses essais
  function resume(lignes) {
    if (!lignes || !lignes.length) return null;
    const t = lignes.map(taux);
    return {
      meilleur: t.reduce((m, x) => (x !== null && (m === null || x > m) ? x : m), null),
      dernier: t[t.length - 1],
      taux: t,
      nb: lignes.length,
      etoiles: Math.max(...lignes.map(l => l.etoiles || 0)),
      duree: lignes.reduce((s, l) => s + (l.duree || 0), 0),
      date: lignes[lignes.length - 1].date
    };
  }

  // Erreurs les plus fréquentes dans des lignes d'historique : [{ type, n, eleves: Set des eleveId }]
  function erreursFrequentes(lignes, max) {
    const parType = new Map();
    lignes.forEach(l => Object.keys(l.erreurs || {}).forEach(type => {
      if (!parType.has(type)) parType.set(type, { type, n: 0, eleves: new Set() });
      const x = parType.get(type);
      x.n += l.erreurs[type];
      x.eleves.add(l.eleveId);
    }));
    return [...parType.values()].sort((a, b) => b.eleves.size - a.eleves.size || b.n - a.n).slice(0, max || 8);
  }

  const RESULTATS = { premier: 'Réussi du premier coup', solution: 'Réponse montrée' };
  function resultatEnClair(x) {
    if (RESULTATS[x.resultat]) return RESULTATS[x.resultat];
    return `Réussi après ${x.essais} ${x.essais > 1 ? 'erreurs' : 'erreur'}`;
  }

  const minutes = s => (s ? Math.max(1, Math.round(s / 60)) : 0);

  D6.bilans = { SEUIL_HAUT, SEUIL_BAS, taux, pourcent, niveau, moyenne, modules, essais, resume, erreursFrequentes, resultatEnClair, minutes };
})(window.D6);
