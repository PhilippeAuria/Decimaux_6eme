// Exports CSV pour un tableur (Excel, LibreOffice) : séparateur point-virgule, accents corrects.
// Pour ajouter une colonne, il suffit d'ajouter une ligne dans une des listes ci-dessous.
// Les séances ajoutées dans js/modules apparaissent toutes seules dans la synthèse.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const date = iso => (iso ? new Date(iso).toLocaleDateString('fr-FR') : '');
  const heure = iso => (iso ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '');
  const minutes = s => (s ? Math.max(1, Math.round(s / 60)) : '');

  function erreursEnClair(erreurs, max) {
    return Object.keys(erreurs || {}).map(t => ({ t, n: erreurs[t] })).sort((a, b) => b.n - a.n).slice(0, max || 3)
      .map(x => `${D6.libelleErreur(x.t)} (${x.n})`).join(', ');
  }

  // Synthèse : une ligne par élève. Colonnes de début et de fin ; au milieu, deux colonnes par séance.
  const SYNTHESE_DEBUT = [
    { titre: 'Nom', valeur: e => e.nom || '' },
    { titre: 'Prénom', valeur: e => e.prenom },
    { titre: 'Classe', valeur: e => e.classe },
    { titre: 'Code', valeur: e => e.code || '' }
  ];
  const SYNTHESE_PAR_SEANCE = [
    { titre: s => s.titre + ' (étoiles)', valeur: r => (r ? r.meilleur : '') },
    { titre: s => s.titre + ' (essais)', valeur: r => (r ? r.essais : '') }
  ];
  const SYNTHESE_FIN = [
    { titre: 'Total étoiles', valeur: e => Object.values(e.resultats || {}).reduce((t, r) => t + (r.meilleur || 0), 0) },
    { titre: 'Séances faites', valeur: e => Object.keys(e.resultats || {}).length },
    { titre: 'Dernière séance le', valeur: e => date(Object.values(e.resultats || {}).map(r => r.date).sort().pop()) }
  ];

  // Détail : une ligne par séance terminée (chaque essai compte)
  const DETAIL = [
    { titre: 'Nom', valeur: l => l.eleve.nom || '' },
    { titre: 'Prénom', valeur: l => l.eleve.prenom },
    { titre: 'Classe', valeur: l => l.eleve.classe },
    { titre: 'Code', valeur: l => l.eleve.code || '' },
    { titre: 'Date', valeur: l => date(l.date) },
    { titre: 'Heure', valeur: l => heure(l.date) },
    { titre: 'Séance', valeur: l => l.seanceTitre || l.seanceId },
    { titre: 'Essai n°', valeur: l => l.essai || '' },
    { titre: 'Étoiles', valeur: l => l.etoiles },
    { titre: 'Réussis du premier coup', valeur: l => l.reussisPremierCoup },
    { titre: 'Exercices', valeur: l => l.nbExercices },
    { titre: 'Durée (min)', valeur: l => minutes(l.duree) },
    { titre: 'Erreurs principales', valeur: l => erreursEnClair(l.erreurs) }
  ];

  function synthese(eleves) {
    const seances = D6.seancesDisponibles().map(x => x.seance);
    const entete = SYNTHESE_DEBUT.map(c => c.titre)
      .concat(seances.flatMap(s => SYNTHESE_PAR_SEANCE.map(c => c.titre(s))))
      .concat(SYNTHESE_FIN.map(c => c.titre));
    const lignes = eleves.map(e => SYNTHESE_DEBUT.map(c => c.valeur(e))
      .concat(seances.flatMap(s => SYNTHESE_PAR_SEANCE.map(c => c.valeur((e.resultats || {})[s.id]))))
      .concat(SYNTHESE_FIN.map(c => c.valeur(e))));
    return [entete].concat(lignes);
  }

  // historique : lignes { date, eleveId, seanceId, seanceTitre, etoiles, ... } (format versionné du serveur)
  function detail(eleves, historique) {
    const parId = new Map(eleves.map(e => [e.id, e]));
    const compteurs = {};
    const lignes = historique
      .filter(h => parId.has(h.eleveId))
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .map(h => {
        const cleEssai = h.eleveId + '|' + h.seanceId;
        compteurs[cleEssai] = (compteurs[cleEssai] || 0) + 1;
        return Object.assign({}, h, { eleve: parId.get(h.eleveId), essai: h.essai || compteurs[cleEssai] });
      })
      .sort((a, b) => (a.eleve.classe || '').localeCompare(b.eleve.classe || '', 'fr') ||
        (a.eleve.nom || '').localeCompare(b.eleve.nom || '', 'fr') || a.eleve.prenom.localeCompare(b.eleve.prenom, 'fr') ||
        String(a.date).localeCompare(String(b.date)));
    return [DETAIL.map(c => c.titre)].concat(lignes.map(l => DETAIL.map(c => c.valeur(l))));
  }

  // Mode autonome : pas d'historique complet, on reconstitue une ligne par séance (dernier essai)
  function historiqueDepuisResultats(eleves) {
    return eleves.flatMap(e => Object.keys(e.resultats || {}).map(sid => {
      const r = e.resultats[sid];
      const trouve = D6.trouverSeance(sid);
      return {
        eleveId: e.id, seanceId: sid, seanceTitre: trouve ? trouve.seance.titre : sid, date: r.date, essai: r.essais,
        etoiles: r.dernier, reussisPremierCoup: r.reussisPremierCoup, nbExercices: r.nbExercices, duree: r.duree, erreurs: r.erreurs
      };
    }));
  }

  function champ(v) { return '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"'; }

  function telecharger(nomFichier, tableau) {
    const contenu = '﻿' + tableau.map(l => l.map(champ).join(';')).join('\r\n');
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(new Blob([contenu], { type: 'text/csv;charset=utf-8' }));
    lien.download = nomFichier;
    document.body.appendChild(lien);
    lien.click();
    setTimeout(() => { URL.revokeObjectURL(lien.href); lien.remove(); }, 1000);
  }

  function nomFichier(type, classe) {
    const jour = new Date().toISOString().slice(0, 10);
    const suffixe = classe ? '-' + classe.replace(/[^\p{L}\d]+/gu, '') : '';
    return `decimaux6-${type}${suffixe}-${jour}.csv`;
  }

  D6.exports = { synthese, detail, historiqueDepuisResultats, telecharger, nomFichier, erreursEnClair };
})(window.D6);
