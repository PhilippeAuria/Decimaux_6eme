// Fabrication d'un classeur Excel (.xlsx) dans le navigateur, sans bibliothèque ni connexion.
// Un fichier .xlsx est une archive ZIP de fichiers XML : on écrit ces XML, puis l'archive (sans compression).
// Utilisation : D6.xlsx.classeur([{ nom, colonnes: [{ titre, largeur }], lignes: [[valeur, ...]] }]) renvoie les octets.
// Une valeur est un nombre, un texte, ou { v, style } avec style parmi : 'pct', 'pct-haut', 'pct-moyen', 'pct-bas',
// 'haut', 'moyen', 'bas' (texte sur fond vert, orange ou rouge).
'use strict';
(function (racine) {
  const STYLES = { titre: 1, pct: 2, 'pct-haut': 3, 'pct-moyen': 4, 'pct-bas': 5, haut: 6, moyen: 7, bas: 8 };

  // XML : caractères spéciaux échappés, caractères interdits retirés
  const xml = t => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function lettres(n) {
    let s = '';
    for (let k = n + 1; k > 0; k = Math.floor((k - 1) / 26)) s = String.fromCharCode(65 + ((k - 1) % 26)) + s;
    return s;
  }

  function cellule(valeur, ref, styleDefaut) {
    const brute = valeur !== null && typeof valeur === 'object' ? valeur.v : valeur;
    const style = valeur !== null && typeof valeur === 'object' && valeur.style ? STYLES[valeur.style] : styleDefaut;
    const s = style ? ` s="${style}"` : '';
    if (brute === null || brute === undefined || brute === '') return style ? `<c r="${ref}"${s}/>` : '';
    if (typeof brute === 'number' && Number.isFinite(brute)) return `<c r="${ref}"${s}><v>${brute}</v></c>`;
    return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(brute)}</t></is></c>`;
  }

  function feuilleXml(f) {
    const lignes = [f.colonnes.map(c => c.titre)].concat(f.lignes);
    const corps = lignes.map((l, i) => `<row r="${i + 1}">${l.map((v, j) => cellule(v, lettres(j) + (i + 1), i === 0 ? STYLES.titre : 0)).join('')}</row>`).join('');
    const cols = f.colonnes.map((c, j) => `<col min="${j + 1}" max="${j + 1}" width="${c.largeur || 14}" customWidth="1"/>`).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      `<cols>${cols}</cols><sheetData>${corps}</sheetData></worksheet>`;
  }

  const STYLES_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
    '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    ['DDE6F4', 'D8F0E0', 'FFEFC7', 'FBD9D5'].map(c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('') +
    '</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="9"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"><alignment wrapText="1" vertical="center"/></xf>' +
    '<xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
    [3, 4, 5].map(f => `<xf numFmtId="9" fontId="0" fillId="${f}" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1"/>`).join('') +
    [3, 4, 5].map(f => `<xf numFmtId="0" fontId="0" fillId="${f}" borderId="0" xfId="0" applyFill="1"/>`).join('') +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  // Nom d'onglet : 31 caractères au plus, sans : \ / ? * [ ]
  const nomOnglet = n => String(n).replace(/[:\\/?*[\]]/g, ' ').slice(0, 31);

  function fichiers(feuilles) {
    const ns = 'http://schemas.openxmlformats.org';
    const liste = [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        `<Types xmlns="${ns}/package/2006/content-types">` +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        feuilles.map((f, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
        '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        `<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets>` +
        feuilles.map((f, i) => `<sheet name="${xml(nomOnglet(f.nom))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        `<Relationships xmlns="${ns}/package/2006/relationships">` +
        feuilles.map((f, i) => `<Relationship Id="rId${i + 1}" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${feuilles.length + 1}" Type="${ns}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', STYLES_XML]
    ];
    feuilles.forEach((f, i) => liste.push([`xl/worksheets/sheet${i + 1}.xml`, feuilleXml(f)]));
    return liste;
  }

  // ZIP sans compression (méthode « stored »)
  const TABLE_CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(octets) {
    let c = 0xffffffff;
    for (let i = 0; i < octets.length; i++) c = TABLE_CRC[(c ^ octets[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function zip(entrees) {
    const enc = new TextEncoder();
    const morceaux = [], central = [];
    let decalage = 0;
    const d = new Date();
    const heure = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
    const jour = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    entrees.forEach(([nom, texte]) => {
      const n = enc.encode(nom), donnees = enc.encode(texte), crc = crc32(donnees);
      const local = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, heure, 2], [12, jour, 2], [14, crc, 4],
        [18, donnees.length, 4], [22, donnees.length, 4], [26, n.length, 2], [28, 0, 2]]
        .forEach(([p, v, t]) => (t === 4 ? local.setUint32(p, v, true) : local.setUint16(p, v, true)));
      const cd = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, heure, 2], [14, jour, 2], [16, crc, 4],
        [20, donnees.length, 4], [24, donnees.length, 4], [28, n.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, decalage, 4]]
        .forEach(([p, v, t]) => (t === 4 ? cd.setUint32(p, v, true) : cd.setUint16(p, v, true)));
      morceaux.push(new Uint8Array(local.buffer), n, donnees);
      central.push(new Uint8Array(cd.buffer), n);
      decalage += 30 + n.length + donnees.length;
    });
    const tailleCentral = central.reduce((s, m) => s + m.length, 0);
    const fin = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, entrees.length, 2], [10, entrees.length, 2], [12, tailleCentral, 4], [16, decalage, 4], [20, 0, 2]]
      .forEach(([p, v, t]) => (t === 4 ? fin.setUint32(p, v, true) : fin.setUint16(p, v, true)));
    const tout = morceaux.concat(central, [new Uint8Array(fin.buffer)]);
    const resultat = new Uint8Array(tout.reduce((s, m) => s + m.length, 0));
    let p = 0;
    tout.forEach(m => { resultat.set(m, p); p += m.length; });
    return resultat;
  }

  const classeur = feuilles => zip(fichiers(feuilles));
  const api = { classeur, crc32, lettres };
  if (racine.D6) racine.D6.xlsx = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
