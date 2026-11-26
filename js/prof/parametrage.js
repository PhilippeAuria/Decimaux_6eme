// Onglet « Paramétrage » : classes proposées aux élèves, seuils de blocage, alerte sonore.
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;
  const E = D6.espace;
  const SEUILS = [
    { cle: 'blocageMinutes', libelle: 'Élève « à aider » s\'il reste sur le même exercice pendant (minutes)', min: 1, max: 15, defaut: 3 },
    { cle: 'blocageErreurs', libelle: 'Élève « à aider » après ce nombre d\'erreurs sans réussir un exercice du premier coup', min: 2, max: 8, defaut: 3 },
    { cle: 'inactifMinutes', libelle: 'Élève « inactif » sans aucune action pendant (minutes)', min: 2, max: 20, defaut: 5 }
  ];

  function ouvrir(conteneur) {
    let classes = [];
    const message = el('p', { class: 'message-param', 'aria-live': 'polite' });
    const zClasses = el('div');
    const zSeuils = el('div');

    vider(conteneur).appendChild(el('section', { class: 'ecran' }, [
      el('h1', { tabindex: '-1', text: 'Paramétrage' }),
      message,
      el('h2', { text: 'Mes classes' }),
      el('p', { class: 'muet', text: 'Les classes visibles sont proposées aux élèves dans un menu, à leur première connexion. Écrivez-les comme dans votre collège.' }),
      zClasses,
      el('h2', { text: 'Seuils de la supervision' }),
      zSeuils,
      el('h2', { text: 'Alerte sonore' }),
      el('p', { class: 'muet', text: 'Un son court retentit quand un élève passe « à aider ». Le bouton « Son » en haut de la page le coupe ou le remet en un clic.' })
    ]));

    function dire(texte, erreur) { message.textContent = texte; message.classList.toggle('alerte', !!erreur); }

    function dessinerClasses() {
      const lignes = classes.map((c, i) => {
        const nom = el('input', { type: 'text', value: c.nom, maxlength: '30', 'aria-label': 'Nom de la classe' });
        nom.addEventListener('input', () => { classes = classes.map((x, j) => (j === i ? Object.assign({}, x, { nom: nom.value }) : x)); });
        const masquee = el('input', { type: 'checkbox', id: 'masquee-' + i, checked: c.masquee });
        masquee.addEventListener('change', () => { classes = classes.map((x, j) => (j === i ? Object.assign({}, x, { masquee: masquee.checked }) : x)); });
        const deplacer = d => () => {
          const k = i + d;
          if (k < 0 || k >= classes.length) return;
          const copie = classes.slice();
          [copie[i], copie[k]] = [copie[k], copie[i]];
          classes = copie;
          dessinerClasses();
        };
        return el('li', { class: 'ligne-classe' }, [
          nom,
          el('label', { for: 'masquee-' + i, class: 'case' }, [masquee, ' Masquée']),
          E.bouton('Monter', deplacer(-1), 'btn-discret', { 'aria-label': 'Monter ' + c.nom }),
          E.bouton('Descendre', deplacer(1), 'btn-discret', { 'aria-label': 'Descendre ' + c.nom }),
          E.bouton('Supprimer', () => { classes = classes.filter((_, j) => j !== i); dessinerClasses(); }, 'btn-discret btn-danger')
        ]);
      });
      const nouvelle = el('input', { type: 'text', id: 'nouvelle-classe', maxlength: '30', placeholder: '6e2' });
      const ajouter = () => {
        if (!nouvelle.value.trim()) { dire('Écrivez le nom de la classe à ajouter.', true); return; }
        classes = classes.concat([{ nom: nouvelle.value.trim(), masquee: false }]);
        dessinerClasses();
        document.getElementById('nouvelle-classe').focus();
      };
      nouvelle.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ajouter(); } });
      vider(zClasses).append(
        lignes.length ? el('ul', { class: 'liste-classes' }, lignes) : el('p', { class: 'muet', text: 'Aucune classe pour le moment.' }),
        el('div', { class: 'ligne-filtre' }, [el('label', { for: 'nouvelle-classe', text: 'Nouvelle classe : ' }), nouvelle, E.bouton('Ajouter', ajouter)]),
        el('div', { class: 'actions actions-gauche' }, E.bouton('Enregistrer les classes', () => enregistrer({ classes }), 'btn-primaire'))
      );
    }

    function dessinerSeuils(seuils) {
      const champs = SEUILS.map(s => {
        const champ = el('input', { type: 'number', id: 'seuil-' + s.cle, min: String(s.min), max: String(s.max), step: '1', value: String(seuils[s.cle]) });
        return { s, champ, ligne: el('div', { class: 'ligne-seuil' }, [el('label', { for: 'seuil-' + s.cle, text: s.libelle }), champ, el('span', { class: 'muet', text: `de ${s.min} à ${s.max}` })]) };
      });
      const lire = () => {
        const r = {};
        for (const { s, champ } of champs) {
          const v = Number(champ.value);
          if (!Number.isInteger(v) || v < s.min || v > s.max) { dire(`Choisissez un nombre entier entre ${s.min} et ${s.max}.`, true); champ.focus(); return null; }
          r[s.cle] = v;
        }
        return r;
      };
      vider(zSeuils).append(...champs.map(c => c.ligne), el('div', { class: 'actions actions-gauche' }, [
        E.bouton('Enregistrer les seuils', () => { const s = lire(); if (s) enregistrer({ seuils: s }); }, 'btn-primaire'),
        E.bouton('Revenir aux valeurs de départ', () => {
          const s = {};
          SEUILS.forEach(x => { s[x.cle] = x.defaut; });
          enregistrer({ seuils: s });
        })
      ]));
    }

    async function enregistrer(modif) {
      try {
        const d = await E.api('POST', 'api/prof/config', modif);
        afficher(d.config);
        dire('C\'est enregistré.');
      } catch (e) { dire(e.message, true); }
    }

    function afficher(config) {
      classes = config.classes.map(c => ({ id: c.id, nom: c.nom, masquee: c.masquee }));
      dessinerClasses();
      dessinerSeuils(config.seuils);
    }

    E.api('GET', 'api/prof/etat').then(d => afficher(d.config)).catch(e => dire(e.message, true));
    return { fermer: () => {} };
  }

  D6.parametrage = { ouvrir };
})(window.D6);
