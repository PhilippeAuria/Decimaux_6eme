// Données du mode classe, enregistrées sur le PC du professeur (dossier « resultats »).
// config.json : classes et seuils ; eleves.json : élèves et meilleurs résultats ;
// historique.jsonl : une ligne par séance terminée (format versionné, pour les exports détaillés).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const VERSION_DONNEES = 1;
const DELAI_RENVOI_MS = 7 * 86400000; // un résultat gardé pendant une coupure garde son heure de fin pendant 7 jours
const SEUILS_DEFAUT = Object.freeze({ blocageMinutes: 3, blocageErreurs: 3, inactifMinutes: 5 });
const BORNES_SEUILS = Object.freeze({ blocageMinutes: [1, 15], blocageErreurs: [2, 8], inactifMinutes: [2, 20] });
const NOM_RE = /^[\p{L}][\p{L} '\-]{0,39}$/u;
const CLASSE_RE = /^[\p{L}\d][\p{L}\d °'\-]{0,29}$/u;
const CONSONNES = 'BDFGKLMNPRSTVZ';
const VOYELLES = 'AEIOU';

class ErreurDonnees extends Error {}

function exiger(condition, message) { if (!condition) throw new ErreurDonnees(message); }
function nettoyer(texte) { return String(texte || '').trim().replace(/\s+/g, ' '); }
// Pour comparer deux noms sans tenir compte des majuscules ni des accents
function cle(texte) { return nettoyer(texte).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function nouvelId(prefixe) { return prefixe + crypto.randomBytes(6).toString('hex'); }

function entierBorne(valeur, [min, max], defaut) {
  const n = Number(valeur);
  return Number.isInteger(n) && n >= min && n <= max ? n : defaut;
}

function normaliserConfig(brute) {
  const seuils = {};
  Object.keys(SEUILS_DEFAUT).forEach(k => {
    seuils[k] = entierBorne((brute.seuils || {})[k], BORNES_SEUILS[k], SEUILS_DEFAUT[k]);
  });
  const classes = Array.isArray(brute.classes) ? brute.classes.filter(c => c && c.id && c.nom) : [];
  return { v: VERSION_DONNEES, classes, seuils };
}

function creerDepot(dossier) {
  fs.mkdirSync(dossier, { recursive: true });
  const chemin = nom => path.join(dossier, nom);

  function lire(nom, defaut) {
    try {
      return JSON.parse(fs.readFileSync(chemin(nom), 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return defaut;
      throw new Error(`Le fichier ${chemin(nom)} est abîmé (${e.message}). Rien n'a été effacé : corrigez-le ou déplacez-le, puis relancez.`);
    }
  }

  // Écriture sûre : on écrit un fichier temporaire, puis on le renomme
  function ecrire(nom, valeur) {
    const tmp = chemin(nom) + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(valeur, null, 1), 'utf8');
    fs.renameSync(tmp, chemin(nom));
  }

  let config = normaliserConfig(lire('config.json', {}));
  let eleves = (lire('eleves.json', { v: VERSION_DONNEES, eleves: {} }).eleves) || {};

  function sauverEleves() { ecrire('eleves.json', { v: VERSION_DONNEES, eleves }); }

  function nomClasse(id) { const c = config.classes.find(x => x.id === id); return c ? c.nom : ''; }

  function codeLibre() {
    const pris = new Set(Object.values(eleves).map(e => e.code));
    for (;;) {
      const t = crypto.randomBytes(4);
      const code = CONSONNES[t[0] % CONSONNES.length] + VOYELLES[t[1] % VOYELLES.length] +
        CONSONNES[t[2] % CONSONNES.length] + VOYELLES[t[3] % VOYELLES.length];
      if (!pris.has(code)) return code;
    }
  }

  function vuePublique(e) {
    return { id: e.id, code: e.code, nom: e.nom, prenom: e.prenom, classeId: e.classeId, classe: nomClasse(e.classeId), resultats: e.resultats || {} };
  }

  function modifierConfig(nouvelle) {
    const classesBrutes = Array.isArray(nouvelle.classes) ? nouvelle.classes : config.classes;
    const vues = new Set();
    const classes = classesBrutes.map(c => {
      const nom = nettoyer(c.nom);
      exiger(CLASSE_RE.test(nom), `Nom de classe incorrect : « ${nom} » (30 caractères au plus).`);
      exiger(!vues.has(cle(nom)), `La classe « ${nom} » est en double.`);
      vues.add(cle(nom));
      return { id: c.id && config.classes.some(x => x.id === c.id) ? c.id : nouvelId('c'), nom, masquee: !!c.masquee };
    });
    config.classes.forEach(ancienne => {
      if (classes.some(c => c.id === ancienne.id)) return;
      const nb = Object.values(eleves).filter(e => e.classeId === ancienne.id).length;
      exiger(nb === 0, `La classe « ${ancienne.nom} » a ${nb} élève(s) : masquez-la au lieu de la supprimer.`);
    });
    config = normaliserConfig({ classes, seuils: Object.assign({}, config.seuils, nouvelle.seuils || {}) });
    ecrire('config.json', config);
    return config;
  }

  function inscrire({ nom, prenom, classeId, nouveau }) {
    const n = nettoyer(nom), p = nettoyer(prenom);
    exiger(NOM_RE.test(n), 'Écrivez votre nom de famille (lettres seulement).');
    exiger(NOM_RE.test(p), 'Écrivez votre prénom (lettres seulement).');
    const classe = config.classes.find(c => c.id === classeId && !c.masquee);
    exiger(classe, 'Choisissez votre classe dans la liste.');
    const meme = Object.values(eleves).find(e => e.classeId === classeId && cle(e.nom) === cle(n) && cle(e.prenom) === cle(p));
    if (meme && !nouveau) return { doublon: { id: meme.id, nom: meme.nom, prenom: meme.prenom, classe: classe.nom } };
    const eleve = { id: nouvelId('e'), code: codeLibre(), nom: n, prenom: p, classeId, cree: new Date().toISOString(), resultats: {} };
    eleves = Object.assign({}, eleves, { [eleve.id]: eleve });
    sauverEleves();
    return { eleve: vuePublique(eleve) };
  }

  function eleve(id) { return eleves[id] ? vuePublique(eleves[id]) : null; }

  function eleveParCode(code) {
    const e = Object.values(eleves).find(x => x.code === String(code || '').trim().toUpperCase());
    return e ? vuePublique(e) : null;
  }

  function elevesDeClasse(classeId) {
    return Object.values(eleves).filter(e => e.classeId === classeId)
      .map(e => ({ id: e.id, nom: e.nom, prenom: e.prenom }))
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr') || a.prenom.localeCompare(b.prenom, 'fr'));
  }

  function tousLesEleves() { return Object.values(eleves).map(vuePublique); }

  function nombre(v, max) { const x = Number(v); return Number.isFinite(x) && x >= 0 && x <= max ? Math.round(x) : 0; }

  // Détail de chaque exercice noté (envoyé par le navigateur de l'élève, donc vérifié champ par champ)
  const PHASES = new Set(['decouvrir', 'representer', 'ecrire', 'entrainer', 'defi']);
  const RESULTATS = new Set(['premier', 'apres', 'solution']);
  function exercicesPropres(liste) {
    if (!Array.isArray(liste)) return [];
    return liste.slice(0, 200).filter(x => x && typeof x === 'object' && RESULTATS.has(x.resultat)).map(x => ({
      numero: nombre(x.numero, 500),
      phase: PHASES.has(x.phase) ? x.phase : '',
      type: /^[a-z0-9\-]{1,30}$/i.test(String(x.type)) ? String(x.type) : '',
      consigne: nettoyer(String(x.consigne || '').replace(/[\u0000-\u001f\u007f]/g, ' ')).slice(0, 120),
      resultat: x.resultat,
      essais: nombre(x.essais, 10),
      erreurs: (Array.isArray(x.erreurs) ? x.erreurs : []).slice(0, 5).filter(t => /^[a-z0-9\-]{1,40}$/i.test(String(t))).map(String)
    }));
  }

  // Identifiants des envois déjà reçus : un résultat renvoyé après une coupure n'est compté qu'une fois
  let envoisRecus = null;
  function dejaRecu(envoiId) {
    if (!envoisRecus) envoisRecus = new Set(historique().map(l => l.envoiId).filter(Boolean));
    return envoisRecus.has(envoiId);
  }

  // Heure de fin donnée par le poste de l'élève (résultat gardé pendant une coupure) :
  // acceptée si elle date de moins de 7 jours et n'est pas dans le futur ; sinon, l'heure du serveur.
  function dateFin(fini) {
    const t = Number(fini);
    const maintenant = Date.now();
    if (!Number.isFinite(t) || t > maintenant + 60000 || t < maintenant - DELAI_RENVOI_MS) return new Date(maintenant).toISOString();
    return new Date(Math.min(t, maintenant)).toISOString();
  }

  // envoi (facultatif) : { envoiId, fini } pour un résultat envoyé par le poste de l'élève
  function enregistrerResultat(eleveId, seanceId, seanceTitre, bilan, envoi) {
    const e = eleves[eleveId];
    exiger(e, 'Élève inconnu.');
    exiger(/^[a-z0-9]{1,20}$/i.test(String(seanceId)), 'Séance inconnue.');
    const envoiId = envoi && typeof envoi.envoiId === 'string' && /^[a-z0-9]{8,40}$/i.test(envoi.envoiId) ? envoi.envoiId : null;
    if (envoiId && dejaRecu(envoiId)) return (e.resultats || {})[String(seanceId)] || null;
    const erreurs = {};
    Object.keys(bilan.erreurs || {}).slice(0, 50).forEach(t => {
      if (/^[a-z0-9\-]{1,40}$/i.test(t)) erreurs[t] = nombre(bilan.erreurs[t], 1000);
    });
    const ligne = {
      v: VERSION_DONNEES, date: dateFin(envoi && envoi.fini), eleveId, seanceId: String(seanceId),
      seanceTitre: nettoyer(seanceTitre).slice(0, 80),
      etoiles: Math.min(3, Math.max(1, nombre(bilan.etoiles, 3))),
      reussisPremierCoup: nombre(bilan.reussisPremierCoup, 500), nbExercices: nombre(bilan.nbExercices, 500),
      duree: nombre(bilan.duree, 86400), erreurs, exercices: exercicesPropres(bilan.exercices)
    };
    if (envoiId) ligne.envoiId = envoiId;
    fs.appendFileSync(chemin('historique.jsonl'), JSON.stringify(ligne) + '\n', 'utf8');
    if (envoiId && envoisRecus) envoisRecus.add(envoiId);
    const avant = (e.resultats || {})[ligne.seanceId] || { meilleur: 0, essais: 0 };
    // Un résultat arrivé en retard ne remplace pas un résultat plus récent
    const plusRecent = !avant.date || ligne.date >= avant.date;
    const apres = {
      meilleur: Math.max(avant.meilleur, ligne.etoiles), essais: avant.essais + 1,
      dernier: plusRecent ? ligne.etoiles : avant.dernier, date: plusRecent ? ligne.date : avant.date
    };
    eleves = Object.assign({}, eleves, { [eleveId]: Object.assign({}, e, { resultats: Object.assign({}, e.resultats, { [ligne.seanceId]: apres }) }) });
    sauverEleves();
    return apres;
  }

  function historique() {
    let texte = '';
    try { texte = fs.readFileSync(chemin('historique.jsonl'), 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    return texte.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
  }

  function supprimerEleve(id) {
    exiger(eleves[id], 'Élève inconnu.');
    const copie = Object.assign({}, eleves);
    delete copie[id];
    eleves = copie;
    sauverEleves();
  }

  return {
    dossier, config: () => config, modifierConfig, nomClasse,
    classesVisibles: () => config.classes.filter(c => !c.masquee).map(c => ({ id: c.id, nom: c.nom })),
    inscrire, eleve, eleveParCode, elevesDeClasse, tousLesEleves, enregistrerResultat, historique, supprimerEleve
  };
}

module.exports = { creerDepot, ErreurDonnees, SEUILS_DEFAUT, BORNES_SEUILS, VERSION_DONNEES };
