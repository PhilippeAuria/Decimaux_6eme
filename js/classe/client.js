// Mode classe, côté élève : l'appli parle au PC du professeur (même adresse que la page).
// Sans serveur (site de la Forge, fichier ouvert depuis le disque), l'appli reste en mode autonome.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el, vider } = D6.outils;
  const INTERVALLE_PRESENCE = 5000;
  const CLE_ELEVE = 'decimaux6-classe-eleve';
  const CLE_ATTENTE = 'decimaux6-classe-attente';
  const DELAI_RENVOI_MS = 7 * 86400000; // au-delà, un résultat gardé est abandonné
  const DUREE_INFO_MS = 8000;

  const etat = { actif: false, classes: [], eleve: null, minuterie: null, minuterieInfo: null, aAgi: false, connexionPerdue: false, messageAffiche: null };

  async function api(methode, chemin, corps) {
    let reponse;
    try {
      reponse = await fetch(chemin, {
        method: methode, cache: 'no-store',
        headers: corps ? { 'Content-Type': 'application/json' } : {},
        body: corps ? JSON.stringify(corps) : undefined
      });
    } catch (e) {
      throw erreurReseau();
    }
    const donnees = await reponse.json().catch(() => null);
    if (!reponse.ok) {
      // 5xx : le serveur a un souci passager, on pourra réessayer ; 4xx : demande refusée pour de bon
      if (reponse.status >= 500) throw erreurReseau();
      throw new Error((donnees && donnees.erreur) || 'Le PC du professeur ne répond pas.');
    }
    return donnees;
  }

  function erreurReseau() {
    const e = new Error('Le PC du professeur ne répond pas. Prévenez votre professeur.');
    e.reseau = true;
    return e;
  }

  // Le mode classe est actif si la page vient du serveur du professeur
  async function detecter() {
    if (!/^https?:$/.test(window.location.protocol)) return false;
    try {
      const d = await api('GET', 'api/etat');
      etat.actif = !!(d && d.modeClasse);
      etat.classes = d.classes || [];
      if (etat.actif && attente.lire().length) envoyerAttente();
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
    const change = etat.connexionPerdue === ok;
    etat.connexionPerdue = !ok;
    if (change) majAlerte();
    if (ok && attente.lire().length) envoyerAttente();
  }

  function majAlerte() {
    const zone = document.getElementById('alerte-connexion');
    if (!zone) return;
    const n = attente.lire().length;
    const resultats = n === 0 ? '' : n === 1
      ? ' Votre résultat est gardé sur ce poste : il sera envoyé tout seul.'
      : ` Vos ${n} résultats sont gardés sur ce poste : ils seront envoyés tout seuls.`;
    zone.textContent = 'La connexion avec le PC du professeur est coupée. Continuez : elle reviendra toute seule.' + resultats;
    zone.hidden = !etat.connexionPerdue;
  }

  // Message bref et rassurant quand les résultats gardés sont bien arrivés
  function annoncerEnvoi(n) {
    const zone = document.getElementById('info-envoi');
    if (!zone) return;
    zone.textContent = n === 1 ? 'La connexion est revenue : votre résultat a bien été envoyé au professeur.'
      : `La connexion est revenue : vos ${n} résultats ont bien été envoyés au professeur.`;
    zone.hidden = false;
    clearTimeout(etat.minuterieInfo);
    etat.minuterieInfo = setTimeout(() => { zone.hidden = true; }, DUREE_INFO_MS);
  }

  // Résultats en attente : gardés sur le poste (même après un rechargement de la page) tant que le PC
  // du professeur ne les a pas reçus. Si le navigateur n'a pas de stockage, ils restent en mémoire.
  const attente = (function () {
    let memoire = [];
    function lire() {
      try {
        const brut = localStorage.getItem(CLE_ATTENTE);
        if (brut === null) return memoire;
        const liste = JSON.parse(brut);
        return Array.isArray(liste) ? liste.filter(r => Date.now() - r.fini < DELAI_RENVOI_MS) : [];
      } catch (e) { return memoire; }
    }
    function ecrire(liste) {
      memoire = liste;
      try {
        if (liste.length) localStorage.setItem(CLE_ATTENTE, JSON.stringify(liste));
        else localStorage.removeItem(CLE_ATTENTE);
      } catch (e) { /* stockage plein ou interdit : la copie en mémoire suffit tant que la page reste ouverte */ }
    }
    return {
      lire,
      ajouter: r => ecrire(lire().concat([r])),
      retirer: id => ecrire(lire().filter(r => r.envoiId !== id))
    };
  })();

  let envoiEnCours = null;
  function envoyerAttente() {
    if (!envoiEnCours) envoiEnCours = viderAttente().finally(() => { envoiEnCours = null; });
    return envoiEnCours;
  }

  async function viderAttente() {
    let envoyes = 0;
    for (const r of attente.lire()) {
      try {
        await api('POST', 'api/resultats', r);
        attente.retirer(r.envoiId);
        envoyes++;
      } catch (e) {
        if (e.reseau) break; // toujours coupé : on réessaiera au prochain battement
        attente.retirer(r.envoiId); // refusé par le serveur (élève supprimé...) : inutile d'insister
      }
    }
    majAlerte();
    if (envoyes) annoncerEnvoi(envoyes);
  }

  function nouvelIdEnvoi() {
    const octets = new Uint8Array(12);
    crypto.getRandomValues(octets);
    return Array.from(octets, o => o.toString(16).padStart(2, '0')).join('');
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

  function noterResultat(seanceId, resultat) {
    if (!etat.eleve || !resultat) return;
    etat.eleve = Object.assign({}, etat.eleve, { resultats: Object.assign({}, etat.eleve.resultats, { [seanceId]: resultat }) });
  }

  // Renvoie true (reçu par le professeur), 'attente' (gardé sur le poste, envoi automatique plus tard)
  // ou false (refusé par le serveur).
  async function enregistrer(eleve, seance, bilan) {
    const envoi = { envoiId: nouvelIdEnvoi(), fini: Date.now(), eleveId: eleve.id, seanceId: seance.id, seanceTitre: seance.titre, bilan };
    try {
      const d = await api('POST', 'api/resultats', envoi);
      noterResultat(seance.id, d.resultat);
      return true;
    } catch (e) {
      if (!e.reseau) return false;
      attente.ajouter(envoi);
      // En attendant, l'élève voit ses étoiles sur ce poste
      const avant = (etat.eleve && etat.eleve.resultats || {})[seance.id] || { meilleur: 0, essais: 0 };
      noterResultat(seance.id, { meilleur: Math.max(avant.meilleur, bilan.etoiles), dernier: bilan.etoiles, essais: avant.essais + 1, date: new Date(envoi.fini).toISOString() });
      signalerConnexion(false);
      majAlerte();
      return 'attente';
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
