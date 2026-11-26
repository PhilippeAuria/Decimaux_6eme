// Onglet « Supervision » : suivi en direct de la classe, élèves à aider, messages aux élèves.
'use strict';
(function (D6) {
  const { el, svg, vider } = D6.outils;
  const E = D6.espace;
  const RAFRAICHISSEMENT_MS = 3000;
  const MESSAGES_PRETS = ['Je viens vous voir.', 'Relisez la consigne.', 'Prenez la règle pour mesurer.', 'Comptez bien toutes les parts.', 'Bravo, continuez !'];

  function qrSvg(texte) {
    const m = D6.qrcode.matrice(texte);
    const n = m.length + 8;
    const chemins = [];
    m.forEach((ligne, y) => ligne.forEach((noir, x) => { if (noir) chemins.push(`M${x + 4} ${y + 4}h1v1h-1z`); }));
    return svg('svg', { viewBox: `0 0 ${n} ${n}`, class: 'qr', role: 'img', 'aria-label': 'QR code de l\'adresse ' + texte, 'shape-rendering': 'crispEdges' }, [
      svg('rect', { width: n, height: n, fill: '#ffffff' }),
      svg('path', { d: chemins.join(''), fill: '#000000' })
    ]);
  }

  function ouvrir(conteneur) {
    let minuterie = null;
    let selection = null;
    let dernieresDonnees = null;
    const dejaAider = new Set();

    const zAdresse = el('div', { class: 'bandeau-adresse' });
    const zChiffres = el('div', { class: 'chiffres' });
    const zAider = el('div', { class: 'zone-aider', 'aria-live': 'polite' });
    const zFiltre = el('div', { class: 'ligne-filtre' });
    const zGrille = el('div', { class: 'grille-eleves' });
    const zDetail = el('div', { class: 'detail-eleve' });
    const zErreurs = el('div', { class: 'erreurs-seance' });
    const zMessage = el('p', { class: 'alerte', 'aria-live': 'polite' });
    const grand = el('dialog', { class: 'projection' });

    vider(conteneur).appendChild(el('section', { class: 'ecran' }, [
      el('h1', { tabindex: '-1', text: 'Supervision de la classe' }),
      zMessage, zAdresse, zChiffres, zAider, zFiltre,
      el('p', { class: 'muet', text: 'Cliquez sur un élève pour voir le détail ou lui envoyer un message.' }),
      zGrille, zDetail,
      el('h2', { text: 'Erreurs les plus fréquentes depuis le lancement' }), zErreurs, grand
    ]));

    function afficherAdresse(adresses) {
      vider(zAdresse);
      if (!adresses.length) {
        zAdresse.appendChild(el('p', { class: 'alerte', text: 'Ce PC n\'est relié à aucun réseau : les élèves ne pourront pas se connecter.' }));
        return;
      }
      const principale = adresses[0];
      zAdresse.appendChild(el('div', {}, [
        el('p', { class: 'muet', text: 'Adresse à taper par les élèves dans leur navigateur :' }),
        el('p', { class: 'adresse', text: principale.replace(/^http:\/\//, '').replace(/\/$/, '') }),
        adresses.length > 1 ? el('p', { class: 'muet', text: 'Autres adresses possibles : ' + adresses.slice(1).join(' · ') }) : null
      ]));
      zAdresse.appendChild(el('div', { class: 'qr-petit' }, qrSvg(principale)));
      zAdresse.appendChild(E.bouton('Projeter l\'adresse', () => {
        vider(grand).appendChild(el('div', { class: 'projection-contenu' }, [
          el('p', { class: 'projection-texte', text: 'Ouvrez votre navigateur et tapez :' }),
          el('p', { class: 'projection-adresse', text: principale.replace(/^http:\/\//, '').replace(/\/$/, '') }),
          el('div', { class: 'qr-grand' }, qrSvg(principale)),
          E.bouton('Fermer', () => grand.close(), 'btn-primaire')
        ]));
        grand.showModal();
      }, 'btn-primaire'));
    }

    function chiffre(libelle, valeur, classe) {
      return el('div', { class: 'chiffre ' + (classe || '') }, [el('span', { class: 'chiffre-libelle', text: libelle }), el('span', { class: 'chiffre-valeur', text: valeur })]);
    }

    function majVue(d) {
      const seuils = d.config.seuils;
      const directParId = new Map((d.direct || []).map(x => [x.id, x]));
      const lignes = E.trierEleves(d.eleves.filter(x => !E.filtre.classeId || x.classeId === E.filtre.classeId))
        .map(eleve => {
          const direct = directParId.get(eleve.id) || null;
          return { eleve, direct, etat: E.etatEleve(direct, seuils, d.maintenant) };
        });

      const compte = code => lignes.filter(l => l.etat.code === code).length;
      const connectes = lignes.filter(l => !['absent', 'deconnecte'].includes(l.etat.code)).length;
      vider(zChiffres).append(
        chiffre('Connectés', `${connectes} / ${lignes.length}`),
        chiffre('À aider', compte('aide'), compte('aide') ? 'chiffre-alerte' : ''),
        chiffre('Inactifs', compte('inactif'), compte('inactif') ? 'chiffre-alerte' : ''),
        chiffre('Séance terminée', compte('fini'), 'chiffre-ok')
      );

      // Alerte sonore quand un élève passe « À aider »
      const aiderMaintenant = lignes.filter(l => l.etat.code === 'aide' || l.etat.code === 'inactif');
      const nouveaux = lignes.filter(l => l.etat.code === 'aide' && !dejaAider.has(l.eleve.id));
      dejaAider.clear();
      lignes.filter(l => l.etat.code === 'aide').forEach(l => dejaAider.add(l.eleve.id));
      if (nouveaux.length && dernieresDonnees) E.sonner();

      vider(zAider);
      if (aiderMaintenant.length) {
        zAider.appendChild(el('h2', { text: 'À aider maintenant' }));
        zAider.appendChild(el('ul', { class: 'liste-aider' }, aiderMaintenant.map(l => {
          const b = E.bouton(E.nomComplet(l.eleve), () => choisir(l.eleve.id), 'btn-lien');
          return el('li', {}, [b, ` · ${l.etat.raison}${l.direct.seanceTitre ? ' (' + l.direct.seanceTitre + ', exercice ' + l.direct.exercice + ')' : ''}`]);
        })));
      }

      vider(zGrille);
      if (!lignes.length) {
        zGrille.appendChild(el('p', { class: 'muet grille-vide', text: d.config.classes.length
          ? 'Aucun élève inscrit pour le moment. Les élèves s\'inscrivent eux-mêmes à leur première connexion.'
          : 'Commencez par créer vos classes dans l\'onglet « Paramétrage » : les élèves les choisiront dans un menu.' }));
      }
      lignes.forEach(l => zGrille.appendChild(tuile(l)));

      const erreurs = Object.keys(d.erreursSeance || {}).map(t => ({ t, n: d.erreursSeance[t] })).sort((a, b) => b.n - a.n).slice(0, 8);
      const max = erreurs.length ? erreurs[0].n : 1;
      vider(zErreurs).appendChild(erreurs.length
        ? el('ul', { class: 'barres-erreurs' }, erreurs.map(x => {
          const barre = el('span', { class: 'barre-erreur' });
          barre.style.width = Math.round(100 * x.n / max) + '%';
          return el('li', {}, [el('span', { text: D6.libelleErreur(x.t) }), el('span', { class: 'piste' }, barre), el('strong', { text: x.n })]);
        }))
        : el('p', { class: 'muet', text: 'Aucune erreur pour le moment.' }));

      if (selection) majDetail(lignes.find(l => l.eleve.id === selection));
    }

    function tuile(l) {
      const { eleve, direct, etat } = l;
      const barre = el('span', { class: 'barre-remplie' });
      barre.style.width = direct && direct.total ? Math.round(100 * (etat.code === 'fini' ? 1 : (direct.exercice - 1) / direct.total)) + '%' : '0';
      let ligne = etat.code === 'absent' ? 'Pas connecté aujourd\'hui' : '';
      if (direct && direct.seanceId) ligne = `${direct.seanceTitre} · ${direct.phase} · ${direct.exercice}/${direct.total}`;
      if (etat.code === 'fini' && direct) ligne = direct.seanceTitre;
      const res = direct && eleve.resultats[direct.seanceId];
      const msg = direct && direct.dernierMessage;
      const t = el('button', { type: 'button', class: `tuile-eleve etat-${etat.code}` + (selection === eleve.id ? ' choisie' : ''), 'aria-pressed': String(selection === eleve.id) }, [
        el('span', { class: 'tuile-haut' }, [el('span', { class: 'tuile-nom', text: E.nomComplet(eleve) }), el('span', { class: 'pastille', text: etat.libelle })]),
        el('span', { class: 'barre' }, barre),
        el('span', { class: 'tuile-ligne', text: ligne }),
        etat.code === 'fini' && res ? el('span', { class: 'tuile-ligne' }, E.etoiles(res.dernier)) : null,
        msg ? el('span', { class: 'tuile-message', text: msg.lu ? 'Message lu' : 'Message envoyé, pas encore lu' }) : null
      ]);
      t.addEventListener('click', () => choisir(eleve.id));
      return t;
    }

    // Détail d'un élève et envoi de message (le formulaire n'est pas redessiné à chaque rafraîchissement)
    const zInfos = el('div');
    const champ = el('input', { type: 'text', id: 'champ-message', maxlength: '200', placeholder: 'Votre message', autocomplete: 'off' });
    const retourMessage = el('p', { class: 'muet', 'aria-live': 'polite' });
    async function envoyer(texte) {
      if (!selection || !texte.trim()) { retourMessage.textContent = 'Écrivez un message ou choisissez-en un.'; return; }
      try {
        await E.api('POST', 'api/prof/message', { eleveId: selection, texte });
        retourMessage.textContent = 'Message envoyé : il s\'affiche en grand sur l\'écran de l\'élève.';
        champ.value = '';
        rafraichir();
      } catch (e) { retourMessage.textContent = e.message; }
    }
    const formulaire = el('form', { class: 'form-message', novalidate: true }, [
      el('label', { for: 'champ-message', text: 'Envoyer un message à cet élève' }),
      el('div', { class: 'messages-prets' }, MESSAGES_PRETS.map(m => E.bouton(m, () => envoyer(m), 'btn-discret'))),
      el('div', { class: 'ligne-message' }, [champ, el('button', { type: 'submit', class: 'btn btn-primaire', text: 'Envoyer' })]),
      retourMessage
    ]);
    formulaire.addEventListener('submit', ev => { ev.preventDefault(); envoyer(champ.value); });

    function choisir(id) {
      selection = selection === id ? null : id;
      retourMessage.textContent = '';
      vider(zDetail);
      if (!selection) return;
      zDetail.append(zInfos, formulaire);
      if (dernieresDonnees) majVue(dernieresDonnees);
      zDetail.scrollIntoView({ block: 'nearest' });
    }

    function majDetail(l) {
      if (!l) { selection = null; vider(zDetail); return; }
      const { eleve, direct, etat } = l;
      const maintenant = dernieresDonnees.maintenant;
      const infos = [el('h2', { text: `${eleve.prenom} ${eleve.nom} · ${eleve.classe}` }), el('p', { class: 'muet', text: `Code : ${eleve.code} · ${etat.libelle}${etat.raison ? ' : ' + etat.raison : ''}` })];
      if (direct && direct.seanceId) {
        const depuis = direct.debutExercice ? Math.floor((maintenant - direct.debutExercice) / 60000) : 0;
        infos.push(el('p', { text: `${direct.seanceTitre} · ${direct.phase} · exercice ${direct.exercice} sur ${direct.total}` + (direct.debutExercice ? ` · depuis ${depuis} min · ${direct.essaisExercice} erreur${direct.essaisExercice > 1 ? 's' : ''} sur cet exercice` : '') }));
      }
      if (direct && direct.dernieresErreurs.length) {
        // Les 2 dernières erreurs, la plus récente en premier (le serveur en garde 5).
        const recentes = direct.dernieresErreurs.slice(-2).reverse();
        const textes = recentes.length === 2 && recentes[0] === recentes[1]
          ? [D6.libelleErreur(recentes[0]) + ' (deux fois de suite)']
          : recentes.map(t => D6.libelleErreur(t));
        infos.push(el('h3', { class: 'titre-erreurs-eleve', text: recentes.length > 1 ? 'Dernières erreurs' : 'Dernière erreur' }));
        infos.push(el('ul', { class: 'erreurs-eleve' }, textes.map(t => el('li', { text: t }))));
      }
      vider(zInfos).append(...infos);
    }

    async function rafraichir() {
      try {
        const d = await E.api('GET', 'api/prof/etat');
        zMessage.textContent = '';
        if (!dernieresDonnees) afficherAdresse(d.adresses);
        const premier = !dernieresDonnees;
        dernieresDonnees = d;
        if (premier) {
          vider(zFiltre).append(el('label', { text: 'Classe : ' }), E.selectClasse(d.config.classes, () => majVue(dernieresDonnees)));
        }
        majVue(d);
      } catch (e) { zMessage.textContent = e.message; }
    }

    rafraichir();
    minuterie = setInterval(rafraichir, RAFRAICHISSEMENT_MS);
    return { fermer: () => clearInterval(minuterie) };
  }

  D6.supervision = { ouvrir };
})(window.D6);
