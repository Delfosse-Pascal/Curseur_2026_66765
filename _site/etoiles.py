# -*- coding: utf-8 -*-
"""L'index du ciel, tiré de cache/icones.json : ordre, titres, classe spectrale, magnitude, carte des parentés, atlas de l'astrographe.

    python _site/etoiles.py    → cache/etoiles.npz, ciel/noms.js, ciel/mesures.js, ciel/atlas.js

Les deux premiers paquets décrivent les 66 764 images ; chaque page les charge au repos par <script> (pas de fetch en file://).
"""
import base64, io, json, math, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

SITE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(SITE)
CACHE = os.path.join(SITE, "cache")
DOSSIERS = ("64587_Curseur", "2177_Curseur_Par_6")     # icônes seules, puis planches de six
LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
NUIT = (7, 5, 26)
ATLAS_COTE, ATLAS_CASE = 64, 32                        # 4 096 icônes de 32 px, dans une image de 2 048 px

# Classes spectrales : une lettre, un nom, une couleur de repère lisible sur la nuit. Les étoiles vertes n'existent pas dans le vrai ciel.
CLASSES = [("M", "rouges", "#ff7a72"), ("K", "orange", "#ffa04d"), ("G", "jaunes", "#ffdf5c"), ("V", "vertes", "#7fe08a"), ("C", "turquoise", "#5fe0d0"),
           ("B", "bleues", "#8fc0ff"), ("P", "violettes", "#c3a2ff"), ("R", "roses", "#ff9be6"), ("A", "blanches et grises", "#eae4f5"), ("N", "noires", "#a99fc4")]

BRUIT = {"icon", "icons", "iconiconscom", "iconset", "thumb"}


def titre(fichier):
    """Titre tiré du nom de fichier (même règle que titre() dans site.js) : mots-bruit retirés, code final = variante."""
    t = os.path.splitext(fichier)[0].split("_")
    var = t.pop() if len(t) > 1 and (re.fullmatch(r"[A-Z]|V[a-f]{1,5}[a-z]?", t[-1]) or t[:2] == ["Sans", "Nom"] and len(t) > 2) else ""
    m = [x for x in t if x and x.lower() not in BRUIT] or t
    return " ".join(m) + (f" ({var})" if var else "")


assert titre("Folder_Open_Iconiconscom_B.png") == "Folder Open (B)" and titre("Icon_A.png") == "Icon (A)" and titre("Sans_Nom_Sg.png") == "Sans Nom (Sg)"
assert titre("User_Cog_Vbbf.png") == "User Cog (Vbbf)" and titre("Aac.png") == "Aac"


def lin(v):
    v = np.asarray(v, float) / 255
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def oklab(rgb):
    r, g, b = np.moveaxis(lin(rgb), -1, 0)
    l, m, s = (np.cbrt(x) for x in (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b))
    return np.stack([0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s], -1)


def rgbs(liste):
    return np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in liste], float)


def classe(lab):
    """Classe spectrale d'une couleur OKLab : gris → A ou N selon la clarté, sinon secteur de teinte."""
    L, C, h = lab[:, 0], np.hypot(lab[:, 1], lab[:, 2]), np.degrees(np.arctan2(lab[:, 2], lab[:, 1])) % 360
    k = np.select([h < 15, h < 45, h < 82, h < 118, h < 162, h < 215, h < 282, h < 322, h < 350], [7, 0, 1, 2, 3, 4, 5, 6, 7], 7)
    return np.where(C < 0.045, np.where(L < 0.5, 9, 8), k).astype(np.uint8)


def etaler(v):
    """Rang (0,6) et tangente hyperbolique (0,4) : la carte garde ses grappes sans s'écraser au centre."""
    rang = np.empty(len(v)); rang[np.argsort(v, kind="stable")] = np.linspace(-1, 1, len(v))
    return 0.6 * rang + 0.4 * np.tanh(v / (1.5 * v.std()))


def carte(I, lab, vif):
    """ACP de l'empreinte → deux axes ; les cousines se cherchent dans la page (balayage de l'index)."""
    f = lambda c: np.array([i[c] for i in I], float)
    sig = np.frombuffer(bytes.fromhex("".join(i["sig"] for i in I)), np.uint8).reshape(len(I), 64, 2)
    forme = (sig[:, :, 0] >> 4) / 15.0                 # croquis 8 × 8 de la couverture
    forme -= forme.mean(0)
    _, _, V = np.linalg.svd(forme[::8], full_matrices=False)
    mesures = {"L": f("L"), "C": f("C"), "cov": f("cov"), "ent": f("ent"), "Ls": f("Ls"), "etal": f("etal"), "ratio": np.log(f("w") / f("ht"))}
    z = lambda v: (v - v.mean(0)) / (v.std(0) + 1e-9)
    X = np.column_stack([z(mesures["L"]) * 1.3, z(mesures["C"]) * 1.2, z(mesures["cov"]), z(mesures["ent"]) * .7, z(mesures["Ls"]) * .7, z(mesures["etal"]) * .5,
                         z(lab[:, 1:]) * .9, z(vif[:, 1:]) * .9, z(forme @ V[:6].T) * .6])
    _, sv, W = np.linalg.svd(X - X.mean(0), full_matrices=False)
    Q, var = (X - X.mean(0)) @ W[:2].T, sv ** 2 / (sv ** 2).sum()
    traits = {("sombres", "claires"): mesures["L"], ("ternes", "vives"): mesures["C"], ("légères", "pleines"): mesures["cov"], ("unies", "contrastées"): mesures["Ls"]}
    axes = []
    for a in (0, 1):
        r = {k: np.corrcoef(Q[:, a], v)[0, 1] for k, v in traits.items() if k not in axes and k[::-1] not in axes}
        k = max(r, key=lambda k: abs(r[k])); axes.append(k if r[k] > 0 else k[::-1])
    return np.column_stack([etaler(Q[:, 0]), etaler(Q[:, 1])]), float(var[:2].sum()), axes


def ecrire(nom, texte):
    p = os.path.join(SITE, "ciel", nom)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(texte)
    return len(texte) / 1e6


def atlas(R, comp, cov, seules):
    """4 096 icônes qui couvrent au mieux les couleurs visibles : une par case OKLab, les plus pleines d'abord."""
    lab = oklab(comp)
    for pas in np.linspace(0.012, 0.05, 39):           # le pas le plus fin qui laisse au plus 4 096 cases occupées
        cases = np.round(lab / pas).astype(int)
        ordre = np.lexsort((-cov, *cases.T))
        ordre = ordre[seules[ordre]]
        _, prem = np.unique(cases[ordre], axis=0, return_index=True)
        if len(prem) <= ATLAS_COTE ** 2:
            break
    choix = list(ordre[prem])
    pris = set(choix)
    choix += [k for k in np.argsort(-cov, kind="stable") if seules[k] and k not in pris][:ATLAS_COTE ** 2 - len(choix)]
    choix = sorted(int(k) for k in choix)

    def vignette(k):
        im = Image.open(os.path.join(RACINE, R[k])).convert("RGBA")
        im.thumbnail((ATLAS_CASE, ATLAS_CASE), Image.Resampling.LANCZOS)
        return im
    pl = Image.new("RGBA", (ATLAS_COTE * ATLAS_CASE,) * 2)
    with ThreadPoolExecutor(16) as ex:
        for n, im in enumerate(ex.map(vignette, choix)):
            pl.paste(im, (n % ATLAS_COTE * ATLAS_CASE + (ATLAS_CASE - im.width) // 2, n // ATLAS_COTE * ATLAS_CASE + (ATLAS_CASE - im.height) // 2))
    a = np.asarray(pl, float).reshape(ATLAS_COTE, ATLAS_CASE, ATLAS_COTE, ATLAS_CASE, 4)
    al = a[..., 3:] / 255
    moy = (a[..., :3] * al).sum((1, 3)) / np.maximum(1e-6, al.sum((1, 3)))          # couleur moyenne des pixels visibles, et leur part
    m = np.concatenate([moy, al.mean((1, 3)) * 255], -1).reshape(-1, 4).round().astype(np.uint8)
    b = io.BytesIO(); pl.save(b, "WEBP", quality=82, method=6)
    b64 = lambda x: base64.b64encode(x).decode("ascii")
    return ecrire("atlas.js", "/* Généré par etoiles.py — atlas de l'astrographe : 4 096 icônes de 32 px (data-URI : seule façon d'exporter un PNG en file://). k = numéros, m = couleur moyenne et part couverte. */\n"
                  f'window.ATLAS={{n:{ATLAS_COTE},c:{ATLAS_CASE},k:"{b64(np.array(choix, "<u4").tobytes())}",m:"{b64(m.tobytes())}",u:"data:image/webp;base64,{b64(b.getvalue())}"}};\n'), pas


def main():
    t0 = time.time()
    J = json.load(open(os.path.join(CACHE, "icones.json"), encoding="utf-8"))
    R = sorted(J, key=lambda r: (DOSSIERS.index(r.split("/")[0]), r.split("/")[1], r.split("/")[2].lower()))
    I, n = [J[r] for r in R], len(R)
    fichiers = [r.split("/")[2] for r in R]
    assert all(r.count("/") == 2 and r.split("/")[1] == "Curseurs_" + r.split("/")[1][-1] for r in R) and not any("\n" in f or '"' in f or "\\" in f for f in fichiers)
    doms = [([d[0] for d in i["dom"]] * 3)[:3] for i in I]
    C = np.stack([rgbs([d[j] for d in doms]) for j in range(3)], 1)                # n × 3 couleurs × RVB
    LAB = oklab(C)
    iv = np.hypot(LAB[..., 1], LAB[..., 2]).argmax(1)                              # la plus vive des trois
    vif = LAB[np.arange(n), iv]
    cov, L = np.array([i["cov"] for i in I]), np.array([i["L"] for i in I])
    flux = np.maximum(cov * L ** 2, 1e-4)
    mag = np.clip(-2.5 * np.log10(flux / flux.max()), 0, 9.9)                      # comme dans le ciel : plus le nombre est petit, plus l'étoile brille
    moy = np.array([[i["L"], i["a"], i["b"]] for i in I])
    xy, var, axes = carte(I, moy, vif)
    cl = classe(vif)
    seules = np.array([r.startswith(DOSSIERS[0]) for r in R])
    comptes = [[sum(1 for r in R if r.startswith(f"{d}/Curseurs_{x}/")) for x in LETTRES] for d in DOSSIERS]
    w, h = np.array([i["w"] for i in I]), np.array([i["ht"] for i in I])
    # pièces de choix pour le héros, le spectacle et l'étoile du jour : vives, détaillées, bien cadrées, réparties dans l'alphabet
    ent, chr_ = np.array([i["ent"] for i in I]), np.array([i["C"] for i in I])
    note = np.where(seules & (cov > .38) & (cov < .86) & (L > .45) & (h == 96) & (w == 96), ent + chr_ * 9, 0)
    rem = np.sort(np.argsort(-note)[:4000])[::10]
    np.savez(os.path.join(CACHE, "etoiles.npz"), R=np.array(R), C=C.astype(np.uint8), iv=iv, cl=cl, mag=mag, L=L, xy=xy, comptes=np.array(comptes), w=w, h=h, var=var, axes=np.array(axes),
             rem=rem, doublons=n - len({i["h"] for i in I}))
    # colonnes d'octets : c1 c2 c3 (9), x y (4, uint16), rang de la plus vive + classe (1), magnitude × 25 (1), clarté (1), largeur puis hauteur (4, uint16)
    q = np.round((xy + 1) / 2 * 65535).astype("<u2")
    col = np.concatenate([C.astype(np.uint8).reshape(-1), q.view(np.uint8).reshape(-1), (iv * 16 + cl).astype(np.uint8), np.round(mag * 25).astype(np.uint8),
                          np.round(L * 100).astype(np.uint8), w.astype("<u2").view(np.uint8), h.astype("<u2").view(np.uint8)])
    assert len(col) == n * 20
    a = ecrire("noms.js", "/* Généré par etoiles.py — les noms de fichiers, dans l'ordre du catalogue (un par ligne). */\nwindow.CIEL_NOMS=`" + "\n".join(fichiers).replace("`", "\\`").replace("$", "\\$") + "`;\n")
    b = ecrire("mesures.js", '/* Généré par etoiles.py — mesures de chaque image, en colonnes d\'octets (voir main()). */\nwindow.CIEL_MESURES="' + base64.b64encode(col.tobytes()).decode("ascii") + '";\n')
    alb = cov[:, None]
    c, pas = atlas(R, moy_rgb(moy) * alb + np.array(NUIT) * (1 - alb), cov, seules)
    print(f"{n} étoiles ; variance de la carte {var:.1%}, axes {axes} ; classes " + ", ".join(f"{CLASSES[k][0]} {int((cl == k).sum())}" for k in range(10)))
    print(f"magnitudes {mag.min():.1f} à {mag.max():.1f} (médiane {np.median(mag):.1f}) ; non ASCII {sum(1 for f in fichiers if not f.isascii())} ; noms.js {a:.1f} Mo, mesures.js {b:.1f} Mo, atlas.js {c:.1f} Mo (pas {pas:.3f}) ; {time.time() - t0:.0f} s")


def moy_rgb(lab):
    """OKLab → sRGB 0–255 (moyenne perçue de l'image)."""
    L, a, b = lab.T
    l, m, s = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    v = np.clip(np.stack([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s], -1), 0, 1)
    return 255 * np.where(v <= 0.0031308, 12.92 * v, 1.055 * v ** (1 / 2.4) - 0.055)


if __name__ == "__main__":
    main()
