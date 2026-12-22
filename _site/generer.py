# -*- coding: utf-8 -*-
"""Almageste — générateur du site des 66 764 icônes de Curseur_2026_66765. Prompt v8, palette Galaxie.

Relance (depuis n'importe où) :  python _site\\generer.py            (tout, inscription comprise)
                                  python _site\\generer.py --sans-inscription
Lit   : les mesures de _site/cache, faites par icones.py (images), etoiles.py (index du ciel) et medias.py (sons). Aucun média n'est modifié.
Écrit : index.html, pages/*.html (1 364 galeries de 50 étoiles au plus, carte, astrographe, écoute), _site/ambiances.js, _site/donnees.js,
        _site/spectres/p*.js, _site/musique.html, puis contrôle le contraste (échec = code de sortie 1) et inscrit le site.
"""
import base64
import bisect
import colorsys
import datetime
import html
import json
import math
import os
import re
import subprocess
import sys
import unicodedata
from urllib.parse import quote

import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

SITE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(SITE)
BUREAU = os.path.normpath(os.path.join(RACINE, ".."))
BIBLIO = os.path.join(BUREAU, "11111111", "_Bibliotheque_Sites")
PAGES = os.path.join(RACINE, "pages")
ID = os.path.basename(RACINE)
AUJOURDHUI = datetime.date.today().isoformat()
NB_GRAINES = 16
PALETTE = "galaxie"   # prompt §6.0 : réponse « Galaxie » du 22-12-2026
# Les 10 palettes du prompt (§6.0) : slug, nom, couleurs dominantes (départ, ajustées par ajuster()), fond nuit.
PALETTES = [
    ("inferno", "Inferno", ["#e3261c", "#ff7a1a", "#ffd23f"], "#1a0604"),
    ("volcan", "Volcan", ["#c8141e", "#ff6a13", "#0e0a09"], "#0e0a09"),
    ("neon", "Néon futuriste", ["#8b2cf5", "#ff1fc4", "#ff7ad1"], "#12061f"),
    ("ocean", "Océan", ["#19d3c5", "#00b4f0", "#0b3a7a"], "#03121c"),
    ("nature", "Nature", ["#12b886", "#1f5c3a", "#d9a930"], "#07130c"),
    ("royal", "Royal", ["#4a1782", "#d4af37", "#0b0710"], "#0b0710"),
    ("glacial", "Glacial", ["#f4f9ff", "#b9c3cf", "#7cc6ee"], "#0a141c"),
    ("sunset", "Sunset", ["#ff7b1c", "#ff5e62", "#ff8fb8", "#7a3fa3"], "#1a0a14"),
    ("elegance", "Élégance", ["#c8783a", "#2f3137", "#0c0c0e"], "#0c0c0e"),
    ("galaxie", "Galaxie", ["#2e1d7a", "#7c3aed", "#ff5fd2"], "#07051a"),
]
NUIT, BLANC, FEU = "#07051a", "#f8f2ff", "#ff9be6"   # couleurs fixes de l'univers : espace, lait d'étoile, rose lumineux

sys.path.insert(0, SITE)
import medias  # noqa: E402  (mesures audio et cache)
from etoiles import CLASSES, LETTRES, titre as titre_etoile  # noqa: E402

MODULES = {
    "galaxie": True, "curseur": True, "dock": True, "roue": True, "inondation": True, "lumiere": True, "aurore": True,
    "revelations": True, "camera": True, "decodage": True, "barre": True, "console": True, "allumage": True, "veille": True,
    "mur": True, "carte": True, "spectacle": True, "spectre": True, "onde": True, "ruban": True, "du_jour": True, "garde_fou": True,
    "visionneuse": True, "ciel": True, "maree": True, "astrographe": True, "png": True, "sons": True,
    "narration": False, "forge": False, "atelier": False, "capteurs": False, "ia_locale": False, "hud": False,
    "inclinaison": False, "synesthesie": False,
}
PAR_PAGE = 50

NOMS_COULEURS = [
    ("bleu nuit", "#191970"), ("bleu marine", "#1b2a5c"), ("bleu roi", "#2b4fd8"), ("bleu outremer", "#3f51b5"),
    ("bleu azur", "#2f9bff"), ("bleu ciel", "#87ceeb"), ("bleu pervenche", "#a8b4f0"), ("bleu glacier", "#cfe3f5"),
    ("bleu pétrole", "#155a72"), ("bleu acier", "#4682b4"), ("bleu ardoise", "#3e5068"), ("bleu cobalt", "#004e92"),
    ("turquoise", "#30d5c8"), ("cyan", "#00c8e0"), ("aigue-marine", "#7fe0d0"), ("vert d’eau", "#9fe2c8"), ("bleu sarcelle", "#0f7c80"),
    ("vert émeraude", "#16a37a"), ("vert menthe", "#4ccb9a"), ("vert jade", "#2f9e83"), ("vert sapin", "#0d4a3c"), ("vert forêt", "#245c3a"),
    ("vert sauge", "#86b08a"), ("vert pomme", "#6cc644"), ("vert anis", "#b8e65a"), ("vert tilleul", "#d4f07a"), ("vert olive", "#6b7a2a"),
    ("jaune citron", "#f5e52a"), ("jaune soleil", "#ffd200"), ("jaune paille", "#ede08a"), ("jaune moutarde", "#d9a521"),
    ("or", "#e6b422"), ("miel", "#e8a33d"), ("orange", "#f7931e"), ("mandarine", "#ff8a3d"), ("abricot", "#fbb48a"),
    ("pêche", "#ffd2b0"), ("saumon", "#fa8f78"), ("corail", "#ff6f61"), ("vermillon", "#e8371c"), ("rouge vif", "#e81e2c"),
    ("rouge framboise", "#d6254d"), ("carmin", "#b01030"), ("bordeaux", "#6a1530"), ("lie-de-vin", "#7a2e4d"),
    ("prune", "#5e2750"), ("aubergine", "#3b1c3a"), ("rose bonbon", "#f45db0"), ("rose fuchsia", "#ff0090"),
    ("rose framboise", "#e0457b"), ("rose poudré", "#f2c4ce"), ("vieux rose", "#c48a8f"), ("magenta", "#e100c8"),
    ("orchidée", "#c060c0"), ("mauve", "#b48ccf"), ("lavande", "#c6b8f2"), ("lilas", "#dcc6f5"), ("violet", "#7f00ff"),
    ("améthyste", "#9b59d0"), ("pourpre", "#6a2c91"), ("indigo", "#3a0ca3"), ("violet nuit", "#2a1f5c"),
    ("blanc", "#f7f7f7"), ("gris perle", "#dcdde2"), ("gris tourterelle", "#a59f97"), ("gris", "#808080"), ("gris ardoise", "#4a4e57"),
    ("anthracite", "#333333"), ("noir", "#0c0c0c"),
    ("sable", "#d4a574"), ("caramel", "#c2864f"), ("havane", "#a67c52"), ("chocolat", "#5a3420"), ("braise", "#c8431f"),
    ("ambre", "#e0901a"), ("cuivre", "#b86b3a"), ("bronze", "#9a7a3a"), ("céladon", "#9ec9a8"), ("glycine", "#9f8fd8"),
]


# ------------------------------------------------------------------------------------------------ couleurs
def hx(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def hexa(c):
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v))) for v in c)


def lin(v):
    v /= 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def lum(c):
    r, g, b = (lin(x) for x in c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def mix(a, b, t):
    return tuple(a[i] * (1 - t) + b[i] * t for i in range(3))


def oklab(c):
    r, g, b = (lin(x) for x in c)
    l_ = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m_ = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s_ = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l_, m_, s_ = (x ** (1 / 3) for x in (l_, m_, s_))
    return (0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
            1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
            0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_)


def chroma(c):
    _, a, b = oklab(c)
    return math.hypot(a, b)


def oklch_rgb(L, C, h):
    """OKLCH → sRGB 0–255, chroma réduite jusqu'à entrer dans la gamme."""
    for _ in range(40):
        a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
        l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
        m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
        s_ = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
        rgb = (4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
               -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
               -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_)
        if all(-1e-4 <= v <= 1.0001 for v in rgb):
            return tuple(255 * (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055) for v in (max(0, min(1, x)) for x in rgb))
        C *= 0.9
    return (L * 255,) * 3


def dist(a, b):
    return math.dist(oklab(a), oklab(b))


def hls(h, l, s):
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return hx(hexa((r * 255, g * 255, b * 255)))


def vers_hls(c):
    return colorsys.rgb_to_hls(*(x / 255 for x in c))


assert abs(ratio((255, 255, 255), (0, 0, 0)) - 21) < 1e-6 and hexa(hx("#13547a")) == "#13547a"
assert dist(oklch_rgb(0.7, 0.1, 140), oklch_rgb(0.7, 0.1, 140)) == 0 and hexa(oklch_rgb(1, 0, 0)) == "#ffffff"
NC_LAB = [(n, oklab(hx(h))) for n, h in NOMS_COULEURS]


def nom_couleur(c):
    o = oklab(c)
    return min(NC_LAB, key=lambda n: math.dist(o, n[1]))[0]


def de(nom):
    return ("de l’" if nom[0].lower() in "aeiouyéèh" else "du ") + nom


def le(nom):
    return ("l’" if nom[0].lower() in "aeiouyéèh" else "le ") + nom


assert de("or") == "de l’or" and le("ambre") == "l’ambre" and le("bleu ciel") == "le bleu ciel"


def nombre(x, d=1):
    s = f"{x:,.{d}f}".replace(",", "\u202f").replace(".", ",")
    return s[:-2] if d == 1 and s.endswith(",0") else s


def duree_fr(s):
    if s < 60:
        return f"{nombre(s, 1 if s < 10 else 0)} s"
    if s < 3600:
        return f"{int(s // 60)} min {int(round(s % 60)):02d} s"
    return f"{int(s // 3600)} h {int(s % 3600 // 60):02d} min"


def mmss(s):
    s = int(round(s))
    return f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}" if s >= 3600 else f"{s // 60}:{s % 60:02d}"


assert duree_fr(4.24) == "4,2 s" and duree_fr(131) == "2 min 11 s" and nombre(1771, 0) == "1\u202f771" and mmss(4596) == "1:16:36"


# ------------------------------------------------------------------------------------------------ étoiles
def lire_etoiles():
    chemin = os.path.join(medias.CACHE, "etoiles.npz")
    assert os.path.isfile(chemin), "index absent : lancer python _site/icones.py puis python _site/etoiles.py"
    Z = np.load(chemin)
    lire_etoiles.Z = {k: Z[k] for k in ("comptes", "var", "axes", "doublons", "rem")}
    out, k = [], 0
    R, C, iv, cl, mag, L, w, h = (Z[c].tolist() for c in ("R", "C", "iv", "cl", "mag", "L", "w", "h"))
    for planche in (0, 1):
        for li, nb in enumerate(Z["comptes"][planche].tolist()):
            for r in range(nb):
                f = R[k].split("/")[2]
                c = [hexa(x) for x in C[k]]
                out.append({"k": k, "num": k + 1, "id": f"i{k + 1}", "fichier": f, "rel": R[k], "nom": titre_etoile(f), "cl": cl[k], "c": c, "vif": c[iv[k]], "mag": mag[k], "L": L[k], "w": w[k], "h": h[k],
                            "planche": planche, "lettre": li, "rang": r, "page": nom_page(planche, li, r // PAR_PAGE)})
                k += 1
    assert k == len(R)
    return out


def nom_page(planche, li, lot):
    return f"{'planches-' if planche else ''}{LETTRES[li].lower()}-{lot + 1:03d}.html"


def mag_fr(m):  # même arrondi que mesures.js (un octet, pas de 1/25), pour que la page et le script disent le même nombre
    return "mag. " + f"{round(m * 25) / 25:.1f}".replace(".", ",")


# ------------------------------------------------------------------------------------------------ musiques
def nom_musique(rel):
    b = os.path.splitext(os.path.basename(rel))[0]
    return re.sub(r"\s*\(\d+kbit_\w+\)$", "", b).strip()


def lire_sons(P, rem):
    sondes, analyses = medias.lire_json("sondes.json", {}), medias.lire_json("analyses.json", {})
    assert sondes and len(analyses) == len(sondes), "cache incomplet : lancer python _site/medias.py sondes puis analyses"
    sons = []
    for rel in sorted(sondes, key=lambda r: -sondes[r]["duree"]):
        s, a = sondes[rel], analyses[rel]
        e, t = a["empreinte"], s["tags"]
        b = np.array(e["bandes"])
        m = {"id": f"m{len(sons) + 1}", "cache": s["id"], "rel": rel, "nom": nom_musique(rel), "artiste": re.sub(r"\s*-\s*Topic$", "", t.get("artist") or "").strip() or None,
             "duree": e["duree"] or s["duree"], "poids": s["poids"], "bandes": b, "pics": a["pics"]}
        # couleur spectrale : teinte = registre (du rose au turquoise), chroma = tonalité, clarté = intensité
        reg, pic = float((b * np.arange(16)).sum() / (b.sum() or 1)), int(b.argmax())
        L = 0.68 + 0.14 * max(0.0, min(1.0, (e["rms_db"] + 40) / 30))
        teinte = lambda x: (330 + max(0.0, min(1.0, (x - 1) / 9)) * 225) % 360
        m["c1"], m["c2"] = hexa(oklch_rgb(L, 0.17, teinte(reg))), hexa(oklch_rgb(L - 0.06, 0.16, teinte(reg) + (55 if teinte(reg) < 140 else -55) + pic * 3))
        m["flocon"] = [round(float(x), 3) for x in np.sqrt(b / (b.max() + 1e-9))]
        m["demo"] = min((P[k] for k in rem), key=lambda p: dist(hx(p["vif"]), hx(m["c1"])))["k"]   # l'étoile accordée : la couleur la plus proche
        sons.append(m)
    return sons


# ------------------------------------------------------------------------------------------------ ambiances (thèmes)
AURORE = 0.16    # voile du moteur de lumière / de l'aurore au fond de page
VERRE = 0.12     # transparence des panneaux de verre


def lum_np(rgb):
    v = rgb / 255
    v = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    return v @ np.array([0.2126, 0.7152, 0.0722])


def lums(fonds, T=None):
    """Luminances triées (dédoublonnées) des fonds fixes + des voiles de lumière et de verre teintés par chaque couleur de T."""
    L = [lum(f) for f in fonds]
    if T is not None:
        f, c = np.array(fonds[0], float), np.array(fonds[1], float)
        L += lum_np(f * (1 - AURORE) + T * AURORE).tolist() + lum_np(c * (1 - VERRE) + T * VERRE).tolist()
    return sorted(set(round(x, 7) for x in L))


def pire(c, L):
    """Ratio minimal de c contre une liste triée de luminances de fond (le pire fond est celui de luminance la plus proche)."""
    lc = lum(c)
    i = bisect.bisect(L, lc)
    return min((max(lc, l) + 0.05) / (min(lc, l) + 0.05) for l in L[max(0, i - 1):i + 1])


def ajuster(c, L, cible, sens):
    h, l, s = vers_hls(c)
    for _ in range(120):
        col = hls(h, l, s)
        if pire(col, L) >= cible:
            return col
        l = min(1.0, max(0.0, l + 0.01 * sens))
    col = (255, 255, 255) if sens > 0 else (0, 0, 0)
    assert pire(col, L) >= cible, (hexa(c), cible)
    return col


def ambiance(cs, T, fond_nuit=None):
    """Six couleurs par mode. La teinte des fonds vient de la couleur la plus saturée ; les accents sont celles qui le restent après ajustement."""
    h0, _, s0 = vers_hls(max(cs, key=chroma))
    res = {}
    for mode in ("jour", "nuit"):
        if mode == "nuit":   # la nuit (fond imposé par une palette : son « fond nuit »)
            fond, carte_, sens = hls(h0, 0.065, min(s0, 0.55)), hls(h0, 0.12, min(s0, 0.45)), +1
            if fond_nuit:
                fond = hx(fond_nuit)
                carte_ = mix(mix(fond, (255, 255, 255), 0.06), max(cs, key=chroma), 0.08)
            texte0, bord0 = hls(h0, 0.93, 0.35), hls(h0, 0.5, 0.3)
        else:                # le jour
            fond, carte_, sens = hls(h0, 0.95, min(s0, 0.55)), hls(h0, 0.985, 0.5), -1
            texte0, bord0 = hls(h0, 0.13, 0.5), hls(h0, 0.5, 0.3)
        L = lums([fond, carte_], T)
        texte = ajuster(texte0, L, 7.0, sens)
        k = max(range(len(cs)), key=lambda k: chroma(ajuster(cs[k], L, 4.8, sens)))
        a1 = ajuster(cs[k], L, 4.8, sens)
        a2 = max((ajuster(c, L, 3.3, sens) for j, c in enumerate(cs) if j != k), key=chroma)
        Lb = lums([fond, carte_])
        bord = ajuster(bord0, Lb, 3.0, sens)
        res[mode] = [hexa(x) for x in (fond, carte_, texte, a1, a2, bord)]
        res[mode + "_min"] = {"texte": pire(texte, L), "accent1": pire(a1, L), "accent2": pire(a2, L),
                              "bordure": pire(bord, Lb), "fond/accent1": ratio(fond, a1)}
    return res


def graines(P):
    """Graines tirées des couleurs les plus vives des icônes (point le plus éloigné en OKLab), rangées par teinte."""
    vus, cand = set(), []
    for d in P:   # une étoile par couleur vive : 66 764 icônes, bien moins de teintes distinctes
        if not d["planche"] and d["vif"] not in vus:
            vus.add(d["vif"])
            L, a, b = oklab(hx(d["vif"]))
            if math.hypot(a, b) >= 0.09 and 0.4 <= L <= 0.9:
                d["autre"] = max(d["c"], key=lambda c: dist(hx(c), hx(d["vif"])))
                cand.append((d, (L, a, b)))
    pts = np.array([c[1] for c in cand])
    choix, e = [int(np.argmax(np.hypot(pts[:, 1], pts[:, 2])))], np.full(len(cand), np.inf)
    while len(choix) < NB_GRAINES:
        e = np.minimum(e, np.linalg.norm(pts - pts[choix[-1]], axis=1))
        choix.append(int(e.argmax()))
    return sorted((cand[k][0] for k in choix), key=lambda d: (vers_hls(hx(d["vif"]))[0] * 360 - 20) % 360)


def nom_graine(d):
    return f"{nom_couleur(hx(d['vif'])).capitalize()} · {d['nom'][:34]}"


def graines_familles(P, grs):
    """Caméléon : chaque classe spectrale prend la graine la plus proche de sa couleur de repère."""
    return {f[0]: min(grs, key=lambda g: dist(hx(g["vif"]), hx(f[2])))["id"] for f in CLASSES}


def palettes(T):
    res = {}
    for slug, nom, cs, fn in PALETTES:
        res[slug] = {"n": f"Palette {nom}", "g": cs, "a": ambiance([hx(c) for c in cs], T, fn), "p": 1}
    return res


# ------------------------------------------------------------------------------------------------ spectres (paquets chargés à la demande)
def paquets(pistes):
    """Un paquet par morceau."""
    dossier = os.path.join(SITE, "spectres")
    os.makedirs(dossier, exist_ok=True)
    actuels = set()
    for k, s in enumerate(pistes):
        sp = open(os.path.join(medias.CACHE, "spectres", s["cache"] + ".b64"), encoding="ascii").read()
        pics = base64.b64encode(bytes(min(255, round(v * 255)) for v in s["pics"])).decode("ascii")
        nom = f"p{k:03d}.js"
        ecrire(os.path.join(dossier, nom), "/* Généré par generer.py — spectre (20 trames/s × 16 bandes, base64) et onde. Chargé à la demande par <script>. */\n"
               f'(window.SPECTRES=window.SPECTRES||{{}});window.SPECTRES["{s["id"]}"]={{"i":20,"b":16,"d":"{sp}","p":"{pics}"}};\n')
        s["pack"] = k
        actuels.add(nom)
    for f in os.listdir(dossier):
        if f.endswith(".js") and f not in actuels:
            os.remove(os.path.join(dossier, f))
    return len(actuels), sum(os.path.getsize(os.path.join(dossier, f)) for f in actuels)


# ------------------------------------------------------------------------------------------------ HTML commun
E = html.escape
EXT = """<link rel="canonical" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/">
<link rel="icon" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/favicondepascal.png" type="image/png">
<link rel="icon" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/favicondepascal.ico" type="image/x-icon">
<link rel="stylesheet" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/style.css">
<link rel="stylesheet" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/basedusite.css">
<script src="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/script.js" defer></script>
<script src="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/menu.js" defer></script>"""
SOCIAL = """<nav class="social-menu" aria-label="Réseaux sociaux">
  <ul>
    <li><a href="https://fr.pinterest.com/pascal509/mes-tableaux-tous-genre/" target="_blank" rel="noopener">Pinterest</a></li>
    <li><a href="https://www.flickr.com/photos/delfossepascal" target="_blank" rel="noopener">Flickr</a></li>
    <li><a href="https://www.tumblr.com/lestoilesdepascal" target="_blank" rel="noopener">Tumblr</a></li>
    <li><a href="https://x.com/PascalDelfossee" target="_blank" rel="noopener">X</a></li>
    <li><a href="https://www.youtube.com/c/DelfossePascal" target="_blank" rel="noopener">YouTube</a></li>
  </ul>
</nav>"""


def bouton_dock(ident, glyphe, lib, extra=""):
    return (f'<button id="{ident}" class="dock-btn" type="button"{extra}><span class="dock-ico" aria-hidden="true">'
            f'<span class="glyphe">{glyphe}</span></span><span class="dock-lib">{lib}</span></button>')


def dock(R):
    """Barre de commandes fixée en haut ; ordre imposé (prompt §8-D) : Accueil, Police, Thèmes, Musique, puis Console, Hasard, Spectacle."""
    b = [f'<a id="btn-accueil" class="dock-btn" href="{R}index.html" aria-label="Accueil"><span class="dock-ico" aria-hidden="true"><span class="glyphe">⌂</span></span><span class="dock-lib">Accueil</span></a>',
         '<button id="btn-police" class="dock-btn" type="button" aria-label="Changer de police"><span class="dock-ico" aria-hidden="true"><span class="glyphe glyphe-police">Aa</span></span><span class="dock-lib">Calligraphie</span></button>',
         bouton_dock("btn-ambiances", "◐", "Thèmes", ' aria-haspopup="dialog" aria-expanded="false" aria-label="Thèmes : ouvrir la roue des thèmes"'),
         '<button id="btn-musique" class="dock-btn" type="button" aria-label="Musique : ouvrir le lecteur en fenêtre"><span class="dock-ico" aria-hidden="true"><i class="eq"><b></b><b></b><b></b></i><span class="glyphe">♫</span></span><span class="dock-lib">Musique</span></button>',
         bouton_dock("btn-console", "⌘", "Console", ' aria-haspopup="dialog" aria-expanded="false" aria-label="Console de bord (Ctrl+K)" aria-keyshortcuts="Control+K /"'),
         bouton_dock("btn-hasard", "⚄", "Hasard", ' aria-label="Une étoile au hasard"'),
         bouton_dock("btn-spectacle", "✺", "Spectacle", ' aria-haspopup="dialog" aria-label="Spectacle : les étoiles en plein écran"')]
    return '<div class="dock" role="toolbar" aria-label="Outils du site">\n  ' + "\n  ".join(b) + "\n</div>"


def page(titre, desc, R, B, corps, attrs="", lecteur=False, classe="", scripts=""):
    typo = lambda t: t.replace("« ", "«\u00a0").replace(" »", "\u00a0»").replace(" · ", " ·\u00a0")   # jamais de « ou de · orphelin en bout de ligne
    corps = "".join(x if x.startswith("<pre") else typo(x) for x in re.split(r"(<pre.*?</pre>)", corps, flags=re.S))   # le code reste tel quel
    tete = f"""<!DOCTYPE html>
<html lang="fr" data-racine="{R}" data-bureau="{B}"{attrs}{' data-lecteur' if lecteur else ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(titre)}</title>
<meta name="description" content="{E(desc)}">
{EXT}
<!-- Nos fichiers APRÈS les externes : ils ont le dernier mot. capacites.js et ambiances.js sont synchrones (radar, anti-flash) -->
<script src="{R}_site/capacites.js"></script>
<script src="{R}_site/ambiances.js"></script>
<link rel="stylesheet" href="{R}_site/site.css">
<script src="{B}11111111/_Bibliotheque_Sites/sites.js" defer></script>
<script src="{R}_site/donnees.js" defer></script>
<script src="{R}_site/site.js" defer></script>"""
    if lecteur:
        return tete + f'\n</head>\n<body class="{classe}">\n{corps}\n</body>\n</html>\n'
    return tete + f"""
{scripts}<script src="{R}_site/effets.js" defer></script>
<script src="{R}_site/lumiere.js" defer></script>
</head>
<body class="{classe}">
<a class="saut" href="#contenu">Aller au contenu</a>
{dock(R)}
{SOCIAL}
<header class="ancre-menu"></header>
<canvas id="lumiere" aria-hidden="true"></canvas>
<div id="aurore" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<div id="barre-lecture" aria-hidden="true"></div>
<svg class="filtres" width="0" height="0" aria-hidden="true" focusable="false"><filter id="verre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".008 .013" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
{corps}
<footer class="ruban" aria-label="Ruban de lumière : toutes les galeries"></footer>
</body>
</html>
"""


def ecrire(chemin, texte):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, "w", encoding="utf-8", newline="\n") as f:
        f.write(texte)


GLYPHES = "✦●◆○✧◇◦∴"   # étoiles, planètes et poussières du décodage des titres


def graphemes(texte):
    out = []
    for ch in texte:
        if out and unicodedata.category(ch).startswith("M"):
            out[-1] += ch
        else:
            out.append(ch)
    return out


def titre_cinetique(texte, balise="h1", ident="titre-site"):
    """Lettres groupées par mot (la ligne ne se coupe qu'entre deux mots) ; data-g = glyphe de feu (calque ::before)."""
    i, mots = 0, []
    for mot in texte.split(" "):
        g = graphemes(mot)
        mots.append('<span class="mot">' + "".join(
            f'<span class="l" style="--i:{i + k}" data-g="{GLYPHES[(i + k) * 7 % len(GLYPHES)]}">{E(ch)}</span>' for k, ch in enumerate(g)) + "</span>")
        i += len(g) + 1
    return f'<{balise} id="{ident}" class="titre-cinetique" aria-label="{E(texte)}"><span aria-hidden="true">{" ".join(mots)}</span></{balise}>'



def fil(R, *etapes):
    t = f'<nav class="fil" aria-label="Fil d’Ariane"><a href="{R}index.html">Accueil</a>'
    for nom, lien in etapes:
        t += '<span aria-hidden="true"> › </span>' + (f'<a href="{lien}">{E(nom)}</a>' if lien else f'<span aria-current="page">{E(nom)}</span>')
    return t + "</nav>"


# ------------------------------------------------------------------------------------------------ pages
def pluriel(n, mot, mots=None):
    return f"{nombre(n, 0)} {(mots or mot + 's') if n > 1 else mot}"


def etoile(p, R):
    """Une étoile = un seul lien (mêmes balises que carteEtoile() dans effets.js). Sans script, l'ancre mène à l'étoile dans sa galerie."""
    c1, c2, c3 = p["c"]
    return (f'<a class="piece{" planche" if p["planche"] else ""}{" claire" if p["L"] < .42 else ""}" id="{p["id"]}" data-i="{p["k"]}" href="#{p["id"]}" style="--c1:{c1};--c2:{c2};--c3:{c3}">'
            f'<span class="piece-fig"><img src="{R}{quote(p["rel"])}" alt="" width="{p["w"]}" height="{p["h"]}" loading="lazy" decoding="async"></span>'
            f'<b class="piece-nom">{E(p["nom"])}</b><small class="piece-meta">{CLASSES[p["cl"]][0]} · {mag_fr(p["mag"])}</small></a>')


def scene_ciel(h, forme, R, carte=False):
    """La scène WebGL du ciel, commune à l'accueil et à la carte."""
    formes = "" if carte else '<div class="segment" role="group" aria-label="Ranger les étoiles">' + "".join(
        f'<button type="button" data-forme="{k}" aria-pressed="{"true" if k == forme else "false"}">{t}</button>' for k, t in enumerate(("Galaxie", "Alphabet", "Couleurs", "Parentés"))) + "</div>"
    return f"""<div class="ciel-scene{" ciel-carte" if carte else ""}" id="ciel-scene" data-depart="{forme}"{" data-carte" if carte else ""}><canvas id="ciel-toile" aria-hidden="true"></canvas><canvas id="ciel-images" aria-hidden="true"></canvas>
    <a class="ciel-lien" id="ciel-lien" href="{R}pages/{h['page']}#{h['id']}" data-voir data-i="{h['k']}">Allumer le ciel…</a></div>
  <div class="ciel-pied">{formes}
  <div class="ciel-outils" role="group" aria-label="Voyager"><button type="button" class="mini" id="ciel-plus" aria-label="Plonger">＋ Plonger</button><button type="button" class="mini" id="ciel-moins" aria-label="Remonter">－ Remonter</button><button type="button" class="mini" id="ciel-tout">Tout le ciel</button>
  <button type="button" class="mini" id="ciel-pause">❚❚ Arrêter le mouvement</button></div>
  <p class="ciel-legende" id="ciel-legende" aria-live="polite"></p></div>"""


def page_accueil(P, sons, nb_pages):
    R, B = "", "../"
    n, cpt = len(P), lire_etoiles.Z["comptes"].tolist()
    h = P[choisir_heros(P)]
    ncl = [0] * len(CLASSES)
    for p in P:
        ncl[p["cl"]] += 1
    lettres = "".join(f'<li><a class="lettre" href="pages/{nom_page(0, k, 0)}"><b>{x}</b><span>{nombre(cpt[0][k], 0)}</span></a></li>' for k, x in enumerate(LETTRES))
    planches = "".join(f'<a class="mini" href="pages/{nom_page(1, k, 0)}" aria-label="Planches {x}, {pluriel(cpt[1][k], "planche")}">{x}</a>' for k, x in enumerate(LETTRES) if cpt[1][k])
    spectre = "".join(f'<li><button type="button" class="raie" data-classe="{k}" style="--fam:{c};--part:{ncl[k] / max(ncl):.3f}"><b>{x}</b><span>{t}</span><small>{nombre(ncl[k], 0)}</small></button></li>' for k, (x, t, c) in enumerate(CLASSES))
    portes = "".join(f'<li><a class="porte" href="pages/{f}"><span class="porte-ico" aria-hidden="true">{g}</span><span class="porte-nom">{E(t)}</span><span class="porte-desc">{E(x)}</span></a></li>' for f, g, t, x in (
        ("astrographe.html", "◍", "L’astrographe", "refait votre photo avec 4 096 icônes"),
        ("carte.html", "✦", "La carte des parentés", "les icônes qui se ressemblent se touchent"),
        ("ecoute.html", "♫", "La salle d’écoute", f"{len(sons)} morceaux, onde et spectre")))
    corps = f"""<main id="contenu" class="accueil">
<section class="hero" aria-labelledby="titre-site">
  <a class="puits" id="zone-plaque" href="pages/{h['page']}#{h['id']}" data-i="{h['k']}" data-voir aria-label="Regarder l’étoile au cœur du puits"><img class="puits-etoile" src="{quote(h['rel'])}" alt="" width="{h['w']}" height="{h['h']}"></a>
  <div class="hero-texte"><p class="sur-titre">Catalogue du ciel · an 2077</p>
    {titre_cinetique("Almageste")}
    <p class="sous-titre"><strong>{nombre(n, 0)} icônes</strong> sont devenues des étoiles. Chacune a sa couleur, son éclat et sa place dans le ciel.</p>
    <div class="actions"><a class="bouton bouton-plein" href="#ciel">Entrer dans la galaxie</a><a class="bouton" href="pages/astrographe.html">◍ Refaire une photo</a></div>
    <p class="puits-legende" id="puits-legende"></p>
  </div>
  <ul class="chiffres" aria-label="Le catalogue en chiffres">
    <li><b data-compte="{sum(cpt[0])}">{nombre(sum(cpt[0]), 0)}</b><span>icônes seules</span></li>
    <li><b data-compte="{sum(cpt[1])}">{nombre(sum(cpt[1]), 0)}</b><span>planches de six</span></li>
    <li><b data-compte="{nb_pages}">{nombre(nb_pages, 0)}</b><span>galeries</span></li>
    <li><b data-compte="{len(sons)}">{len(sons)}</b><span>morceaux</span></li>
  </ul>
</section>

<section id="ciel" class="ciel-section" aria-labelledby="t-ciel">
  <div class="ciel-tete"><h2 id="t-ciel" class="titre-section">Le grand ciel</h2>
  <p class="intro">Les {nombre(n, 0)} icônes à la fois, une étoile chacune. Glissez pour tourner, cliquez pour plonger : de près, les étoiles redeviennent des icônes.</p></div>
  {scene_ciel(h, 0, R)}
</section>

<section class="presentation panneau revele" aria-labelledby="t-presentation">
  <h2 id="t-presentation" class="titre-section">Lire une étoile</h2>
  <ol class="lecons">
    <li><h3>Sa classe</h3><p>Une lettre pour sa couleur la plus vive, comme les astronomes : M rouge, G jaune, B bleue. Le V des vertes n’existe pas dans le vrai ciel.</p></li>
    <li><h3>Sa magnitude</h3><p>Plus le nombre est petit, plus l’icône brille. L’indice est calculé sur sa clarté et sur la surface qu’elle couvre.</p></li>
    <li><h3>Sa parenté</h3><p>Ouvrez une étoile : ses plus proches cousines apparaissent. La barre du haut et <kbd>Ctrl</kbd> <kbd>K</kbd> mènent partout.</p></li>
  </ol>
</section>

<section class="constellations revele" aria-labelledby="t-lettres">
  <h2 id="t-lettres" class="titre-section">Les 26 constellations</h2>
  <ul class="lettres">{lettres}</ul>
  <p class="intro planches-ligne">Les {nombre(sum(cpt[1]), 0)} planches de six icônes : {planches}</p>
</section>

<section class="du-jour panneau revele" aria-labelledby="t-jour">
  <h2 id="t-jour" class="titre-section">L’étoile du jour</h2>
  <div id="icone-du-jour" class="jour-carte"></div>
</section>

<section class="salles revele" aria-labelledby="t-portes">
  <h2 id="t-portes" class="titre-section">L’observatoire</h2>
  <ul class="portes">{portes}</ul>
</section>

<section id="mur" class="mur-section" aria-labelledby="t-mur">
  <h2 id="t-mur" class="titre-section">Chercher une étoile</h2>
  <div class="mur-outils panneau">
    <ul class="spectre-classes" aria-label="Classes spectrales">{spectre}</ul>
    <div class="mur-champs">
      <label class="champ">Rechercher <input id="mur-recherche" type="search" autocomplete="off" placeholder="nom, n° ou #couleur"></label>
      <label class="champ">Trier <select id="mur-tri">
        <option value="num">par numéro</option><option value="mag">de la plus brillante</option><option value="sombre">de la plus sombre</option><option value="couleur">par couleur proche</option>
      </select></label>
      <label class="champ champ-couleur">Couleur <input id="mur-couleur" type="color" value="#ff5fd2"></label>
      <button type="button" class="mini" id="mur-pipette" hidden>⌖ Prélever à l’écran</button>
      <button type="button" class="mini" id="mur-ciel">✦ Montrer dans le ciel</button>
    </div>
  </div>
  <p class="mur-compte" aria-live="polite"></p>
  <div class="mur" id="mur-grille">{"".join(etoile(p, R).replace('href="#', f'href="pages/{p["page"]}#') for p in P[:48])}</div>
  <p class="mur-plus"><button type="button" class="bouton" id="mur-plus">Afficher 48 étoiles de plus</button></p>
</section>
</main>"""
    ecrire(os.path.join(RACINE, "index.html"),
           page(f"Almageste · {nombre(n, 0)} étoiles", f"{nombre(n, 0)} icônes rangées comme un ciel : couleur, éclat, parenté.", R, B, corps, ' data-page="accueil"', classe="page-accueil"))


def choisir_heros(P):
    rem = lire_etoiles.Z["rem"].tolist()
    return next((k for k in rem if re.search(r"Saturn|Planet|Galaxy|Rocket", P[k]["fichier"])), rem[0])


def pagination(planche, li, lot, nb):
    """Premier, dernier, voisins et sauts de dix : jamais une liste de 160 liens."""
    vus = sorted({0, nb - 1, *range(max(0, lot - 2), min(nb, lot + 3)), max(0, lot - 10), min(nb - 1, lot + 10)})
    h, avant = "", -1
    for j in vus:
        if j > avant + 1:
            h += '<li aria-hidden="true">…</li>'
        h += f'<li><a class="mini" href="{nom_page(planche, li, j)}"{" aria-current=page" if j == lot else ""} aria-label="Galerie {j + 1}">{j + 1}</a></li>'
        avant = j
    return f"<ul>{h}</ul>"


def pages_galeries(P):
    R, B = "../", "../../"
    par = {}
    for p in P:
        par.setdefault(p["page"], []).append(p)
    noms = list(par)
    cpt = lire_etoiles.Z["comptes"].tolist()
    for i, (f, l) in enumerate(par.items()):
        a = l[0]
        pl, li, lot, x = a["planche"], a["lettre"], a["rang"] // PAR_PAGE, LETTRES[a["lettre"]]
        total = cpt[pl][li]
        nb = math.ceil(total / PAR_PAGE)
        cls = [p["cl"] for p in l if p["cl"] < 8]
        fam = CLASSES[max(set(cls), key=cls.count) if cls else 8][0]   # caméléon : la couleur la plus fréquente de la galerie
        alphabet = "".join(f'<li><a class="mini" href="{nom_page(pl, j, 0)}"{" aria-current=page" if j == li else ""}>{y}</a></li>' for j, y in enumerate(LETTRES) if cpt[pl][j])
        voisins = "".join(f'<a class="bouton" href="{noms[j]}">{t}</a>' if 0 <= j < len(noms) else "<span></span>" for j, t in ((i - 1, "← Galerie précédente"), (i + 1, "Galerie suivante →")))
        nom = f"Planches {x}" if pl else f"Constellation {x}"
        autre = (f'<a href="{nom_page(1 - pl, li, 0)}">{"les icônes seules" if pl else "les planches de six"} en {x}</a>') if cpt[1 - pl][li] else ""
        corps = f"""<main id="contenu" class="galerie">
{fil(R, (nom, None))}
<section class="tete panneau" aria-labelledby="titre-galerie">
  {titre_cinetique(nom, "h1", "titre-galerie")}
  <p class="intro">Galerie {lot + 1} sur {nb}, étoiles {nombre(a["num"], 0)} à {nombre(l[-1]["num"], 0)} : de « {E(a["nom"])} » à « {E(l[-1]["nom"])} ». {"Voir aussi " + autre + "." if autre else ""}</p>
  <nav class="lots" aria-label="Galeries de la lettre {x}">{pagination(pl, li, lot, nb)}</nav>
</section>
<div class="mur{" mur-planches" if pl else ""}">{"".join(etoile(p, R) for p in l)}</div>
<nav class="voisins" aria-label="Galeries voisines">{voisins}</nav>
<nav class="lots" aria-label="Autres lettres"><ul>{alphabet}</ul></nav>
</main>"""
        ecrire(os.path.join(PAGES, f), page(f"{nom}, galerie {lot + 1} · Almageste", f"Étoiles {a['num']} à {l[-1]['num']} du catalogue.", R, B, corps, f' data-page="galerie" data-famille="{fam}"', classe="page-galerie"))
    return noms


def page_carte(P, h):
    R, B = "../", "../../"
    Z = lire_etoiles.Z
    n, axes = nombre(len(P), 0), Z["axes"].tolist()
    corps = f"""<main id="contenu" class="page-carte-main">
{fil(R, ("La carte des parentés", None))}
<section class="carte-tete panneau tete" aria-labelledby="titre-carte">
  {titre_cinetique("La carte des parentés", "h1", "titre-carte")}
  <p class="intro">Les {n} icônes placées selon leur ressemblance : clarté, couleur, silhouette et contraste. De gauche à droite, des {axes[0][0]} aux {axes[0][1]} ; de bas en haut, des {axes[1][0]} aux {axes[1][1]}.
  Ces deux axes gardent {nombre(float(Z["var"]) * 100, 0)} % de l’information mesurée. Molette ou pincement pour plonger, glisser pour voyager, clic de près pour regarder.</p>
</section>
<div class="ciel-section">
  {scene_ciel(h, 3, R, True)}
</div>
<details class="carte-liste" id="carte-liste-boite">
  <summary>La carte au clavier : les plus brillantes de chaque région, de gauche à droite</summary>
  <div id="carte-liste"></div>
</details>
</main>"""
    ecrire(os.path.join(PAGES, "carte.html"), page("La carte des parentés · Almageste", "Les icônes rangées par ressemblance.", R, B, corps, ' data-page="carte"', classe="page-carte"))


def page_astrographe():
    R, B = "../", "../../"
    corps = f"""<main id="contenu" class="astrographe">
{fil(R, ("L’astrographe", None))}
<section class="panneau tete" aria-labelledby="titre-astro">
  {titre_cinetique("L’astrographe", "h1", "titre-astro")}
  <p class="intro">Donnez-lui une photo ou un mot : il les refait avec 4 096 icônes, chacune choisie pour sa couleur. Votre photo reste sur votre ordinateur, rien n’est envoyé.</p>
</section>
<section class="as-atelier" aria-label="Atelier">
  <div class="as-plaque" id="as-plaque"><canvas id="as-toile" width="960" height="640" role="img" aria-label="Mosaïque d’icônes"></canvas><p class="as-attente" id="as-attente">Chargement des icônes…</p></div>
  <div class="panneau as-reglages">
    <div class="actions"><label class="bouton bouton-plein as-fichier">Choisir une photo<input type="file" id="as-fichier" accept="image/*"></label>
      <button type="button" class="bouton" id="as-planete">Planète au hasard</button></div>
    <label class="champ as-large">Écrire un mot <input id="as-mot" type="text" maxlength="14" autocomplete="off" placeholder="ex. Orion"></label>
    <label class="champ as-large">Finesse <input id="as-finesse" type="range" min="24" max="160" step="4" value="96"> <output id="as-finesse-val">96 colonnes</output></label>
    <label class="champ as-large">Teinte de fond <input id="as-teinte" type="range" min="0" max="100" step="5" value="55"> <output id="as-teinte-val">55 %</output></label>
    <button type="button" class="interrupteur" role="switch" aria-checked="true" id="as-variete"><i aria-hidden="true"></i>Varier les icônes</button>
    <p class="as-bilan" id="as-bilan" aria-live="polite"></p>
    <div class="actions"><button type="button" class="bouton" id="as-png">⇩ Exporter le PNG</button></div>
    <p class="as-aide">Cliquez une case de la mosaïque pour regarder son icône.</p>
  </div>
</section>
</main>"""
    ecrire(os.path.join(PAGES, "astrographe.html"), page("L’astrographe · Almageste", "Refaire une photo ou un mot avec 4 096 icônes, et l’exporter en PNG.", R, B, corps, ' data-page="astrographe"', classe="page-astrographe",
                                                         scripts=f'<link rel="stylesheet" href="{R}_site/astrographe.css">\n<script src="{R}_site/astrographe.js" defer></script>\n'))


def piste(m, R, P, k):
    d = P[m["demo"]]
    pics = "".join("0123456789abcdefghijklmnopqrstuvwxyz"[min(35, round(x * 35))] for x in m["pics"])
    meta = f'<span class="duree">{mmss(m["duree"])}</span> · {nombre(m["poids"] / 1e6)} Mo' + (f" · {E(m['artiste'])}" if m["artiste"] else "")
    return f"""<article class="piste revele" id="{m['id']}" data-son="{m['id']}" style="--i:{k % 10};--c1:{m['c1']};--c2:{m['c2']}">
  <div class="disque" aria-hidden="true"><canvas width="160" height="160"></canvas></div>
  <div class="piste-corps">
    <h2 class="piste-titre">{E(m['nom'])}</h2>
    <p class="piste-meta">{meta}</p>
    <p class="piste-vitre">Étoile accordée (couleur la plus proche) : <a href="{d['page']}#{d['id']}" data-voir data-i="{d['k']}"><img src="{R}{quote(d['rel'])}" alt="" width="32" height="32" loading="lazy">{E(d['nom'])}</a></p>
    <div class="onde onde-cliquable" data-pics="{pics}" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Position dans « {E(m['nom'])} » : cliquez sur l’onde ou flèches ← →"></div>
    <div class="piste-commandes"><button type="button" class="son-jouer piste-jouer" aria-label="Écouter « {E(m['nom'])} »"><span aria-hidden="true">▶</span></button><span class="piste-temps">0:00 / {mmss(m["duree"])}</span></div>
    <audio preload="none" data-son="{m['id']}" src="{R}{quote(m['rel'])}"></audio>
  </div>
</article>"""


def page_ecoute(sons, P):
    R, B = "../", "../../"
    corps = f"""<main id="contenu" class="ecoute">
{fil(R, ("La salle d’écoute", None))}
<section class="ecoute-tete panneau tete" aria-labelledby="titre-ecoute">
  {titre_cinetique("La salle d’écoute", "h1", "titre-ecoute")}
  <p class="intro">{len(sons)} morceaux ({duree_fr(sum(m["duree"] for m in sons))}), du plus long au plus court. Chaque disque est un <strong>système solaire</strong> : seize planètes, une par bande de fréquence,
  aussi grosses que l’énergie mesurée dans le morceau. L’onde est calculée sur le vrai son ; un clic dessus vous place dans le morceau.</p>
  <p class="actions"><button type="button" class="bouton bouton-plein" id="btn-musique-page">♫ Écouter en naviguant (lecteur en fenêtre)</button></p>
</section>
<section class="pistes" aria-label="Morceaux">{"".join(piste(m, R, P, i) for i, m in enumerate(sons))}</section>
</main>"""
    ecrire(os.path.join(PAGES, "ecoute.html"), page("La salle d’écoute · Almageste", f"{len(sons)} morceaux avec onde et spectre réels.", R, B, corps, ' data-page="ecoute"', classe="page-ecoute"))


def lecteur(sons, P):
    R, B = "../", "../../"
    pl = [{"t": m["nom"], "s": "../" + quote(m["rel"]), "o": round(m["duree"], 2), "z": mmss(m["duree"]), "pics": [round(v, 2) for v in m["pics"][::2]],
           "g": [m["c1"], m["c2"]], "f": m["flocon"], "v": P[m["demo"]]["c"], "sp": m["id"], "pk": m["pack"]} for m in sons]
    corps = f"""<main class="lecteur platine" aria-label="Lecteur de musique">
  <h1 class="platine-titre">♫ Platine d’Almageste</h1>
  <div class="platine-scene" aria-hidden="true">
    <svg class="platine-onde" viewBox="-160 -160 320 320"><g id="onde-anneau"></g><circle class="platine-progres" r="152" pathLength="1000"></circle></svg>
    <div class="platine-disque"><canvas id="platine-figure" width="220" height="220" aria-hidden="true"></canvas></div>
  </div>
  <p id="titre-piste" class="titre-piste" aria-live="polite">—</p>
  <div class="temps"><span id="temps-ecoule">0:00</span><input id="progression" type="range" min="0" max="1000" value="0" aria-label="Position dans le morceau"><span id="temps-total">0:00</span></div>
  <div class="commandes">
    <button type="button" id="btn-alea" aria-pressed="false" aria-label="Aléatoire">⤮</button>
    <button type="button" id="btn-prec" aria-label="Précédent">⏮&#xFE0E;</button>
    <button type="button" id="btn-lecture" class="btn-lecture" aria-label="Lecture">▶</button>
    <button type="button" id="btn-suiv" aria-label="Suivant">⏭&#xFE0E;</button>
    <button type="button" id="btn-repet" aria-pressed="false" aria-label="Répéter la liste">↻</button>
  </div>
  <label class="volume">Volume <input id="volume" type="range" min="0" max="1" step="0.01" value="1"><span id="volume-val">100 %</span></label>
  <p id="vide" class="vide" hidden>Aucune musique dans ce dossier.</p>
  <ol id="liste" class="liste-pistes"></ol>
  <audio id="audio" preload="metadata"></audio>
</main>
<script>window.PLAYLIST = {json.dumps(pl, ensure_ascii=False)};</script>
<script src="lecteur.js" defer></script>
<script src="platine.js" defer></script>"""
    ecrire(os.path.join(SITE, "musique.html"), page("♫ Platine d’Almageste", "Lecteur de musique en fenêtre.", R, B, corps, lecteur=True, classe="page-lecteur"))

# ------------------------------------------------------------------------------------------------ données JS
POLICES = [["Calligraphie", "'Segoe Script','Brush Script MT',cursive"], ["Segoe UI", "'Segoe UI',system-ui,sans-serif"], ["Georgia", "Georgia,'Times New Roman',serif"],
           ["Palatino", "'Palatino Linotype','Book Antiqua',Palatino,serif"], ["Cambria", "Cambria,Georgia,serif"], ["Trebuchet", "'Trebuchet MS',sans-serif"],
           ["Verdana", "Verdana,Geneva,sans-serif"], ["Garamond", "Garamond,'EB Garamond',Georgia,serif"], ["Consolas", "Consolas,'Courier New',monospace"]]


AMBIANCE_JS = r"""(function () {
  "use strict";
  var H = document.documentElement, A = window.AMBIANCES;
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var NOMS = ["--fond", "--fond-carte", "--texte", "--accent1", "--accent2", "--bordure"];
  var auto = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  /* Applique une ambiance : 6 couleurs de thème + 2 couleurs de la graine (moteur de lumière, titres) sur <html>. */
  window.appliquerAmbiance = function (slug, mode) {
    if (!A.l[slug]) slug = A.defaut;
    var a = A.l[slug], choisi = mode === "jour" || mode === "nuit" || mode === "auto" ? mode : "auto";
    var reel = choisi === "auto" ? (auto && auto.matches ? "nuit" : "jour") : choisi;
    var v = reel === "jour" ? a.j : a.s, g = a.g;
    for (var i = 0; i < 6; i++) H.style.setProperty(NOMS[i], v[i]);
    H.style.setProperty("--g1", g[0]); H.style.setProperty("--g2", g[1]); H.style.setProperty("--g3", v[3]);
    H.style.setProperty("--ambiance", "linear-gradient(135deg," + g[0] + "," + g[1] + ")");
    H.setAttribute("data-ambiance", slug); H.setAttribute("data-mode", reel); H.setAttribute("data-mode-choisi", choisi);
  };
  window.ambianceVoulue = function () {
    var mode = lire("mode");
    if (mode !== "jour" && mode !== "nuit" && mode !== "auto") mode = "auto"; // première visite : le réglage du système
    var slug = lire("ambiance") || A.defaut, fam = H.getAttribute("data-famille");
    if (fam && A.familles[fam] && lire("cameleon") === "1") slug = A.familles[fam];
    return [slug, mode];
  };
  var v = window.ambianceVoulue();
  window.appliquerAmbiance(v[0], v[1]);
  if (auto && auto.addEventListener) auto.addEventListener("change", function () { var w = [H.getAttribute("data-ambiance"), H.getAttribute("data-mode-choisi")]; if (w[1] === "auto") { window.appliquerAmbiance(w[0], w[1]); document.dispatchEvent(new CustomEvent("ambiance")); } });
  var p = lire("police"), P = window.POLICES, k = 0;
  for (var j = 0; j < P.length; j++) if (P[j][0] === p) k = j;
  H.style.setProperty("--police", P[k][1]);
})();
"""


def donnees(P, sons, grs, pals, ambs, nb_pages):
    l = {k: {"n": v["n"], "g": v["g"], "p": 1, "j": v["a"]["jour"], "s": v["a"]["nuit"]} for k, v in pals.items()}
    l.update({g["id"]: {"n": nom_graine(g), "g": [g["vif"], g["autre"]], "i": g["k"], "j": ambs[g["id"]]["jour"], "s": ambs[g["id"]]["nuit"]} for g in grs})
    amb = {"defaut": PALETTE, "ordre": list(pals) + [g["id"] for g in grs], "l": l, "familles": graines_familles(P, grs)}
    gabarit = f"""/* Généré par generer.py — les 10 palettes du prompt (défaut : {PALETTE}) + {len(grs)} graines tirées des couleurs des icônes, × jour/nuit (contraste vérifié), et polices.
   SYNCHRONE : anti-flash. */
window.AMBIANCES = {json.dumps(amb, ensure_ascii=False, separators=(",", ":"))};
window.POLICES = {json.dumps(POLICES, ensure_ascii=False)};
"""
    ecrire(os.path.join(SITE, "ambiances.js"), gabarit + AMBIANCE_JS)
    info = {"id": ID, "titre": "Almageste", "icones": len(P), "galeries": nb_pages, "musiques": len(sons)}
    musiques = [{"id": m["id"], "nom": m["nom"], "d": round(m["duree"], 2), "g": [m["c1"], m["c2"]], "f": m["flocon"], "v": P[m["demo"]]["c"], "pk": m["pack"], "rel": m["rel"]} for m in sons]
    js = f"""/* Généré par generer.py — données légères, chargées partout. Les 66 764 icônes sont dans ciel/noms.js et ciel/mesures.js, chargés au repos.
   COMPTES[planche][lettre] = nombre d'images : il suffit à retrouver le dossier et la galerie de chaque numéro. */
window.COMPTES = {json.dumps(lire_etoiles.Z["comptes"].tolist(), separators=(",", ":"))};
window.FAMILLES = {json.dumps([list(f) for f in CLASSES], ensure_ascii=False)};
window.REMARQUABLES = {json.dumps(lire_etoiles.Z["rem"].tolist(), separators=(",", ":"))};
window.MUSIQUES = {json.dumps(musiques, ensure_ascii=False, separators=(",", ":"))};
window.MODULES = {json.dumps(MODULES)};
window.SITE_INFO = {json.dumps(info, ensure_ascii=False)};
"""
    ecrire(os.path.join(SITE, "donnees.js"), js)
    return len(js.encode("utf-8"))


# ------------------------------------------------------------------------------------------------ contrôle du contraste
def controle(ambs):
    echecs, lignes = [], []
    seuils = {"texte": 7.0, "accent1": 4.5, "accent2": 3.0, "bordure": 3.0, "fond/accent1": 4.5}
    for gid, a in ambs.items():
        for mode in ("jour", "nuit"):
            m = a[mode + "_min"]
            for k, s in seuils.items():
                if m[k] < s:
                    echecs.append(f"{gid}/{mode} {k} {m[k]:.2f} < {s}")
            lignes.append((gid, mode, m))
    voile = lambda t: hexa(mix((255, 255, 255), hx(NUIT), t))   # nuit semi-opaque posée sur le blanc le plus fort
    fixes = [("Accueil pastels / encre #1f1020", ["#fbc2eb", "#a6c1ee", "#d4fc79", "#ffecd2", "#89f7fe", "#e0c3fc", "#ffd56b"], "#1f1020", 4.5),
             ("Musique miel / brun #2a1410", ["#f6c3cf", "#f3d9a0", "#e0965a"], "#2a1410", 4.5),
             (f"Toast, allumage, ruban : lait {BLANC} sur espace {NUIT}", [NUIT], BLANC, 4.5),
             (f"Curseur : étiquette {NUIT} sur lait {BLANC}", [BLANC], NUIT, 4.5),
             (f"Étiquette du ciel, du spectacle : {BLANC} sur espace 88 % au-dessus du blanc", [voile(0.88)], BLANC, 4.5)]
    fixes += [(f"Classe {f[0]} ({f[1]}) {f[2]} : encre {NUIT} dessus, et sur la nuit", [NUIT], f[2], 4.5) for f in CLASSES]
    for nom, fonds, txt, s in fixes:
        r = min(ratio(hx(txt), hx(f)) for f in fonds)
        lignes.append((nom, "fixe", {"ratio": r}))
        if r < s:
            echecs.append(f"{nom} {r:.2f} < {s}")
    d = ambs[PALETTE]
    for mode in ("jour", "nuit"):   # §6 : jamais bleu par défaut
        for k, i in (("fond", 0), ("accent1", 3)):
            _, a, b = oklab(hx(d[mode][i]))
            h = math.degrees(math.atan2(b, a)) % 360
            if math.hypot(a, b) > 0.02 and 200 <= h <= 265:
                echecs.append(f"palette par défaut {mode} {k} : teinte bleue {h:.0f}°")
    for k in seuils:
        p = min((l for l in lignes if l[1] != "fixe"), key=lambda l: l[2][k])
        print(f"  {k:<13} pire {p[2][k]:5.2f}:1  ({p[0]} / {p[1]})")
    for l in lignes:
        if l[1] == "fixe":
            print(f"  {l[0]:<86} {l[2]['ratio']:5.2f}:1")
    return echecs


# ------------------------------------------------------------------------------------------------ inscription
CURSEUR = {
    "forme": "noyau de comète dans une chevelure lumineuse de 28 px, coiffé des six aigrettes d'un télescope spatial",
    "centre": "étoile laiteuse de 5 px cernée de nuit #07051a, au croisement des aigrettes, posée sur le point visé exact",
    "couleur": "la chevelure et les deux queues prennent les trois couleurs réelles de l'icône survolée",
    "trainee": "deux queues de comète : l'une droite, poussée à l'opposé de la cible cliquable la plus proche (son soleil), l'autre courbée le long du chemin (canvas, 140 grains au plus)",
    "survol": "une orbite elliptique s'ouvre autour de l'étoile et une planète la parcourt + étiquette « ✦ Regarder · nom · classe · magnitude »",
    "clic": "supernova : anneau de choc et 8 à 14 rayons + onde gravitationnelle dans le shader",
}


def inscrire(P, sons, titre):
    man = {"id": ID, "titre": titre, "date": AUJOURDHUI, "palette": PALETTE, "medias": len(P) + len(sons),
           "types": ["images", "icônes", "curseurs", "planches", "audio", "musique"], "apercu": "_site/apercu.jpg", "curseur": CURSEUR}
    ecrire(os.path.join(SITE, "site.json"), json.dumps(man, ensure_ascii=False, indent=1))
    reg = os.path.join(BIBLIO, "curseurs.json")
    if os.path.isfile(reg):
        r = json.load(open(reg, encoding="utf-8"))
        mini = len(CURSEUR)
        for c in r["curseurs"]:
            if c["site"] != ID:
                diff = [k for k in CURSEUR if c.get(k) != CURSEUR[k]]
                assert len(diff) >= 3, f"curseur trop proche de {c['site']}"
                mini = min(mini, len(diff))
        r["curseurs"] = [c for c in r["curseurs"] if c["site"] != ID] + [dict(site=ID, date=AUJOURDHUI, univers="Almageste : catalogue du ciel (2077), 66 764 icônes devenues des étoiles", reference="_site/univers.md du site", **CURSEUR)]
        ecrire(reg, json.dumps(r, ensure_ascii=False, indent=2))
        print(f"Curseur inscrit dans curseurs.json ({len(r['curseurs'])} curseurs, au moins {mini} champs sur 6 différents de chaque autre).")


def apercu():
    chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    if not os.path.exists(chrome):
        return print("Chrome introuvable : apercu.jpg non produit")
    png = os.path.join(SITE, "apercu.png")
    url = "file:///" + os.path.join(RACINE, "index.html").replace("\\", "/")
    subprocess.run([chrome, "--headless=new", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--hide-scrollbars", "--window-size=1280,800",
                    "--virtual-time-budget=8000", "--host-resolver-rules=MAP * ~NOTFOUND", "--force-prefers-reduced-motion", f"--screenshot={png}", url],
                   capture_output=True, timeout=120)  # mouvement réduit : état final, sans entrée animée
    if os.path.exists(png):
        from PIL import Image
        im = Image.open(png).convert("RGB")
        im.thumbnail((640, 640))
        im.save(os.path.join(SITE, "apercu.jpg"), quality=86)
        os.remove(png)
        print("Aperçu : _site/apercu.jpg")

# ------------------------------------------------------------------------------------------------ principal
def main():
    P = lire_etoiles()
    Z = lire_etoiles.Z
    sons = lire_sons(P, Z["rem"].tolist())
    n = len(P)
    nb_pages = int(np.ceil(Z["comptes"] / PAR_PAGE).sum())
    grs = graines(P)
    # toutes les couleurs que la lumière ou le verre peuvent poser derrière un texte
    T = np.unique(np.array([hx(c) for c in {c for p in P for c in p["c"]}] + [hx(m[k]) for m in sons for k in ("c1", "c2")] + [hx(f[2]) for f in CLASSES], dtype=float), axis=0)
    ambs = {g["id"]: ambiance([hx(g["vif"]), hx(g["autre"])], T) for g in grs}
    pals = palettes(T)
    nb_paquets, poids_sp = paquets(sons)
    print(f"Profil : {n} images ({int(Z['doublons'])} copies exactes d'une autre) ; {len(sons)} morceaux ({duree_fr(sum(m['duree'] for m in sons))})")
    print(f"Spectres : {nb_paquets} paquets, {poids_sp / 1e6:.1f} Mo ; donnees.js : {donnees(P, sons, grs, pals, ambs, nb_pages) / 1e3:.0f} ko")
    page_accueil(P, sons, nb_pages)
    galeries = pages_galeries(P)
    assert len(galeries) == nb_pages
    page_carte(P, P[choisir_heros(P)])
    page_ecoute(sons, P)
    page_astrographe()
    lecteur(sons, P)
    attendues = set(galeries) | {"carte.html", "ecoute.html", "astrographe.html"}
    for f in os.listdir(PAGES):   # une page d'une génération précédente devenue inutile
        if f.endswith(".html") and f not in attendues:
            os.remove(os.path.join(PAGES, f))
    print(f"Pages : index.html · pages/ ({len(galeries)} galeries + carte + astrographe + écoute) · _site/musique.html")
    print("Modules : " + ", ".join(k for k, v in MODULES.items() if v))
    print("Écartés : " + ", ".join(k for k, v in MODULES.items() if not v))
    print(f"Palette choisie : {PALETTE} ; thèmes : 10 palettes + {len(grs)} graines × jour/nuit")
    for g in grs:
        print(f"  graine {nom_graine(g):<48} {g['vif']} {g['autre']}")
    for v in pals.values():
        print(f"  {v['n']:<26} jour {' '.join(v['a']['jour'])} | nuit {' '.join(v['a']['nuit'])}")
    print(f"Contraste (pire cas lumière {AURORE:.0%} / verre {VERRE:.0%} sur les {len(T)} couleurs distinctes de la collection) :")
    echecs = controle({**ambs, **{k: v["a"] for k, v in pals.items()}})
    if echecs:
        print("ÉCHECS :\n  " + "\n  ".join(echecs))
        sys.exit(1)
    print("Contraste : 0 échec")
    if "--sans-inscription" not in sys.argv:
        inscrire(P, sons, f"Almageste — {nombre(n, 0)} étoiles")
        apercu()
        a = os.path.join(BIBLIO, "actualiser_sites.py")
        if os.path.isfile(a):
            subprocess.run([sys.executable, a])


if __name__ == "__main__":
    main()
