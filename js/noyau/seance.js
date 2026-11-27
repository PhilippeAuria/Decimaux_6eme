// Déroulé d'une séance : les exercices s'enchaînent, avec des aides de plus en plus fortes.
// 1re erreur : un message. 2e erreur : une aide visuelle. 3e erreur : la réponse est montrée et expliquée.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el, svg, vider, texte, oral, choisir } = D6.outils;
  const ESSAIS_MAX = 3;
  const SEUIL_3_ETOILES = 0.85;
  const SEUIL_2_ETOILES = 0.5;
  const BRAVO = ['Bravo !', 'C\'est juste !', 'Très bien !', 'Parfait !', 'Exactement !'];

  function iconeHautParleur() {
    return svg('svg', { viewBox: '0 0 24 24', class: 'icone', 'aria-hidden': 'true' }, [
      svg('path', { d: 'M4 9h4l5-4v14l-5-4H4z' }),
      svg('path', { d: 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', class: 'trait' })
    ]);
  }

  function boutonEcouter(lireTexte, libelle) {
    const b = el('button', { type: 'button', class: 'btn-ecouter', 'aria-label': libelle, title: libelle }, iconeHautParleur());
    b.addEventListener('click', () => D6.voix.lire(lireTexte()));
    if (!D6.voix.disponible()) b.hidden = true;
    return b;
  }

  // Calcule les étoiles à partir des exercices réussis du premier coup
  function etoiles(reussis, total) {
    if (!total) return 3;
    const p = reussis / total;
    return p >= SEUIL_3_ETOILES ? 3 : p >= SEUIL_2_ETOILES ? 2 : 1;
  }

  function aplatir(seance) {
    return seance.etapes.flatMap(etape => {
      const liste = etape.generer ? etape.generer() : etape.exercices;
      return liste.map(ex => ({ phase: etape.phase, ex }));
    });
  }

  function lancer(conteneur, module, seance, rappels) {
    const exercices = aplatir(seance);
    const phasesPresentes = D6.PHASES.filter(p => exercices.some(e => e.phase === p.id));
    const etat = { index: 0, essais: 0, erreurs: {}, reussisPremierCoup: 0, nbNotes: 0, debut: Date.now(), detail: [], erreursExercice: [] };
    // Détail de chaque exercice noté, pour l'onglet « Exercices » du fichier Excel du professeur
    const noterExercice = resultat => {
      const { phase, ex } = exercices[etat.index];
      etat.detail.push({ numero: etat.index + 1, phase, type: ex.type, consigne: oral(ex.consigne).slice(0, 120), resultat, essais: etat.essais, erreurs: etat.erreursExercice.slice() });
    };
    // Suivi en direct par le professeur (mode classe) : on signale chaque étape importante
    const signaler = evt => { if (rappels.surEvenement) rappels.surEvenement(evt); };

    vider(conteneur);
    const quitter = el('button', { type: 'button', class: 'btn btn-discret', text: 'Quitter la séance' });
    quitter.addEventListener('click', () => {
      if (window.confirm('Voulez-vous quitter la séance ? Ce que vous avez fait dans cette séance ne sera pas enregistré.')) {
        D6.voix.arreter();
        rappels.surQuitter();
      }
    });
    const listePhases = el('ol', { class: 'phases', 'aria-label': 'Les étapes de la séance' });
    const barre = el('span', { class: 'barre-remplie' });
    const compteur = el('span', { class: 'compteur' });
    const carte = el('article', { class: 'carte-exercice' });

    conteneur.appendChild(el('section', { class: 'seance mod-' + module.couleur }, [
      el('div', { class: 'seance-entete' }, [
        el('div', {}, [el('p', { class: 'surtitre', text: module.titre }), el('h1', { text: seance.titre })]),
        quitter
      ]),
      listePhases,
      el('div', { class: 'progression' }, [el('span', { class: 'barre' }, barre), compteur]),
      carte
    ]));

    function majProgression(phaseId) {
      vider(listePhases);
      const rang = phasesPresentes.findIndex(p => p.id === phaseId);
      phasesPresentes.forEach((p, i) => listePhases.appendChild(el('li', {
        class: 'phase phase-' + p.id + (i < rang ? ' faite' : i === rang ? ' en-cours' : ''),
        'aria-current': i === rang ? 'step' : null, text: p.nom
      })));
      barre.style.width = Math.round(100 * etat.index / exercices.length) + '%';
      compteur.textContent = `Exercice ${etat.index + 1} sur ${exercices.length}`;
    }

    function afficherExercice() {
      const { phase, ex } = exercices[etat.index];
      const def = D6.activites[ex.type];
      if (!def) throw new Error('Activité inconnue : ' + ex.type);
      etat.essais = 0;
      etat.erreursExercice = [];
      majProgression(phase);
      signaler({ type: 'exercice', phase: D6.phase(phase).nom, phaseId: phase, phases: phasesPresentes.map(p => p.id), exercice: etat.index + 1, total: exercices.length });
      vider(carte);
      carte.className = 'carte-exercice phase-' + phase;

      const zone = el('div', { class: 'zone-activite' });
      const retour = el('div', { class: 'retour', 'aria-live': 'polite' });
      const bouton = el('button', { type: 'button', class: 'btn btn-primaire', text: def.nonNote ? 'J\'ai compris' : 'Valider' });
      const consigneTexte = () => oral(ex.consigne);

      carte.appendChild(el('p', { class: 'etiquette-phase', text: D6.phase(phase).nom }));
      carte.appendChild(el('div', { class: 'consigne' }, [boutonEcouter(consigneTexte, 'Écouter la consigne'), el('p', {}, texte(ex.consigne))]));
      carte.appendChild(zone);
      carte.appendChild(retour);
      carte.appendChild(el('div', { class: 'actions' }, bouton));

      const instance = def.creer(zone, ex);
      let termine = false;

      function message(genre, segments) {
        vider(retour);
        if (!segments || !segments.length) return;
        const lu = oral(segments);
        retour.appendChild(el('div', { class: 'message message-' + genre }, [
          boutonEcouter(() => lu, 'Écouter le message'), el('p', {}, texte(segments))
        ]));
        D6.voix.lireSiAuto(lu);
      }

      function terminer(genre, segments) {
        termine = true;
        message(genre, segments);
        bouton.textContent = etat.index + 1 < exercices.length ? 'Continuer' : 'Voir mon bilan';
        bouton.focus();
      }

      bouton.addEventListener('click', () => {
        if (termine || def.nonNote) { suivant(); return; }
        const res = instance.verifier();
        if (res.vide) { message('neutre', [res.message]); return; }
        if (res.ok) {
          etat.nbNotes += 1;
          if (etat.essais === 0) etat.reussisPremierCoup += 1;
          noterExercice(etat.essais === 0 ? 'premier' : 'apres');
          signaler({ type: 'reussite' });
          const plus = instance.reussite ? instance.reussite() : null;
          terminer('succes', [choisir(BRAVO) + ' '].concat(plus || []));
          return;
        }
        etat.essais += 1;
        etat.erreurs[res.erreur] = (etat.erreurs[res.erreur] || 0) + 1;
        if (res.erreur) etat.erreursExercice.push(res.erreur);
        signaler({ type: 'essai', erreur: res.erreur });
        if (etat.essais >= ESSAIS_MAX) {
          etat.nbNotes += 1;
          noterExercice('solution');
          signaler({ type: 'solution' });
          terminer('solution', ['Regardez bien la réponse. '].concat(instance.solution() || []));
        } else if (etat.essais === 2 && instance.aide) {
          message('aide', [res.message, ' '].concat(instance.aide() || []));
        } else {
          message('erreur', [res.message, ' Essayez encore.']);
        }
      });

      D6.voix.lireSiAuto(def.nonNote && instance.oral ? consigneTexte() + ' ' + instance.oral() : consigneTexte());
    }

    function suivant() {
      D6.voix.arreter();
      etat.index += 1;
      if (etat.index < exercices.length) { afficherExercice(); window.scrollTo(0, 0); return; }
      rappels.surFin({
        etoiles: etoiles(etat.reussisPremierCoup, etat.nbNotes),
        erreurs: etat.erreurs,
        reussisPremierCoup: etat.reussisPremierCoup,
        nbExercices: etat.nbNotes,
        exercices: etat.detail,
        duree: Math.round((Date.now() - etat.debut) / 1000)
      });
    }

    afficherExercice();
  }

  D6.seance = { lancer, etoiles, boutonEcouter };
})(window.D6);
