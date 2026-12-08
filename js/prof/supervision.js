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
    let tri = 'aide';
    let erreurOuverte = null;
    const dejaAider = new Set();

    const zAdresse = el('div', { class: 'bandeau-adresse' });
    const zChangement = el('div', { class: 'changement-adresse', role: 'alert', hidden: true });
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
      zMessage, zChangement, zAdresse, zChiffres, zAider, zFiltre,
      el('p', { class: 'muet', text: 'Cliquez sur un élève pour voir le détail ou lui envoyer un message.' }),
      zGrille, zDetail,
      el('h2', { text: 'Erreurs les plus fréquentes des séances en cours' }),
      el('p', { class: 'muet', text: 'Cliquez sur une erreur pour voir les élèves qui la font.' }), zErreurs, grand
    ]));

    // Adresse donnée aux élèves en début de séance. Si elle disparaît (Wi-Fi coupé, câble branché...),
    // les élèves ne joignent plus ce PC : on prévient le professeur jusqu'à ce qu'elle revienne.
    let adresseRef = null;
    let adressesAffichees = null;
    let changementSignale = false;

    function suivreAdresse(adresses) {
      if (!adresseRef && adresses.length) adresseRef = adresses[0];
      // L'adresse de référence reste en tête tant qu'elle existe
      const liste = adresses.includes(adresseRef) ? [adresseRef].concat(adresses.filter(a => a !== adresseRef)) : adresses;
      const cle = JSON.stringify(liste);
      if (cle !== adressesAffichees) { adressesAffichees = cle; afficherAdresse(liste); }
      const perdue = adresseRef && !adresses.includes(adresseRef);
      if (!perdue) { changementSignale = false; vider(zChangement); zChangement.hidden = true; return; }
      if (changementSignale) return;
      changementSignale = true;
      E.sonner();
      const court = a => a.replace(/^http:\/\//, '').replace(/\/$/, '');
      vider(zChangement).append(...[
        el('p', { class: 'changement-titre', text: adresses.length ? 'Attention : l\'adresse de ce PC a changé.' : 'Attention : ce PC n\'est plus relié au réseau.' }),
        el('p', { text: `Les élèves ne peuvent plus joindre l'ancienne adresse (${court(adresseRef)}). Ils apparaissent « Déconnecté ».` }),
        el('p', { text: 'Le plus simple : reconnectez ce PC au même réseau qu\'avant (le même Wi-Fi ; si un câble réseau vient d\'être branché, débranchez-le). L\'ancienne adresse reviendra et les élèves se reconnecteront tout seuls, avec les résultats gardés sur leurs postes.' }),
        adresses.length ? el('p', { text: `Sinon, faites taper à tous les élèves la nouvelle adresse : ${court(adresses[0])}. Les résultats gardés sur leurs postes pendant la coupure ne partiront alors pas.` }) : null,
        adresses.length ? E.bouton('Garder la nouvelle adresse', () => { adresseRef = adresses[0]; adressesAffichees = null; changementSignale = false; suivreAdresse(dernieresDonnees ? dernieresDonnees.adresses : adresses); }) : null
      ].filter(Boolean));
      zChangement.hidden = false;
    }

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
      const lignes = trier(E.trierEleves(d.eleves.filter(x => !E.filtre.classeId || x.classeId === E.filtre.classeId))
        .map(eleve => {
          const direct = directParId.get(eleve.id) || null;
          return { eleve, direct, etat: E.etatEleve(direct, seuils, d.maintenant) };
        }));

      const compte = code => lignes.filter(l => l.etat.code === code).length;
      const connectes = lignes.filter(l => !['absent', 'deconnecte'].includes(l.etat.code)).length;
      const enSeance = lignes.filter(l => l.direct && l.direct.seanceId && l.direct.notes && !['absent', 'deconnecte'].includes(l.etat.code));
      const notes = enSeance.reduce((t, l) => t + l.direct.notes, 0), reussis = enSeance.reduce((t, l) => t + l.direct.reussis, 0);
      const tauxClasse = notes ? reussis / notes : null;
      vider(zChiffres).append(
        chiffre('Connectés', `${connectes} / ${lignes.length}`),
        chiffre('Réussite de la classe', tauxClasse === null ? '·' : D6.bilans.pourcent(tauxClasse), tauxClasse === null ? '' : 'chiffre-taux taux-' + D6.bilans.niveau(tauxClasse)),
        chiffre('À aider', compte('aide'), compte('aide') ? 'chiffre-danger' : ''),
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

      afficherErreurs(lignes);

      if (selection) majDetail(lignes.find(l => l.eleve.id === selection));
    }

    function trier(lignes) {
      const ORDRE = { aide: 0, inactif: 1, ok: 2, menu: 3, fini: 4, deconnecte: 5, absent: 6 };
      const avance = l => (l.etat.code === 'fini' ? 2 : l.direct && l.direct.total ? l.direct.exercice / l.direct.total : -1);
      if (tri === 'aide') return lignes.slice().sort((a, b) => ORDRE[a.etat.code] - ORDRE[b.etat.code]);
      if (tri === 'avancement') return lignes.slice().sort((a, b) => avance(b) - avance(a));
      return lignes;
    }

    // Erreurs des séances en cours (élèves affichés), avec les élèves qui les font
    function afficherErreurs(lignes) {
      const parType = new Map();
      lignes.forEach(l => Object.entries((l.direct && l.direct.seanceId && l.direct.erreursCompte) || {}).forEach(([t, n]) => {
        if (!parType.has(t)) parType.set(t, { t, n: 0, eleves: [] });
        const x = parType.get(t);
        x.n += n;
        x.eleves.push(`${E.nomComplet(l.eleve)} (${n})`);
      }));
      const erreurs = [...parType.values()].sort((a, b) => b.eleves.length - a.eleves.length || b.n - a.n).slice(0, 8);
      const max = erreurs.length ? Math.max(...erreurs.map(x => x.eleves.length)) : 1;
      vider(zErreurs).appendChild(erreurs.length
        ? el('ul', { class: 'barres-erreurs' }, erreurs.map(x => {
          const barre = el('span', { class: 'barre-erreur' });
          barre.style.width = Math.round(100 * x.eleves.length / max) + '%';
          const ouverte = erreurOuverte === x.t;
          const b = E.bouton(D6.libelleErreur(x.t), () => { erreurOuverte = ouverte ? null : x.t; afficherErreurs(lignes); }, 'btn-lien', { 'aria-expanded': String(ouverte) });
          return el('li', {}, [b, el('span', { class: 'piste' }, barre), el('strong', { text: `${x.eleves.length} ${x.eleves.length > 1 ? 'élèves' : 'élève'}` }),
            ouverte ? el('p', { class: 'eleves-erreur', text: x.eleves.sort((a, c) => a.localeCompare(c, 'fr')).join(', ') }) : null]);
        }))
        : el('p', { class: 'muet', text: 'Aucune erreur pour le moment.' }));
    }

    // Les étapes de la séance en petits segments : faites, en cours, à venir
    function etapes(direct, etat) {
      if (!direct || !direct.seanceId || !direct.phases || !direct.phases.length) return null;
      const rang = etat.code === 'fini' ? direct.phases.length : direct.phases.indexOf(direct.phaseId);
      return el('span', { class: 'etapes-tuile', 'aria-hidden': 'true' }, direct.phases.map((p, i) =>
        el('span', { class: 'etape-tuile' + (i < rang ? ' faite' : i === rang ? ' en-cours' : ''), title: (D6.phase(p) || {}).nom || p })));
    }

    function tuile(l) {
      const { eleve, direct, etat } = l;
      let ligne = etat.code === 'absent' ? 'Pas connecté aujourd\'hui' : '';
      if (direct && direct.seanceId) ligne = `${direct.seanceTitre} · ${direct.phase} · ${direct.exercice}/${direct.total}`;
      if (etat.code === 'fini' && direct) ligne = direct.seanceTitre;
      const taux = direct && direct.seanceId && direct.notes ? direct.reussis / direct.notes : null;
      const res = direct && eleve.resultats[direct.seanceId];
      const msg = direct && direct.dernierMessage;
      // Pour un élève à aider : sa dernière erreur, et combien de fois il l'a faite dans cette séance
      const derniere = direct && direct.dernieresErreurs.length ? direct.dernieresErreurs[direct.dernieresErreurs.length - 1] : null;
      const alerte = etat.code === 'aide' && derniere ? `${D6.libelleErreur(derniere)} (${(direct.erreursCompte || {})[derniere] || 1} fois)` : etat.code === 'inactif' ? etat.raison : '';
      const t = el('button', { type: 'button', class: `tuile-eleve etat-${etat.code}` + (selection === eleve.id ? ' choisie' : ''), 'aria-pressed': String(selection === eleve.id) }, [
        el('span', { class: 'tuile-haut' }, [
          el('span', { class: 'tuile-nom', text: E.nomComplet(eleve) }),
          etat.code === 'ok' && taux !== null
            ? el('span', { class: 'pastille pastille-taux taux-' + D6.bilans.niveau(taux), text: D6.bilans.pourcent(taux), title: 'Réussis du premier coup dans cette séance' })
            : el('span', { class: 'pastille', text: etat.libelle + (taux !== null && !['absent', 'deconnecte'].includes(etat.code) ? ' · ' + D6.bilans.pourcent(taux) : '') })
        ]),
        etapes(direct, etat),
        el('span', { class: 'tuile-ligne', text: ligne }),
        alerte ? el('span', { class: 'tuile-alerte', text: alerte }) : null,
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
        suivreAdresse(d.adresses || []);
        const premier = !dernieresDonnees;
        dernieresDonnees = d;
        if (premier) {
          const choixTri = el('select', { 'aria-label': 'Ordre des élèves' }, [['aide', "À aider d'abord"], ['alpha', 'Ordre alphabétique'], ['avancement', "Les plus avancés d'abord"]]
            .map(([v, t]) => el('option', { value: v, text: t, selected: v === tri })));
          choixTri.addEventListener('change', () => { tri = choixTri.value; majVue(dernieresDonnees); });
          vider(zFiltre).append(el('label', { text: 'Classe : ' }), E.selectClasse(d.config.classes, () => majVue(dernieresDonnees)),
            el('label', { text: 'Trier : ' }), choixTri);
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
