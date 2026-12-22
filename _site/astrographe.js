/* Almageste — module signature « L'astrographe » : une photo, un mot ou une planète refaits avec 4 096 vraies icônes, case par case, à la couleur la plus proche (OKLab).
   L'atlas est en data-URI : la toile reste exportable en PNG, même en file://. Rien ne sort de l'ordinateur. */
(function () {
"use strict";
var D = document, S = window.SITE, E = window.EFFETS = window.EFFETS || {}, cv = D.getElementById("as-toile"); if (!cv || !S || !(window.MODULES || {}).astrographe) return;
function $(n) { return D.getElementById("as-" + n); }
var A = null, atlas = null, LAB = null, M = null, K = null, LUT = {}, ctx = cv.getContext("2d"), src = D.createElement("canvas"), sx = src.getContext("2d", { willReadFrequently: true }), source = null, plan = null, tour = 0, nuit = "#07051a";
var api = E.astrographe = { pret: false, cases: 0, distinctes: 0, exports: 0, source: "", colonnes: 0, ecart: 0 };
function lab(r, g, b) {
  function l(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  r = l(r); g = l(g); b = l(b); var x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z, 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z, 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z];
}
console.assert(Math.abs(lab(255, 255, 255)[0] - 1) < 1e-6 && Math.abs(lab(255, 0, 0)[1] - 0.2249) < 1e-3, "astrographe.js : lab");
function octets(t) { var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function proches(r, g, b) { // les 6 icônes les plus proches ; couleurs regroupées par pas de 8, réponses gardées
  var c = (r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3); if (LUT[c]) return LUT[c];
  var q = lab((r >> 3) * 8 + 4, (g >> 3) * 8 + 4, (b >> 3) * 8 + 4), best = [], n = LAB.length / 4;
  for (var k = 0, j = 0; k < n; k++, j += 4) { var x = LAB[j] - q[0], y = LAB[j + 1] - q[1], z = LAB[j + 2] - q[2], d = x * x + 2 * y * y + 2 * z * z + LAB[j + 3]; if (best.length < 6 || d < best[best.length - 1][0]) { best.push([d, k]); best.sort(function (a, b) { return a[0] - b[0]; }); if (best.length > 6) best.pop(); } }
  return (LUT[c] = best.map(function (e) { return e[1]; }));
}
function varier() { return $("variete").getAttribute("aria-checked") === "true"; }
var passe = 0;
function calculer() { // plan de la mosaïque : une icône par case, par tranches de 24 ms pour ne pas bloquer la page
  if (!A || !source) return; var w = source.width || source.naturalWidth, h = source.height || source.naturalHeight, nc = +$("finesse").value, nl = Math.max(8, Math.min(nc * 2, Math.round(nc * h / w))), t0 = performance.now();
  src.width = nc; src.height = nl; sx.fillStyle = nuit; sx.fillRect(0, 0, nc, nl); sx.imageSmoothingQuality = "high"; sx.drawImage(source, 0, 0, nc, nl);
  var p = sx.getImageData(0, 0, nc, nl).data, choix = new Uint16Array(nc * nl), vus = {}, v = varier(), ec = 0, n = 0, id = ++passe; api.fini = false;
  (function tranche() {
  if (id !== passe) return;
  for (var fin = performance.now() + 24; n < nc * nl && performance.now() < fin; n++) {
    var l = proches(p[n * 4], p[n * 4 + 1], p[n * 4 + 2]), k = l[0];
    if (v) { var a = Math.sin(n * 12.9898) * 43758.5453, i = Math.floor((a - Math.floor(a)) * 4), g = n % nc ? choix[n - 1] : -1, u = n >= nc ? choix[n - nc] : -1; for (var e = 0; e < 6; e++) { k = l[(i + e) % 6]; if (k !== g && k !== u) break; } }
    choix[n] = k; vus[k] = 1; var m = k * 4; ec += Math.abs(M[m] - p[n * 4]) + Math.abs(M[m + 1] - p[n * 4 + 1]) + Math.abs(M[m + 2] - p[n * 4 + 2]);
  }
  if (n < nc * nl) return setTimeout(tranche, 0);
  plan = { nc: nc, nl: nl, choix: choix, p: p }; api.cases = nc * nl; api.colonnes = nc; api.distinctes = Object.keys(vus).length; api.ecart = Math.round(ec / 3 / api.cases); api.ms = Math.round(performance.now() - t0);
  cv.width = 1200; cv.height = Math.round(1200 * nl / nc);
  $("bilan").textContent = api.cases.toLocaleString("fr-FR") + " cases, " + api.distinctes.toLocaleString("fr-FR") + " icônes différentes. Export : " + nc * cote() + " × " + nl * cote() + " px.";
  poser();
  })();
}
function cote() { return Math.min(32, Math.floor(6400 / plan.nc)); }
function caseEn(c, n, t) { var x = n % plan.nc * t, y = Math.floor(n / plan.nc) * t, k = plan.choix[n], f = +$("teinte").value / 100, j = n * 4; c.fillStyle = nuit; c.fillRect(x, y, t + 0.6, t + 0.6); c.globalAlpha = f; c.fillStyle = "rgb(" + plan.p[j] + "," + plan.p[j + 1] + "," + plan.p[j + 2] + ")"; c.fillRect(x, y, t + 0.6, t + 0.6); c.globalAlpha = 1; c.drawImage(atlas, k % A.n * A.c, Math.floor(k / A.n) * A.c, A.c, A.c, x, y, t, t); }
function poser() { // les icônes se posent en désordre, en une demi-seconde environ ; d'un coup si le mouvement est réduit
  var id = ++tour, n = api.cases, t = cv.width / plan.nc, fait = 0, pas = S.reduit() ? n : Math.max(200, Math.ceil(n / 30)), saut = 7919; while (n % saut === 0) saut += 2;
  api.fini = false; ctx.fillStyle = nuit; ctx.fillRect(0, 0, cv.width, cv.height);
  (function suite() { if (id !== tour) return; for (var e = Math.min(n, fait + pas); fait < e; fait++) caseEn(ctx, fait * saut % n, t); if (fait < n) requestAnimationFrame(suite); else api.fini = true; })();
}
function planete() { // une planète inventée à chaque appel : dégradés, bandes, anneau
  var c = D.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), W = 960, Hh = 640, h = Math.random() * 360, cx = W / 2, cy = Hh / 2, R = 190; c.width = W; c.height = Hh;
  function t(d, s, l, a) { return "hsla(" + (h + d) % 360 + "," + s + "%," + l + "%," + (a == null ? 1 : a) + ")"; }
  g.fillStyle = t(200, 60, 7); g.fillRect(0, 0, W, Hh); for (var n = 0; n < 5; n++) { var x = Math.random() * W, y = Math.random() * Hh, q = g.createRadialGradient(x, y, 0, x, y, 340); q.addColorStop(0, t(120 + n * 40, 80, 38, 0.55)); q.addColorStop(1, t(120, 80, 30, 0)); g.fillStyle = q; g.fillRect(0, 0, W, Hh); }
  for (n = 0; n < 60; n++) { g.fillStyle = "#fff"; g.fillRect(Math.random() * W, Math.random() * Hh, 5, 5); }
  function anneau(a, b) { g.save(); g.translate(cx, cy); g.rotate(-0.32); [[1.95, 26, 40, 78], [1.68, 22, 62, 66], [1.45, 12, 20, 84]].forEach(function (z) { g.strokeStyle = t(z[2], 85, z[3]); g.lineWidth = z[1]; g.beginPath(); g.ellipse(0, 0, R * z[0], R * z[0] * 0.27, 0, a, b); g.stroke(); }); g.restore(); }
  anneau(Math.PI, 2 * Math.PI); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.clip(); g.translate(cx, cy); g.rotate(-0.32);
  for (y = -R; y < R; y += 16) { g.fillStyle = t(Math.sin(y * 0.05) * 38 + Math.random() * 16, 88, 46 + 16 * Math.sin(y * 0.09)); g.fillRect(-R, y, 2 * R, 17); }
  q = g.createRadialGradient(-R * 0.45, -R * 0.35, R * 0.2, 0, 0, R * 1.05); q.addColorStop(0, "rgba(255,255,255,.4)"); q.addColorStop(0.45, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(3,1,16,.88)"); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); anneau(0, Math.PI);
  api.source = "planète"; source = c; calculer();
}
function mot(t) {
  demande++;
  t = t.trim(); if (!t) return planete(); var c = D.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), W = 1200, Hh = 480, f = 340; c.width = W; c.height = Hh; var fd = g.createLinearGradient(0, 0, W, Hh); fd.addColorStop(0, "#14083f"); fd.addColorStop(0.5, "#2e1d7a"); fd.addColorStop(1, "#0a0626"); g.fillStyle = fd; g.fillRect(0, 0, W, Hh);
  g.textAlign = "center"; g.textBaseline = "middle"; do { g.font = "900 " + f + "px 'Segoe UI Black','Arial Black',sans-serif"; f -= 10; } while (g.measureText(t).width > W * 0.92 && f > 40);
  var l = g.createLinearGradient(0, 0, W, 0); ["#ffdf5c", "#ff7a72", "#ff5fd2", "#c3a2ff", "#5fe0d0"].forEach(function (x, i) { l.addColorStop(i / 4, x); }); g.fillStyle = l; g.fillText(t, W / 2, Hh / 2 + 10); api.source = "mot : " + t; source = c; calculer();
}
function photo(f) {
  if (!f) return; if (!/^image\//.test(f.type)) return S.toast("Ce fichier n’est pas une image");
  var id = ++demande; // la dernière demande gagne, pas la dernière image décodée
  createImageBitmap(f).then(function (b) { if (id !== demande) return b.close(); var e = Math.min(1, 1600 / Math.max(b.width, b.height)), c = D.createElement("canvas"); c.width = Math.max(1, b.width * e); c.height = Math.max(1, b.height * e); c.getContext("2d", { willReadFrequently: true }).drawImage(b, 0, 0, c.width, c.height); b.close(); api.source = "photo"; source = c; calculer(); }, function () { S.toast("Photo illisible : essayez un JPEG, un PNG ou un WebP"); });
}
var demande = 0;
api.mot = mot; api.photo = photo; api.planete = planete;
$("fichier").addEventListener("change", function () { photo(this.files[0]); this.value = ""; });
$("planete").addEventListener("click", function () { demande++; planete(); });
var tempo = 0; function plusTard(f) { clearTimeout(tempo); tempo = setTimeout(f, 160); }
$("mot").addEventListener("input", function () { var t = this.value; plusTard(function () { mot(t); }); });
$("finesse").addEventListener("input", function () { $("finesse-val").textContent = this.value + " colonnes"; plusTard(calculer); });
$("teinte").addEventListener("input", function () { $("teinte-val").textContent = this.value + " %"; plusTard(function () { if (plan) poser(); }); });
$("variete").addEventListener("click", function () { this.setAttribute("aria-checked", String(!varier())); calculer(); });
var pl = $("plaque"); ["dragover", "dragleave", "drop"].forEach(function (n) { pl.addEventListener(n, function (e) { e.preventDefault(); pl.classList.toggle("depose", n === "dragover"); if (n === "drop") photo(e.dataTransfer.files[0]); }); });
function sous(e) { if (!plan) return -1; var r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * plan.nc), y = Math.floor((e.clientY - r.top) / r.height * plan.nl); return x < 0 || y < 0 || x >= plan.nc || y >= plan.nl ? -1 : K[plan.choix[y * plan.nc + x]]; }
cv.addEventListener("mousemove", function (e) { var k = sous(e); if (k >= 0) cv.setAttribute("data-i", k); }); cv.addEventListener("mouseleave", function () { cv.removeAttribute("data-i"); });
cv.addEventListener("click", function (e) { var k = sous(e); if (k >= 0) E.visionneuse.ouvrir(k, $("png")); });
$("png").addEventListener("click", function () {
  if (!plan) return; var t = cote(), c = D.createElement("canvas"), g = c.getContext("2d"); c.width = plan.nc * t; c.height = plan.nl * t; for (var n = 0; n < api.cases; n++) caseEn(g, n, t);
  c.toBlob(function (b) { if (!b) return S.toast("Export impossible : réduisez la finesse"); var a = D.createElement("a"), nom = "astrographe-" + plan.nc + "x" + plan.nl + ".png"; api.exports++; api.dernier = { nom: nom, w: c.width, h: c.height, octets: b.size }; a.href = URL.createObjectURL(b); a.download = nom; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); S.toast("Exporté : " + nom); });
});
addEventListener("pageshow", function () { ["teinte", "finesse"].forEach(function (n) { if ($(n).value !== $(n).defaultValue) $(n).dispatchEvent(new Event("input")); }); }); // réglages rendus par le navigateur après F5
S.script(S.R + "_site/ciel/atlas.js", function (ok) {
  if (!ok || !window.ATLAS) { $("attente").textContent = "Atlas introuvable : lancez python _site/etoiles.py"; return; }
  A = window.ATLAS; M = octets(A.m); K = new Uint32Array(octets(A.k).buffer); LAB = new Float32Array(M.length); for (var j = 0; j < M.length; j += 4) { var q = lab(M[j], M[j + 1], M[j + 2]), t = 1 - M[j + 3] / 255; LAB[j] = q[0]; LAB[j + 1] = q[1]; LAB[j + 2] = q[2]; LAB[j + 3] = t * t * 0.02; } // une icône pleine passe avant une icône trouée
  atlas = new Image(); atlas.onload = function () { $("attente").hidden = true; api.pret = true; if (source) calculer(); else planete(); }; atlas.src = A.u; A.u = "";
});
})();
