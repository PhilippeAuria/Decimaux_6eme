// Élèves, résultats et réglages, gardés uniquement dans le navigateur de ce poste (localStorage).
// Rien n'est envoyé sur le réseau. Les données ne changent jamais en place : on écrit une copie modifiée.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const CLES = {
    eleves: 'decimaux6-eleves',
    courant: 'decimaux6-eleve-courant',
    reglages: 'decimaux6-reglages'
  };
  const REGLAGES_DEFAUT = Object.freeze({ theme: 'clair', grandTexte: false, lectureAuto: false, codeProf: '6eme' });
  const PRENOM_RE = /^[\p{L}][\p{L} '\-]{0,29}$/u;
  const CLASSE_RE = /^[\p{L}\d][\p{L}\d °\-]{0,9}$/u;

  let disponible = true;

  function lireJSON(cle, defaut) {
    try {
      const t = localStorage.getItem(cle);
      return t ? JSON.parse(t) : defaut;
    } catch (e) {
      disponible = false;
      return defaut;
    }
  }

  function ecrireJSON(cle, valeur) {
    try {
      localStorage.setItem(cle, JSON.stringify(valeur));
      return true;
    } catch (e) {
      disponible = false;
      return false;
    }
  }

  // Réglages
  function reglages() { return Object.assign({}, REGLAGES_DEFAUT, lireJSON(CLES.reglages, {})); }
  function modifierReglages(partiel) {
    const nouveaux = Object.assign({}, reglages(), partiel);
    ecrireJSON(CLES.reglages, nouveaux);
    return nouveaux;
  }

  // Élèves
  function tousLesEleves() { return lireJSON(CLES.eleves, {}); }

  function listeEleves() {
    return Object.values(tousLesEleves()).sort((a, b) =>
      (a.classe || '').localeCompare(b.classe || '', 'fr') || a.prenom.localeCompare(b.prenom, 'fr'));
  }

  function eleve(id) { return tousLesEleves()[id] || null; }

  // Renvoie { eleve } ou { erreur } avec un message lisible par l'élève
  function creerEleve(prenomBrut, classeBrute) {
    const prenom = String(prenomBrut || '').trim().replace(/\s+/g, ' ');
    const classe = String(classeBrute || '').trim().replace(/\s+/g, ' ');
    if (!PRENOM_RE.test(prenom)) return { erreur: 'Écrivez votre prénom (lettres seulement, 30 au maximum).' };
    if (!CLASSE_RE.test(classe)) return { erreur: 'Écrivez votre classe, par exemple 6e2.' };
    const tous = tousLesEleves();
    const doublon = Object.values(tous).find(e =>
      e.prenom.toLowerCase() === prenom.toLowerCase() && e.classe.toLowerCase() === classe.toLowerCase());
    if (doublon) return { erreur: 'Ce prénom existe déjà dans cette classe : choisissez-le dans la liste.' };
    const nouvel = { id: 'e' + Date.now().toString(36), prenom, classe, cree: new Date().toISOString(), resultats: {} };
    if (!ecrireJSON(CLES.eleves, Object.assign({}, tous, { [nouvel.id]: nouvel }))) {
      return { erreur: 'Ce navigateur ne permet pas d\'enregistrer. Prévenez votre professeur.' };
    }
    return { eleve: nouvel };
  }

  function supprimerEleve(id) {
    const copie = Object.assign({}, tousLesEleves());
    delete copie[id];
    ecrireJSON(CLES.eleves, copie);
    if (idCourant() === id) choisirEleve(null);
  }

  // Résultat d'une séance : on garde la meilleure note, le nombre d'essais et le cumul des erreurs
  function enregistrerResultat(idEleve, idSeance, bilan) {
    const tous = tousLesEleves();
    const e = tous[idEleve];
    if (!e) return false;
    const avant = (e.resultats || {})[idSeance] || { meilleur: 0, essais: 0, erreurs: {} };
    const erreurs = Object.assign({}, avant.erreurs);
    Object.keys(bilan.erreurs || {}).forEach(t => { erreurs[t] = (erreurs[t] || 0) + bilan.erreurs[t]; });
    const apres = {
      meilleur: Math.max(avant.meilleur, bilan.etoiles),
      dernier: bilan.etoiles,
      essais: avant.essais + 1,
      erreurs,
      reussisPremierCoup: bilan.reussisPremierCoup,
      nbExercices: bilan.nbExercices,
      duree: bilan.duree,
      date: new Date().toISOString()
    };
    const eleveModifie = Object.assign({}, e, { resultats: Object.assign({}, e.resultats, { [idSeance]: apres }) });
    return ecrireJSON(CLES.eleves, Object.assign({}, tous, { [idEleve]: eleveModifie }));
  }

  function idCourant() { return lireJSON(CLES.courant, null); }
  function eleveCourant() { const id = idCourant(); return id ? eleve(id) : null; }
  function choisirEleve(id) { ecrireJSON(CLES.courant, id); }

  function toutEffacer() {
    try {
      localStorage.removeItem(CLES.eleves);
      localStorage.removeItem(CLES.courant);
    } catch (e) { disponible = false; }
  }

  D6.stockage = {
    CLES, reglages, modifierReglages, listeEleves, eleve, creerEleve, supprimerEleve,
    enregistrerResultat, eleveCourant, choisirEleve, toutEffacer,
    estDisponible: () => disponible
  };
})(window.D6);
