// QR code (mode octets, correction d'erreurs M, versions 1 à 10), écrit sans bibliothèque externe.
// Méthode de la norme ISO 18004, d'après l'implémentation de référence de Project Nayuki (licence MIT).
'use strict';
(function (racine) {
  // Pour chaque version : [codewords au total, codewords de correction par bloc, nombre de blocs] (niveau M)
  const VERSIONS = [null, [26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2],
    [172, 16, 4], [196, 18, 4], [242, 22, 4], [292, 22, 5], [346, 26, 5]];
  const ALIGNEMENTS = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const NIVEAU_M = 0;

  function multiplier(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }

  function diviseur(degre) {
    const r = new Array(degre).fill(0);
    r[degre - 1] = 1;
    let base = 1;
    for (let i = 0; i < degre; i++) {
      for (let j = 0; j < r.length; j++) {
        r[j] = multiplier(r[j], base);
        if (j + 1 < r.length) r[j] ^= r[j + 1];
      }
      base = multiplier(base, 0x02);
    }
    return r;
  }

  function reste(donnees, div) {
    const r = new Array(div.length).fill(0);
    donnees.forEach(b => {
      const facteur = b ^ r.shift();
      r.push(0);
      div.forEach((c, i) => { r[i] ^= multiplier(c, facteur); });
    });
    return r;
  }

  function encoderDonnees(octets, version) {
    const [total, ec, nbBlocs] = VERSIONS[version];
    const capacite = (total - ec * nbBlocs) * 8;
    const bits = [];
    const ajouter = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    ajouter(4, 4);
    ajouter(octets.length, version < 10 ? 8 : 16);
    octets.forEach(o => ajouter(o, 8));
    ajouter(0, Math.min(4, capacite - bits.length));
    ajouter(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < capacite; pad ^= 0xEC ^ 0x11) ajouter(pad, 8);
    const cw = [];
    for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    return cw;
  }

  function entrelacer(donnees, version) {
    const [total, ec, nbBlocs] = VERSIONS[version];
    const nbCourts = nbBlocs - total % nbBlocs;
    const longCourt = Math.floor(total / nbBlocs);
    const div = diviseur(ec);
    const blocs = [];
    for (let i = 0, k = 0; i < nbBlocs; i++) {
      const dat = donnees.slice(k, k + longCourt - ec + (i < nbCourts ? 0 : 1));
      k += dat.length;
      const corr = reste(dat, div);
      if (i < nbCourts) dat.push(0);
      blocs.push(dat.concat(corr));
    }
    const resultat = [];
    for (let i = 0; i < blocs[0].length; i++) {
      blocs.forEach((b, j) => { if (i !== longCourt - ec || j >= nbCourts) resultat.push(b[i]); });
    }
    return resultat;
  }

  function construire(version, codewords, masque) {
    const taille = version * 4 + 17;
    const m = Array.from({ length: taille }, () => new Array(taille).fill(false));
    const fonction = Array.from({ length: taille }, () => new Array(taille).fill(false));
    const poser = (x, y, noir) => { m[y][x] = noir; fonction[y][x] = true; };

    for (let i = 0; i < taille; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
    [[3, 3], [taille - 4, 3], [3, taille - 4]].forEach(([cx, cy]) => {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          const x = cx + dx, y = cy + dy;
          if (x >= 0 && x < taille && y >= 0 && y < taille) poser(x, y, d !== 2 && d !== 4);
        }
      }
    });
    const pos = ALIGNEMENTS[version];
    const dernier = pos.length - 1;
    pos.forEach((a, i) => pos.forEach((b, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === dernier) || (i === dernier && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
    poserFormat(poser, taille, masque);
    if (version >= 7) {
      let r = version;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const bits = version << 12 | r;
      for (let i = 0; i < 18; i++) {
        const noir = ((bits >>> i) & 1) === 1;
        const a = taille - 11 + i % 3, b = Math.floor(i / 3);
        poser(a, b, noir);
        poser(b, a, noir);
      }
    }

    let i = 0;
    for (let droite = taille - 1; droite >= 1; droite -= 2) {
      if (droite === 6) droite = 5;
      for (let vert = 0; vert < taille; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = droite - j;
          const y = ((droite + 1) & 2) === 0 ? taille - 1 - vert : vert;
          if (!fonction[y][x] && i < codewords.length * 8) {
            m[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
            i++;
          }
        }
      }
    }
    for (let y = 0; y < taille; y++) {
      for (let x = 0; x < taille; x++) if (!fonction[y][x] && condition(masque, x, y)) m[y][x] = !m[y][x];
    }
    return m;
  }

  function condition(masque, x, y) {
    switch (masque) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return x * y % 2 + x * y % 3 === 0;
      case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
      default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
    }
  }

  function poserFormat(poser, taille, masque) {
    const donnees = NIVEAU_M << 3 | masque;
    let r = donnees;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const bits = (donnees << 10 | r) ^ 0x5412;
    const bit = i => ((bits >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) poser(8, i, bit(i));
    poser(8, 7, bit(6));
    poser(8, 8, bit(7));
    poser(7, 8, bit(8));
    for (let i = 9; i < 15; i++) poser(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) poser(taille - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) poser(8, taille - 15 + i, bit(i));
    poser(8, taille - 8, true);
  }

  // Pénalité simplifiée (règles 1, 2 et 4) pour choisir un masque lisible
  function penalite(m) {
    const n = m.length;
    let p = 0;
    for (let a = 0; a < n; a++) {
      let lgLigne = 1, lgCol = 1;
      for (let b = 1; b < n; b++) {
        lgLigne = m[a][b] === m[a][b - 1] ? lgLigne + 1 : 1;
        if (lgLigne === 5) p += 3; else if (lgLigne > 5) p += 1;
        lgCol = m[b][a] === m[b - 1][a] ? lgCol + 1 : 1;
        if (lgCol === 5) p += 3; else if (lgCol > 5) p += 1;
      }
    }
    let noirs = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (m[y][x]) noirs++;
        if (y < n - 1 && x < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      }
    }
    return p + Math.floor(Math.abs(noirs * 20 - n * n * 10) / (n * n)) * 10;
  }

  // Renvoie la matrice (tableau de lignes de booléens, vrai = noir)
  function matrice(texte) {
    const octets = Array.from(new TextEncoder().encode(texte));
    let version = 1;
    while (version <= 10) {
      const [total, ec, nbBlocs] = VERSIONS[version];
      if ((total - ec * nbBlocs) * 8 >= 4 + (version < 10 ? 8 : 16) + octets.length * 8) break;
      version++;
    }
    if (version > 10) throw new Error('Texte trop long pour le QR code.');
    const cw = entrelacer(encoderDonnees(octets, version), version);
    let meilleur = null, scoreMin = Infinity;
    for (let masque = 0; masque < 8; masque++) {
      const m = construire(version, cw, masque);
      const score = penalite(m);
      if (score < scoreMin) { scoreMin = score; meilleur = m; }
    }
    return meilleur;
  }

  const api = { matrice, _interne: { diviseur, reste, encoderDonnees } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else racine.D6 = Object.assign(racine.D6 || {}, { qrcode: api });
})(typeof window !== 'undefined' ? window : globalThis);
