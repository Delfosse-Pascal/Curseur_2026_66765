/* Almageste — socle */
(function () {
"use strict";
var D = document, H = D.documentElement, R = H.getAttribute("data-racine") || "./", BUREAU = H.getAttribute("data-bureau") || "../", LECTEUR = H.hasAttribute("data-lecteur"), MOD = window.MODULES || {};
var A = window.AMBIANCES || { l: {}, ordre: [], familles: {} }, POLICES = window.POLICES || [["Calligraphie", "'Segoe Script',cursive"]], CAP = window.CAPACITES || {};
var NUIT = "#07051a", BLANC = "#f8f2ff", FEU = "#ff9be6"; // couleurs fixes de l'univers
var REDUIT = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

function $(id) { return D.getElementById(id); }
function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* stockage bloqué */ } }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function reduit() { return REDUIT || H.classList.contains("effets-reduits"); }
function sansAccent(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\xa0/g, " ").toLowerCase(); }
console.assert(sansAccent("Épée Crépitements") === "epee crepitements", "site.js : sansAccent");

/* Le ciel : 66 764 étoiles. COMPTES suffit à placer chaque numéro ; noms et mesures arrivent au repos (SITE.index), les objets naissent à la demande. */
var FAM = window.FAMILLES || [], CPT = window.COMPTES || [[], []], LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", DOSSIERS = ["64587_Curseur", "2177_Curseur_Par_6"], PAR_PAGE = 50, PAR_ID = {}, MEM = {}, BLOCS = [], N = 0;
CPT.forEach(function (l, pl) { l.forEach(function (nb, li) { if (nb) BLOCS.push({ pl: pl, li: li, debut: N, nb: nb }); N += nb; }); });
var CIEL = { pret: false, erreur: false, noms: null, bas: null, o: null }, attente = null;
function index(cb) { // cb(ciel) ou cb(null) si les paquets manquent
  if (CIEL.pret || CIEL.erreur) return cb(CIEL.pret ? CIEL : null);
  if (attente) return attente.push(cb);
  attente = [cb]; var reste = 2;
  ["noms", "mesures"].forEach(function (f) { script(R + "_site/ciel/" + f + ".js", function () { if (--reste) return;
    if (window.CIEL_NOMS && window.CIEL_MESURES) {
      var o = CIEL.o = b64(window.CIEL_MESURES), b = N * 9; CIEL.noms = window.CIEL_NOMS.split("\n"); CIEL.bas = window.CIEL_NOMS.toLowerCase().replace(/_/g, " ").replace(/\.png|\.webp/g, "").split("\n"); window.CIEL_MESURES = window.CIEL_NOMS = null;
      CIEL.xy = new Uint16Array(o.buffer.slice(b, b + N * 4)); CIEL.cl = o.subarray(N * 13, N * 14); CIEL.mag = o.subarray(N * 14, N * 15); CIEL.L = o.subarray(N * 15, N * 16);
      CIEL.w = new Uint16Array(o.buffer.slice(N * 16, N * 18)); CIEL.h = new Uint16Array(o.buffer.slice(N * 18, N * 20));
      CIEL.vif = new Uint8Array(N * 3); for (var k = 0; k < N; k++) { var d = k * 9 + (CIEL.cl[k] >> 4) * 3; CIEL.vif[k * 3] = o[d]; CIEL.vif[k * 3 + 1] = o[d + 1]; CIEL.vif[k * 3 + 2] = o[d + 2]; }
      CIEL.pret = CIEL.noms.length === N && o.length === N * 20;
    }
    if (!CIEL.pret) { CIEL.erreur = true; console.warn("site.js : index du ciel absent, lancer python _site/etoiles.py"); }
    var l = attente; attente = null; l.forEach(function (f) { f(CIEL.pret ? CIEL : null); });
  }); });
}
var BRUIT = /^(icons?|iconiconscom|iconset|thumb)$/i;
function titre(f) { // même règle que titre() dans etoiles.py
  var t = f.replace(/\.[^.]+$/, "").split("_"), v = t.length > 1 && (/^([A-Z]|V[a-f]{1,5}[a-z]?)$/.test(t[t.length - 1]) || (t[0] === "Sans" && t[1] === "Nom" && t.length > 2)) ? t.pop() : "", m = t.filter(function (x) { return x && !BRUIT.test(x); });
  return (m.length ? m : t).join(" ") + (v ? " (" + v + ")" : "");
}
console.assert(titre("Folder_Open_Iconiconscom_B.png") === "Folder Open (B)" && titre("Icon_A.png") === "Icon (A)" && titre("Sans_Nom_Sg.png") === "Sans Nom (Sg)" && titre("User_Cog_Vbbf.png") === "User Cog (Vbbf)", "site.js : titre");
function nomPage(pl, li, lot) { return (pl ? "planches-" : "") + LETTRES[li].toLowerCase() + "-" + ("00" + (lot + 1)).slice(-3) + ".html"; }
function hex3(o, d) { return "#" + (16777216 + o[d] * 65536 + o[d + 1] * 256 + o[d + 2]).toString(16).slice(1); }
function finir(i) { // champs communs aux deux sources (index ou carte de la page)
  i.num = i.k + 1; i.id = "i" + i.num; i.gaz = (FAM[i.cl] || [])[2] || FEU;
  i.autre = [i.c1, i.c2, i.c3].sort(function (a, b) { return dist2(b, i.vif) - dist2(a, i.vif); })[0]; return i;
}
function icone(k) {
  if (typeof k !== "number") { if (PAR_ID[k]) return PAR_ID[k]; k = +String(k).replace(/^i(\d+)$/, function (m, n) { return n - 1; }); }
  if (!(k >= 0 && k < N)) return null; if (MEM[k]) return MEM[k];
  var b = BLOCS.filter(function (x) { return k >= x.debut && k < x.debut + x.nb; })[0], page = nomPage(b.pl, b.li, Math.floor((k - b.debut) / PAR_PAGE));
  if (CIEL.pret) {
    var f = CIEL.noms[k], c = [0, 3, 6].map(function (d) { return hex3(CIEL.o, k * 9 + d); });
    return MEM[k] = finir({ k: k, fichier: f, nom: titre(f), pl: b.pl, li: b.li, page: page, rel: DOSSIERS[b.pl] + "/Curseurs_" + LETTRES[b.li] + "/" + f, c1: c[0], c2: c[1], c3: c[2], vif: c[CIEL.cl[k] >> 4], cl: CIEL.cl[k] & 15, mag: CIEL.mag[k] / 25, L: CIEL.L[k], w: CIEL.w[k], h: CIEL.h[k], x: CIEL.xy[k * 2] / 32767.5 - 1, y: CIEL.xy[k * 2 + 1] / 32767.5 - 1 });
  }
  var a = $("i" + (k + 1)), m = a && a.querySelector("img"); if (!m) return null; // index pas encore là : la carte de la page suffit au curseur et à la marée
  var st = a.style, t = a.querySelector(".piece-meta").textContent, v = ["--c1", "--c2", "--c3"].map(function (n) { return st.getPropertyValue(n).trim(); });
  return finir({ k: k, partiel: true, nom: a.querySelector(".piece-nom").textContent, rel: decodeURIComponent(m.getAttribute("src").replace(/^(\.\.\/)+/, "")), page: page, pl: b.pl, li: b.li, c1: v[0], c2: v[1], c3: v[2], vif: v[0], cl: Math.max(0, FAM.map(function (x) { return x[0]; }).indexOf(t.charAt(0))), mag: parseFloat((/mag\. ([\d,]+)/.exec(t) || ["", "0"])[1].replace(",", ".")), w: +m.getAttribute("width"), h: +m.getAttribute("height") });
}
function cousines(k, nb) { // balayage de tout le ciel (≈ 5 ms) : place sur la carte, couleur vive, éclat ; les copies exactes de couleur et de place passent en premier
  var best = [], X = CIEL.xy, V = CIEL.vif, x = X[k * 2], y = X[k * 2 + 1], r = V[k * 3], g = V[k * 3 + 1], b = V[k * 3 + 2], pl = k >= CPT[0].reduce(function (s, v) { return s + v; }, 0);
  for (var j = pl ? N - CPT[1].reduce(function (s, v) { return s + v; }, 0) : 0, fin = pl ? N : N - CPT[1].reduce(function (s, v) { return s + v; }, 0); j < fin; j++) {
    if (j === k) continue; var dx = (X[j * 2] - x) / 655, dy = (X[j * 2 + 1] - y) / 655, dr = (V[j * 3] - r) / 12, dg = (V[j * 3 + 1] - g) / 9, db = (V[j * 3 + 2] - b) / 12, dm = (CIEL.mag[j] - CIEL.mag[k]) / 6, d = dx * dx + dy * dy + dr * dr + dg * dg + db * db + dm * dm;
    if (best.length < nb || d < best[best.length - 1][0]) { best.push([d, j]); best.sort(function (a, c) { return a[0] - c[0]; }); if (best.length > nb) best.pop(); }
  }
  return best.map(function (e) { return e[1]; });
}
/* Recherche commune au mur et à la console → numéros d'étoiles. Ordre : numéro exact, tous les mots, faute de frappe. */
function trouver(q, max) {
  if (!CIEL.pret) return []; var qn = sansAccent(q).replace(/[()]/g, " ").replace(/\s+/g, " ").trim(), num = /^(?:n°\s*)?(\d{1,6})$/.exec(qn), hex = /^#?([0-9a-f]{6})$/.exec(qn), out = [], k;
  if (hex && (qn.charAt(0) === "#" || !num)) return parCouleur(hex[1], null, max);
  if (num && icone(num[1] - 1)) out.push(num[1] - 1);
  var mots = qn.split(/\s+/).filter(Boolean), exact = [], debut = [], reste = [];
  if (!mots.length) return out;
  var tt = CIEL.titres = CIEL.titres || CIEL.noms.map(function (f) { return sansAccent(titre(f)).replace(/[()]/g, ""); });
  for (k = 0; k < N; k++) { var t = CIEL.bas[k], ok = true; for (var j = 0; j < mots.length && ok; j++) ok = t.indexOf(mots[j]) >= 0; if (ok && k !== out[0]) (tt[k] === qn ? exact : t.indexOf(qn) === 0 ? debut : reste).push(k); }
  out = out.concat(exact, debut, reste);
  if (!out.length && mots.every(function (m) { return m.length >= 4; })) for (k = 0; k < N && out.length < 200; k++) { var w = CIEL.bas[k].split(" "); if (mots.every(function (m) { return w.some(function (x) { return Math.abs(x.length - m.length) < 2 && damerau1(m, x); }); })) out.push(k); }
  if (!debut.length && !reste.length && !num) out.sort(function (a, b) { return CIEL.bas[a].length - CIEL.bas[b].length || a - b; }); // faute de frappe : le nom le plus court d'abord
  return max ? out.slice(0, max) : out;
}
function parCouleur(h, liste, max) { // les plus proches d'une couleur, sur la plus vive des trois
  var c = hexRgb(h), V = CIEL.vif, l = liste || Array.from({ length: N }, function (x, k) { return k; }), d = new Float64Array(N);
  l.forEach(function (k) { var a = V[k * 3] - c[0], b = V[k * 3 + 1] - c[1], e = V[k * 3 + 2] - c[2]; d[k] = 2 * a * a + 4 * b * b + 3 * e * e; });
  l = l.slice().sort(function (a, b) { return d[a] - d[b] || a - b; }); return max ? l.slice(0, max) : l;
}
var MUSIQUES = (window.MUSIQUES || []).map(function (m, k) { var s = { k: k, id: m.id, nom: m.nom, d: m.d, c1: m.g[0], c2: m.g[1], c3: m.g[0], flocon: m.f, verre: [lumineux(m.g[0]), lumineux(m.v[1]), lumineux(m.v[0])], pk: m.pk, rel: m.rel, musique: true, gaz: m.g[0], vif: m.g[0], autre: m.g[1] }; PAR_ID[s.id] = s; return s; });
function son(id) { return PAR_ID[id] && PAR_ID[id].musique ? PAR_ID[id] : null; }
/* Spectres : paquets <script> à la demande (pas de fetch en file://) */
var SP = {}, PK = {};
function script(url, cb) { var sc = D.createElement("script"); sc.src = url; sc.onload = function () { cb(true); }; sc.onerror = function () { cb(false); }; D.head.appendChild(sc); }
function b64(t) { var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function spectre(s, cb) {
  if (!s || !s.musique) return cb(null);
  if (SP[s.id]) return cb(SP[s.id]);
  var pk = s.pk;
  if (PK[pk] === true) fini(); else if (PK[pk]) PK[pk].push(fini); else { PK[pk] = [fini]; script(R + "_site/spectres/p" + ("00" + pk).slice(-3) + ".js", function () { var l = PK[pk]; PK[pk] = true; l.forEach(function (f) { f(); }); }); }
  function fini() { var e = window.SPECTRES && window.SPECTRES[s.id]; if (!e) return cb(null); SP[s.id] = SP[s.id] || { d: b64(e.d), p: b64(e.p) }; cb(SP[s.id]); }
}
function bandesA(sp, t, out) { // trame = t × 20, interpolation linéaire
  var n = sp.d.length / 16, f = Math.max(0, Math.min(n - 1, t * 20)), i0 = Math.floor(f), i1 = Math.min(n - 1, i0 + 1), u = f - i0;
  for (var j = 0; j < 16; j++) out[j] = ((1 - u) * sp.d[i0 * 16 + j] + u * sp.d[i1 * 16 + j]) / 255;
  return i0;
}
function chemin(p) { return R + p.split("/").map(encodeURIComponent).join("/"); }
function src(i) { return chemin(i.rel); } // 96 px : l'original sert de vignette
function lien(i) { return R + "pages/" + (i.musique ? "ecoute.html" : i.page) + "#" + i.id; }
function duree(sec) {
  if (sec < 10) return sec.toFixed(1).replace(".", ",") + " s";
  if (sec < 60) return Math.round(sec) + " s";
  var m = Math.floor(sec / 60), r = Math.round(sec % 60);
  return sec < 3600 ? m + " min " + ("0" + r).slice(-2) + " s" : Math.floor(m / 60) + " h " + ("0" + m % 60).slice(-2) + " min";
}
console.assert(duree(4.24) === "4,2 s" && duree(131) === "2 min 11 s", "site.js : duree");
function famille(i) { var f = FAM[i.cl] || ["?", "?"]; return f[0] + ", " + f[1]; }
function magFr(i) { return "mag. " + i.mag.toFixed(1).replace(".", ","); }
function fiche(i) { return (FAM[i.cl] || ["?"])[0] + " ·\xa0" + magFr(i); }
function lieu(i) { return (i.pl ? "planches " : "constellation ") + LETTRES[i.li]; }
function hexRgb(h) { var m = /^rgb/.test(h) && h.match(/[\d.]+/g); if (m) return [+m[0], +m[1], +m[2]]; h = String(h).replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function dist2(a, b) { var x = hexRgb(a), y = hexRgb(b); return 2 * Math.pow(x[0] - y[0], 2) + 4 * Math.pow(x[1] - y[1], 2) + 3 * Math.pow(x[2] - y[2], 2); } // distance RGB pondérée
/* Système solaire d'un morceau : seize planètes, des graves (près du soleil) aux aigus ; grosseur = énergie mesurée de la bande */
function rosaceSon(cv, s, niv) {
  var ctx = cv && cv.getContext("2d"); if (!ctx || !s) return;
  var W = cv.width, r = W * 0.46, b = s.flocon || [], v = s.verre && s.verre[0] ? s.verre : [s.c1, s.c2, s.c1];
  ctx.clearRect(0, 0, W, W); ctx.save(); ctx.translate(W / 2, W / 2);
  for (var k = 0; k < 16; k++) {
    var o = r * (0.24 + 0.72 * k / 15), a = k * 2.39996 - 1.2, e = Math.min(1, (b[k] || 0) * 0.85 * (1 + (niv ? niv[k] * 0.9 : 0)));
    ctx.globalAlpha = 0.34; ctx.strokeStyle = v[k % 3]; ctx.lineWidth = W / 220; ctx.beginPath(); ctx.arc(0, 0, o, 0, 6.2832); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = v[k % 3]; ctx.beginPath(); ctx.arc(Math.cos(a) * o, Math.sin(a) * o, W * (0.012 + e * 0.05), 0, 6.2832); ctx.fill();
  }
  var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.2); g.addColorStop(0, BLANC); g.addColorStop(0.45, v[0]); g.addColorStop(1, "transparent");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, 6.2832); ctx.fill(); ctx.restore();
}

/* Messages et copie */
function toast(txt, couleur) {
  var z = $("toasts"), d = D.querySelectorAll("dialog[open]"), hote = (D.activeElement && D.activeElement.closest("dialog[open]")) || (d.length ? d[d.length - 1] : D.body); // dans la fenêtre ouverte, sinon caché sous son voile et muet
  if (!z) { z = D.createElement("div"); z.id = "toasts"; z.setAttribute("aria-live", "polite"); }
  if (z.parentNode !== hote) hote.appendChild(z);
  if (HTMLElement.prototype.hasOwnProperty("popover")) { z.popover = "manual"; if (z.matches(":popover-open")) z.hidePopover(); z.showPopover(); var c = $("calque-curseur"); if (c && c.matches(":popover-open")) { c.hidePopover(); c.showPopover(); } } // le curseur reste au-dessus du message
  var t = D.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
  t.innerHTML = "<i aria-hidden=\"true\"" + (couleur ? " style=\"--c:" + esc(couleur) + "\"" : "") + "></i>" + esc(txt);
  z.appendChild(t); setTimeout(function () { t.remove(); }, 2700);
}
function copier(texte, quoi) {
  function fin(ok) { window.DERNIERE_COPIE = ok ? texte : null; toast(ok ? "Copié : " + (quoi || texte).slice(0, 60) : "Copie impossible : sélectionnez le texte à la main"); }
  function secours() {
    var ta = D.createElement("textarea"); ta.value = texte; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0";
    D.body.appendChild(ta); ta.select(); var ok = false; try { ok = D.execCommand("copy"); } catch (e) { ok = false; } ta.remove(); fin(ok);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(function () { fin(true); }, secours); else secours();
}
function message(txt) {
  var m = $("message-popup");
  if (!m) { m = D.createElement("div"); m.id = "message-popup"; m.setAttribute("role", "alert"); D.body.appendChild(m); }
  m.textContent = txt; m.hidden = false; clearTimeout(message.t); message.t = setTimeout(function () { m.hidden = true; }, 7000);
}

/* Thèmes (palettes et graines × jour / nuit / auto) */
function ambianceActive() { return [H.getAttribute("data-ambiance") || A.defaut, H.getAttribute("data-mode-choisi") || "auto"]; }
function changerAmbiance(slug, mode, x, y, memoriser) {
  if (memoriser !== false) { if (slug) ecrire("ambiance", slug); ecrire("mode", mode); }
  slug = slug || ambianceActive()[0]; // clarté seule : thème choisi gardé
  var faire = function () { window.appliquerAmbiance(slug, mode); majRoue(); D.dispatchEvent(new CustomEvent("ambiance")); };
  if (reduit() || !D.startViewTransition) { faire(); return; }
  H.style.setProperty("--vtx", (x == null ? innerWidth / 2 : x) + "px"); H.style.setProperty("--vty", (y == null ? innerHeight / 2 : y) + "px");
  // pendant le fondu, les clics visent la racine : un dialogue « closedby=any » se fermerait → fermeture par clic extérieur suspendue
  var ouverts = [].slice.call(D.querySelectorAll("dialog[open][closedby=\"any\"]"));
  ouverts.forEach(function (d) { d.setAttribute("closedby", "closerequest"); });
  var rendre = function () { ouverts.forEach(function (d) { d.setAttribute("closedby", "any"); }); };
  try { D.startViewTransition(faire).finished.then(rendre, rendre); } catch (e) { rendre(); faire(); }
}
function themeProche(c) {
  var best = A.defaut, bd = 1e9;
  A.ordre.forEach(function (k) { var d = dist2(c, A.l[k].g[0]); if (d < bd) { bd = d; best = k; } });
  return best;
}

/* Police (9 choix, le libellé du dock donne le nom) */
function indicePolice() { var n = lire("police"); for (var i = 0; i < POLICES.length; i++) if (POLICES[i][0] === n) return i; return 0; }
function appliquerPolice(i) {
  var p = POLICES[i] || POLICES[0], b = $("btn-police");
  H.style.setProperty("--police", p[1]);
  if (b) { var l = b.querySelector(".dock-lib"); if (l) l.textContent = p[0]; b.setAttribute("aria-label", "Police : " + p[0] + " (changer)"); }
}

/* Menus : menu.js injecte nav.menu ; hors-ligne, menu local */
function entreeMesSites(menu) {
  var ul = menu.querySelector("ul");
  if (!ul) { ul = D.createElement("ul"); menu.appendChild(ul); }
  var li = ul.querySelector("li.li-mes-sites");
  if (!li) { li = D.createElement("li"); li.className = "li-mes-sites"; li.innerHTML = "<a href=\"#galaxie\" id=\"btn-mes-sites\" role=\"button\" aria-haspopup=\"dialog\">✦ Mes sites</a>"; }
  if (ul.lastElementChild !== li) ul.appendChild(li);
}
function reparerMenus() {
  var b = D.body; if (!b) return;
  var menus = [].slice.call(D.querySelectorAll("nav.menu"));
  if (LECTEUR) { menus.forEach(function (m) { m.remove(); }); return; }
  var soc = D.querySelector("nav.social-menu"), anc = D.querySelector("header.ancre-menu");
  if (!anc) { anc = D.createElement("header"); anc.className = "ancre-menu"; }
  var menu = menus.filter(function (m) { return !m.classList.contains("menu-local"); })[0] || menus[0] || null;
  menus.forEach(function (m) { if (m !== menu) m.remove(); });
  if (!menu) { menu = D.createElement("nav"); menu.className = "menu menu-local"; menu.setAttribute("aria-label", "Menu"); }
  if (menu.parentNode !== anc) anc.appendChild(menu);
  var saut = D.querySelector("a.saut"), dk = D.querySelector(".dock");
  if (dk && saut && saut.nextElementSibling !== dk) saut.insertAdjacentElement("afterend", dk); // barre de commandes : juste après le lien d'évitement (fixée en haut)
  var tete = dk || saut, avant = tete ? tete.nextSibling : b.firstChild;
  if (soc && soc.previousElementSibling !== tete) b.insertBefore(soc, avant);
  if (soc) { if (soc.nextElementSibling !== anc) soc.insertAdjacentElement("afterend", anc); }
  else if (anc.parentNode !== b) b.insertBefore(anc, avant);
  [soc, menu, anc].forEach(function (e) { if (e) e.removeAttribute("style"); });
  entreeMesSites(menu);
  appliquerPolice(indicePolice());
}

/* Lecteur en fenêtre (la musique continue d'une page à l'autre) */
function fenetre(page, nom, dimensions) {
  var w = null;
  try { w = window.open("", nom, dimensions); } catch (e) { w = null; }
  if (!w) { message("Autorisez les fenêtres pop-up pour ce site afin d’ouvrir le lecteur."); return; }
  var aCharger;
  try { var h = w.location.href; aCharger = h === "about:blank" || h.indexOf(page) < 0; } catch (e) { aCharger = false; } // déjà ouvert (autre origine en file://) : ne pas recharger
  if (aCharger) w.location.href = new URL(R + "_site/" + page, location.href).href;
  try { w.focus(); } catch (e) { /* rien */ }
}
function etatMusique() {
  var v = null; try { v = JSON.parse(lire("piste") || "null"); } catch (e) { v = null; }
  clearTimeout(etatMusique.t);
  if (lire("lecture") === "1") { // un lecteur vivant publie toutes les 5 s
    var reste = v ? 15000 - Math.abs(Date.now() - v.at) : 0;
    if (reste > 0) etatMusique.t = setTimeout(etatMusique, reste + 100);
    else { ecrire("lecture", "0"); if (lire("lecture") === "0") dispatchEvent(new StorageEvent("storage", { key: "lecture" })); }
  }
  H.classList.toggle("musique-en-cours", lire("lecture") === "1");
}

/* Dock : loupe vers le bas (transform seulement) */
function dock() {
  var d = D.querySelector(".dock"); if (!d) return;
  var btns = d.querySelectorAll(".dock-btn"), raf = 0, mx = null;
  function maj() {
    raf = 0;
    for (var i = 0; i < btns.length; i++) {
      var r = btns[i].getBoundingClientRect();
      var m = mx == null || reduit() ? 0 : Math.max(0, 1 - Math.abs(mx - (r.left + r.width / 2)) / 150);
      btns[i].style.setProperty("--m", m.toFixed(3));
    }
  }
  d.addEventListener("mousemove", function (e) { mx = e.clientX; if (!raf) raf = requestAnimationFrame(maj); });
  d.addEventListener("mouseleave", function () { mx = null; if (!raf) raf = requestAnimationFrame(maj); });
}

/* Navigation par inondation */
var flot = null;
function couleurDe(el) {
  var s = el && el.closest && el.closest("[data-i], [data-son]");
  if (s) { var i = s.hasAttribute("data-i") ? icone(+s.getAttribute("data-i")) : son(s.getAttribute("data-son")); if (i) return i.vif; }
  var c = el && getComputedStyle(el).getPropertyValue("--c1").trim();
  return c || getComputedStyle(H).getPropertyValue("--accent1").trim();
}
function naviguer(url, couleur, x, y) {
  var u = new URL(url, location.href), ici = u.hash && u.href.split("#")[0] === location.href.split("#")[0]; // simple ancre : pas de rechargement, donc pas de voile
  if (!flot || ici || reduit() || !MOD.inondation) { location.href = url; return; }
  flot.style.setProperty("--flot", couleur); flot.style.setProperty("--x", x + "px"); flot.style.setProperty("--y", y + "px");
  flot.className = ""; void flot.offsetWidth; flot.className = "couvre";
  try { sessionStorage.setItem("inondation", couleur); } catch (e) { /* rien */ }
  setTimeout(function () { location.href = url; }, 470);
}
function inondation() {
  flot = D.createElement("div"); flot.id = "inondation"; flot.setAttribute("aria-hidden", "true"); D.body.appendChild(flot);
  var s = null;
  try { s = sessionStorage.getItem("inondation"); sessionStorage.removeItem("inondation"); } catch (e) { s = null; }
  if (s && !reduit()) {
    flot.style.setProperty("--flot", s); flot.className = "plein";
    requestAnimationFrame(function () { requestAnimationFrame(function () { flot.className = "decouvre"; }); });
    flot.addEventListener("animationend", function () { if (flot.className === "decouvre") flot.className = ""; });
  }
  addEventListener("pageshow", function (e) { if (e.persisted) flot.className = ""; });
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(href)) return;
    var u = new URL(a.href, location.href);
    if (u.protocol !== location.protocol || u.host !== location.host || !/\.html?$/i.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.hash) return;
    if (reduit() || !MOD.inondation) return;
    e.preventDefault();
    var r = a.getBoundingClientRect(), x = e.detail === 0 ? r.left + r.width / 2 : e.clientX, y = e.detail === 0 ? r.top + r.height / 2 : e.clientY;
    naviguer(a.href, couleurDe(a), x, y);
  });
}
function voir(i, depuis) { // image : visionneuse sur place ; musique : salle d'écoute
  if (!i.musique && window.EFFETS && EFFETS.visionneuse) return EFFETS.visionneuse.ouvrir(i.k, depuis);
  naviguer(new URL(lien(i), location.href).href, i.c1, innerWidth / 2, innerHeight / 2);
}
function hasard(depuis) {
  index(function (c) { if (!c) return toast("Index du ciel introuvable : lancez python _site/etoiles.py");
    var i = icone(Math.floor(Math.random() * N)); voir(i, depuis && depuis.focus ? depuis : null); toast("Au hasard : «\xa0" + i.nom + "\xa0»", i.vif); });
}

/* Dialogues natifs (<dialog> modal : couche supérieure, Échap, focus rendu) */
var FERMER = "<button type=\"button\" class=\"dlg-fermer\" aria-label=\"Fermer\">×</button>";
function dialogue(id, titreId, html, classe) {
  var d = D.createElement("dialog"); d.id = id; d.setAttribute("aria-labelledby", titreId);
  if ("closedBy" in d) d.setAttribute("closedby", "any");
  d.innerHTML = html; if (classe) d.className = classe; D.body.appendChild(d);
  d.addEventListener("click", function (e) {
    if (e.target.closest(".dlg-fermer")) { d.close(); return; }
    if (e.target === d && !("closedBy" in d)) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }
  });
  d.addEventListener("keydown", function (e) { if (e.key === "Tab") piege(e, d); });
  d.addEventListener("close", function () {
    remonterCurseur(); var o = d._origine; d._origine = null;
    if (d._bouton) d._bouton.setAttribute("aria-expanded", "false");
    var rendre = d._rendre = function () { if (o && o.isConnected && o.focus) o.focus({ preventScroll: true }); }; rendre();
    if (D.fullscreenElement) D.addEventListener("fullscreenchange", rendre, { once: true }); // en plein écran le reste de la page est inerte : focus rendu à la sortie
    d.dispatchEvent(new CustomEvent("ferme"));
  });
  return d;
}
function ouvrirDlg(d, depuis, bouton) {
  d._origine = depuis && depuis.focus ? depuis : D.activeElement; d._bouton = bouton || null;
  if (bouton) bouton.setAttribute("aria-expanded", "true");
  if (!d.open) d.showModal();
  remonterCurseur();
}
function piege(e, boite) {
  var f = [].slice.call(boite.querySelectorAll("button, a[href], input, select, [tabindex='0']")).filter(function (x) { return x.offsetParent !== null && !x.disabled; });
  if (!f.length) return;
  if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
}

/* Roue des thèmes */
var roue = null;
function majRoue() {
  if (!roue) return;
  var a = ambianceActive(), cam = lire("cameleon") === "1";
  roue.querySelectorAll(".orbe").forEach(function (o) { o.setAttribute("aria-pressed", String(o.getAttribute("data-amb") === a[0])); });
  roue.querySelectorAll(".segment button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mode") === a[1])); });
  $("roue-cameleon").setAttribute("aria-checked", String(cam));
  apercuRoue(a[0]);
}
function apercuRoue(slug) {
  var a = A.l[slug]; if (!a || !roue) return;
  var c = roue.querySelector(".roue-coeur"); c.style.setProperty("--o1", a.g[0]); c.style.setProperty("--o2", a.g[1]);
  roue.querySelector(".roue-nom").textContent = a.n;
}
function construireRoue() {
  var n = A.ordre.length, nbD = A.ordre.filter(function (k) { return A.l[k].p; }).length, nbI = n - nbD, h = "";
  A.ordre.forEach(function (slug, k) {
    var a = A.l[slug], dehors = !!a.p, j = dehors ? k : k - nbD, nb = dehors ? nbD : nbI, ang = j / nb * 360 + (dehors ? 0 : 180 / nb) - 90;
    h += "<button type=\"button\" class=\"orbe " + (dehors ? "dehors" : "dedans") + "\" data-amb=\"" + slug + "\" style=\"--a:" + ang.toFixed(2) + "deg;--o1:" + a.g[0] + ";--o2:" + a.g[1] +
      "\" aria-label=\"" + esc(a.n) + "\" aria-pressed=\"false\"></button>";
  });
  roue = dialogue("roue", "roue-titre", "<div class=\"roue-boite\">" + FERMER +
    "<h2 id=\"roue-titre\" class=\"dlg-titre\">Thèmes <small>" + nbD + " palettes (dehors) et " + nbI + " graines (dedans) × jour / nuit</small></h2>" +
    "<div class=\"roue-cercle\"><div class=\"roue-coeur\" aria-hidden=\"true\"></div><div class=\"roue-anneau\">" + h + "</div></div>" +
    "<div class=\"roue-commandes\"><p class=\"roue-nom\" aria-live=\"polite\"></p>" +
    "<div class=\"segment\" role=\"group\" aria-label=\"Clarté\">" + [["jour", "☀ Jour"], ["nuit", "☾ Nuit"], ["auto", "◑ Auto"]].map(function (m) { return "<button type=\"button\" data-mode=\"" + m[0] + "\" aria-pressed=\"false\">" + m[1] + "</button>"; }).join("") + "</div>" +
    "<button type=\"button\" class=\"interrupteur\" role=\"switch\" id=\"roue-cameleon\" aria-checked=\"false\"><i aria-hidden=\"true\"></i>Caméléon : chaque galerie prend sa couleur</button>" +
    "<button type=\"button\" class=\"bouton\" id=\"roue-hasard\">⚄ Au hasard</button></div></div>");
  roue.addEventListener("click", function (e) {
    var o = e.target.closest(".orbe"), m = e.target.closest(".segment button");
    if (o) { var r = o.getBoundingClientRect(), s = o.getAttribute("data-amb"); changerAmbiance(s, ambianceActive()[1], r.left + r.width / 2, r.top + r.height / 2); toast("Thème «\xa0" + A.l[s].n + "\xa0»", A.l[s].g[0]); return; }
    if (m) { var rm = m.getBoundingClientRect(); changerAmbiance(null, m.getAttribute("data-mode"), rm.left + rm.width / 2, rm.top + rm.height / 2); return; }
    if (e.target.closest("#roue-cameleon")) { basculerCameleon(); return; }
    if (e.target.closest("#roue-hasard")) { var h2 = A.ordre[Math.floor(Math.random() * A.ordre.length)]; changerAmbiance(h2, ambianceActive()[1]); roue.querySelector(".orbe[data-amb=\"" + h2 + "\"]").focus(); }
  });
  var survol = function (e) { var o = e.target.closest && e.target.closest(".orbe"); if (o) apercuRoue(o.getAttribute("data-amb")); };
  roue.addEventListener("mouseover", survol); roue.addEventListener("focusin", survol);
  roue.querySelector(".roue-cercle").addEventListener("mouseleave", function () { apercuRoue(ambianceActive()[0]); });
  roue.addEventListener("keydown", function (e) {
    var os = [].slice.call(roue.querySelectorAll(".orbe")), i = os.indexOf(D.activeElement);
    if (i >= 0 && /^(Arrow(Right|Down|Left|Up)|Home|End)$/.test(e.key)) {
      e.preventDefault();
      os[e.key === "Home" ? 0 : e.key === "End" ? os.length - 1 : (i + (/Right|Down/.test(e.key) ? 1 : -1) + os.length) % os.length].focus();
    }
  });
}
function basculerCameleon() { ecrire("cameleon", lire("cameleon") === "1" ? "0" : "1"); var v = window.ambianceVoulue(); changerAmbiance(v[0], v[1], null, null, false); toast("Caméléon " + (lire("cameleon") === "1" ? "actif" : "coupé")); }
function ouvrirRoue() {
  if (!roue) construireRoue();
  majRoue(); ouvrirDlg(roue, $("btn-ambiances"), $("btn-ambiances"));
  (roue.querySelector(".orbe[aria-pressed=\"true\"]") || roue.querySelector(".orbe")).focus({ preventScroll: true });
}
function fermerRoue() { if (roue && roue.open) roue.close(); }

/* Galaxie des sites (« ✦ Mes sites ») */
var gx = null;
function surBureau(p) { return /^[a-z][a-z0-9+.-]*:/i.test(p) ? p : BUREAU + String(p).split("/").map(encodeURIComponent).join("/"); }
console.assert(surBureau("file:///I:/a%20b") === "file:///I:/a%20b" && surBureau("x y/z") === BUREAU + "x%20y/z", "site.js : surBureau");
function relatif(date) {
  var j = Math.round((new Date(date + "T00:00:00") - new Date(new Date().toDateString())) / 864e5);
  try { return new Intl.RelativeTimeFormat("fr", { numeric: "auto" }).format(j, "day"); } catch (e) { return date; }
}
function carteSite(s, ici, k) {
  var nouveau = s.date && (Date.now() - new Date(s.date + "T00:00:00").getTime()) < 7 * 864e5;
  var img = s.apercu ? "<img src=\"" + esc(surBureau(s.apercu)) + "\" alt=\"\" loading=\"lazy\" decoding=\"async\">" : "<span class=\"gx-vide\" aria-hidden=\"true\">✦</span>";
  return "<li style=\"--k:" + Math.min(k, 30) + "\"><a class=\"gx-carte" + (ici ? " ici" : "") + "\" href=\"" + esc(surBureau(s.chemin) + "/index.html") + "\"" + (ici ? " aria-current=\"page\"" : "") + ">" +
    "<span class=\"gx-apercu\">" + img + "</span><span class=\"gx-titre\">" + esc(s.titre) + "</span>" +
    "<span class=\"gx-meta\">" + (s.medias != null ? esc((+s.medias).toLocaleString("fr-FR")) + " médias ·\xa0" : "") + esc(s.date ? relatif(s.date) : "") + "</span>" +
    (nouveau ? "<span class=\"gx-badge\">Nouveau</span>" : "") + (ici ? "<span class=\"gx-ici\">Vous êtes ici</span>" : "") + "</a></li>";
}
function remplirGalaxie() {
  var reg = window.SITES_PASCAL, zone = gx.querySelector(".gx-liste"), info = gx.querySelector(".gx-info");
  if (!reg || !reg.sites) { zone.innerHTML = ""; info.textContent = "Registre des sites introuvable : lancez actualiser_sites.py"; return; }
  var q = sansAccent(gx.querySelector("#gx-recherche").value), tri = gx.querySelector("#gx-tri").value, ici = new URL(R, location.href).href;
  var l = reg.sites.filter(function (s) { return sansAccent(s.titre + " " + s.chemin).indexOf(q) >= 0; });
  l.sort(tri === "nom" ? function (a, b) { return a.titre.localeCompare(b.titre, "fr"); } : function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
  zone.innerHTML = l.map(function (s, k) { return carteSite(s, new URL(surBureau(s.chemin) + "/", location.href).href === ici, k); }).join("");
  info.textContent = l.length + " site" + (l.length > 1 ? "s" : "") + " sur " + reg.sites.length + (reg.maj ? " ·\xa0registre du " + reg.maj.replace(/(\d+)-(\d+)-(\d+)T(\d+:\d+).*/, "$3/$2/$1 à $4") : "");
}
function ouvrirGalaxie(depuis) {
  if (!gx) {
    gx = dialogue("galaxie", "gx-titre", "<div class=\"gx-boite\">" + FERMER + "<h2 id=\"gx-titre\" class=\"dlg-titre\">✦ Mes sites</h2>" +
      "<div class=\"gx-outils\"><label>Rechercher <input id=\"gx-recherche\" type=\"search\" autocomplete=\"off\"></label>" +
      "<label>Trier <select id=\"gx-tri\"><option value=\"date\">par date</option><option value=\"nom\">par nom</option></select></label></div>" +
      "<p class=\"gx-info\" aria-live=\"polite\"></p><ul class=\"gx-liste\"></ul></div>");
    gx.querySelector("#gx-recherche").addEventListener("input", remplirGalaxie);
    gx.querySelector("#gx-tri").addEventListener("change", remplirGalaxie);
    gx.addEventListener("keydown", function (e) {
      var cartes = [].slice.call(gx.querySelectorAll(".gx-carte")), i = cartes.indexOf(D.activeElement);
      if (i >= 0 && /^Arrow(Right|Down|Left|Up)$/.test(e.key)) { e.preventDefault(); cartes[(i + (/Right|Down/.test(e.key) ? 1 : -1) + cartes.length) % cartes.length].focus(); }
    });
    gx.addEventListener("mousemove", function (e) { // parallaxe
      if (reduit()) return;
      var dx = (e.clientX / innerWidth - 0.5) * 14, dy = (e.clientY / innerHeight - 0.5) * 14;
      gx.style.setProperty("--gx", dx.toFixed(1) + "px"); gx.style.setProperty("--gy", dy.toFixed(1) + "px");
    });
  }
  remplirGalaxie(); ouvrirDlg(gx, depuis || $("btn-mes-sites"));
  gx.querySelector("#gx-recherche").focus();
}

/* Console de bord (Ctrl+K, « / », ⌘) : recherche floue + commandes en français */
var cs = null, csSel = 0, csRes = [];
function aller(page) { naviguer(new URL(R + page, location.href).href, couleurDe(), innerWidth / 2, innerHeight / 2); }
function commandes() { // faire : une fonction, ou la page où aller
  function clarte(m) { return function () { changerAmbiance(null, m); }; }
  var c = [
    ["☾", "nuit", "Passer en nuit", clarte("nuit")],
    ["☀", "jour", "Passer en jour", clarte("jour")],
    ["◑", "auto", "Suivre le système (jour / nuit)", clarte("auto")],
    ["◐", "thèmes", "Ouvrir la roue des thèmes", ouvrirRoue],
    ["⚄", "hasard", "Une étoile au hasard", hasard],
    ["♫", "musique", "Ouvrir le lecteur en fenêtre", function () { fenetre("musique.html", "lecteurPascal", "width=420,height=640"); }],
    ["⌂", "accueil", "Aller à l’accueil", "index.html"],
    ["✦", "carte", "La carte des parentés", "pages/carte.html"],
    ["◍", "astrographe", "L’astrographe : refaire une photo avec des icônes", "pages/astrographe.html"],
    ["◉", "ciel", "Le grand ciel : les 66 764 étoiles", "index.html#ciel"],
    ["▦", "mur", "Chercher une étoile", "index.html#mur"],
    ["◎", "écoute", "La salle d’écoute", "pages/ecoute.html"],
    ["✺", "spectacle", "Spectacle plein écran", function () { if (window.EFFETS && EFFETS.spectacle) EFFETS.spectacle.ouvrir(); }],
    ["◌", "veille", "Lancer la veille : la galaxie tourne seule", function () { if (window.EFFETS && EFFETS.veille && EFFETS.veille.lancer) EFFETS.veille.lancer(); else aller("index.html"); }],
    ["◈", "caméléon", "Caméléon : activer ou couper", basculerCameleon],
    ["♪", "son", "Sons d’interface : activer ou couper", function () { if (window.EFFETS && EFFETS.sons) EFFETS.sons.basculer(); }],
    ["✦", "mes sites", "Ouvrir la galaxie des sites", ouvrirGalaxie]
  ].map(function (t) { return { ico: t[0], cle: t[1], lib: t[2], faire: t[3], cmd: true }; });
  FAM.forEach(function (f, k) { c.push({ ico: f[0], cle: "classe " + f[1], lib: "Classe " + f[0] + " : les étoiles " + f[1], cmd: true, faire: function () { var m = window.EFFETS && EFFETS.mur; if (!m || !$("mur-grille")) return aller("index.html?classe=" + k + "#mur"); m.etat.cl = k; m.etat.q = $("mur-recherche").value = ""; m.maj(true); $("mur").scrollIntoView(); } }); });
  LETTRES.split("").forEach(function (x, li) { c.push({ ico: x, cle: "constellation " + x.toLowerCase(), lib: "Constellation " + x, cmd: true, faire: nomPage(0, li, 0).replace(/^/, "pages/") }); if (CPT[1][li]) c.push({ ico: "▦", cle: "planches " + x.toLowerCase(), lib: "Planches de six, " + x, cmd: true, faire: "pages/" + nomPage(1, li, 0) }); });
  A.ordre.forEach(function (k) { c.push({ ico: "●", cle: "thème " + A.l[k].n.toLowerCase().replace("palette ", ""), lib: "Thème «\xa0" + A.l[k].n + "\xa0»", cmd: true, couleur: A.l[k].g[0], faire: function () { changerAmbiance(k, ambianceActive()[1]); toast("Thème «\xa0" + A.l[k].n + "\xa0»", A.l[k].g[0]); } }); });
  POLICES.forEach(function (p, i) { c.push({ ico: "Aa", cle: "police " + p[0].toLowerCase(), lib: "Police " + p[0], cmd: true, faire: function () { ecrire("police", p[0]); appliquerPolice(i); toast("Police : " + p[0]); } }); });
  c.forEach(function (x) { var p = x.faire; if (typeof p === "string") x.faire = function () { aller(p); }; });
  return c;
}
var CMDS = null;
function damerau1(a, b) { // distance de Damerau-Levenshtein ≤ 1 ?
  if (a === b) return true;
  var la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
  var i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
console.assert(damerau1("tronconneuse", "troncoonneuse") && damerau1("orgae", "orage") && !damerau1("pluie", "plage"), "site.js : damerau1");
function score(q, t) { // → [score, positions] ; sous-chaîne > sous-séquence ; null si aucun
  var i = t.indexOf(q);
  if (i >= 0) { var p = []; for (var k = 0; k < q.length; k++) p.push(i + k); return [1000 - i * 2 + (i === 0 || t[i - 1] === " " ? 200 : 0) - t.length * 0.5, p]; }
  var pos = [], j = 0, s = 0, suite = 0;
  for (var c = 0; c < t.length && j < q.length; c++) if (t[c] === q[j]) { pos.push(c); suite = pos.length > 1 && pos[pos.length - 2] === c - 1 ? suite + 1 : 0; s += 10 + suite * 8 + (c === 0 || t[c - 1] === " " ? 12 : 0); j++; }
  s -= t.length * 0.5; return j === q.length ? [s < 900 ? s : 1000 - 90000 / s, pos] : null; // lâche : sous 1000
}
console.assert(score("pluie", "pluie et orage")[0] > score("plie", "pluie et orage")[0], "site.js : score");
function historique() { try { return JSON.parse(lire("console") || "[]"); } catch (e) { return []; } }
function chercher(q) {
  var res = [];
  if (!CMDS) CMDS = commandes();
  if (!q) {
    var hist = historique();
    hist.forEach(function (h) { var c = CMDS.filter(function (x) { return x.cle === h; })[0]; if (c) res.push({ o: c, pos: [] }); else if (icone(h)) res.push({ o: icone(h), pos: [] }); });
    return res.concat(CMDS.slice(0, 15).filter(function (c) { return hist.indexOf(c.cle) < 0; }).map(function (c) { return { o: c, pos: [] }; }));
  }
  var qn = sansAccent(q.trim()), l = trouver(q, 40);
  if (/^#[0-9a-f]{6}$/.test(qn)) return l.map(function (k) { return { o: icone(k), pos: [] }; });
  CMDS.forEach(function (c) { var s = score(qn, sansAccent(c.cle)); if (s && (s[0] > 900 || qn.length < 4)) res.push({ o: c, pos: [], s: s[0] + ([qn, qn + "s"].indexOf(sansAccent(c.cle)) >= 0 ? 2000 : 400) }); });
  MUSIQUES.forEach(function (m) { var s = score(qn, sansAccent(m.nom)); if (s && s[0] > 900) res.push({ o: m, pos: s[1], s: s[0] + 200 }); });
  l.forEach(function (k, r) { var i = icone(k), p = i.nom.toLowerCase().indexOf(qn), pos = []; for (var j = 0; p >= 0 && j < qn.length; j++) pos.push(p + j); res.push({ o: i, pos: pos, s: String(i.num) === qn ? 5000 : (sansAccent(i.nom) === qn ? 2500 : 1300) - r }); });
  res.sort(function (a, b) { return b.s - a.s; });
  return res.slice(0, 40);
}
function afficherConsole() {
  var q = $("cs-saisie").value, ul = $("cs-liste");
  csRes = chercher(q); csSel = 0;
  ul.innerHTML = csRes.map(function (r, k) {
    var o = r.o, med = !o.cmd;
    var nom = med ? o.nom : o.lib, ico = med ? (o.musique ? "<i class=\"pastille\" aria-hidden=\"true\" style=\"background:" + esc(o.c1) + "\"></i>" : "<img class=\"cs-img\" src=\"" + esc(src(o)) + "\" alt=\"\" width=\"32\" height=\"32\" loading=\"lazy\">") : "<i>" + esc(o.ico) + "</i>";
    var meta = med ? (o.musique ? "musique ·\xa0" + duree(o.d) : "n° " + o.num + " ·\xa0" + fiche(o)) : (o.cle.indexOf(" ") < 0 ? o.cle : "");
    return "<li id=\"cs-o" + k + "\" role=\"option\" aria-selected=\"" + (k === 0) + "\" data-k=\"" + k + "\">" + ico + "<span class=\"cs-nom\">" + esc(nom) + "</span><small>" + esc(meta) + "</small></li>";
  }).join("") || "<li role=\"option\" aria-disabled=\"true\" aria-selected=\"false\"><i>∅</i><span>Aucune étoile ne répond. Essayez «\xa0saturn\xa0», «\xa0folder red\xa0», «\xa042\xa0», «\xa0#ff5fd2\xa0», «\xa0nuit\xa0»…</span><small></small></li>";
  $("cs-saisie").setAttribute("aria-activedescendant", csRes.length ? "cs-o0" : "");
  $("cs-compte").textContent = csRes.length + " résultat" + (csRes.length > 1 ? "s" : "");
  surligner();
}
function surligner() { // lettres trouvées : CSS Custom Highlight API, repli <mark>
  var lis = $("cs-liste").querySelectorAll("li[data-k]"), ranges = [];
  lis.forEach(function (li) {
    var r = csRes[+li.getAttribute("data-k")]; if (!r || !r.pos.length) return;
    var span = li.querySelector(".cs-nom"), txt = span.firstChild; if (!txt) return;
    if (window.Highlight && CSS.highlights) r.pos.forEach(function (p) { if (p < txt.length) { var g = new Range(); g.setStart(txt, p); g.setEnd(txt, p + 1); ranges.push(g); } });
    else { var t = txt.textContent; span.innerHTML = t.split("").map(function (ch, i) { return r.pos.indexOf(i) >= 0 ? "<mark>" + esc(ch) + "</mark>" : esc(ch); }).join(""); }
  });
  if (window.Highlight && CSS.highlights) { var h = new Highlight(); ranges.forEach(function (g) { h.add(g); }); CSS.highlights.set("trouve", h); }
}
function choisirConsole(k) {
  var r = csRes[k]; if (!r) return;
  var hist = historique();
  var cle = r.o.cmd ? r.o.cle : r.o.id; hist = [cle].concat(hist.filter(function (h) { return h !== cle; })).slice(0, 8); ecrire("console", JSON.stringify(hist));
  cs._origine = null; cs.close();
  if (r.o.cmd) r.o.faire();
  else voir(r.o);
}
function selection(k) {
  var lis = $("cs-liste").querySelectorAll("li[data-k]"); if (!lis.length) return;
  csSel = (k + lis.length) % lis.length;
  lis.forEach(function (li, i) { li.setAttribute("aria-selected", i === csSel ? "true" : "false"); });
  lis[csSel].scrollIntoView({ block: "nearest" }); $("cs-saisie").setAttribute("aria-activedescendant", lis[csSel].id);
}
function ouvrirConsole(depuis) {
  if (!cs) {
    cs = dialogue("console", "cs-titre", "<div class=\"cs-boite\"><h2 id=\"cs-titre\" class=\"visuellement-cache\">Console de bord</h2>" +
      "<div class=\"cs-champ\"><span aria-hidden=\"true\">⌘</span><input id=\"cs-saisie\" type=\"text\" role=\"combobox\" aria-expanded=\"true\" aria-controls=\"cs-liste\" aria-autocomplete=\"list\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"Un nom, un numéro, une #couleur, une commande (nuit, hasard…)\" aria-label=\"Commande ou recherche\"></div>" +
      "<ul id=\"cs-liste\" role=\"listbox\" aria-label=\"Résultats\"></ul><p class=\"cs-aide\"><span id=\"cs-compte\" aria-live=\"polite\"></span> ·\xa0↑ ↓ pour choisir ·\xa0Entrée pour lancer ·\xa0Échap pour fermer</p></div>");
    var inp = $("cs-saisie");
    inp.addEventListener("input", afficherConsole);
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); selection(csSel + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); selection(csSel - 1); }
      else if (e.key === "Enter") { e.preventDefault(); choisirConsole(csSel); }
    });
    $("cs-liste").addEventListener("click", function (e) { var li = e.target.closest("li[data-k]"); if (li) choisirConsole(+li.getAttribute("data-k")); });
  }
  $("cs-saisie").value = ""; afficherConsole(); index(function () { if (cs.open && $("cs-saisie").value) afficherConsole(); });
  ouvrirDlg(cs, depuis || D.activeElement, $("btn-console")); $("cs-saisie").focus();
}

/* Clics délégués (survivent au innerHTML de menu.js) */
function surClic(e) {
  var c = e.target.closest ? e.target.closest("button, a") : null;
  if (!c) return;
  switch (c.id) {
    case "btn-musique": case "btn-musique-page": fenetre("musique.html", "lecteurPascal", "width=420,height=640"); return;
    case "btn-police": {
      var i = (indicePolice() + 1) % POLICES.length;
      ecrire("police", POLICES[i][0]); appliquerPolice(i);
      c.classList.remove("morph"); void c.offsetWidth; c.classList.add("morph"); toast("Police : " + POLICES[i][0]); return;
    }
    case "btn-ambiances": if (roue && roue.open) fermerRoue(); else ouvrirRoue(); return;
    case "btn-console": ouvrirConsole(c); return;
    case "btn-hasard": hasard(c); return;
    case "btn-spectacle": if (window.EFFETS && EFFETS.spectacle) EFFETS.spectacle.ouvrir(c); return;
    case "btn-mes-sites": e.preventDefault(); ouvrirGalaxie(c); return;
  }
  if (c.hasAttribute("data-copier")) { copier(c.getAttribute("data-copier"), c.getAttribute("data-quoi")); return; }
  if (c.hasAttribute("data-adopter")) {
    var s = c.getAttribute("data-adopter"), r = c.getBoundingClientRect();
    ecrire("cameleon", "0"); changerAmbiance(s, ambianceActive()[1], r.left + r.width / 2, r.top + r.height / 2);
    toast("Thème adopté : " + (A.l[s] ? A.l[s].n : s), A.l[s] && A.l[s].g[0]);
  }
}
function surTouche(e) {
  var champ = e.target.closest && e.target.closest("input, textarea, select, [contenteditable]");
  if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey) && !e.altKey) { e.preventDefault(); if (cs && cs.open) cs.close(); else ouvrirConsole(); }
  else if (e.key === "/" && !champ && !e.ctrlKey && !e.metaKey && !D.querySelector("dialog[open]")) { e.preventDefault(); ouvrirConsole(); }
}

/* Curseur « comète » (univers.md) */
var CAPS = null;

function lumL(c) { var p = [0.2126, 0.7152, 0.0722]; return c.reduce(function (s, x, j) { x /= 255; return s + p[j] * (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)); }, 0); }
function versCouleur(h, but, ok) { var c = hexRgb(h), r = hexRgb(but); for (var k = 0; k < 12 && !ok(lumL(c)); k++) c = c.map(function (v, j) { return Math.round(v + (r[j] - v) * 0.2); }); return "#" + c.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join(""); }
function lumineux(h) { return versCouleur(h, BLANC, function (l) { return l >= 0.24; }); } // lisible sur la nuit
function lisible(h) { return H.getAttribute("data-mode") === "jour" && !D.querySelector("dialog.spectacle[open]") ? versCouleur(h, NUIT, function (l) { return l <= 0.16; }) : lumineux(h); } // lisible sur le fond du moment
console.assert(lumineux("#ffffff") === "#ffffff" && lumineux("#1b1614") !== "#1b1614", "site.js : lumineux");
function libelle(el) {
  var c = el && el.closest ? el.closest("a, button, [role=option], [role=slider], input, select, textarea, summary, audio, canvas[data-i], .ruban-piste, .ciel-scene") : null;
  if (!c) return "";
  if (c.matches("textarea, input:not([type=range]):not([type=color]):not([type=checkbox]):not([type=radio]), select")) return "saisie";
  if (c.hasAttribute("data-copier")) return "⧉ Copier";
  if (c.hasAttribute("download")) return "⇩ Télécharger";
  if (c.classList.contains("orbe")) return "◐ Choisir";
  if (c.matches("[role=slider], input[type=range]")) return "↔ Régler";
  if (c.hasAttribute("data-plonge")) return "⌖ Plonger";
  if (c.classList.contains("ciel-scene")) return "⌖ Explorer le ciel";
  if (c.tagName === "AUDIO" || c.id === "btn-musique" || c.classList.contains("son-jouer")) return "♫ Écouter";
  if (c.closest("[data-i]") || c.matches("canvas, .ruban-piste")) return "✦ Regarder";
  if (c.tagName === "A") return "→ Ouvrir";
  return "presse";
}
var remonterCurseur = function () {};
function comete() {
  if (!MOD.curseur || !window.matchMedia || !matchMedia("(pointer: fine)").matches || matchMedia("(forced-colors: active)").matches) return;
  H.classList.add("curseur-actif");
  function couche(t, id) { var e = D.createElement(t); e.id = id; e.setAttribute("aria-hidden", "true"); return e; }
  var f = couche("div", "noyau"), p = couche("div", "chevelure"), al = couche("div", "orbite"), cv = couche("canvas", "queues"), etq = couche("span", "telemetrie");
  f.innerHTML = "<svg viewBox=\"-16 -16 32 32\" width=\"32\" height=\"32\" focusable=\"false\"><path d=\"M0-15V15M-13-7.5 13 7.5M-13 7.5 13-7.5\" stroke=\"" + NUIT + "\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M0-15V15M-13-7.5 13 7.5M-13 7.5 13-7.5\" stroke=\"" + BLANC + "\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><circle r=\"4.6\" fill=\"" + NUIT + "\"/><circle r=\"2.6\" fill=\"" + BLANC + "\"/></svg>"; // six aigrettes d'un miroir hexagonal ; leur croisement est le point visé
  al.innerHTML = "<svg width=\"100%\" height=\"100%\" focusable=\"false\"><ellipse class=\"or-nuit\" pathLength=\"1\"/><ellipse class=\"or-voie\" pathLength=\"1\"/><ellipse class=\"or-ombre\" pathLength=\"1\"/><ellipse class=\"or-planete\" pathLength=\"1\"/></svg>";
  var ells = al.querySelectorAll("ellipse");
  // calque popover (couche du dessus) remonté sur chaque fenêtre : curseur toujours visible, survol effacé
  var k = couche("div", "calque-curseur"), pop = HTMLElement.prototype.hasOwnProperty("popover");
  k.append(cv, al, p, etq, f); D.body.appendChild(k);
  remonterCurseur = function () { sur = null; viser(null); if (!pop || !k.isConnected) return; if (k.matches(":popover-open")) k.hidePopover(); k.showPopover(); };
  if (pop) { k.popover = "manual"; k.showPopover(); } D.addEventListener("fullscreenchange", remonterCurseur);
  var ctx = cv.getContext("2d"), mx = -100, my = -100, x = -100, y = -100, boucle = false, calme = 0, sur = null, iSur = null, icSur = null, cible = null, cols = [], vives = [], taillee = "", avant = 0;
  var vent = [1, 0], but = [1, 0], soleil = null, soleilT = 0, lg = 66, grains = [], novas = [], px = -100, py = -100;
  function taille() { var r = Math.min(window.devicePixelRatio || 1, 1.5); cv.width = innerWidth * r; cv.height = innerHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0); }
  taille(); addEventListener("resize", taille);
  function actif() { return !REDUIT && !H.classList.contains("effets-reduits"); }
  function teinter(c) { if (c.join() === cols.join()) return; cols = c; vives = c.map(lisible); for (var j = 0; j < 3; j++) p.style.setProperty("--v" + (j + 1), c[j]); [al, etq].forEach(function (e) { e.style.setProperty("--v1", lumineux(c[3])); }); }
  D.addEventListener("ambiance", function () { vives = cols.map(lisible); });
  function lancer() { calme = 0; if (!boucle) { boucle = true; avant = performance.now(); requestAnimationFrame(pas); } }
  function orienter(t) { // le soleil est la cible cliquable la plus proche : une vraie queue de comète pointe à l'opposé de son étoile
    if (t - soleilT < 180) return; soleilT = t; var d0 = 1e9, z = D.querySelector("dialog[open]") || D;
    z.querySelectorAll("a[href], button").forEach(function (e) { var r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; var dx = r.left + r.width / 2 - mx, dy = r.top + r.height / 2 - my, d = dx * dx + dy * dy; if (d < d0) { d0 = d; soleil = [dx, dy]; } });
    if (d0 < 1e9 && d0 > 4) { var n = Math.sqrt(d0); but = [-soleil[0] / n, -soleil[1] / n]; }
  }
  function queue(l, larg, c, a) { var g = ctx.createLinearGradient(mx, my, mx + vent[0] * l, my + vent[1] * l), nx = -vent[1] * larg, ny = vent[0] * larg; g.addColorStop(0, c); g.addColorStop(1, c + "00"); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mx + nx, my + ny); ctx.quadraticCurveTo(mx + vent[0] * l * 0.5 + nx * 0.5, my + vent[1] * l * 0.5 + ny * 0.5, mx + vent[0] * l, my + vent[1] * l); ctx.quadraticCurveTo(mx + vent[0] * l * 0.5 - nx * 0.5, my + vent[1] * l * 0.5 - ny * 0.5, mx - nx, my - ny); ctx.fill(); }
  function pas(t) {
    var dt = Math.min(0.04, (t - avant) / 1000) || 0.016, am = REDUIT ? 1 : 0.42, dx = (mx - x) * am, dy = (my - y) * am, v = Math.hypot(dx, dy); avant = t; x += dx; y += dy;
    orienter(t); var ec = REDUIT ? 1 : Math.min(1, dt * 7); vent[0] += (but[0] - vent[0]) * ec; vent[1] += (but[1] - vent[1]) * ec; lg += (66 + Math.min(70, v * 3) - lg) * ec;
    etq.style.transform = "translate(" + Math.max(4, Math.min(x + 22, innerWidth - etq.offsetWidth - 8)).toFixed(1) + "px," + Math.min(y + 26, innerHeight - 34).toFixed(1) + "px)";
    ctx.clearRect(0, 0, innerWidth, innerHeight); ctx.lineCap = "round";
    if (p.classList.contains("visible") && !p.classList.contains("saisie")) { queue(lg + 6, 11, NUIT, 0.55); queue(lg, 9, vives[3], 0.95); queue(lg * 0.62, 3.4, BLANC, 0.9); } // queue d'ions : droite
    if (actif() && p.classList.contains("visible") && Math.hypot(mx - px, my - py) > 9) { px = mx; py = my; grains.push({ x: mx, y: my, vx: dx * 1.2, vy: dy * 1.2, t: t, r: 1.2 + Math.random() * 2.4, c: vives[grains.length % 3] }); if (grains.length > 140) grains.shift(); }
    grains = grains.filter(function (g) { var u = Math.max(0, (t - g.t) / 850); if (u >= 1) return false; // queue de poussière : le vent du soleil la courbe
      g.vx += vent[0] * 130 * dt; g.vy += vent[1] * 130 * dt; g.x += g.vx * dt; g.y += g.vy * dt; ctx.globalAlpha = (1 - u) * 0.95; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * (1 - u * 0.5), 0, 6.2832); ctx.fillStyle = g.c; ctx.strokeStyle = NUIT; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fill(); return true; });
    novas = novas.filter(function (n) { var u = Math.max(0, (t - n.t) / 720); if (u >= 1) return false; var r = 8 + 62 * (1 - Math.pow(1 - u, 3)); // supernova : anneau de choc et rayons
      ctx.globalAlpha = 1 - u; [[NUIT, 6 * (1 - u) + 2], [vives[3], 3 * (1 - u) + 0.6]].forEach(function (s) { ctx.strokeStyle = s[0]; ctx.lineWidth = s[1]; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.2832); ctx.stroke(); });
      n.a.forEach(function (a, j) { var l0 = r * (0.35 + a[1] * 0.2), l1 = r * (0.9 + a[1] * 0.7); [[NUIT, 4], [j % 2 ? BLANC : vives[j % 3], 1.8]].forEach(function (s) { ctx.strokeStyle = s[0]; ctx.lineWidth = s[1]; ctx.beginPath(); ctx.moveTo(n.x + Math.cos(a[0]) * l0, n.y + Math.sin(a[0]) * l0); ctx.lineTo(n.x + Math.cos(a[0]) * l1, n.y + Math.sin(a[0]) * l1); ctx.stroke(); }); }); return true; });
    ctx.globalAlpha = 1;
    if (cible) { var b = cible.getBoundingClientRect(), w = Math.round(b.width) + 26, h = Math.round(b.height) + 26; al.style.transform = "translate(" + (b.left - 13) + "px," + (b.top - 13) + "px)"; if (taillee !== w + "," + h) { taillee = w + "," + h; al.style.width = w + "px"; al.style.height = h + "px"; ells.forEach(function (e) { e.setAttribute("cx", w / 2); e.setAttribute("cy", h / 2); e.setAttribute("rx", w / 2 - 5); e.setAttribute("ry", Math.max(8, h / 2 - 5)); }); } }
    calme = v < 0.2 && Math.abs(but[0] - vent[0]) + Math.abs(but[1] - vent[1]) < 0.02 && !grains.length && !novas.length ? calme + 1 : 0;
    if (calme < 12) requestAnimationFrame(pas); else boucle = false;
  }
  function viser(t) {
    if (D.querySelector("dialog[open]") && !(t && t.closest("dialog[open]"))) t = null; // hors du dialogue : inerte
    var lib = libelle(t), el = t && t.closest ? t.closest("[data-i], [data-son]") : null, i = null;
    if (el) { var n = el.getAttribute("data-i"); i = n ? icone(+n) : el.hasAttribute("data-son") ? son(el.getAttribute("data-son")) : null; }
    icSur = i; teinter(i ? [i.c1, i.c2, i.c3, i.vif || i.c1] : ["#7c3aed", "#ff5fd2", "#c3a2ff", "#ff5fd2"]); // les vraies couleurs de l'étoile ; au repos, la palette Galaxie
    var saisie = lib === "saisie", act = lib && lib !== "presse" && !saisie ? lib : "", txt = act;
    f.classList.toggle("saisie", saisie); p.classList.toggle("saisie", saisie); p.classList.toggle("presse", !!lib && !saisie);
    if (i && i.musique) txt = (act || "♫ Écouter") + " · " + i.nom.slice(0, 26) + " · " + duree(i.d);
    else if (i && (lib || el)) txt = (lib === "⌖ Plonger" ? lib : "✦ Regarder") + " · " + i.nom.slice(0, 46) + " · " + fiche(i);
    etq.textContent = txt; etq.classList.toggle("visible", !!txt && !saisie);
    var c = t && t.closest ? t.closest(".piece, .piste, .porte, .lettre, .gx-carte") : null;
    if (c !== cible) { cible = c; taillee = ""; al.classList.remove("actif"); if (c) { void al.offsetWidth; al.classList.add("actif"); } }
  }
  function cacher() { [p, f, etq].forEach(function (z) { z.classList.remove("visible"); }); al.classList.remove("actif"); cible = null; sur = null; lancer(); }
  D.addEventListener("mousemove", function (e) {
    if (!p.classList.contains("visible")) { x = px = mx = e.clientX; y = py = my = e.clientY; p.classList.add("visible"); f.classList.add("visible"); }
    if (Math.hypot(e.clientX - mx, e.clientY - my) > 260) { x = px = e.clientX; y = py = e.clientY; }
    mx = e.clientX; my = e.clientY;
    f.style.transform = p.style.transform = "translate(" + mx + "px," + my + "px)"; // le noyau ne traîne jamais
    var n = e.target.getAttribute && e.target.getAttribute("data-i");
    if (e.target !== sur || n !== iSur) { sur = e.target; iSur = n; viser(sur); }
    lancer();
  }, { passive: true });
  addEventListener("scroll", function () { if (sur) { sur = D.elementFromPoint(mx, my); viser(sur); } lancer(); }, { passive: true, capture: true });
  D.addEventListener("mouseout", function (e) { if (!e.relatedTarget) cacher(); });
  D.addEventListener("mousedown", function (e) {
    if (e.button !== 0 || !actif() || (e.target.closest && e.target.closest("input, textarea, select"))) return;
    var nb = 8 + Math.floor(Math.random() * 7), a = []; for (var n = 0; n < nb; n++) a.push([(n + Math.random() * 0.6) / nb * 6.2832, Math.random()]);
    novas.push({ x: e.clientX, y: e.clientY, t: performance.now(), a: a }); lancer();
  });
  viser(null);
  CAPS = { element: p, centre: f, calque: k, grains: function () { return grains.length; }, novas: function () { return novas.length; }, couleurs: function () { return cols.slice(); }, vent: function () { return vent.slice(); }, soleil: function () { return soleil; },
    etiquette: function () { return etq.classList.contains("visible") ? etq.textContent : ""; }, orbite: function () { return al.classList.contains("actif"); }, icone: function () { return icSur && icSur.id; } };
}

/* Ruban de lumière : une raie par galerie (1 364), faite des couleurs vives de ses étoiles, de la plus claire à la plus sombre ; un seul arrêt de tabulation */
function ruban() {
  var f = D.querySelector("footer.ruban"); if (!f || !MOD.ruban || !N) return;
  index(function (ciel) { if (!ciel) return;
    var gal = []; BLOCS.forEach(function (b) { for (var l = 0; l * PAR_PAGE < b.nb; l++) gal.push({ k: b.debut + l * PAR_PAGE, nb: Math.min(PAR_PAGE, b.nb - l * PAR_PAGE), nom: (b.pl ? "Planches " : "Constellation ") + LETTRES[b.li] + ", galerie " + (l + 1), page: nomPage(b.pl, b.li, l) }); });
    var n = gal.length, PX = 6, W = n * PX, HT = 46, cv = D.createElement("canvas"); cv.width = n; cv.height = HT;
    var ctx = cv.getContext("2d"), im = ctx.createImageData(n, HT), V = ciel.vif;
    gal.forEach(function (g, x) { var l = []; for (var j = 0; j < g.nb; j++) l.push(g.k + j); l.sort(function (a, b) { return V[b * 3] + 2 * V[b * 3 + 1] + V[b * 3 + 2] - V[a * 3] - 2 * V[a * 3 + 1] - V[a * 3 + 2]; });
      for (var y = 0; y < HT; y++) { var k = l[Math.floor(y * l.length / HT)] * 3, o = (y * n + x) * 4; im.data[o] = V[k]; im.data[o + 1] = V[k + 1]; im.data[o + 2] = V[k + 2]; im.data[o + 3] = 255; } });
    ctx.putImageData(im, 0, 0);
    var url = cv.toDataURL("image/png"), sel = 0;
    f.innerHTML = "<h2 class=\"ruban-titre\">Ruban de lumière ·\xa0" + n.toLocaleString("fr-FR") + " galeries ·\xa0← → pour parcourir</h2><div class=\"ruban-piste\"><div class=\"ruban-bande\" style=\"--w:" + W + "px;background-image:url(" + url + ")\"></div>" +
      "<span class=\"ruban-marque\" aria-hidden=\"true\"></span><span class=\"ruban-loupe\" aria-hidden=\"true\"><img alt=\"\" width=\"32\" height=\"32\"><b></b></span></div><a class=\"ruban-lien\" href=\"" + R + "pages/" + gal[0].page + "\">" + esc(gal[0].nom) + "</a>";
    var piste = f.querySelector(".ruban-piste"), bande = f.querySelector(".ruban-bande"), loupe = f.querySelector(".ruban-loupe"), lk = f.querySelector(".ruban-lien"), marque = f.querySelector(".ruban-marque");
    function indice(x) { var r = bande.getBoundingClientRect(); return ((Math.floor((x - r.left) / PX) % n) + n) % n; }
    function montrer(k, x) { var g = gal[k], i = icone(g.k); loupe.querySelector("img").src = src(i); loupe.querySelector("b").textContent = g.nom + " ·\xa0" + i.nom.slice(0, 30); loupe.style.setProperty("--x", x + "px"); loupe.style.setProperty("--c", i.gaz); loupe.classList.add("vue"); }
    piste.addEventListener("mousemove", function (e) { var r = piste.getBoundingClientRect(); montrer(indice(e.clientX), e.clientX - r.left); });
    piste.addEventListener("mouseleave", function () { loupe.classList.remove("vue"); });
    piste.addEventListener("click", function (e) { var g = gal[indice(e.clientX)]; naviguer(new URL(R + "pages/" + g.page, location.href).href, icone(g.k).vif, e.clientX, e.clientY); });
    function choisir(k) { // clavier : la bande s'arrête sur la galerie choisie
      sel = (k + n) % n; var g = gal[sel], w = piste.clientWidth; lk.href = R + "pages/" + g.page; lk.textContent = g.nom;
      piste.classList.add("arret"); bande.style.transform = "translateX(" + Math.round(w / 2 - sel * PX - PX / 2) + "px)"; marque.style.setProperty("--c", icone(g.k).c1); montrer(sel, w / 2);
    }
    lk.addEventListener("keydown", function (e) { if (!/^(ArrowRight|ArrowLeft|Home|End)$/.test(e.key)) return; e.preventDefault(); var pas_ = e.shiftKey ? 10 : 1; choisir(e.key === "Home" ? 0 : e.key === "End" ? n - 1 : sel + (e.key === "ArrowRight" ? pas_ : -pas_)); });
    lk.addEventListener("focus", function () { choisir(sel); });
    lk.addEventListener("blur", function () { piste.classList.remove("arret"); bande.style.transform = ""; loupe.classList.remove("vue"); });
  });
}

/* Synchronisation entre pages et fenêtres */
addEventListener("storage", function (e) {
  if (e.key === "ambiance" || e.key === "mode" || e.key === "cameleon") { var v = window.ambianceVoulue(); window.appliquerAmbiance(v[0], v[1]); majRoue(); D.dispatchEvent(new CustomEvent("ambiance")); }
  else if (e.key === "police") appliquerPolice(indicePolice());
  else if (e.key === "lecture") etatMusique();
});

window.SITE = {
  R: R, N: N, nbSeules: N - CPT[1].reduce(function (s, v) { return s + v; }, 0), blocs: BLOCS, ciel: CIEL, index: index, titre: titre, cousines: cousines, trouver: trouver, parCouleur: parCouleur, damerau1: damerau1, nomPage: nomPage, musiques: MUSIQUES, icone: icone, son: son, spectre: spectre, bandesA: bandesA, script: script, src: src, chemin: chemin, lien: lien, duree: duree, famille: famille, magFr: magFr, fiche: fiche, lieu: lieu, rosaceSon: rosaceSon, lumineux: lumineux, lisible: lisible,
  hexRgb: hexRgb, dist2: dist2, esc: esc, sansAccent: sansAccent, couleurDe: couleurDe,
  changerAmbiance: changerAmbiance, ambianceActive: ambianceActive, themeProche: themeProche, appliquerPolice: function (i) { if (POLICES[i]) { ecrire("police", POLICES[i][0]); appliquerPolice(i); } },
  ouvrirRoue: ouvrirRoue, fermerRoue: fermerRoue, ouvrirGalaxie: function () { ouvrirGalaxie($("btn-mes-sites")); }, ouvrirConsole: ouvrirConsole, chercher: chercher,
  dialogue: dialogue, ouvrirDlg: ouvrirDlg, naviguer: naviguer, voir: voir, hasard: hasard, toast: toast, copier: copier, fenetre: fenetre, lire: lire, ecrire: ecrire,
  curseur: function () { return CAPS; }, capacites: CAP, reduit: reduit, REDUIT: REDUIT, FERMER: FERMER
};

function init() {
  reparerMenus();
  if (LECTEUR) { appliquerPolice(indicePolice()); return; }
  dock(); comete(); inondation(); etatMusique();
  D.addEventListener("click", surClic); D.addEventListener("keydown", surTouche);
  addEventListener("load", reparerMenus); setTimeout(reparerMenus, 800);
  var oisif = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
  oisif(function () { index(function () {}); }, { timeout: 2500 }); oisif(ruban, { timeout: 4000 }); oisif(function () { if (!roue) construireRoue(); }, { timeout: 3000 }); // roue construite d'avance : 1er clic rapide
}
if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
