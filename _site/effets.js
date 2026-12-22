/* Almageste — modules ; signatures : le grand ciel, la marée des couleurs (l'astrographe a son propre fichier) */
(function () {
"use strict";
var D = document, H = D.documentElement, S = window.SITE;
if (!S || H.hasAttribute("data-lecteur")) return;
var MOD = window.MODULES || {}, CAP = window.CAPACITES || {}, FAM = window.FAMILLES || [], REM = window.REMARQUABLES || [], PAGE = H.getAttribute("data-page") || "";
var E = window.EFFETS = window.EFFETS || {}, esc = S.esc, reduit = S.reduit, dist2 = S.dist2, charger = S.script, spectreDe = S.spectre, bandesA = S.bandesA;
function $(id) { return D.getElementById(id); }
function mmss(t) { t = Math.max(0, Math.floor(t || 0)); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = ("0" + t % 60).slice(-2); return h ? h + ":" + ("0" + m).slice(-2) + ":" + s : m + ":" + s; }
function remarquable() { return S.icone(REM[Math.floor(Math.random() * REM.length)]); }

/* État partagé avec le moteur de lumière */
var etat = E.etat = { son: null, plaque: null, joue: null, bandes: new Float32Array(16), niveau: 0, veille: 0, clic: null };
etat.courant = function () { return etat.joue || (etat.veille ? etat.plaque : null) || etat.son || etat.plaque; };
etat.couleurs = function () {
  var s = etat.courant(), cs = getComputedStyle(H), g = ["--g1", "--g2", "--g3"].map(function (n) { return cs.getPropertyValue(n).trim() || "#808080"; });
  if (s && (S.lire("cameleon") === "1" || etat.joue)) return [s.c1, s.c2, s.c3 || s.c1];
  return s ? [g[0], g[1], s.c1] : g; // la palette garde la main ; la pièce regardée teinte une couleur sur trois
};
var dernierC = "";
function majCouleurs() { var c = etat.couleurs(), k = c.join(); if (k !== dernierC) { dernierC = k; c.forEach(function (v, j) { H.style.setProperty("--c" + (j + 1), v); }); } }
D.addEventListener("ambiance", majCouleurs);

var spectre = E.spectre = { audio: null, son: null, sp: null, bandes: [], trame: -1, images: 0 }, bouclage = 0;
function suivre(audio, s) {
  spectre.audio = audio; spectre.son = s; spectre.sp = null; etat.joue = s; majCouleurs();
  spectreDe(s, function (sp) { if (spectre.son === s) spectre.sp = sp; });
  if (!bouclage) bouclage = requestAnimationFrame(boucleSpectre);
}
/* Platine dans une autre fenêtre : on recalcule ici ses bandes à partir de {morceau, temps, instant} */
var distant = null;
function lireDistant() {
  var v = null; try { v = JSON.parse(S.lire("piste") || "null"); } catch (e) { v = null; }
  var s = v && S.lire("lecture") === "1" ? S.son(v.sp) : null;
  if (!s || v.n !== s.nom) { distant = null; return; } // le lecteur d'un autre site
  distant = { s: s, t: +v.t || 0, at: +v.at || Date.now(), sp: distant && distant.s === s ? distant.sp : null };
  spectreDe(s, function (sp) { if (distant && distant.s === s) distant.sp = sp; });
  if (!bouclage) bouclage = requestAnimationFrame(boucleSpectre);
}
addEventListener("storage", function (e) { if (e.key === "piste" || e.key === "lecture") lireDistant(); });
E.distant = function () { return distant && { id: distant.s.id, pret: !!distant.sp }; };
function boucleSpectre() {
  bouclage = 0;
  var a = spectre.audio, s = spectre.son, sp = null, t = 0;
  if (a && !a.paused && !a.ended) { sp = spectre.sp; t = a.currentTime; }
  else if (distant) { s = distant.s; sp = distant.sp; t = distant.t + (Date.now() - distant.at) / 1000; }
  else {
    etat.niveau = 0; etat.bandes.fill(0); H.style.setProperty("--niveau", 0);
    if (etat.joue) { etat.joue = null; majCouleurs(); }
    return;
  }
  if (etat.joue !== s) { etat.joue = s; majCouleurs(); }
  if (sp) {
    spectre.trame = bandesA(sp, t, etat.bandes);
    var niv = 0, g = 0, ai = 0; for (var j = 0; j < 16; j++) { niv += etat.bandes[j]; if (j < 5) g += etat.bandes[j]; if (j > 10) ai += etat.bandes[j]; }
    etat.niveau = niv / 16; spectre.bandes = Array.prototype.slice.call(etat.bandes);
    H.style.setProperty("--niveau", reduit() ? 0 : etat.niveau.toFixed(3)); H.style.setProperty("--grave", (g / 5).toFixed(3)); H.style.setProperty("--aigu", (ai / 5).toFixed(3));
    var dq = D.querySelector(".piste.joue .disque canvas"); if (dq && !reduit() && spectre.images % 3 === 0) S.rosaceSon(dq, s, etat.bandes);
    spectre.images++;
  }
  bouclage = requestAnimationFrame(boucleSpectre);
}
function arreterTout(sauf) { D.querySelectorAll("audio, video").forEach(function (a) { if (a !== sauf && !a.paused) a.pause(); }); }

/* Ondes réelles (SVG, partie jouée découpée par --prog) */
function onde(el) {
  if (el._ok) return; el._ok = 1;
  var p = el.getAttribute("data-pics") || "", v = [];
  for (var i = 0; i < p.length; i++) v.push(parseInt(p.charAt(i), 36) / 35);
  var n = v.length || 1, d = "";
  v.forEach(function (x, k) { var h = Math.max(5, x * 94); d += "M" + (k + 0.2).toFixed(1) + " " + (50 - h / 2).toFixed(1) + "h.6v" + h.toFixed(1) + "h-.6z"; });
  el.innerHTML = "<svg viewBox=\"0 0 " + n + " 100\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"" + d + "\"/>" +
    "<path class=\"joue-part\" fill=\"currentColor\" d=\"" + d + "\" style=\"clip-path:inset(0 calc(100% - var(--prog, 0) * 100%) 0 0)\"/></svg>";
}

/* Carte d'une étoile (mêmes balises que etoile() dans generer.py) */
function mini(a, t, c) { return "<button type=\"button\" class=\"" + (c || "mini") + "\" " + a + ">" + t + "</button>"; }
function carteEtoile(i, sansId) {
  return "<a class=\"piece" + (i.pl ? " planche" : "") + (i.L < 42 ? " claire" : "") + "\"" + (sansId ? "" : " id=\"" + i.id + "\"") + " data-i=\"" + i.k + "\" href=\"" + esc(S.lien(i)) + "\" style=\"--c1:" + i.c1 + ";--c2:" + i.c2 + ";--c3:" + i.c3 + "\">" +
    "<span class=\"piece-fig\"><img src=\"" + esc(S.src(i)) + "\" alt=\"\" width=\"" + i.w + "\" height=\"" + i.h + "\" loading=\"lazy\" decoding=\"async\"></span>" +
    "<b class=\"piece-nom\">" + esc(i.nom) + "</b><small class=\"piece-meta\">" + S.fiche(i).replace(/\xa0/g, " ") + "</small></a>";
}
E.carteEtoile = carteEtoile;

/* Module signature « La marée des couleurs » : l'étoile survolée attire celles qui partagent sa couleur ; les autres s'éteignent.
   Le script mesure et écrit data-p (parenté, 0 à 1) ; la feuille de style lit ce nombre avec attr() typé (repli : variable --p). Seules les images pâlissent, jamais un texte. */
var maree = E.maree = { mode: CAP.attrType ? "attr() typé" : "variable", parentes: 0, active: false };
function construireMaree() {
  if (!MOD.maree) return; var mur = null, source = null, fin = 0;
  function parente(a, b) { return Math.exp(-dist2(a, b) / 26000); }
  function lever(c) {
    clearTimeout(fin); if (c === source || reduit()) return; source = c; var m = c.parentNode, v = [c.style.getPropertyValue("--c1").trim(), c.style.getPropertyValue("--c2").trim()], r0 = c.getBoundingClientRect(), n = 0;
    if (mur && mur !== m) baisser(); mur = m; m.classList.add("maree");
    var j = [].indexOf.call(m.children, c); [].slice.call(m.children, Math.max(0, j - 120), j + 120).forEach(function (x) { // une quinzaine de rangs autour : plus qu'un écran
      if (!x.classList.contains("piece")) return; var w = [x.style.getPropertyValue("--c1").trim(), x.style.getPropertyValue("--c2").trim()], p = x === c ? 1 : Math.max(parente(v[0], w[0]), 0.8 * parente(v[0], w[1]), 0.8 * parente(v[1], w[0])), r = x.getBoundingClientRect(), dx = r0.left - r.left, dy = r0.top - r.top, d = Math.hypot(dx, dy) || 1;
      if (p > 0.6) n++; x.setAttribute("data-p", p.toFixed(2)); if (!CAP.attrType) x.style.setProperty("--p", p.toFixed(2));
      x.style.setProperty("--vx", (dx / d * 13).toFixed(1) + "px"); x.style.setProperty("--vy", (dy / d * 13).toFixed(1) + "px"); x.style.setProperty("--dl", Math.min(260, d * 0.32).toFixed(0) + "ms"); // l'onde part de l'étoile survolée
    });
    maree.parentes = n; maree.active = true;
  }
  function baisser() { if (mur) mur.classList.remove("maree"); mur = source = null; maree.active = false; }
  function sur(e) { var c = e.target.closest && e.target.closest(".mur > .piece"); if (c) lever(c); }
  D.addEventListener("mouseover", sur); D.addEventListener("focusin", sur);
  D.addEventListener("mouseout", function (e) { if (!mur || (e.relatedTarget && mur.contains(e.relatedTarget))) return; clearTimeout(fin); fin = setTimeout(baisser, 160); });
  D.addEventListener("focusout", function () { clearTimeout(fin); fin = setTimeout(function () { if (mur && !mur.contains(D.activeElement) && !mur.matches(":hover")) baisser(); }, 160); });
}

/* Mur (accueil) : recherche, classe spectrale, tri ; les 48 premières étoiles sont déjà dans la page */
var mur = E.mur = { resultats: 0, affiches: 0, etat: { cl: -1, q: "", tri: "num", couleur: "#ff5fd2" }, maj: function () {} };
function construireMur() {
  var g = $("mur-grille"); if (!g || !MOD.mur) return;
  var liste = null, LOT = 48, vue = LOT, tempo = 0, raies = D.querySelectorAll(".raie"), voulu = new URLSearchParams(location.search).get("classe");
  if (/^\d$/.test(voulu || "") && FAM[+voulu]) mur.etat.cl = +voulu;
  var pip = $("mur-pipette"); if (pip && window.EyeDropper) pip.hidden = false;
  addEventListener("pageshow", function () { $("mur-tri").value = mur.etat.tri; $("mur-couleur").value = mur.etat.couleur; }); // champs rendus par le navigateur après F5
  function calculer() {
    var e = mur.etat, q = e.q.trim(), C = S.ciel, l = null, hex = /^#[0-9a-f]{6}$/i.test(q);
    if (q && !hex) l = S.trouver(q);
    if (e.cl >= 0) { if (l) l = l.filter(function (k) { return (C.cl[k] & 15) === e.cl; }); else { l = []; for (var k = 0; k < S.N; k++) if ((C.cl[k] & 15) === e.cl) l.push(k); } }
    mur.filtre = l; if (!l) l = Array.from({ length: S.N }, function (x, k) { return k; });
    if (hex || e.tri === "couleur") l = S.parCouleur(hex ? q : e.couleur, l);
    else if (e.tri !== "num") { var s = e.tri === "mag" ? 1 : -1; l = l.slice().sort(function (a, b) { return s * (C.mag[a] - C.mag[b]) || a - b; }); }
    liste = l; mur.resultats = l.length;
  }
  function rendre(flip) {
    var avant = {}, aff = liste.slice(0, vue);
    if (flip && !reduit()) [].forEach.call(g.children, function (c) { avant[c.getAttribute("data-i")] = c.getBoundingClientRect(); });
    g.innerHTML = aff.map(function (k) { return carteEtoile(S.icone(k)); }).join("") || "<p class=\"mur-vide\">Aucune étoile ne répond. Essayez une autre classe, un autre mot ou une couleur.</p>";
    if (flip && !reduit()) [].forEach.call(g.children, function (c) { var a = avant[c.getAttribute("data-i")], b = c.getBoundingClientRect(); if (a) c.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }); else c.animate([{ transform: "scale(.8)" }, { transform: "none" }], { duration: 320, easing: "ease-out" }); });
    compter(aff.length);
  }
  function compter(n) {
    mur.affiches = n; $("mur-plus").parentNode.hidden = n >= liste.length;
    D.querySelector(".mur-compte").textContent = liste.length.toLocaleString("fr-FR") + " étoile" + (liste.length > 1 ? "s" : "") + " sur " + S.N.toLocaleString("fr-FR") + (n < liste.length ? ", " + n + " affichées" : "");
  }
  function maj(flip, garder) { S.index(function (c) {
    if (!c) { D.querySelector(".mur-compte").textContent = "Index du ciel introuvable : lancez python _site/etoiles.py"; return; }
    vue = LOT; calculer(); raies.forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-classe") === mur.etat.cl)); });
    if (garder) compter(g.children.length); else rendre(flip); if (E.ciel.pret) E.ciel.montrer(mur.filtre);
  }); }
  mur.maj = maj;
  raies.forEach(function (b) { b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { var k = +b.getAttribute("data-classe"); mur.etat.cl = mur.etat.cl === k ? -1 : k; maj(true); }); });
  $("mur-recherche").addEventListener("input", function () { mur.etat.q = this.value; clearTimeout(tempo); tempo = setTimeout(function () { maj(true); }, 140); });
  $("mur-plus").addEventListener("click", function () { vue += LOT; rendre(false); var c = g.children[vue - LOT]; if (c) c.focus(); });
  $("mur-tri").addEventListener("change", function () { mur.etat.tri = this.value; maj(true); });
  function teinte(c) { mur.etat.couleur = $("mur-couleur").value = c; mur.etat.tri = $("mur-tri").value = "couleur"; maj(true); }
  $("mur-couleur").addEventListener("input", function () { teinte(this.value); });
  if (pip) pip.addEventListener("click", function () { new window.EyeDropper().open().then(function (r) { teinte(r.sRGBHex); }, function () { /* annulé */ }); });
  $("mur-ciel").addEventListener("click", function () { E.ciel.montrer(mur.filtre); $("ciel").scrollIntoView({ behavior: reduit() ? "instant" : "smooth" }); $("ciel-lien").focus({ preventScroll: true }); });
  if (mur.etat.cl >= 0) { maj(false); setTimeout(function () { $("mur").scrollIntoView({ behavior: "instant" }); }, 50); }
  else (window.requestIdleCallback || setTimeout)(function () { maj(false, true); });
}

/* Module signature « Le grand ciel » (accueil, carte, veille) : 66 764 points WebGL2, quatre rangements calculés ici, dans la page.
   La carte graphique fond d'un rangement à l'autre ; le processeur ne projette que pour viser et pour poser les vraies icônes quand on plonge. Repère : demi-hauteur de la scène = 1. */
var ciel = E.ciel = { points: 0, images: 0, forme: 0, marche: false, visible: false, rendu: "", vise: -1, pret: false, icones: 0, allumees: 0, plein: function () {}, ranger: function () {}, montrer: function () {} };
var CIEL_DIRE = ["Les plus brillantes au cœur. Chaque bras réunit deux classes voisines : rouges et orange, jaunes et vertes, turquoise et bleues, violettes et roses, blanches et noires.", "Chaque lettre est dessinée par ses propres étoiles : plus elle en a, plus elle est nette.", "L’espace des couleurs : la teinte tourne, les vives s’éloignent, les claires montent.", "Deux icônes voisines se ressemblent. À gauche les sombres, à droite les claires ; en haut les pleines, en bas les légères."];
function construireCiel() {
  var sc = $("ciel-scene"), cv = $("ciel-toile"), ov = $("ciel-images"), lk = $("ciel-lien"), btn = $("ciel-pause"); if (!sc || !MOD.ciel) return;
  var N = S.N, C = S.ciel, CARTE = sc.hasAttribute("data-carte"), F = [], DE = null, W = 0, Hh = 0, r = 1, gl = null, c2 = null, u = {}, tA = null, tB = null, tF = null, o2 = ov.getContext("2d");
  var cam = { z: 1, x: 0, y: 0, a: 0, b: 0.95 }, but = { z: 1, x: 0, y: 0, a: 0, b: 0.95 }, m = 1, horloge = 0, t0 = 0, raf = 0, pause = false, charge = 0, hote = null, sel = -1, liens = [], prise = null, pointeurs = {}, souris = null, drapeaux = null, SX = new Float32Array(N), SY = new Float32Array(N), sale = true, cache = new Map(), taillIc = 0;
  function alea(k, s) { var x = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }
  function gauss(k, s) { return (alea(k, s) + alea(k, s + 1) + alea(k, s + 2) - 1.5) / 1.5; }
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  var FORMES = [function (P) { // galaxie spirale : rang d'éclat → rayon, classe → bras
    var asp = Math.min(W / Hh * 0.86, 1.6), compte = new Uint32Array(256), rang = new Float32Array(256), j, s = 0; for (j = 0; j < N; j++) compte[C.mag[j]]++; for (j = 0; j < 256; j++) { rang[j] = s; s += compte[j]; }
    for (var k = 0; k < N; k++) {
      var q = (rang[C.mag[k]] + alea(k, 1) * compte[C.mag[k]]) / N, d = 0.02 + Math.pow(q, 0.7) * 0.98, bras = C.cl[k] & 15; bras = bras >> 1;
      var a = bras * 1.25664 + 3.1 * Math.log(d + 0.16) + gauss(k, 2) * (0.75 - 0.42 * d) + (d < 0.16 ? alea(k, 9) * 6.2832 : 0), e = d * asp;
      P[k * 3] = Math.cos(a) * e + gauss(k, 5) * 0.05; P[k * 3 + 1] = gauss(k, 6) * (0.035 + 0.2 * Math.exp(-d * 7)); P[k * 3 + 2] = Math.sin(a) * e + gauss(k, 12) * 0.05;
    }
  }, function (P) { // alphabet : chaque lettre dessinée par ses étoiles
    var asp = W / Hh, nc = asp > 1.7 ? 9 : asp > 1 ? 7 : asp > 0.7 ? 5 : 4, nl = Math.ceil(26 / nc), T = 90, t = Math.min(asp * 1.9 / nc, 1.66 / nl), x = D.createElement("canvas"), g; x.width = x.height = T; g = x.getContext("2d", { willReadFrequently: true });
    S.blocs.forEach(function (b) {
      g.clearRect(0, 0, T, T); g.fillStyle = "#000"; g.font = "900 88px 'Segoe UI Black','Arial Black',sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("ABCDEFGHIJKLMNOPQRSTUVWXYZ"[b.li], T / 2, T * 0.86, T * 0.96);
      var px = g.getImageData(0, 0, T, T).data, pts = []; for (var n = 0; n < T * T; n++) if (px[n * 4 + 3] > 128) pts.push(n);
      var li = Math.floor(b.li / nc), cx = (b.li % nc + 0.5 - (li === nl - 1 ? (26 - nc * (nl - 1)) / 2 : nc / 2)) * asp * 1.9 / nc, cy = (nl / 2 - li - 0.5) * 1.66 / nl + 0.09;
      for (var k = b.debut; k < b.debut + b.nb; k++) { var p = pts[Math.floor(alea(k, 3) * pts.length)]; P[k * 3] = cx + ((p % T + alea(k, 4)) / T - 0.5) * t * 0.94; P[k * 3 + 1] = cy - ((Math.floor(p / T) + alea(k, 5)) / T - 0.5) * t * 0.94; P[k * 3 + 2] = gauss(k, 6) * 0.015; }
    });
  }, function (P) { // solide des couleurs OKLab
    var V = C.vif, L = new Float32Array(256); for (var j = 0; j < 256; j++) L[j] = lin(j);
    for (var k = 0; k < N; k++) { var R = L[V[k * 3]], G = L[V[k * 3 + 1]], B = L[V[k * 3 + 2]], l = Math.cbrt(0.4122 * R + 0.5363 * G + 0.0514 * B), n = Math.cbrt(0.2119 * R + 0.6807 * G + 0.1074 * B), s = Math.cbrt(0.0883 * R + 0.2817 * G + 0.63 * B);
      P[k * 3] = (1.978 * l - 2.4286 * n + 0.4506 * s) * 4.1 + gauss(k, 3) * 0.035; P[k * 3 + 1] = (0.2105 * l + 0.7936 * n - 0.0041 * s - 0.62) * 1.5 + gauss(k, 6) * 0.03; P[k * 3 + 2] = -(0.0259 * l + 0.7828 * n - 0.8087 * s) * 4.1 + gauss(k, 9) * 0.035; }
  }, function (P) { var ax = Math.max(1, Math.min(1.75, W / Hh)) * 0.95; for (var k = 0; k < N; k++) { P[k * 3] = (C.xy[k * 2] / 32767.5 - 1) * ax; P[k * 3 + 1] = (C.xy[k * 2 + 1] / 32767.5 - 1) * 0.94; P[k * 3 + 2] = 0; } }];
  function formeDe(f) { if (!F[f]) { F[f] = new Float32Array(N * 3); FORMES[f](F[f]); } return F[f]; }
  function part(k) { var d = (k * 0.618034) % 1 * 0.45, x = Math.max(0, Math.min(1, (m - d) / 0.55)); return x * x * (3 - 2 * x); }
  function figerPose() { var a = DE, b = formeDe(ciel.forme), p = new Float32Array(N * 3); for (var k = 0; k < N; k++) { var e = m < 1 ? part(k) : 1; for (var j = k * 3; j < k * 3 + 3; j++) p[j] = e < 1 ? a[j] + (b[j] - a[j]) * e : b[j]; } return p; }
  function projeter() { // positions à l'écran, seulement quand on vise ou qu'on pose des icônes
    if (!sale) return; sale = false; var b = formeDe(ciel.forme), ca = Math.cos(cam.a), sa = Math.sin(cam.a), cb = Math.cos(cam.b), sb = Math.sin(cam.b), e = Hh / 2 * cam.z, ox = W / 2 + cam.x, oy = Hh / 2 + cam.y;
    for (var k = 0, j = 0; k < N; k++, j += 3) { var x = b[j], y = b[j + 1], z = b[j + 2]; SX[k] = ox + (x * ca + z * sa) * e; SY[k] = oy - (y * cb + (z * ca - x * sa) * sb) * e; }
  }
  var VS = "#version 300 es\nin vec3 a,b;in vec4 c;in float f;uniform float m,ech,dpr,t,zoom,filtre,voile,niv[16];uniform vec2 res,pan;uniform vec4 rot;out vec4 v;void main(){float id=float(gl_VertexID),h=fract(id*.618034),e=smoothstep(h*.45,h*.45+.55,m);vec3 p=mix(a,b,e);float vol=sin(3.1416*e)*step(m,.999);p+=vec3(sin(id),cos(id*1.7),sin(id*2.3))*vol*.12;" +
    "float x=p.x*rot.x+p.z*rot.y,z=p.z*rot.x-p.x*rot.y,y=p.y*rot.z+z*rot.w;vec2 s=vec2(x,y)*ech+vec2(pan.x,-pan.y);gl_Position=vec4(s/res*2.,0.,1.);float mg=c.a*10.2,b0=niv[gl_VertexID%16];" +
    "gl_PointSize=clamp((1.5+3.6*exp(-mg*.75))*pow(zoom,.36)*(1.+b0*1.4+vol*.8),1.4,26.)*dpr;float al=(.42+.6*exp(-mg*.5))*(.86+.14*sin(t*(.6+h*2.)+id))*(1.+b0)*voile;if(filtre>.5){al=f>.5?1.:al*.07;if(f>.5)gl_PointSize*=1.5;}" +
    "vec3 k=c.rgb;float l=dot(k,vec3(.3,.59,.11));k=l<.3?mix(vec3(.5,.44,.7),k,l/.3):k;v=vec4(k,al);}";
  var FS = "#version 300 es\nprecision mediump float;in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=1.-d;g*=g;vec3 k=mix(v.rgb,vec3(1.),smoothstep(.45,1.,g)*.55);float a=min(1.,g*1.9)*v.a;o=vec4(k*a,a*.55);}";
  function tampon(nom, donnees, taille, type, norme, usage) { var b = gl.createBuffer(), l = gl.getAttribLocation(u.pg, nom); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, donnees, usage || gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, taille, type, norme, 0, 0); return b; }
  function ouvrirGL() {
    try { gl = CAP.webgl2 === false ? null : cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" }); } catch (e) { gl = null; }
    if (!gl) return false; var pg = u.pg = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pg, s); });
    gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { console.warn("effets.js : grand ciel, shader refusé", gl.getProgramInfoLog(pg)); return false; }
    gl.useProgram(pg); ["m", "ech", "dpr", "t", "zoom", "filtre", "voile", "niv", "res", "pan", "rot"].forEach(function (n) { u[n] = gl.getUniformLocation(pg, n); });
    var c = new Uint8Array(N * 4); for (var k = 0; k < N; k++) { c[k * 4] = C.vif[k * 3]; c[k * 4 + 1] = C.vif[k * 3 + 1]; c[k * 4 + 2] = C.vif[k * 3 + 2]; c[k * 4 + 3] = C.mag[k]; }
    tampon("c", c, 4, gl.UNSIGNED_BYTE, true); tF = tampon("f", drapeaux || new Uint8Array(N), 1, gl.UNSIGNED_BYTE, false, gl.DYNAMIC_DRAW); tA = tampon("a", DE, 3, gl.FLOAT, false, gl.DYNAMIC_DRAW); tB = tampon("b", formeDe(ciel.forme), 3, gl.FLOAT, false, gl.DYNAMIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); gl = null; var n = cv.cloneNode(); cv.replaceWith(n); cv = n; c2 = cv.getContext("2d"); ciel.rendu = "canvas 2D"; m = 1; taille(); });
    ciel.perdre = function () { var x = gl && gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); };
    return true;
  }
  function peindre() {
    if (!ciel.pret) return; sale = true; var voile = 1; poserIcones(); if (ciel.icones) voile = 0.35;
    if (gl) {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(u.m, m); gl.uniform1f(u.ech, Hh / 2 * cam.z); gl.uniform1f(u.dpr, r); gl.uniform1f(u.t, horloge); gl.uniform1f(u.zoom, cam.z); gl.uniform1f(u.filtre, drapeaux ? 1 : 0); gl.uniform1f(u.voile, voile);
      gl.uniform1fv(u.niv, etat.bandes); gl.uniform2f(u.res, W, Hh); gl.uniform2f(u.pan, cam.x, cam.y); gl.uniform4f(u.rot, Math.cos(cam.a), Math.sin(cam.a), Math.cos(cam.b), Math.sin(cam.b)); gl.drawArrays(gl.POINTS, 0, N);
    } else if (c2) { projeter(); c2.setTransform(r, 0, 0, r, 0, 0); c2.clearRect(0, 0, W, Hh); for (var k = 0; k < N; k++) { if (SX[k] < 0 || SY[k] < 0 || SX[k] > W || SY[k] > Hh || (drapeaux && !drapeaux[k])) continue; c2.fillStyle = S.lumineux("#" + (16777216 + C.vif[k * 3] * 65536 + C.vif[k * 3 + 1] * 256 + C.vif[k * 3 + 2]).toString(16).slice(1)); c2.fillRect(SX[k] - 1, SY[k] - 1, 2, 2); } }
    ciel.images++;
  }
  function poserIcones() { // de près, les étoiles redeviennent des icônes ; plus les traits vers les cousines de l'étoile visée
    o2.setTransform(r, 0, 0, r, 0, 0); o2.clearRect(0, 0, W, Hh); ciel.icones = 0; if (hote || m < 1) return; var vis = [], k, neuves = 0;
    if (cam.z > 2.5) { projeter(); for (k = 0; k < N && vis.length < 701; k++) if (SX[k] > -30 && SY[k] > -30 && SX[k] < W + 30 && SY[k] < Hh + 30 && (!drapeaux || drapeaux[k])) vis.push(k); if (sel >= 0) vis.push(sel); }
    var assez = vis.length > 0 && (vis.length <= 700 || cam.z >= 60); /* amas serré (milliers d'icônes noires presque jumelles) : 700 icônes au plus */ taillIc = assez ? Math.max(16, Math.min(84, Math.sqrt(W * Hh / vis.length) * 0.72)) : 0; cv.toggleAttribute("data-plonge", !assez);
    if (sel >= 0 && liens.length) { projeter(); o2.lineWidth = 1.6; o2.strokeStyle = "#f8f2ff"; o2.globalAlpha = 0.75; liens.forEach(function (j) { o2.beginPath(); o2.moveTo(SX[sel], SY[sel]); o2.lineTo(SX[j], SY[j]); o2.stroke(); o2.beginPath(); o2.arc(SX[j], SY[j], 4, 0, 6.2832); o2.stroke(); }); o2.globalAlpha = 1; }
    if (assez) vis.forEach(function (k) {
      var im = cache.get(k); if (!im) { if (++neuves > 60) return demander(); im = new Image(); im.onload = demander; im.src = S.src(S.icone(k)); if (cache.size > 1600) cache.delete(cache.keys().next().value); cache.set(k, im); }
      if (!im.complete || !im.naturalWidth) return; var f = taillIc * (k === sel ? 1.35 : 1) / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * f, h = im.naturalHeight * f;
      if (C.L[k] < 42) { o2.fillStyle = "rgba(234,228,245,.9)"; o2.beginPath(); o2.roundRect(SX[k] - w / 2 - 3, SY[k] - h / 2 - 3, w + 6, h + 6, 6); o2.fill(); } // icône sombre : pastille claire dessous
      o2.drawImage(im, SX[k] - w / 2, SY[k] - h / 2, w, h); ciel.icones++;
    });
    if (sel >= 0) { projeter(); var q = Math.max(9, taillIc * 0.8); o2.lineWidth = 4; o2.strokeStyle = "#07051a"; o2.beginPath(); o2.arc(SX[sel], SY[sel], q, 0, 6.2832); o2.stroke(); o2.lineWidth = 2; o2.strokeStyle = "#ff9be6"; o2.stroke(); }
  }
  function etire() { return [Math.min(W / Hh * 0.86, 1.6), W / Hh, 1, Math.max(1, Math.min(1.75, W / Hh))][ciel.forme]; } // même étirement que FORMES
  function taille() {
    var z = cv.parentNode, h0 = Hh, e0 = h0 && etire(); W = z.clientWidth; Hh = z.clientHeight; if (!W || !Hh) return;
    if (h0 && ciel.pret) [cam, but].forEach(function (c) { c.x *= Hh / h0 * etire() / e0; c.y *= Hh / h0 * (ciel.forme ? 1 : etire() / e0); }); // la vue garde son centre
    r = Math.min(devicePixelRatio || 1, 1.5); [cv, ov].forEach(function (c) { c.width = W * r; c.height = Hh * r; }); if (!ciel.pret) return; F = []; charger3(); demander();
  }
  function charger3() { var b = formeDe(ciel.forme); DE = DE || b; if (gl) { [[tA, m < 1 ? DE : b], [tB, b]].forEach(function (x) { gl.bindBuffer(gl.ARRAY_BUFFER, x[0]); gl.bufferData(gl.ARRAY_BUFFER, x[1], gl.DYNAMIC_DRAW); }); } }
  function continu() { return gl && ciel.pret && (ciel.visible || hote) && !pause && !reduit() && !D.hidden; }
  function demander() { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(boucle); } }
  function boucle(t) {
    raf = 0; if (!ciel.pret) return; var dt = Math.max(0, Math.min(0.06, (t - t0) / 1000)), vif = reduit() ? 1 : Math.min(1, dt * 6), reste = 0, c = continu(); t0 = t; ciel.marche = c;
    if (c) { horloge += dt; if (ciel.forme % 2 === 0 && cam.z < 2.5 && !prise && sel < 0) { but.a += dt * 0.05; } }
    if (m < 1) m = reduit() || !gl ? 1 : Math.min(1, m + dt / 1.9);
    Object.keys(cam).forEach(function (n) { var d = but[n] - cam[n]; cam[n] += d * vif; reste += Math.abs(d) / (n === "x" || n === "y" ? 200 : n === "z" ? cam.z : 1); });
    if (reste < 0.0008) Object.keys(cam).forEach(function (n) { cam[n] = but[n]; });
    if (souris && !prise && m === 1) pointer(); peindre();
    if (!raf && (c || m < 1 || reste >= 0.0008)) raf = requestAnimationFrame(boucle);
  }
  function regler() { if (continu()) demander(); else ciel.marche = false; }
  function viser(k, muet) {
    if (k === sel) return; sel = ciel.vise = k; liens = k >= 0 && !reduit() ? S.cousines(k, 6) : []; cv.setAttribute("data-i", k < 0 ? "" : k); if (k < 0) { etat.son = null; demander(); return; }
    var i = S.icone(k); lk.href = S.lien(i); lk.setAttribute("data-i", k); lk.textContent = "n° " + i.num + " ·\xa0" + i.nom + " ·\xa0" + S.fiche(i); if (!muet) { etat.son = i; majCouleurs(); } demander();
  }
  function sous(x, y) { projeter(); var best = -1, bd = Math.pow(Math.max(11, taillIc * 0.6), 2); for (var k = 0; k < N; k++) { var dx = SX[k] - x, dy = SY[k] - y, d = dx * dx + dy * dy; if (d < bd && (!drapeaux || drapeaux[k])) { bd = d; best = k; } } return best; }
  function pointer() { var b = cv.getBoundingClientRect(); viser(sous(souris[0] - b.left, souris[1] - b.top)); }
  function zoomer(f, x, y) { var z = Math.max(0.7, Math.min(400, but.z * f)), q = z / but.z; x = (x == null ? W / 2 : x) - W / 2; y = (y == null ? Hh / 2 : y) - Hh / 2; but.x = x - (x - but.x) * q; but.y = y - (y - but.y) * q; but.z = z; demander(); }
  function centrer(k, z) { but.a = cam.a; projeter(); var q = z / cam.z; but.x = -(SX[k] - W / 2 - cam.x) * q; but.y = -(SY[k] - Hh / 2 - cam.y) * q; but.z = z; demander(); }
  function tout() { but.z = 1; but.x = but.y = 0; but.b = [0.95, 0, 0.42, 0][ciel.forme]; if (ciel.forme % 2) but.a = cam.a = 0; demander(); }
  ciel.sous = sous; ciel.zoomer = zoomer; ciel.position = function (k) { sale = true; projeter(); return [SX[k], SY[k]]; }; ciel.camera = function () { return { z: cam.z, x: cam.x, y: cam.y, a: cam.a, m: m }; }; ciel.viser = viser; ciel.centrer = centrer;
  ciel.ranger = function (f) {
    if (!ciel.pret) { ciel.forme = f; return; } DE = figerPose(); ciel.forme = f; m = reduit() || !gl ? 1 : 0; viser(-1); charger3(); tout();
    D.querySelectorAll("[data-forme]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-forme") === f)); }); legender();
  };
  function legender() { $("ciel-legende").textContent = (drapeaux ? ciel.allumees.toLocaleString("fr-FR") + " étoile" + (ciel.allumees > 1 ? "s allumées" : " allumée") + " par votre recherche. " : "") + CIEL_DIRE[ciel.forme]; }
  ciel.montrer = function (l) { // les résultats du mur s'allument dans le ciel
    ciel.voulu = l; if (!ciel.pret) return allumer(); drapeaux = l ? new Uint8Array(N) : null; if (l) l.forEach(function (k) { drapeaux[k] = 1; }); ciel.allumees = l ? l.length : 0;
    if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, tF); gl.bufferSubData(gl.ARRAY_BUFFER, 0, drapeaux || new Uint8Array(N)); } viser(-1); legender(); demander();
  };
  ciel.plein = function (oui) { // veille : la même toile, plein écran
    if (oui && !hote) { hote = D.createElement("div"); hote.id = "veille-ciel"; hote.setAttribute("aria-hidden", "true"); D.body.appendChild(hote); viser(-1); souris = null; hote.appendChild(cv); allumer(); }
    else if (!oui && hote) { sc.prepend(cv); hote.remove(); hote = null; }
    taille(); tout();
  };
  function allumer() { // l'index (3,5 Mo) est déjà demandé au repos ; la scène attend d'être proche de l'écran
    if (charge) return; charge = 1; S.index(function (c) {
      if (!c) { lk.textContent = "Index introuvable : lancez python _site/etoiles.py"; return; }
      W = cv.parentNode.clientWidth; Hh = cv.parentNode.clientHeight; ciel.forme = ciel.forme || +sc.getAttribute("data-depart"); DE = new Float32Array(N * 3); for (var k = 0; k < N * 3; k++) DE[k] = (alea(k, 7) - 0.5) * 3; // big bang : elles arrivent de partout
      if (!ouvrirGL()) { if (gl) { var n = cv.cloneNode(); cv.replaceWith(n); cv = n; } gl = null; c2 = cv.getContext("2d"); } ciel.rendu = gl ? "webgl2" : "canvas 2D"; ciel.pret = true; ciel.points = N; m = reduit() || !gl ? 1 : 0; cam.b = but.b = [0.95, 0, 0.42, 0][ciel.forme]; taille(); var i = S.icone(+lk.getAttribute("data-i")); lk.textContent = "n° " + i.num + " ·\xa0" + i.nom + " ·\xa0" + S.fiche(i); legender(); if (ciel.voulu) ciel.montrer(ciel.voulu); ancre();
    });
  }
  function ancre() { var a = /^#i(\d+)$/.exec(location.hash); if (!CARTE || !a || !S.icone(a[1] - 1)) return; m = 1; sale = true; centrer(a[1] - 1, 26); viser(a[1] - 1); }
  addEventListener("hashchange", ancre);
  sc.addEventListener("pointerdown", function (e) { if (e.target !== cv || e.button) return; pointeurs[e.pointerId] = [e.clientX, e.clientY]; prise = [e.clientX, e.clientY, 0]; cv.setPointerCapture(e.pointerId); });
  sc.addEventListener("pointermove", function (e) {
    var ids = Object.keys(pointeurs);
    if (ids.length === 2 && pointeurs[e.pointerId]) { var a = pointeurs[ids[0]], b = pointeurs[ids[1]], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); pointeurs[e.pointerId] = [e.clientX, e.clientY]; a = pointeurs[ids[0]]; b = pointeurs[ids[1]]; var q = cv.getBoundingClientRect(); prise[2] = 99; if (d0) zoomer(Math.hypot(a[0] - b[0], a[1] - b[1]) / d0, (a[0] + b[0]) / 2 - q.left, (a[1] + b[1]) / 2 - q.top); return; }
    if (prise && pointeurs[e.pointerId]) { var dx = e.clientX - prise[0], dy = e.clientY - prise[1]; prise[2] += Math.abs(dx) + Math.abs(dy); prise[0] = e.clientX; prise[1] = e.clientY; if (prise[2] > 6) { if (ciel.forme % 2 === 0 && but.z < 2.5) { but.a += dx * 0.005; but.b = Math.max(0.1, Math.min(1.57, but.b + dy * 0.004)); } else { but.x += dx; but.y += dy; } demander(); } return; }
    souris = e.target === cv && e.pointerType !== "touch" ? [e.clientX, e.clientY] : null; if (souris && ciel.pret && m === 1) pointer();
  });
  var glisse = 0; function lacher(e) { delete pointeurs[e.pointerId]; glisse = prise ? prise[2] : 0; prise = null; } addEventListener("pointerup", lacher); addEventListener("pointercancel", lacher);
  sc.addEventListener("pointerleave", function () { souris = null; if (!prise && D.activeElement !== lk) viser(-1); });
  sc.addEventListener("click", function (e) { if (e.target !== cv || glisse > 6 || !ciel.pret) return; var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, k = sous(x, y); if (ciel.icones && k >= 0) { souris = null; S.voir(S.icone(k), lk); } else zoomer(4, x, y); }); // de loin on plonge, de près on ouvre
  sc.addEventListener("wheel", function (e) { if (!CARTE && !e.ctrlKey) return; e.preventDefault(); var b = cv.getBoundingClientRect(); var d = e.deltaY * (e.deltaMode ? 33 : 1) * (e.ctrlKey ? 0.01 : 0.0026); zoomer(Math.exp(-Math.max(-0.26, Math.min(0.26, d))), e.clientX - b.left, e.clientY - b.top); /* molette : ×1,3 par cran ; pavé tactile : au prorata */ }, { passive: false });
  lk.addEventListener("keydown", function (e) {
    var n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10 }[e.key], k = +lk.getAttribute("data-i"); if (!ciel.pret) return;
    if (n) { e.preventDefault(); souris = null; k = (k + n + N) % N; if (drapeaux && ciel.allumees) while (!drapeaux[k]) k = (k + Math.sign(n) + N) % N; viser(k); if (cam.z > 2.5) centrer(k, but.z); }
    else if (e.key === "+" || e.key === "=") centrer(k, Math.min(400, but.z * 2)); else if (e.key === "-") centrer(k, Math.max(1, but.z / 2)); else if (e.key === "0") tout();
  });
  lk.addEventListener("focus", function () { if (ciel.pret) viser(+lk.getAttribute("data-i")); }); lk.addEventListener("blur", function () { viser(-1); });
  D.querySelectorAll("[data-forme]").forEach(function (b) { b.addEventListener("click", function () { ciel.ranger(+b.getAttribute("data-forme")); allumer(); }); });
  $("ciel-plus").addEventListener("click", function () { if (ciel.pret) zoomer(3); }); $("ciel-moins").addEventListener("click", function () { if (ciel.pret) { if (but.z / 3 <= 1) tout(); else zoomer(1 / 3); } }); $("ciel-tout").addEventListener("click", function () { if (!ciel.pret) return; if (ciel.voulu) ciel.montrer(null); tout(); });
  btn.addEventListener("click", function () { pause = !pause; btn.textContent = pause ? "▷ Reprendre le mouvement" : "❚❚ Arrêter le mouvement"; regler(); }); if (S.REDUIT) btn.hidden = true;
  new IntersectionObserver(function (es) { ciel.visible = es[es.length - 1].isIntersecting; if (ciel.visible) allumer(); regler(); }, { rootMargin: "120px" }).observe(sc);
  D.addEventListener("visibilitychange", regler); D.addEventListener("palier", regler); addEventListener("resize", taille); ciel.charger = allumer; ciel.peindre = peindre;
  var boite = $("carte-liste-boite"), l = $("carte-liste");
  if (boite) boite.addEventListener("toggle", function () { // la même carte au clavier : 8 colonnes × 6 rangs, les 6 plus brillantes de chaque case
    if (!boite.open || l.childElementCount) return;
    S.index(function (c) { if (!c) return; var cases = []; for (var k = 0; k < S.nbSeules; k++) { var q = Math.floor(c.xy[k * 2] / 8192) * 6 + 5 - Math.floor(c.xy[k * 2 + 1] / 10923); (cases[q] = cases[q] || []).push(k); }
      l.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(function (x) { return "<details><summary>Colonne " + (x + 1) + " sur 8, de haut en bas</summary><ol>" + [0, 1, 2, 3, 4, 5].map(function (y) { return (cases[x * 6 + y] || []).sort(function (a, b) { return c.mag[a] - c.mag[b]; }).slice(0, 6).map(function (k) { var i = S.icone(k); return "<li><a data-voir data-i=\"" + k + "\" href=\"" + esc(S.lien(i)) + "\">n° " + i.num + " ·\xa0" + esc(i.nom) + "</a></li>"; }).join(""); }).join("") + "</ol></details>"; }).join(""); ciel.liste = true; });
  });
}

/* Visionneuse : une étoile en grand, ses mesures, ses couleurs, ses cousines */
var vision = E.visionneuse = { ouvert: false, icone: null, vues: 0 }, vs = null;
function decrire(i) { // tout vient des mesures : rien n'est deviné sur le sujet de l'image
  var m = S.ciel.mag, v = Math.round(i.mag * 25), n = 0; for (var k = 0; k < S.N; k++) if (m[k] > v) n++;
  var p = Math.floor(n / S.N * 100);
  return (i.pl ? "Une planche de six icônes" : "Une icône") + " de la " + S.lieu(i).replace("planches ", "lettre ") + ". Sa couleur la plus vive la range parmi les étoiles " + FAM[i.cl][1] + ". " + (p >= 50 ? "Elle brille plus que " + p + " % du catalogue." : p < 2 ? "C’est l’une des plus discrètes du catalogue." : "Elle est discrète : " + (100 - p) + " % du catalogue brille autant ou davantage.");
}
vision.montrer = function (i) {
  var z = vs.querySelector(".vs-place"), u = S.chemin(i.rel), th = S.themeProche(i.vif), src = esc(u);
  vision.icone = i.id; vision.vues++; vs.style.setProperty("--c1", i.c1); vs.style.setProperty("--c2", i.c2);
  z.innerHTML = "<div><div class=\"vs-figure" + (reduit() ? "" : " scan") + (i.L < 42 ? " claire" : "") + "\"><img src=\"" + src + "\" alt=\"" + esc(i.nom) + "\" width=\"" + i.w + "\" height=\"" + i.h + "\" style=\"--l:" + (i.pl ? 2 : 3) * i.w + "px\"></div>" +
    (i.pl ? "" : "<div class=\"vs-tailles\" role=\"img\" aria-label=\"L’icône en 64, 32 et 16 pixels, sur clair et sur sombre\">" + ["clair", "sombre"].map(function (f) { return "<span class=\"" + f + "\">" + [64, 32, 16].map(function (t) { return "<img src=\"" + src + "\" alt=\"\" style=\"width:" + t + "px;height:" + t + "px\">"; }).join("") + "</span>"; }).join("") + "</div>") + "</div>" +
    "<div class=\"vs-infos\"><p class=\"sur-titre\">N° " + i.num + " ·\xa0" + esc(S.lieu(i)) + "</p><h2 id=\"vs-titre\" class=\"dlg-titre\" tabindex=\"-1\">" + esc(i.nom) + "</h2><p class=\"vs-desc\">" + esc(decrire(i)) + "</p>" +
    "<dl class=\"rapport\">" + [["Classe", FAM[i.cl][0]], ["Magnitude", i.mag.toFixed(1).replace(".", ",")], ["Clarté", i.L + " %"], ["Taille", i.w + " × " + i.h], ["Format", i.fichier.split(".").pop().toUpperCase()]].map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
    "<div class=\"puces\" role=\"group\" aria-label=\"Couleurs à copier\">" + [i.c1, i.c2, i.c3].filter(function (c, n, t) { return t.indexOf(c) === n; }).map(function (c) { return "<button type=\"button\" class=\"puce\" data-copier=\"" + c + "\" style=\"--p:" + c + "\">" + c + "</button>"; }).join("") + "</div>" +
    "<div class=\"actions\"><a class=\"mini\" href=\"" + S.R + "pages/carte.html#" + i.id + "\">✦ Voir sa place</a>" + mini("data-quoi=\"le chemin\" data-copier=\"" + esc(i.rel) + "\"", "⧉ Copier le chemin") + mini("data-adopter=\"" + th + "\"", "◐ En faire mon thème") + "<a class=\"mini\" target=\"_blank\" rel=\"noopener\" href=\"" + src + "\">↗ Ouvrir l’original</a></div></div>" +
    "<div class=\"vs-cousines\"><h3>Ses plus proches cousines</h3><div class=\"mur\">" + S.cousines(i.k, i.pl ? 4 : 8).map(function (k) { return carteEtoile(S.icone(k), true); }).join("") + "</div></div>";
  etat.son = i; majCouleurs(); vs.scrollTop = 0; $("vs-titre").focus({ preventScroll: true });
};
vision.ouvrir = function (k, depuis) {
  if (!S.ciel.pret) return S.index(function (c) { if (c) vision.ouvrir(k, depuis); else S.toast("Index du ciel introuvable : lancez python _site/etoiles.py"); });
  var i = S.icone(k); if (!i) return;
  if (!vs) {
    vs = S.dialogue("visionneuse", "vs-titre", S.FERMER + "<div class=\"vs-boite\"><div class=\"vs-place\" style=\"display:contents\"></div><div class=\"vs-nav\">" + mini("data-pas=\"-1\"", "← Précédente", "bouton") + mini("data-pas=\"1\"", "Suivante →", "bouton") + "</div></div>");
    vs.addEventListener("click", function (e) { var b = e.target.closest("[data-pas]"); if (b) { vision.voisine(+b.getAttribute("data-pas")); b.focus({ preventScroll: true }); }
      if (PAGE === "carte" && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.closest("a[href*='carte.html#']")) { vs.close(); $("ciel-scene").scrollIntoView({ block: "center" }); if (location.hash === "#" + vision.icone) dispatchEvent(new Event("hashchange")); } }); // déjà sur la carte : la fenêtre s'efface devant la place montrée
    vs.addEventListener("keydown", function (e) { if (/^Arrow(Left|Right)$/.test(e.key) && !e.target.matches("input")) { e.preventDefault(); vision.voisine(e.key === "ArrowRight" ? 1 : -1); } });
    vs.addEventListener("ferme", function () { vision.ouvert = false; vs.querySelector(".vs-place").textContent = ""; etat.son = null; majCouleurs(); });
  }
  if (!vision.ouvert) S.ouvrirDlg(vs, depuis || D.activeElement); vision.ouvert = true; vision.montrer(i);
};
vision.voisine = function (n) { vision.ouvrir((S.icone(vision.icone).k + n + S.N) % S.N); };
function construireVision() {
  D.addEventListener("click", function (e) { // toute carte, tout lien de pièce : visionneuse sur place (Ctrl + clic garde le lien)
    var a = e.target.closest && e.target.closest("a.piece[data-i], a[data-voir][data-i]"); if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); vision.ouvrir(+a.getAttribute("data-i"), a.closest("#visionneuse") ? null : a);
  }, true);
  function ancre() { var m = /^#i(\d+)$/.exec(location.hash); if (m && PAGE === "galerie" && D.getElementById("i" + m[1])) vision.ouvrir(m[1] - 1, D.getElementById("i" + m[1])); }
  addEventListener("hashchange", ancre); ancre();
}

/* Sons d'interface : coupés par défaut, activés par la console (« son ») ; aucun contexte audio avant un geste */
var sons = E.sons = { actif: S.lire("sons") === "1", ctx: null, notes: 0 };
function note(f, d, v, retard) {
  if (!sons.actif || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; var ac = sons.ctx = sons.ctx || new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (retard || 0);
  o.type = "sine"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); sons.notes++;
}
sons.basculer = function () { sons.actif = !sons.actif; S.ecrire("sons", sons.actif ? "1" : "0"); S.toast("Sons d’interface " + (sons.actif ? "activés" : "coupés")); note(880, 0.4, 0.08); };
function construireSons() {
  D.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a, button")) note(1320, 0.18, 0.05); });
  D.addEventListener("mouseover", function (e) { var c = e.target.closest && e.target.closest(".piece"); if (c && !c.contains(e.relatedTarget)) { var i = S.icone(+c.getAttribute("data-i")); if (i) note(1400 - Math.min(9, i.mag) * 110, 0.12, 0.015); } });
  D.addEventListener("ambiance", function () { if (D.hidden) return; var c = S.hexRgb(etat.couleurs()[0]), f = 220 + (c[0] - c[2] + 255) * 0.5; [1, 1.25, 1.5].forEach(function (m, n) { note(f * m, 0.9, 0.035, n * 0.05); }); }); // accord tiré de la teinte
}

/* Spectacle : dérive de voisin en voisin, 7 s chacun */
var spectacle = E.spectacle = { ouvert: false, vues: 0, ouvrir: ouvrirSpectacle };
var sp = null, spTimer = 0, spI = null, spPause = false, verrou = null;
function ouvrirSpectacle(depuis) {
  if (!MOD.spectacle) return;
  if (!S.ciel.pret) return S.index(function (c) { if (c) ouvrirSpectacle(depuis); });
  if (!sp) {
    sp = S.dialogue("spectacle", "sp-titre", "<div class=\"sp-scene\"><div class=\"sp-orbites\" aria-hidden=\"true\"></div><img class=\"sp-a sp-astre\" alt=\"\"><img class=\"sp-b sp-astre\" alt=\"\"><div class=\"sp-legende\"><h2 id=\"sp-titre\"></h2><p></p></div>" +
      "<div class=\"sp-commandes\">" + mini("data-sp=\"-1\" aria-label=\"Précédente\"", "←") + mini("data-sp=\"pause\"", "❚❚ Pause") + mini("data-sp=\"1\" aria-label=\"Suivante\"", "→") + mini("", "✕ Fermer", "mini dlg-fermer") + "</div></div>", "spectacle");
    sp.addEventListener("click", function (e) { var b = e.target.closest("[data-sp]"); if (!b) return; var v = b.getAttribute("data-sp"); if (v === "pause") { spPause = !spPause; b.textContent = spPause ? "▶ Reprendre" : "❚❚ Pause"; programmer(); } else suivante(+v); });
    sp.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); suivante(e.key === "ArrowRight" ? 1 : -1); } else if (e.key === " " && !e.target.closest(".dlg-fermer")) { e.preventDefault(); sp.querySelector("[data-sp=pause]").click(); } });
    sp.addEventListener("ferme", function () { spectacle.ouvert = false; clearTimeout(spTimer); if (verrou) { verrou.release().catch(function () {}); verrou = null; } if (D.fullscreenElement) D.exitFullscreen().catch(function () {}); etat.plaque = null; majCouleurs(); });
    D.addEventListener("fullscreenchange", function () { var f = spectacle.pleinEcran = !!D.fullscreenElement; if (f && !sp.open) D.exitFullscreen().then(sp._rendre, function () {}); else if (!f && sp.open && !(D.activeElement && D.activeElement.closest("dialog[open]:not(#spectacle)"))) sp.close(); }); // un seul Échap ferme tout
  }
  spectacle.ouvert = true; spI = null; S.ouvrirDlg(sp, depuis || D.activeElement);
  var scene = sp.querySelector(".sp-scene"); // la norme interdit le plein écran sur <dialog>
  setTimeout(function () { // après la première image : le clic répond tout de suite
  try { if (sp.open && scene.requestFullscreen && !reduit()) scene.requestFullscreen().catch(function () {}); } catch (e) { /* plein écran refusé : le dialogue occupe déjà l'écran */ }
  }, 300);
  if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (v) { verrou = v; }, function () { /* refusé */ });
  suivante(1);
}
var spHist = [], spCous = [];
function suivante(sens) {
  var i;
  if (sens < 0 && spHist.length > 1) { spHist.pop(); i = spHist.pop(); }
  else if (spI && Math.random() < 0.75) { i = S.icone(spCous[Math.floor(Math.random() * spCous.length)]); if (spHist.indexOf(i) >= 0) i = remarquable(); } // dérive par ressemblance
  else i = remarquable();
  spI = i; spCous = S.cousines(i.k, 9); spHist.push(i);
  sp.querySelector(".sp-orbites").innerHTML = spCous.map(function (k, n) { return "<i style=\"--n:" + n + "\"><img src=\"" + esc(S.src(S.icone(k))) + "\" alt=\"\"></i>"; }).join(""); // ses cousines tournent autour
  if (spHist.length > 50) spHist.shift();
  var cur = sp.querySelector(".sp-astre.vue"), nxt = sp.querySelector(".sp-astre:not(.vue)");
  nxt.src = S.chemin(i.rel); nxt.width = i.w; nxt.height = i.h; nxt.alt = i.nom;
  nxt.style.setProperty("--dx", (Math.random() * 30 - 15).toFixed(0) + "px"); nxt.style.setProperty("--dy", (Math.random() * 20 - 10).toFixed(0) + "px");
  nxt.classList.add("vue"); if (cur) cur.classList.remove("vue");
  sp.querySelector("#sp-titre").textContent = i.nom;
  sp.querySelector(".sp-legende p").textContent = "n° " + i.num + " ·\xa0" + S.lieu(i) + " ·\xa0" + S.fiche(i);
  sp.style.setProperty("--c1", i.c1); sp.style.setProperty("--c2", i.c2);
  etat.plaque = i; etat.son = i; majCouleurs(); spectacle.vues++;
  programmer();
}
function programmer() { clearTimeout(spTimer); if (!spPause && spectacle.ouvert) spTimer = setTimeout(function () { suivante(1); }, 7000); }

/* Salle d'écoute */
function salleEcoute() {
  D.querySelectorAll(".piste canvas").forEach(function (cv) { var s = S.son(cv.closest("[data-son]").getAttribute("data-son")); if (s) S.rosaceSon(cv, s); });
  D.querySelectorAll(".onde[data-pics]").forEach(onde);
  D.querySelectorAll(".piste audio").forEach(function (a) {
    var p = a.closest(".piste"), s = S.son(a.getAttribute("data-son"));
    var b = p.querySelector(".piste-jouer"), tps = p.querySelector(".piste-temps"), nom = b ? b.getAttribute("aria-label").replace(/^Écouter /, "") : "";
    var lancer = function () { var pr = a.play(); if (pr && pr.catch) pr.catch(function () { S.toast("Lecture impossible : " + s.nom); }); };
    a.addEventListener("play", function () { arreterTout(a); p.classList.add("joue"); suivre(a, s); if (b) { b.firstChild.textContent = "❚❚"; b.setAttribute("aria-label", "Pause " + nom); } });
    ["pause", "ended"].forEach(function (ev) { a.addEventListener(ev, function () { p.classList.remove("joue"); S.rosaceSon(p.querySelector("canvas"), s); if (b) { b.firstChild.textContent = "▶"; b.setAttribute("aria-label", "Écouter " + nom); } }); });
    if (b) b.addEventListener("click", function () { if (a.paused) lancer(); else a.pause(); });
    var o = p.querySelector(".onde-cliquable"); o.setAttribute("data-son", s.id);
    function allerA(f) { // position en fraction du morceau ; la durée arrive avec les métadonnées
      var go = function () { a.currentTime = Math.max(0, Math.min(1, f)) * a.duration; lancer(); };
      if (a.duration) go(); else { a.preload = "metadata"; a.addEventListener("loadedmetadata", go, { once: true }); a.load(); }
    }
    o.addEventListener("click", function (e) { var r = o.getBoundingClientRect(); allerA((e.clientX - r.left) / r.width); });
    o.addEventListener("keydown", function (e) { if (!/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); var d = a.duration || s.d; allerA((a.currentTime + (e.key === "ArrowRight" ? 5 : -5)) / d); });
    a.addEventListener("timeupdate", function () {
      if (!a.duration) return;
      o.style.setProperty("--prog", (a.currentTime / a.duration).toFixed(4)); o.setAttribute("aria-valuenow", Math.round(a.currentTime / a.duration * 100));
      if (tps) tps.textContent = mmss(a.currentTime) + " / " + mmss(a.duration);
    });
  });
}

/* Étoile du jour (change chaque jour sans régénérer) */
function duJour() {
  var z = $("icone-du-jour"); if (!z || !MOD.du_jour) return;
  S.index(function (c) { if (!c) return; var j0 = new Date(new Date().getFullYear(), 0, 0), k = Math.floor((new Date() - j0) / 864e5) % REM.length, i = S.icone(REM[k]);
    z.innerHTML = carteEtoile(i, true) + "<p class=\"intro\" id=\"jour-desc\">" + esc(decrire(i)) + "</p>"; E.duJour = { id: i.id, indice: k }; });
}

/* Héros : le puits gravitationnel est peint par le shader ; toutes les 7 s, une autre étoile y tombe et colore son disque */
var plaqueE = E.plaque = { icone: null, changements: 0 };
function blocHero() {
  var z = $("zone-plaque"); if (!z) return; var leg = $("puits-legende"), m = z.querySelector("img"), survol = false;
  function poser(i) { etat.plaque = i; plaqueE.icone = i.id; plaqueE.changements++; z.href = S.lien(i); z.setAttribute("data-i", i.k); z.setAttribute("aria-label", "Regarder l’étoile n° " + i.num + " « " + i.nom + " »"); leg.textContent = "Au cœur du puits : " + i.nom + ", " + S.fiche(i); majCouleurs(); }
  function suivant() { var i = remarquable(), n = new Image(); n.onload = function () { m.width = i.w; m.height = i.h; m.src = n.src; m.classList.remove("entre"); void m.offsetWidth; m.classList.add("entre"); poser(i); }; n.src = S.src(i); }
  S.index(function (c) { if (!c) return; poser(S.icone(+z.getAttribute("data-i"))); plaqueE.suivant = suivant;
    if (!reduit()) setInterval(function () { if (!D.hidden && !etat.veille && !survol && !vision.ouvert) suivant(); }, 7000); });
  ["pointerenter", "focus"].forEach(function (e) { z.addEventListener(e, function () { survol = true; }); }); ["pointerleave", "blur"].forEach(function (e) { z.addEventListener(e, function () { survol = false; }); });
}

/* Caméléon : les couleurs de l'étoile au centre de l'écran */
function cameleon() {
  var t = 0;
  function centre() {
    t = 0; var best = null, bd = 1e9, cy = innerHeight / 2;
    D.querySelectorAll("main .piece[data-i], main .piste[data-son]").forEach(function (e) { var r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; var d = Math.abs(r.top + r.height / 2 - cy); if (d < bd) { bd = d; best = e; } });
    var hero = $("zone-plaque"), rh = hero && hero.getBoundingClientRect();
    etat.son = rh && rh.bottom > cy * 0.6 ? null : best ? (best.hasAttribute("data-i") ? S.icone(+best.getAttribute("data-i")) : S.son(best.getAttribute("data-son"))) : null;
    majCouleurs();
  }
  addEventListener("scroll", function () { if (!t) t = setTimeout(centre, 250); }, { passive: true });
  centre();
}

/* Révélations, compteurs, barre de lecture (repli), décodage */
function revelations() {
  var cibles = D.querySelectorAll(".revele"), vu = function (c) { c.classList.add("vu"); };
  if (!CAP.defilement || !H.classList.contains("cap-defilement")) {
    if (!("IntersectionObserver" in window) || reduit()) cibles.forEach(vu);
    else {
      H.classList.add("js-revele");
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { vu(e.target); io.unobserve(e.target); } }); }, { threshold: 0.08 });
      cibles.forEach(function (c) { io.observe(c); });
    }
    var barre = $("barre-lecture"), raf = 0;
    if (barre && !(window.CSS && CSS.supports("animation-timeline: scroll()"))) addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; var h = D.documentElement.scrollHeight - innerHeight; barre.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }); }, { passive: true });
  } else cibles.forEach(vu);
  var cpt = D.querySelectorAll("[data-compte]");
  if (!reduit() && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io2.unobserve(e.target);
        var el = e.target, fin = +el.getAttribute("data-compte"), t0 = performance.now();
        (function pas(t) { var u = Math.min(1, (t - t0) / 1100), v = Math.round(fin * (1 - Math.pow(1 - u, 3))); el.textContent = v.toLocaleString("fr-FR"); if (u < 1) requestAnimationFrame(pas); })(t0);
      });
    });
    cpt.forEach(function (c) { io2.observe(c); });
  } else cpt.forEach(function (c) { c.textContent = (+c.getAttribute("data-compte")).toLocaleString("fr-FR"); });
  var lettres = D.querySelectorAll(".titre-cinetique .l").length;
  E.decodage = { fini: reduit(), duree: lettres * 45 + 900 };
  setTimeout(function () { E.decodage.fini = true; }, reduit() ? 0 : lettres * 45 + 950);
}

/* Allumage : le compteur d'étoiles monte jusqu'à 66 764, une fois par session */
E.allumage = { joue: false, vu: false };
function allumage() {
  if (PAGE !== "accueil" || !MOD.allumage || reduit()) return;
  var deja = null; try { deja = sessionStorage.getItem("allumage"); sessionStorage.setItem("allumage", "1"); } catch (e) { deja = "1"; }
  if (deja) return;
  var nb = S.N;
  var a = D.createElement("div"); a.id = "allumage"; a.setAttribute("aria-hidden", "true"); a.innerHTML = "<i></i><p><span>0</span> ÉTOILES</p>";
  D.body.appendChild(a); E.allumage.joue = true; E.allumage.vu = true;
  var spn = a.querySelector("span"), t0 = performance.now();
  function fin() { if (!a.isConnected) return; a.remove(); E.allumage.joue = false; D.removeEventListener("keydown", fin); D.removeEventListener("pointerdown", fin); }
  (function pas(t) { var u = Math.min(1, (t - t0) / 850); spn.textContent = Math.round(nb * u * u).toLocaleString("fr-FR"); if (u < 1 && a.isConnected) requestAnimationFrame(pas); })(t0);
  setTimeout(fin, 1300); D.addEventListener("keydown", fin); D.addEventListener("pointerdown", fin);
  E.allumage.finir = fin;
}

/* Veille : la galaxie prend tout l'écran (75 s sans action) */
var veille = E.veille = { active: false };
function initVeille() {
  if (PAGE !== "accueil" || !MOD.veille) return;
  var minut = 0, tour = 0, avant = null, i0 = 0;
  function armer() { clearTimeout(minut); if (!reduit()) minut = setTimeout(function () { if (!D.hidden && !D.querySelector("dialog[open]") && !(D.activeElement && D.activeElement.matches("input, textarea, select"))) lancer(); else armer(); }, 75000); }
  function lancer() {
    if (veille.active || reduit()) return;
    veille.active = true; etat.veille = 1; avant = { y: scrollY, amb: S.ambianceActive() }; H.classList.add("veille");
    E.ciel.plein(true);
    var A = window.AMBIANCES;
    function pas() {
      etat.plaque = remarquable(); majCouleurs(); E.ciel.ranger((E.ciel.forme + 1) % 4);
      if (A && A.ordre.length) window.appliquerAmbiance(A.ordre[++i0 % A.ordre.length], avant.amb[1]);
      D.dispatchEvent(new CustomEvent("ambiance"));
    }
    S.index(function (c) { if (!c || !veille.active) return; pas(); tour = setInterval(pas, 9000); });
    setTimeout(function () { ["mousemove", "keydown", "pointerdown", "touchstart", "wheel"].forEach(function (ev) { D.addEventListener(ev, arreter, { once: true, capture: true }); }); }, 300);
  }
  // le geste du réveil n'agit pas sur la page cachée (une souris bouge avant le clic)
  var reveil = -1e9, appui = 0;
  addEventListener("pointerdown", function (x) { appui = x.timeStamp; }, true);
  ["mousedown", "click", "auxclick"].forEach(function (n) { addEventListener(n, function (x) { if (x.detail && appui - reveil < 400) { x.preventDefault(); x.stopImmediatePropagation(); } }, true); });
  function arreter(e) {
    if (!veille.active) return;
    if (e && (e.key === "Enter" || e.key === " ")) {
      var stop = function (x) { if (x === e || x.repeat) { x.preventDefault(); x.stopPropagation(); } }; stop(e); // touche tenue : ses répétitions aussi
      addEventListener("keydown", stop, true); addEventListener("keyup", function () { removeEventListener("keydown", stop, true); }, { once: true, capture: true });
    }
    else if (e) reveil = e.timeStamp;
    veille.active = false; etat.veille = 0; clearInterval(tour); H.classList.remove("veille"); E.ciel.plein(false);
    window.appliquerAmbiance(avant.amb[0], avant.amb[1]); D.dispatchEvent(new CustomEvent("ambiance"));
    scrollTo({ top: avant.y, behavior: "instant" }); armer();
  }
  veille.lancer = lancer; veille.arreter = arreter;
  addEventListener("storage", function (e) { if (veille.active && /^(ambiance|mode|cameleon)$/.test(e.key)) avant.amb = S.ambianceActive(); }); // changé dans une autre fenêtre
  ["mousemove", "keydown", "pointerdown", "scroll", "touchstart"].forEach(function (ev) { addEventListener(ev, function () { if (!veille.active) armer(); }, { passive: true }); });
  armer();
}

/* Garde-fou de fluidité (paliers P0 → P3, hystérésis) */
var gardeFou = { palier: 0, ips: 60, simule: null, actif: S.lire("garde-fou") !== "non" };
E.simuler = function (ips) { gardeFou.simule = ips; };
Object.defineProperty(E, "palier", { get: function () { return gardeFou.palier; } });
E.gardeFou = gardeFou;
function poserPalier(p) {
  gardeFou.palier = p;
  H.classList.toggle("palier-1", p === 1); H.classList.toggle("palier-2", p >= 2); H.classList.toggle("effets-reduits", p >= 3);
  D.dispatchEvent(new CustomEvent("palier", { detail: p }));
}
function surveiller() {
  if (!gardeFou.actif) return;
  if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4)) poserPalier(2);
  var images = [], haut = 0, bas = 0;
  (function boucle(t) {
    if (!D.hidden) {
      images.push(t); while (images.length && t - images[0] > 2000) images.shift();
      var ips = gardeFou.simule != null ? gardeFou.simule : images.length > 10 ? (images.length - 1) / ((t - images[0]) / 1000) : 60;
      gardeFou.ips = ips;
      if (images.length > 20 || gardeFou.simule != null) {
        if (ips < 50) { haut = 0; if (!bas) bas = t; if (t - bas > 2000 && gardeFou.palier < 3) { poserPalier(gardeFou.palier + 1); images = []; bas = t; } } // 2 s sous 50 i/s
        else if (ips > 58) { bas = 0; if (!haut) haut = t; if (t - haut > 6000 && gardeFou.palier > 0) { poserPalier(gardeFou.palier - 1); haut = 0; } }
        else haut = bas = 0;
      }
    }
    requestAnimationFrame(boucle);
  })(performance.now());
}

function init() {
  revelations(); allumage(); surveiller();
  construireMaree(); blocHero(); duJour(); construireCiel(); construireMur(); construireVision(); construireSons(); salleEcoute(); initVeille(); cameleon(); lireDistant();
}
if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
