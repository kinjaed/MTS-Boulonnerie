/* Moteur de calcul – longueur de boulonnerie pour brides EN 1092-1
   Transcription de la feuille « Feuil1 » du classeur « Calcul Longueur Vis-TF Brides v0 ».
   Assemblages : 1 Bride/Bride, 2 Bride/Autre bride, 3 Bride/Bride taraudée, 4 Bride/Vanne oreilles taraudées.
   Robinetterie en sandwich (largeur > 0) : sa largeur s'ajoute et un 2e joint est compté.
   (C = C1+C2+C3+C4 de la table BRIDE ; m, pas, d de la table Boulonnerie)                                              */
(function (root) {
  var TYPES = ['01', '02', '04', '05', '11', '12', '13'];
  var TYPE_LIB = { '01': 'Bride plate à souder', '02': 'Bride tournante pour collerette plate', '04': 'Bride tournante pour collet à souder', '05': 'Bride pleine', '11': 'Bride à collerette à souder', '12': 'Bride à collerette à emboîter', '13': 'Bride taraudée à collerette' };
  var FACES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  var FACE_LIB = { A: 'Face plate', B: 'Face surélevée (RF)', C: 'Tenon', D: 'Mortaise', E: 'Emboîtement mâle', F: 'Emboîtement femelle', G: 'Portée joint torique (mâle)', H: 'Gorge joint torique' };
  var PN_ORDER = ['PN6', 'PN10', 'PN16', 'PN25', 'PN40', 'PN63', 'PN100'];

  function ceilTo(x, s) { return Math.ceil(x / s - 1e-9) * s; }

  function make(D) {
    function row(code, dn, pn) { return ((D.data[code] || {})[dn] || {})[pn]; }
    function complete(r) { return !!(r && r[0] > 0 && r[2] && D.bolt[r[2]]); }
    function faces(t) { return FACES.filter(function (f) { return D.data[t + f]; }); }
    function dns(code) { return Object.keys(D.data[code] || {}).map(Number).sort(function (a, b) { return a - b; }).map(String); }
    function pns(code, dn) { var R = (D.data[code] || {})[dn] || {}; return PN_ORDER.filter(function (p) { return R[p]; }); }

    var ASM = { 1: 'Bride / Bride', 2: 'Bride / Autre bride', 3: 'Bride / Bride taraudée', 4: 'Bride / Vanne oreilles taraudées' };
    var BOLT = { 1: 'Vis + écrou', 2: 'Tige filetée + 2 écrous', 3: 'Vis seule' };
    /* boulonneries possibles selon l'assemblage */
    function bolts(asm) { return asm === 3 || asm === 4 ? [3] : asm === 1 || asm === 2 ? [1, 2] : []; }

    /* e = {code:'11B', dn:'50', pn:'PN16', joint:2, sandwich:0, asm:1..4, w:largeur manuelle, pct:% vissage, bolt:1|2|3}
       Serrage G = C + [C | W | W×pct] + sandwich + joint × (sandwich>0 ? 2 : 1)
       Vis + écrou : G + m + 3×pas (arrondi 10) · TF + 2E : G + 2×(d + 3×pas) (arrondi 10 si <100, sinon 5) · Vis seule : G (arrondi 10) */
    function calc(e) {
      var r = row(e.code, e.dn, e.pn);
      if (!r) return { err: 'Combinaison inexistante dans la table BRIDE' };
      if (!r[2]) return { err: 'Taille de vis non renseignée pour cette bride' };
      if (!(r[0] > 0)) return { err: 'Épaisseur de bride (C) non renseignée pour cette combinaison' };
      var b = D.bolt[r[2]];
      if (!b) return { err: 'Vis ' + r[2] + ' absente du tableau de boulonnerie' };
      if (bolts(e.asm).indexOf(e.bolt) < 0) return { err: 'Boulonnerie non applicable à cet assemblage' };
      var C = r[0], ck = r[1], vis = r[2], nb = r[3], m = b[0], pas = b[1], d = b[2];
      var S = e.sandwich > 0 ? e.sandwich : 0, nj = S > 0 ? 2 : 1, J = e.joint * nj;
      var C2 = e.asm === 1 ? C : e.asm === 2 ? e.w : e.w * e.pct / 100;
      var G = C + C2 + S + J, Lmin, step, h = 0, res = 0;
      if (e.bolt === 1) { h = m; res = 3 * pas; Lmin = G + h + res; step = 10; }
      else if (e.bolt === 2) { h = d; res = 3 * pas; Lmin = G + 2 * (h + res); step = Lmin < 100 ? 10 : 5; }
      else { Lmin = G; step = 10; }
      var L = ceilTo(Lmin, step);
      return { C: C, ck: ck, vis: vis, nb: nb, m: m, pas: pas, d: d, joint: e.joint, nj: nj, S: S, C2: C2, G: G, h: h, res: res,
        nuts: e.bolt === 1 ? 1 : e.bolt === 2 ? 2 : 0, Lmin: Lmin, step: step, L: L,
        label: vis + '×' + L + (e.bolt === 2 ? ' + 2E' : '') };
    }
    return { ASM: ASM, BOLT: BOLT, bolts: bolts, TYPES: TYPES, TYPE_LIB: TYPE_LIB, FACES: FACES, FACE_LIB: FACE_LIB, faces: faces, dns: dns, pns: pns, row: row, complete: complete, calc: calc };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else root.Boulonnerie = make(root.MTS_DATA);
})(this);
