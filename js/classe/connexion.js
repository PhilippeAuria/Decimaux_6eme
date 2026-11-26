// Mode classe, côté élève : choisir sa classe puis son nom, ou s'inscrire la première fois.
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;

  // outils : { ecran, bouton, surConnecte }
  function ouvrir(outils) {
    const { ecran, bouton } = outils;

    async function terminer(eleve, nouveau) {
      await D6.classe.connecter(eleve);
      if (nouveau) afficherCode(eleve); else outils.surConnecte();
    }

    function lienProf() {
      const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
      return local ? el('p', { class: 'lien-prof' }, el('a', { href: 'prof.html', class: 'btn btn-discret', text: 'Espace professeur' })) : null;
    }

    async function accueil() {
      let classes;
      try { classes = await D6.classe.chargerClasses(); } catch (e) {
        ecran('Bienvenue !', [el('p', { class: 'alerte', text: e.message }), el('div', { class: 'actions' }, bouton('Réessayer', accueil, 'btn-primaire'))]);
        return;
      }
      if (!classes.length) {
        ecran('Bienvenue !', [
          el('p', { class: 'intro', text: 'Votre professeur n\'a pas encore créé les classes. Attendez un instant, puis cliquez sur « Réessayer ».' }),
          el('div', { class: 'actions' }, bouton('Réessayer', accueil, 'btn-primaire')),
          lienProf()
        ]);
        return;
      }
      const choix = el('select', { id: 'choix-classe' }, [el('option', { value: '', text: 'Choisissez votre classe' })]
        .concat(classes.map(c => el('option', { value: c.id, text: c.nom }))));
      const liste = el('div', { class: 'liste-eleves', 'aria-live': 'polite' });
      const erreur = el('p', { class: 'alerte', 'aria-live': 'polite' });
      const inscrireBtn = bouton('Je ne suis pas dans la liste', () => inscription(choix.value), 'btn-primaire');
      inscrireBtn.hidden = true;

      choix.addEventListener('change', async () => {
        vider(liste);
        erreur.textContent = '';
        inscrireBtn.hidden = !choix.value;
        if (!choix.value) return;
        try {
          const d = await D6.classe.api('GET', 'api/eleves?classe=' + encodeURIComponent(choix.value));
          if (!d.eleves.length) liste.appendChild(el('p', { class: 'muet', text: 'Personne n\'est encore inscrit dans cette classe.' }));
          d.eleves.forEach(e => liste.appendChild(bouton(`${e.nom} ${e.prenom}`, () => seConnecter({ id: e.id }), 'btn-eleve')));
        } catch (e) { erreur.textContent = e.message; }
      });

      async function seConnecter(cle) {
        try { const d = await D6.classe.api('POST', 'api/eleves/connexion', cle); await terminer(d.eleve, false); } catch (e) { erreur.textContent = e.message; }
      }

      ecran('Bienvenue !', [
        el('p', { class: 'intro', text: 'Choisissez votre classe, puis cliquez sur votre nom.' }),
        el('div', { class: 'formulaire' }, [el('label', { for: 'choix-classe', text: 'Votre classe' }), choix]),
        liste, erreur,
        el('div', { class: 'actions' }, [inscrireBtn]),
        lienProf()
      ], 'ecran-accueil');
      choix.focus();
    }

    function inscription(classeId) {
      const nom = el('input', { id: 'champ-nom', type: 'text', maxlength: '40', autocomplete: 'off' });
      const prenom = el('input', { id: 'champ-prenom', type: 'text', maxlength: '40', autocomplete: 'off' });
      const classe = el('select', { id: 'champ-classe' }, D6.classe.classes().map(c => el('option', { value: c.id, text: c.nom, selected: c.id === classeId })));
      const erreur = el('p', { class: 'alerte', 'aria-live': 'polite' });
      const formulaire = el('form', { class: 'formulaire', novalidate: true }, [
        el('label', { for: 'champ-nom', text: 'Votre nom de famille' }), nom,
        el('label', { for: 'champ-prenom', text: 'Votre prénom' }), prenom,
        el('label', { for: 'champ-classe', text: 'Votre classe' }), classe,
        erreur,
        el('div', { class: 'actions' }, [el('button', { type: 'submit', class: 'btn btn-primaire', text: 'Valider' }), bouton('Retour', accueil)])
      ]);
      async function envoyer(nouveau) {
        try {
          const d = await D6.classe.api('POST', 'api/eleves/inscription', { nom: nom.value, prenom: prenom.value, classeId: classe.value, nouveau });
          if (d.doublon) { doublon(d.doublon, () => envoyer(true)); return; }
          await terminer(d.eleve, true);
        } catch (e) { erreur.textContent = e.message; }
      }
      formulaire.addEventListener('submit', ev => { ev.preventDefault(); envoyer(false); });
      ecran('Première connexion', [el('p', { class: 'intro', text: 'Écrivez votre nom et votre prénom, puis choisissez votre classe.' }), formulaire]);
      nom.focus();
    }

    function doublon(existant, creerQuandMeme) {
      const erreur = el('p', { class: 'alerte', 'aria-live': 'polite' });
      ecran('Est-ce vous ?', [
        el('p', { class: 'intro', text: `Un élève ${existant.prenom} ${existant.nom} est déjà inscrit en ${existant.classe}.` }),
        el('div', { class: 'actions' }, [
          bouton('Oui, c\'est moi', async () => {
            try {
              const d = await D6.classe.api('POST', 'api/eleves/connexion', { id: existant.id });
              await terminer(d.eleve, false);
            } catch (e) { erreur.textContent = e.message; }
          }, 'btn-primaire'),
          bouton('Non, je suis un autre élève', creerQuandMeme)
        ]),
        erreur
      ]);
    }

    function afficherCode(eleve) {
      ecran('Votre code', [
        el('p', { class: 'intro', text: `Bienvenue ${eleve.prenom} ! Voici votre code personnel. Notez-le dans votre cahier : il vous servira plus tard.` }),
        el('p', { class: 'code-eleve', 'aria-label': 'Votre code : ' + eleve.code.split('').join(' '), text: eleve.code }),
        el('div', { class: 'actions' }, bouton('Commencer', outils.surConnecte, 'btn-primaire'))
      ]);
    }

    accueil();
  }

  D6.classe.ecranConnexion = ouvrir;
})(window.D6);
