// Écrans de l'élève : choix du profil, modules, séances, bilan. Réglages : thème, taille du texte, voix.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el, vider } = D6.outils;
  const S = D6.stockage;
  let principal = null;

  // Deux façons de garder les élèves : sur ce poste (mode autonome) ou sur le PC du professeur (mode classe).
  // Les deux offrent la même interface : courant, enregistrer, deconnecter, libelle.
  const profilLocal = {
    courant: () => S.eleveCourant(),
    enregistrer: (e, s, b) => Promise.resolve(S.enregistrerResultat(e.id, s.id, b)),
    deconnecter: () => S.choisirEleve(null),
    libelle: e => `${e.prenom} (${e.classe})`
  };
  const modeClasse = () => !!(D6.classe && D6.classe.estActif());
  const profil = () => (modeClasse() ? D6.classe.profil : profilLocal);

  // Étoiles affichées : pleines et vides
  function etoilesEl(n, max) {
    const total = max || 3;
    return el('span', { class: 'etoiles', role: 'img', 'aria-label': `${n} ${n > 1 ? 'étoiles' : 'étoile'} sur ${total}` },
      Array.from({ length: total }, (_, i) => el('span', { class: i < n ? 'pleine' : 'vide', 'aria-hidden': 'true', text: '★' })));
  }

  function ecran(titre, enfants, classe) {
    vider(principal);
    const h1 = el('h1', { tabindex: '-1', text: titre });
    principal.appendChild(el('section', { class: 'ecran ' + (classe || '') }, [h1].concat(enfants)));
    h1.focus();
    window.scrollTo(0, 0);
  }

  function bouton(texteBouton, action, classe) {
    const b = el('button', { type: 'button', class: 'btn ' + (classe || ''), text: texteBouton });
    b.addEventListener('click', action);
    return b;
  }

  function majEntete() {
    const e = profil().courant();
    const zone = document.getElementById('entete-eleve');
    vider(zone);
    if (e) {
      zone.appendChild(el('span', { class: 'nom-eleve', text: profil().libelle(e) }));
      zone.appendChild(el('button', { type: 'button', class: 'btn btn-discret', 'data-action': 'changerEleve', text: 'Changer d\'élève' }));
    }
  }

  function appliquerReglages() {
    const r = S.reglages();
    document.body.classList.toggle('sombre', r.theme === 'sombre');
    document.documentElement.classList.toggle('grand-texte', r.grandTexte);
    const etat = { theme: r.theme === 'sombre', grandTexte: r.grandTexte, lectureAuto: r.lectureAuto };
    document.querySelectorAll('[data-reglage]').forEach(b => b.setAttribute('aria-pressed', String(etat[b.dataset.reglage])));
  }

  // Écran 1 : qui êtes-vous ?
  function choixEleve() {
    profil().deconnecter();
    majEntete();
    if (modeClasse()) {
      D6.classe.ecranConnexion({ ecran, bouton, surConnecte: () => { majEntete(); modules(); } });
      return;
    }
    const eleves = S.listeEleves();
    const liste = el('div', { class: 'liste-eleves' }, eleves.map(e =>
      bouton(`${e.prenom} · ${e.classe}`, () => { S.choisirEleve(e.id); majEntete(); modules(); }, 'btn-eleve')));
    ecran('Bienvenue !', [
      el('p', { class: 'intro', text: eleves.length ? 'Qui êtes-vous ? Cliquez sur votre prénom.' : 'Pour commencer, créez votre profil.' }),
      liste,
      el('div', { class: 'actions' }, [bouton('Je suis nouveau ou nouvelle', nouvelEleve, 'btn-primaire')]),
      S.estDisponible() ? null : el('p', { class: 'alerte', text: 'Ce navigateur ne permet pas d\'enregistrer les résultats. Prévenez votre professeur.' }),
      el('p', { class: 'lien-prof' }, bouton('Espace professeur', () => D6.prof.ouvrir(principal, choixEleve), 'btn-discret'))
    ], 'ecran-accueil');
  }

  function nouvelEleve() {
    const prenom = el('input', { id: 'champ-prenom', type: 'text', maxlength: '30', autocomplete: 'off', required: true });
    const classe = el('input', { id: 'champ-classe', type: 'text', maxlength: '10', autocomplete: 'off', placeholder: '6e2', required: true });
    const erreur = el('p', { class: 'alerte', 'aria-live': 'polite' });
    const formulaire = el('form', { class: 'formulaire', novalidate: true }, [
      el('label', { for: 'champ-prenom', text: 'Votre prénom' }), prenom,
      el('label', { for: 'champ-classe', text: 'Votre classe' }), classe,
      erreur,
      el('div', { class: 'actions' }, [
        el('button', { type: 'submit', class: 'btn btn-primaire', text: 'Valider' }),
        bouton('Retour', choixEleve)
      ])
    ]);
    formulaire.addEventListener('submit', ev => {
      ev.preventDefault();
      const res = S.creerEleve(prenom.value, classe.value);
      if (res.erreur) { erreur.textContent = res.erreur; return; }
      S.choisirEleve(res.eleve.id);
      majEntete();
      modules();
    });
    ecran('Nouveau profil', [el('p', { class: 'intro', text: 'Écrivez seulement votre prénom, sans votre nom de famille.' }), formulaire]);
    prenom.focus();
  }

  function etoilesModule(e, m) {
    const dispo = m.seances.filter(s => !s.bientot);
    const gagnees = dispo.reduce((t, s) => t + ((e.resultats[s.id] || {}).meilleur || 0), 0);
    return { gagnees, total: dispo.length * 3 };
  }

  // Écran 2 : les modules
  function modules() {
    const e = profil().courant();
    if (!e) { choixEleve(); return; }
    const cartes = D6.modules.map(m => {
      const ouvert = m.seances.some(s => !s.bientot);
      const { gagnees, total } = etoilesModule(e, m);
      const carte = el('button', { type: 'button', class: 'carte-module mod-' + m.couleur + (ouvert ? '' : ' ferme'), disabled: !ouvert }, [
        el('span', { class: 'numero', text: 'Module ' + m.ordre }),
        el('span', { class: 'titre', text: m.titre }),
        el('span', { class: 'resume', text: m.resume }),
        el('span', { class: 'etat', text: ouvert ? `${gagnees} / ${total} ★` : 'Bientôt' })
      ]);
      if (ouvert) carte.addEventListener('click', () => module(m.id));
      return carte;
    });
    ecran(`Bonjour ${e.prenom} !`, [
      el('p', { class: 'intro', text: 'Choisissez un module. On commence par manipuler, puis on représente, et enfin on écrit avec des nombres.' }),
      el('div', { class: 'grille-modules' }, cartes)
    ]);
  }

  // Écran 3 : les séances d'un module
  function module(idModule) {
    const e = profil().courant();
    const m = D6.trouverModule(idModule);
    if (!e || !m) { modules(); return; }
    const cartes = m.seances.map((s, i) => {
      const res = e.resultats[s.id];
      const contenu = [
        el('span', { class: 'numero', text: 'Séance ' + (i + 1) }),
        el('span', { class: 'titre', text: s.titre }),
        el('span', { class: 'resume', text: s.resume || '' }),
        s.bientot ? el('span', { class: 'etat', text: 'Bientôt' }) : etoilesEl(res ? res.meilleur : 0)
      ];
      const carte = el('button', { type: 'button', class: 'carte-seance mod-' + m.couleur + (s.bientot ? ' ferme' : ''), disabled: !!s.bientot }, contenu);
      if (!s.bientot) carte.addEventListener('click', () => lancerSeance(s.id));
      return carte;
    });
    ecran(m.titre, [
      el('p', { class: 'intro', text: m.resume }),
      el('div', { class: 'liste-seances' }, cartes),
      el('div', { class: 'actions' }, bouton('Retour aux modules', modules))
    ]);
  }

  function lancerSeance(idSeance) {
    const trouve = D6.trouverSeance(idSeance);
    if (!trouve) { modules(); return; }
    const suivre = modeClasse() ? D6.classe.evenement : () => {};
    suivre({ type: 'seance', seanceId: trouve.seance.id, seanceTitre: trouve.seance.titre });
    D6.seance.lancer(principal, trouve.module, trouve.seance, {
      surQuitter: () => { suivre({ type: 'quitter' }); module(trouve.module.id); },
      surFin: b => { suivre({ type: 'fin' }); bilan(trouve.module, trouve.seance, b); },
      surEvenement: suivre
    });
    const h1 = principal.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); }
  }

  // Écran 4 : bilan de la séance
  async function bilan(m, s, b) {
    const e = profil().courant();
    const enregistre = e ? await profil().enregistrer(e, s, b) : false;
    const messages = {
      3: 'Excellent travail !',
      2: 'Bon travail ! Recommencez la séance quand vous voulez pour gagner la troisième étoile.',
      1: 'Vous avez terminé la séance. Recommencez-la : vous ferez encore mieux la prochaine fois !'
    };
    const dispo = m.seances.filter(x => !x.bientot);
    const suivante = dispo[dispo.findIndex(x => x.id === s.id) + 1];
    const phrase = messages[b.etoiles];
    ecran('Séance terminée !', [
      el('div', { class: 'bilan mod-' + m.couleur }, [
        etoilesEl(b.etoiles),
        el('p', { class: 'bilan-message', text: phrase }),
        el('p', { text: `Exercices réussis du premier coup : ${b.reussisPremierCoup} sur ${b.nbExercices}.` }),
        enregistre === 'attente' ? el('p', { class: 'info-attente', text: 'Pas de connexion avec le PC du professeur pour l\'instant. Votre résultat est gardé sur ce poste : il sera envoyé tout seul dès que la connexion reviendra. Vous pouvez continuer.' })
          : enregistre ? null : el('p', { class: 'alerte', text: modeClasse()
          ? 'Attention : ce résultat n\'a pas pu être envoyé au PC du professeur. Prévenez votre professeur.'
          : 'Attention : ce résultat n\'a pas pu être enregistré sur ce poste.' })
      ]),
      el('div', { class: 'actions' }, [
        suivante ? bouton('Séance suivante', () => lancerSeance(suivante.id), 'btn-primaire') : null,
        bouton('Recommencer la séance', () => lancerSeance(s.id), suivante ? '' : 'btn-primaire'),
        bouton('Retour aux séances', () => module(m.id))
      ])
    ]);
    D6.voix.lireSiAuto('Séance terminée. ' + phrase);
  }

  const ACTIONS = {
    accueil: () => (profil().courant() ? modules() : choixEleve()),
    changerEleve: choixEleve,
    theme: () => { S.modifierReglages({ theme: S.reglages().theme === 'sombre' ? 'clair' : 'sombre' }); appliquerReglages(); },
    grandTexte: () => { S.modifierReglages({ grandTexte: !S.reglages().grandTexte }); appliquerReglages(); },
    lectureAuto: () => {
      const actif = !S.reglages().lectureAuto;
      S.modifierReglages({ lectureAuto: actif });
      appliquerReglages();
      if (actif) D6.voix.lire('La lecture automatique des consignes est activée.'); else D6.voix.arreter();
    }
  };

  async function demarrer() {
    principal = document.getElementById('principal');
    if (D6.classe && await D6.classe.detecter()) await D6.classe.reprendre();
    document.addEventListener('click', ev => {
      const cible = ev.target.closest('[data-action]');
      if (cible && ACTIONS[cible.dataset.action]) { D6.voix.arreter(); ACTIONS[cible.dataset.action](); }
    });
    if (!D6.voix.disponible()) document.querySelector('[data-reglage="lectureAuto"]').hidden = true;
    appliquerReglages();
    majEntete();
    ACTIONS.accueil();
  }

  D6.app = { demarrer, etoilesEl };
  document.addEventListener('DOMContentLoaded', demarrer);
})(window.D6);
