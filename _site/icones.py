# -*- coding: utf-8 -*-
"""Mesures des images (jamais modifiées) : couleurs dominantes, empreinte, signature 8 × 8 du croquis.

    python _site/icones.py          → _site/cache/icones.json

Cache par taille + date : une image inchangée n'est jamais relue.
"""
import hashlib, json, os, sys, time
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(RACINE, '_site', 'cache')
EXT = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.bmp', '.avif'}
REF = ('menu', 'theme', 'thème', 'curseur voulu', 'pellicule', 'reference', 'ref_')


def lister():
    res = []
    for d, sous, fichiers in os.walk(RACINE):
        sous[:] = sorted(s for s in sous if not s.startswith(('.', '_')) and s != 'node_modules'
                         and not s.endswith('_files') and s.lower() not in ('references', '_references'))
        for f in sorted(fichiers):
            b = f.lower()
            if f.startswith('.') or os.path.splitext(b)[1] not in EXT:
                continue
            # règle §1 : un nom « menu… », « theme… » désigne une capture de référence ; une icône ou une planche (≤ 320 px) rangée
            # dans une série (Menu_Editconfig, Themes…) reste un média
            if b.startswith(REF) and max(Image.open(os.path.join(d, f)).size) > 320:
                continue
            res.append(os.path.relpath(os.path.join(d, f), RACINE).replace('\\', '/'))
    return res


def cle(rel):
    st = os.stat(os.path.join(RACINE, rel))
    return f'{st.st_size}:{int(st.st_mtime)}'


def lin(v):
    v = v / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def oklab(rgb):
    """rgb : tableau (..., 3) en 0–255 → OKLab (..., 3)."""
    r, g, b = lin(rgb[..., 0]), lin(rgb[..., 1]), lin(rgb[..., 2])
    l = np.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m = np.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s = np.cbrt(0.0883024619 * r + 0.2817195323 * g + 0.6299787005 * b)
    return np.stack([0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                     1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                     0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s], -1)


def hexa(c):
    return '#%02x%02x%02x' % tuple(int(max(0, min(255, round(float(x))))) for x in c)


def dominantes(px, n=3):
    """3 couleurs dominantes des pixels opaques (Pillow quantize), triées par part décroissante."""
    if len(px) < 4:
        return [('#808080', 1.0)]
    im = Image.fromarray(px.reshape(1, -1, 3).astype(np.uint8), 'RGB')
    q = im.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:18]
    comptes = sorted(q.getcolors(), reverse=True)
    res, labs, total = [], [], float(len(px))
    for nb, i in comptes:
        c = pal[i * 3:i * 3 + 3]
        lab = oklab(np.array(c, float))
        if all(np.linalg.norm(lab - l2) > 0.06 for l2 in labs):     # écarte les quasi-doublons
            res.append((hexa(c), round(nb / total, 3)))
            labs.append(lab)
        if len(res) == n:
            break
    return res


def analyse(rel):
    im = Image.open(os.path.join(RACINE, rel))
    w, h = im.size
    im = im.convert('RGBA')
    a = np.asarray(im, dtype=np.float32)
    alpha = a[..., 3] / 255.0
    rgb = a[..., :3]
    opaque = alpha > 0.5
    px = rgb[opaque]
    if len(px) < 4:                              # image sans pixels opaques : on prend tout
        px = rgb.reshape(-1, 3)
        opaque = np.ones_like(opaque)
    if len(px) > 6000:
        px = px[np.linspace(0, len(px) - 1, 6000).astype(int)]
    lab = oklab(px)
    L = lab[:, 0]
    C = np.hypot(lab[:, 1], lab[:, 2])
    hist = np.histogram(L, bins=16, range=(0, 1))[0].astype(float)
    p = hist / max(hist.sum(), 1)
    entropie = float(-(p[p > 0] * np.log2(p[p > 0])).sum())
    ys, xs = np.nonzero(opaque)
    cx, cy = (xs.mean() / w, ys.mean() / h) if len(xs) else (0.5, 0.5)
    etal = float(np.sqrt(((xs / w - cx) ** 2 + (ys / h - cy) ** 2).mean())) if len(xs) else 0.0
    # signature 8 × 8 : couverture (4 bits) + clarté (4 bits), puis a et b (4 bits chacun)
    petite = Image.fromarray(a.astype(np.uint8), 'RGBA').resize((8, 8), Image.Resampling.BOX)
    s = np.asarray(petite, dtype=np.float32)
    sa = s[..., 3] / 255.0
    pre = s[..., :3] * sa[..., None] + 128 * (1 - sa[..., None])     # posé sur un gris neutre
    sl = oklab(pre)
    q = lambda v, lo, hi: np.clip(np.round((v - lo) / (hi - lo) * 15), 0, 15).astype(np.uint8)
    o1 = (q(sa, 0, 1) << 4) | q(sl[..., 0], 0, 1)
    o2 = (q(sl[..., 1], -0.2, 0.2) << 4) | q(sl[..., 2], -0.2, 0.2)
    sig = bytes(np.stack([o1, o2], -1).reshape(-1).tolist()).hex()
    doms = dominantes(px)
    return {
        'w': w, 'ht': h,
        'dom': doms,
        'L': round(float(L.mean()), 4), 'Ls': round(float(L.std()), 4),
        'C': round(float(C.mean()), 4),
        'a': round(float(lab[:, 1].mean()), 4), 'b': round(float(lab[:, 2].mean()), 4),
        'ent': round(entropie, 3),
        'cov': round(float(alpha.mean()), 4),
        'cx': round(float(cx), 3), 'cy': round(float(cy), 3), 'etal': round(etal, 4),
        'sig': sig,
        'h': hashlib.md5(a.astype(np.uint8).tobytes()).hexdigest()[:12],
    }


def un(rel):
    try:
        return rel, analyse(rel), None
    except Exception as e:                       # une image illisible ne bloque pas les autres
        return rel, None, repr(e)


def main():
    t0 = time.time()
    fichiers = lister()
    p = os.path.join(CACHE, 'icones.json')
    cache = json.load(open(p, encoding='utf-8')) if os.path.isfile(p) else {}
    a_faire = [r for r in fichiers if cache.get(r, {}).get('cle') != cle(r)]
    print(f'Images : {len(fichiers)}, {len(a_faire)} à analyser', flush=True)
    erreurs = []
    with ProcessPoolExecutor(min(24, os.cpu_count() or 4)) as ex:
        for i, (r, res, err) in enumerate(ex.map(un, a_faire, chunksize=64), 1):
            if res:
                res['cle'] = cle(r)
                cache[r] = res
            else:
                erreurs.append((r, err))
            if i % 2000 == 0:
                print(f'  {i}/{len(a_faire)} ({time.time() - t0:.0f} s)', flush=True)
    cache = {r: cache[r] for r in fichiers if r in cache}
    os.makedirs(CACHE, exist_ok=True)
    with open(p + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(cache, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(p + '.tmp', p)
    print(f'Images : terminé en {time.time() - t0:.0f} s, {len(cache)} mesurées, {len(erreurs)} erreur(s)', flush=True)
    for r, e in erreurs[:20]:
        print('  ERREUR', r, e)


if __name__ == '__main__':
    os.environ.setdefault('PYTHONIOENCODING', 'utf-8')
    main()
