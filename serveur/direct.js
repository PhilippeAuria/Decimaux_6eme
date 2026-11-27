// Suivi en direct de la séance (gardé en mémoire seulement) : où en est chaque élève, messages du professeur.
'use strict';
const crypto = require('crypto');

const MESSAGE_MAX = 200;
const EVENEMENTS = new Set(['seance', 'exercice', 'essai', 'reussite', 'solution', 'fin', 'quitter']);
const PHASES = new Set(['decouvrir', 'representer', 'ecrire', 'entrainer', 'defi']);

function creerDirect(horloge) {
  const maintenant = horloge || (() => Date.now());
  const etats = new Map();
  const erreursSeance = {};

  function etat(id) {
    if (!etats.has(id)) etats.set(id, { presence: 0, derniereAction: 0, seanceId: null, seanceTitre: '', phase: '', phaseId: '', phases: [], exercice: 0, total: 0, debutExercice: 0, essaisExercice: 0, erreursSansReussite: 0, notes: 0, reussis: 0, erreursCompte: {}, termine: false, dernieresErreurs: [], messages: [] });
    return etats.get(id);
  }

  // actif : l'élève a cliqué ou tapé depuis la dernière présence (il n'est donc pas inactif)
  function presence(id, actif) {
    const e = etat(id);
    e.presence = maintenant();
    if (actif) e.derniereAction = e.presence;
    return e.messages.filter(m => !m.lu).map(m => ({ id: m.id, texte: m.texte, date: m.date }));
  }

  function texteCourt(v, max) { return String(v || '').slice(0, max); }

  function evenement(id, evt) {
    if (!EVENEMENTS.has(evt.type)) return false;
    const e = etat(id);
    const t = maintenant();
    e.presence = t;
    e.derniereAction = t;
    if (evt.type === 'seance') Object.assign(e, { seanceId: texteCourt(evt.seanceId, 20), seanceTitre: texteCourt(evt.seanceTitre, 80), termine: false, dernieresErreurs: [], erreursSansReussite: 0, notes: 0, reussis: 0, erreursCompte: {}, phaseId: '', phases: [] });
    if (evt.type === 'exercice') {
      const phases = Array.isArray(evt.phases) ? evt.phases.filter(x => PHASES.has(x)).slice(0, 5) : e.phases;
      Object.assign(e, { phase: texteCourt(evt.phase, 30), phaseId: PHASES.has(evt.phaseId) ? evt.phaseId : '', phases, exercice: Number(evt.exercice) || 0, total: Number(evt.total) || 0, debutExercice: t, essaisExercice: 0, termine: false });
    }
    if (evt.type === 'essai') {
      e.essaisExercice += 1;
      e.erreursSansReussite += 1;
      const type = texteCourt(evt.erreur, 40);
      if (type) {
        erreursSeance[type] = (erreursSeance[type] || 0) + 1;
        e.dernieresErreurs = e.dernieresErreurs.concat([type]).slice(-5);
        if (Object.keys(e.erreursCompte).length < 50 || e.erreursCompte[type]) e.erreursCompte = Object.assign({}, e.erreursCompte, { [type]: (e.erreursCompte[type] || 0) + 1 });
      }
    }
    // Les erreurs s'accumulent tant que l'élève ne réussit pas un exercice du premier coup
    if (evt.type === 'reussite' && e.essaisExercice === 0) e.erreursSansReussite = 0;
    // Taux de réussite en direct : exercices réussis du premier coup sur exercices notés
    if (evt.type === 'reussite' || evt.type === 'solution') {
      e.notes += 1;
      if (evt.type === 'reussite' && e.essaisExercice === 0) e.reussis += 1;
    }
    if (evt.type === 'reussite' || evt.type === 'solution') e.debutExercice = 0;
    if (evt.type === 'fin') Object.assign(e, { termine: true, debutExercice: 0 });
    if (evt.type === 'quitter') Object.assign(e, { seanceId: null, seanceTitre: '', phase: '', debutExercice: 0 });
    return true;
  }

  function envoyerMessage(id, texte) {
    const propre = String(texte || '').trim().replace(/\s+/g, ' ').slice(0, MESSAGE_MAX);
    if (!propre) return null;
    const m = { id: crypto.randomBytes(4).toString('hex'), texte: propre, date: maintenant(), lu: false };
    const e = etat(id);
    e.messages = e.messages.concat([m]).slice(-10);
    return m;
  }

  function marquerLu(id, idMessage) {
    const e = etat(id);
    e.messages = e.messages.map(m => (m.id === idMessage ? Object.assign({}, m, { lu: true }) : m));
  }

  function vue() {
    const t = maintenant();
    const liste = [];
    etats.forEach((e, id) => liste.push({
      id, presence: e.presence, derniereAction: e.derniereAction, seanceId: e.seanceId, seanceTitre: e.seanceTitre,
      phase: e.phase, phaseId: e.phaseId, phases: e.phases, exercice: e.exercice, total: e.total, notes: e.notes, reussis: e.reussis, erreursCompte: Object.assign({}, e.erreursCompte), debutExercice: e.debutExercice, essaisExercice: e.essaisExercice, erreursSansReussite: e.erreursSansReussite,
      termine: e.termine, dernieresErreurs: e.dernieresErreurs,
      dernierMessage: e.messages.length ? e.messages[e.messages.length - 1] : null
    }));
    return { maintenant: t, direct: liste, erreursSeance: Object.assign({}, erreursSeance) };
  }

  return { presence, evenement, envoyerMessage, marquerLu, vue };
}

module.exports = { creerDirect, MESSAGE_MAX };
