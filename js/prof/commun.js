// Espace professeur du mode classe : outils communs aux trois onglets (appels au serveur, état des élèves, son).
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el } = D6.outils;
  const CLE_SON = 'decimaux6-prof-son';
  const PRESENCE_MS = 20000;

  async function api(methode, chemin, corps) {
    let r;
    try {
      r = await fetch(chemin, {
        method: methode, cache: 'no-store',
        headers: corps ? { 'Content-Type': 'application/json' } : {},
        body: corps ? JSON.stringify(corps) : undefined
      });
    } catch (e) {
      throw new Error('Le serveur ne répond pas. Vérifiez que la fenêtre noire de Comprendre les décimaux est toujours ouverte.');
    }
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error((d && d.erreur) || 'Erreur du serveur.');
    return d;
  }

  function bouton(texte, action, classe, attrs) {
    const b = el('button', Object.assign({ type: 'button', class: 'btn ' + (classe || ''), text: texte }, attrs || {}));
    b.addEventListener('click', action);
    return b;
  }

  // État d'un élève, calculé avec les seuils choisis par le professeur
  // Renvoie { code, libelle, raison } ; code : absent, deconnecte, menu, ok, aide, inactif, fini
  function etatEleve(direct, seuils, maintenant) {
    if (!direct || !direct.presence) return { code: 'absent', libelle: 'Absent' };
    if (maintenant - direct.presence > PRESENCE_MS) return { code: 'deconnecte', libelle: 'Déconnecté' };
    if (direct.termine) return { code: 'fini', libelle: 'Terminé' };
    if (!direct.seanceId) return { code: 'menu', libelle: 'Choisit une séance' };
    const surExercice = direct.debutExercice ? maintenant - direct.debutExercice : 0;
    if (direct.erreursSansReussite >= seuils.blocageErreurs) {
      return { code: 'aide', libelle: 'À aider', raison: `${direct.erreursSansReussite} erreurs sans réussir un exercice du premier coup` };
    }
    if (direct.debutExercice && surExercice >= seuils.blocageMinutes * 60000) {
      return { code: 'aide', libelle: 'À aider', raison: `bloqué depuis ${Math.floor(surExercice / 60000)} min sur le même exercice` };
    }
    if (direct.derniereAction && maintenant - direct.derniereAction >= seuils.inactifMinutes * 60000) {
      return { code: 'inactif', libelle: 'Inactif', raison: `aucune action depuis ${Math.floor((maintenant - direct.derniereAction) / 60000)} min` };
    }
    return { code: 'ok', libelle: 'Avance bien' };
  }

  // Alerte sonore : deux notes courtes, produites par le navigateur (aucun fichier son)
  let contexteAudio = null;
  const sonActif = () => { try { return localStorage.getItem(CLE_SON) !== 'non'; } catch (e) { return true; } };

  function preparerAudio() {
    if (contexteAudio || !(window.AudioContext || window.webkitAudioContext)) return;
    contexteAudio = new (window.AudioContext || window.webkitAudioContext)();
  }
  document.addEventListener('pointerdown', preparerAudio, { once: true });

  function sonner() {
    if (!sonActif() || !contexteAudio) return;
    [660, 880].forEach((freq, i) => {
      const osc = contexteAudio.createOscillator();
      const gain = contexteAudio.createGain();
      const debut = contexteAudio.currentTime + i * 0.18;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, debut);
      gain.gain.exponentialRampToValueAtTime(0.25, debut + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, debut + 0.16);
      osc.connect(gain).connect(contexteAudio.destination);
      osc.start(debut);
      osc.stop(debut + 0.17);
    });
  }

  function basculerSon() {
    const actif = !sonActif();
    try { localStorage.setItem(CLE_SON, actif ? 'oui' : 'non'); } catch (e) { /* réglage non retenu */ }
    majBoutonSon();
    if (actif) { preparerAudio(); sonner(); }
  }

  function majBoutonSon() {
    const b = document.getElementById('bouton-son');
    if (!b) return;
    b.setAttribute('aria-pressed', String(sonActif()));
    b.textContent = sonActif() ? 'Son : oui' : 'Son : non';
  }

  function etoiles(n) {
    return el('span', { class: 'etoiles', role: 'img', 'aria-label': `${n} ${n > 1 ? 'étoiles' : 'étoile'} sur 3` },
      [0, 1, 2].map(i => el('span', { class: i < n ? 'pleine' : 'vide', 'aria-hidden': 'true', text: '★' })));
  }

  const nomComplet = e => `${e.nom} ${e.prenom}`;
  const trierEleves = liste => liste.slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr') || a.prenom.localeCompare(b.prenom, 'fr'));

  // Filtre de classe partagé par les onglets
  const filtre = { classeId: '' };
  function selectClasse(classes, surChange) {
    const s = el('select', { 'aria-label': 'Classe affichée' }, [el('option', { value: '', text: 'Toutes les classes' })]
      .concat(classes.map(c => el('option', { value: c.id, text: c.nom + (c.masquee ? ' (masquée)' : ''), selected: c.id === filtre.classeId }))));
    s.addEventListener('change', () => { filtre.classeId = s.value; surChange(); });
    return s;
  }

  D6.espace = { api, bouton, etoiles, etatEleve, sonner, basculerSon, majBoutonSon, nomComplet, trierEleves, filtre, selectClasse };
})(window.D6);
