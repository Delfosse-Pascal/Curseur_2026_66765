/* Almageste — WebGL2 « puits gravitationnel ». Dans #zone-plaque : un trou noir, son disque d'accrétion et le ciel qu'il courbe. Ailleurs : filaments de nébuleuse et étoiles, ≤ 16 % au-dessus du fond. Repli : aurore CSS. */
(function () {
"use strict";
var D = document, H = D.documentElement, E = window.EFFETS = window.EFFETS || {}, MOD = window.MODULES || {}, cv = D.getElementById("lumiere");
var REDUIT = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), api = E.lumiere = { mode: "aurore", echelle: 1, ips: 0, couleurs: [], images: 0, fige: false, figer: function () {}, reprendre: function () {} };
function aurore(raison) { H.classList.add("lumiere-aurore"); api.mode = "aurore"; api.raison = raison; }
if (!cv || !MOD.lumiere) { aurore("module absent"); return; }
if (window.matchMedia && (matchMedia("(prefers-contrast: more)").matches || matchMedia("(forced-colors: active)").matches)) { aurore("contraste renforcé"); return; }
if (window.CAPACITES && window.CAPACITES.webgl2 === false) { aurore("WebGL2 absent"); return; }

var VS = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
var FS = [
  "#version 300 es",
  "precision highp float;",
  "uniform vec2 res;uniform float temps,defil,niveau,veille,intens,dpr;uniform vec2 ptr;uniform vec3 clic;",
  "uniform vec3 fond,c1,c2,c3,o1,o2;uniform vec4 zone;uniform float bandes[16];",
  "out vec4 o;",
  "float h1(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}",
  "vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}",
  "float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}",
  "float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*bruit(p);p=p*2.03+1.7;a*=.5;}return v;}",
  // étoiles : une par case au plus, scintillement lent
  "float etoiles(vec2 p,float seuil,float t){vec2 n=floor(p),f=fract(p)-.5;float h=h1(n);if(h<seuil)return 0.;vec2 d=f-(h2(n)-.5)*.6;float l=length(d),k=fract(h*91.7);return (exp(-l*l*90.)+.35*exp(-abs(d.x)*34.-abs(d.y)*6.)+.35*exp(-abs(d.y)*34.-abs(d.x)*6.))*(.65+.35*sin(t*(.5+k)+k*40.))*(.4+.6*k);}",
  "void main(){",
  "  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);float t=temps,s=min(res.x,res.y),hb=px.y/res.y;",
  "  float onde=0.;if(clic.z<1.)onde=(1.-clic.z)*exp(-pow((length(px-clic.xy)-clic.z*.7*s)/(.05*s),2.));", // onde gravitationnelle : elle déplace ce qu'elle traverse
  "  vec2 dir=normalize(px-clic.xy+1e-3),q=px+dir*onde*.05*s;",
  "  if(ptr.x>0.){vec2 e=q-ptr;q-=e*exp(-dot(e,e)/(.02*s*s))*.35;}", // la comète courbe aussi le fond
  // ailleurs : nébuleuse filamenteuse qui monte comme une flamme, poussière d'étoiles
  "  vec2 u=q/s;float ph=defil*.8;vec2 w=vec2(fbm(u*2.1+vec2(t*.03,ph)),fbm(u*2.1+vec2(5.2,ph-t*.04)));float n=fbm(u*2.6+w*1.7+vec2(0.,ph+t*.05)),fil=pow(1.-abs(2.*n-1.),5.);",
  "  float fl=fbm(vec2(u.x*3.2+w.x,hb*2.4+t*.32)),flamme=clamp((fl-(1.-hb)*1.5+.12+niveau*.4)*2.1,0.,1.)*hb;int bi=int(clamp(px.x/res.x*15.99,0.,15.));flamme+=bandes[bi]*.5*smoothstep(.75,1.,hb);",
  "  float et=etoiles(u*15.+vec2(0.,defil*4.),.8,t)+.6*etoiles(u*31.+vec2(3.,defil*7.),.86,t);",
  "  float I=clamp(fil*.6+flamme*.7+et*1.1+onde*.6+.12*n,0.,1.);vec3 lueur=mix(mix(c1,c3,w.x),c2,clamp(w.y*1.1+flamme*.3-.15,0.,1.));",
  "  vec3 col=mix(fond,lueur,intens*(1.+veille*2.5)*I);",
  // le puits : disque rond, seul endroit où la lumière est pleine
  "  vec2 zc=zone.xy+zone.zw*.5,p=(px-zc)/max(1.,zone.z)*2.;float d=length(p);",
  "  if(zone.z>0.&&d<1.){",
  "    p+=dir*onde*.06;float ca=.94,sa=-.34;p=vec2(p.x*ca-p.y*sa,p.x*sa+p.y*ca);d=length(p);float rs=.27;",
  "    vec2 cb=p*(1.-rs*rs*1.35/max(d*d,.02));", // lentille : le ciel du fond est repoussé hors de l'ombre
  "    vec3 k1=clamp(mix(vec3(dot(o1,vec3(.333))),o1,1.5),0.,1.),k2=clamp(mix(vec3(dot(o2,vec3(.333))),o2,1.4),0.,1.);",
  "    float nb=fbm(cb*2.4+vec2(t*.03,2.));vec3 ciel=vec3(.027,.02,.1)+mix(c1,c2,nb)*pow(nb,2.2)*.55;ciel+=vec3(1.,.95,1.)*(etoiles(cb*11.,.7,t)+.7*etoiles(cb*23.+4.,.78,t));",
  "    vec2 g=vec2(p.x,p.y*3.4);float r=length(g),a=atan(g.y,g.x);", // disque vu presque par la tranche
  "    float tour=a*3.-t*1.1/(r*r+.12)*.35,ban=bandes[int(clamp((r-.36)*24.,0.,15.))];",
  "    float dq=smoothstep(.36,.46,r)*smoothstep(.98,.55,r)*(.45+.9*fbm(vec2(r*13.,cos(tour)*1.6+sin(tour)*1.1+4.)))*(1.+.55*cos(a+2.6))*(1.+ban*1.6+niveau);",
  "    float an=exp(-pow((d-rs*1.18)/.028,2.))*(.8+.35*cos(atan(p.y,p.x)*1.+2.6))+.5*exp(-pow((d-rs*1.5)/.09,2.));", // anneau de photons : l'arrière du disque, courbé au-dessus et au-dessous
  "    float ombre=smoothstep(rs*1.08,rs*.98,d);vec3 feu=mix(k1,k2,smoothstep(.4,.9,r));",
  "    vec3 x=ciel*(1.-ombre);x+=mix(k2,vec3(1.,.93,.98),.45)*an*1.25;x=mix(x,vec3(.012,.008,.04),ombre);",
  "    float devant=(p.y>0.||ombre<.5)?1.:0.;x+=(feu*1.5+vec3(1.,.9,.95)*pow(max(dq,0.),3.)*.5)*dq*devant*1.15;",
  "    x=x/(1.+x*.32);d=length((px-zc)/zone.z*2.);col=mix(col,x,smoothstep(1.,.93,d));}",
  "  o=vec4(col,1.);}"
].join("\n");

var gl = null;
try { gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", preserveDrawingBuffer: false }); } catch (e) { gl = null; }
if (!gl) { aurore("contexte WebGL2 refusé"); return; }
var prog, U = {}, buf;
function compiler() {
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var l = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  "res temps defil niveau veille intens dpr ptr clic fond c1 c2 c3 o1 o2 zone bandes".split(" ").forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
}
try { compiler(); } catch (e) { console.warn("lumiere.js : shader refusé", e.message); aurore("shader refusé"); return; }
api.mode = "webgl2"; H.classList.remove("lumiere-aurore");
var dbg = gl.getExtension("WEBGL_debug_renderer_info"); api.rendu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "";

function rgb(h) { h = String(h || "#000000").trim(); if (h.charAt(0) !== "#") { var m = h.match(/[\d.]+/g) || [0, 0, 0]; return [m[0] / 255, m[1] / 255, m[2] / 255]; } return [1, 3, 5].map(function (j) { return parseInt(h.substr(j, 2), 16) / 255; }); }
var c1 = [0.18, 0.11, 0.48], c2 = [0.49, 0.23, 0.93], c3 = [1, 0.37, 0.82], o1 = c2.slice(), o2 = c3.slice(), fond = [0.027, 0.02, 0.1], niv = 0, veil = 0, ptr = [-999, -999], ptrV = [-999, -999], clic = [-999, -999, 9];
var t0 = performance.now(), tFige = REDUIT ? 0 : null, raf = 0, dernier = 0, k = 0, visible = true, echelle = 1, W = 0, Hh = 0;
function lireFond() { fond = rgb(getComputedStyle(H).getPropertyValue("--fond")); }
function taille() {
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5) * echelle;
  W = Math.max(1, Math.round(innerWidth * dpr)); Hh = Math.max(1, Math.round(innerHeight * dpr));
  if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; }
  api.echelle = echelle;
}
function palier() { var p = E.palier || 0; echelle = p >= 2 ? 0.5 : p === 1 ? 0.75 : 1; taille(); if (api.perdu) return; if (!raf && k) image(performance.now()); if (p >= 3) aurore("garde-fou P3"); else if (api.mode === "aurore" && api.raison === "garde-fou P3") { H.classList.remove("lumiere-aurore"); api.mode = "webgl2"; demarrer(); } }
D.addEventListener("palier", palier);
addEventListener("resize", function () { taille(); if (!raf) image(performance.now()); });
D.addEventListener("pointermove", function (e) { ptr = [e.clientX, e.clientY]; }, { passive: true });
D.addEventListener("pointerdown", function (e) { clic = [e.clientX, e.clientY, 0]; clic.t = performance.now(); }, { passive: true });
D.addEventListener("ambiance", function () { var fin = performance.now() + 700; (function f() { lireFond(); if (!raf && api.mode === "webgl2") image(performance.now()); if (performance.now() < fin) requestAnimationFrame(f); })(); }); // --fond glisse en 500 ms
function vers(a, b, v) { for (var i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * v; }
function image(now) {
  var et = E.etat, t = tFige != null ? tFige : (now - t0) / 1000, dt = Math.min(0.1, (now - (dernier || now)) / 1000);
  if (et) {
    var cs = et.couleurs(), lisse = tFige != null || REDUIT || !k ? 1 : Math.min(1, dt * 6); // fondu des couleurs ≈ 500 ms ; 1re image : couleurs exactes
    vers(c1, rgb(cs[0]), lisse); vers(c2, rgb(cs[1]), lisse); vers(c3, rgb(cs[2] || cs[0]), lisse);
    niv += ((REDUIT ? 0 : et.niveau || 0) - niv) * 0.3; veil += ((et.veille || 0) - veil) * (tFige != null ? 1 : 0.05);
    if (et.clic && et.clic.t > (clic.t || 0)) { clic = [et.clic.x, et.clic.y, 0]; clic.t = et.clic.t; }
    api.couleurs = cs;
    var pl = et.plaque; vers(o1, rgb(pl ? pl.vif : cs[1]), lisse < 1 ? lisse * 0.6 : 1); vers(o2, rgb(pl ? pl.autre : cs[2]), lisse < 1 ? lisse * 0.6 : 1);
  }
  if (!REDUIT) vers(ptrV, ptr, 0.15);
  var z = D.getElementById("zone-plaque"), zr = [0, 0, 0, 0];
  if (z && !(et && et.veille)) { var r = z.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) zr = [r.left, r.top, r.width, r.height]; }
  var sx = W / innerWidth, sy = Hh / innerHeight;
  gl.viewport(0, 0, W, Hh);
  gl.uniform2f(U.res, W, Hh); gl.uniform1f(U.temps, t); gl.uniform1f(U.dpr, sx);
  var hs = D.documentElement.scrollHeight - innerHeight; gl.uniform1f(U.defil, hs > 0 && !REDUIT ? scrollY / hs : 0);
  gl.uniform1f(U.niveau, niv); gl.uniform1f(U.veille, veil); gl.uniform1f(U.intens, 0.16);
  gl.uniform2f(U.ptr, ptrV[0] * sx, ptrV[1] * sy);
  var age = clic.t ? (now - clic.t) / 900 : 9; gl.uniform3f(U.clic, clic[0] * sx, clic[1] * sy, tFige != null ? 9 : age);
  gl.uniform3fv(U.fond, fond); gl.uniform3fv(U.c1, c1); gl.uniform3fv(U.c2, c2); gl.uniform3fv(U.c3, c3);
  gl.uniform4f(U.zone, zr[0] * sx, zr[1] * sy, zr[2] * sx, zr[3] * sy);
  gl.uniform1fv(U.bandes, et && et.niveau && !REDUIT ? et.bandes : new Float32Array(16));
  gl.uniform3fv(U.o1, o1); gl.uniform3fv(U.o2, o2);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  api.images = ++k; dernier = now;
}
var mesures = [];
function boucle(now) {
  raf = 0;
  if (D.hidden || !visible || api.mode !== "webgl2") return;
  var veilleOn = E.etat && E.etat.veille;
  if (!veilleOn || now - dernier >= 32) { // 30 i/s en veille
    image(now);
    mesures.push(now); while (mesures.length && now - mesures[0] > 1000) mesures.shift(); api.ips = mesures.length;
  }
  raf = requestAnimationFrame(boucle);
}
function demarrer() { if (!raf && !api.fige && !REDUIT && api.mode === "webgl2") raf = requestAnimationFrame(boucle); }
D.addEventListener("visibilitychange", function () { if (!D.hidden) demarrer(); });
if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) demarrer(); }).observe(cv);
cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = 0; aurore("contexte perdu"); api.perdu = true; });
cv.addEventListener("webglcontextrestored", function () { try { compiler(); H.classList.remove("lumiere-aurore"); api.mode = "webgl2"; api.perdu = false; taille(); image(performance.now()); demarrer(); palier(); } catch (e) { aurore("restauration impossible"); } });

api.figer = function (t) { api.fige = true; tFige = t; if (raf) cancelAnimationFrame(raf); raf = 0; if (api.mode === "webgl2") image(performance.now()); };
api.reprendre = function () { api.fige = false; tFige = null; demarrer(); };
api.perdre = function () { var x = gl.getExtension("WEBGL_lose_context"); if (x) { x.loseContext(); api.retrouver = function () { x.restoreContext(); }; } };

lireFond(); palier(); taille();
image(performance.now()); // mouvement réduit : image figée, repeinte seulement au défilement (le puits suit sa section) et au changement de thème
if (REDUIT) { api.fige = true; setTimeout(function () { lireFond(); image(performance.now()); }, 300); addEventListener("scroll", function () { if (api.mode === "webgl2") image(performance.now()); }, { passive: true }); } else demarrer();
})();
