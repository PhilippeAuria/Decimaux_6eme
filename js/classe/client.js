// Mode classe, côté élève : l'appli parle au PC du professeur (même adresse que la page).
// Sans serveur (site de la Forge, fichier ouvert depuis le disque), l'appli reste en mode autonome.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el, vider } = D6.outils;
  const INTERVALLE_PRESENCE = 5000;
  const CLE_ELEVE = 'decimaux6-classe-eleve';

  const etat = { actif: false, classes: [], eleve: null, minuterie: null, aAgi: false, connexionPerdue: false, messageAffiche: null };

  async function api(methode, chemin, corps) {
    let reponse;
    try {
      reponse = await fetch(chemin, {
        method: methode, cache: 'no-store',
        headers: corps ? { 'Content-Type': 'application/json' } : {},
        body: corps ? JSON.stringify(corps) : undefined
      });
    } catch (e) {
      throw new Error('Le PC du professeur ne répond pas. Prévenez votre professeur.');
    }
    const donnees = await reponse.json().catch(() => null);
    if (!reponse.ok) throw new Error((donnees && donnees.erreur) || 'Le PC du professeur ne répond pas.');
    return donnees;
  }

  // Le mode classe est actif si la page vient du serveur du professeur
  async function detecter() {
    if (!/^https?:$/.test(window.location.protocol)) return false;
    try {
      const d = await api('GET', 'api/etat');
      etat.actif = !!(d && d.modeClasse);
      etat.classes = d.classes || [];
    } catch (e) {
      etat.actif = false;
    }
    return etat.actif;
  }

  async function chargerClasses() {
    const d = await api('GET', 'api/etat');
    etat.classes = d.classes || [];
    return etat.classes;
  }

  function signalerConnexion(ok) {
    if (etat.connexionPerdue === !ok) return;
    etat.connexionPerdue = !ok;
    const zone = document.getElementById('alerte-connexion');
    if (zone) zone.hidden = ok;
  }

  // Présence toutes les 5 secondes : dit au professeur que l'élève est là, et récupère ses messages
  async function battre() {
    if (!etat.eleve) return;
    const actif = etat.aAgi;
    etat.aAgi = false;
    try {
      const d = await api('POST', 'api/presence', { eleveId: etat.eleve.id, actif });
      signalerConnexion(true);
      afficherMessages(d.messages || []);
    } catch (e) {
      signalerConnexion(false);
    }
  }

  function demarrerPresence() {
    arreterPresence();
    battre();
    etat.minuterie = setInterval(battre, INTERVALLE_PRESENCE);
  }
  function arreterPresence() { if (etat.minuterie) clearInterval(etat.minuterie); etat.minuterie = null; }

  // Message du professeur : un bandeau bien visible, qui reste jusqu'à ce que l'élève clique sur « J'ai lu »
  function afficherMessages(messages) {
    const bandeau = document.getElementById('bandeau-message');
    if (!bandeau) return;
    const premier = messages[0];
    if (!premier) { if (!etat.messageAffiche) bandeau.hidden = true; return; }
    if (etat.messageAffiche === premier.id) return;
    etat.messageAffiche = premier.id;
    const bouton = el('button', { type: 'button', class: 'btn btn-primaire', text: 'J\'ai lu' });
    bouton.addEventListener('click', async () => {
      bandeau.hidden = true;
      etat.messageAffiche = null;
      try { await api('POST', 'api/messages/lu', { eleveId: etat.eleve.id, messageId: premier.id }); } catch (e) { signalerConnexion(false); }
      battre();
    });
    vider(bandeau).appendChild(el('div', { class: 'bandeau-contenu' }, [
      el('p', { class: 'bandeau-titre', text: 'Message de votre professeur' }),
      el('p', { class: 'bandeau-texte', text: premier.texte }),
      bouton
    ]));
    bandeau.hidden = false;
    bouton.focus();
    D6.voix.lire('Message de votre professeur. ' + premier.texte);
  }

  function noterAction() { etat.aAgi = true; }
  document.addEventListener('pointerdown', noterAction, true);
  document.addEventListener('keydown', noterAction, true);

  async function connecter(eleve) {
    etat.eleve = eleve;
    try { localStorage.setItem(CLE_ELEVE, eleve.id); } catch (e) { /* poste sans stockage : l'élève se reconnectera */ }
    demarrerPresence();
    return eleve;
  }

  // Au rechargement de la page, on reprend l'élève de ce poste s'il existe encore
  async function reprendre() {
    let id = null;
    try { id = localStorage.getItem(CLE_ELEVE); } catch (e) { return null; }
    if (!id) return null;
    try {
      const d = await api('POST', 'api/eleves/connexion', { id });
      return connecter(d.eleve);
    } catch (e) {
      deconnecter();
      return null;
    }
  }

  function deconnecter() {
    arreterPresence();
    etat.eleve = null;
    try { localStorage.removeItem(CLE_ELEVE); } catch (e) { /* rien à effacer */ }
  }

  // Événements de la séance, pour le suivi en direct du professeur
  function evenement(evt) {
    if (!etat.eleve) return;
    api('POST', 'api/evenement', Object.assign({ eleveId: etat.eleve.id }, evt))
      .then(() => signalerConnexion(true))
      .catch(() => signalerConnexion(false));
  }

  async function enregistrer(eleve, seance, bilan) {
    try {
      const d = await api('POST', 'api/resultats', { eleveId: eleve.id, seanceId: seance.id, seanceTitre: seance.titre, bilan });
      etat.eleve = Object.assign({}, etat.eleve, { resultats: Object.assign({}, etat.eleve.resultats, { [seance.id]: d.resultat }) });
      return true;
    } catch (e) {
      signalerConnexion(false);
      return false;
    }
  }

  D6.classe = {
    api, detecter, chargerClasses, connecter, reprendre, evenement,
    estActif: () => etat.actif,
    classes: () => etat.classes,
    // Même interface que le profil local (voir app.js)
    profil: {
      courant: () => etat.eleve,
      enregistrer,
      deconnecter,
      libelle: e => `${e.prenom} ${e.nom} (${e.classe}) · code ${e.code}`
    }
  };
})(window.D6);
