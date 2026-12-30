# Paints the close-up surfaces of explore mode by code: python tools/wz_textures.py [out dir of previews] [only these names...]
# Writes src/assets/w_<name>.webp (colour, evened out so its average is the same grey) and src/assets/v_<name>.webp (R,G = slope of the bumps, B = roughness).
# Every noise is made on a ring in both directions, so every picture repeats without a seam. Needs numpy, scipy, opencv, pillow. No outside pictures are used.
import os, sys
import numpy as np, cv2
from scipy.ndimage import gaussian_filter as gf
from scipy.spatial import cKDTree
from PIL import Image

S = 1024          # painted at this size
OUT = 512         # saved at this size
HERE = os.path.dirname(os.path.abspath(__file__))
DST = os.path.join(HERE, '..', 'src', 'assets')
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
G = lambda a, s: gf(a, s, mode='wrap')
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t
col = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32) ** 2.2
on3 = lambda a: np.asarray(a)[..., None]


def spec(seed, lo, hi, beta=1.0, ax=1.0, ay=1.0):
    """noise with waves between lo and hi per picture; with ay=.1 the shapes are ten times longer in y, with ax=.1 in x. mean 0, deviation 1"""
    r = np.random.default_rng(seed)
    f = np.fft.rfft2(r.standard_normal((S, S)))
    ky = np.fft.fftfreq(S, 1 / S)[:, None] / ay
    kx = np.fft.rfftfreq(S, 1 / S)[None] / ax
    k = np.sqrt(kx * kx + ky * ky)
    k[0, 0] = 1
    w = k ** -(beta + 1) * (1 / (1 + (lo / k) ** 6)) * (1 / (1 + (k / hi) ** 6))
    w[0, 0] = 0
    a = np.fft.irfft2(f * w, s=(S, S)).astype(np.float32)
    return (a - a.mean()) / a.std()


def u01(a):
    """spread evenly between 0 and 1"""
    i = np.argsort(a, axis=None)
    o = np.empty(S * S, np.float32)
    o[i] = np.linspace(0, 1, S * S, dtype=np.float32)
    return o.reshape(S, S)


def pts(n, seed, jit=None):
    r = np.random.default_rng(seed)
    if jit is None:
        return r.random((n, 2))
    m = int(round(n ** .5))
    g = np.stack(np.meshgrid(np.arange(m), np.arange(m)), -1).reshape(-1, 2) + .5
    return ((g + (r.random((m * m, 2)) - .5) * jit) / m) % 1


def voro(P, x=None, y=None, k=4):
    """cells: number of the cell, distance to its middle, distance to its border"""
    x = xx if x is None else x
    y = yy if y is None else y
    q = np.stack([x % 1, y % 1], -1).reshape(-1, 2).astype(np.float64) % 1.0
    d, i = cKDTree(P, boxsize=1.0).query(q, k=k, workers=-1)
    a = P[i[:, 0]] - q
    a -= np.round(a)
    e = np.full(len(q), 9.)
    for j in range(1, k):
        b = P[i[:, j]] - q
        b -= np.round(b)
        n = b - a
        L = np.linalg.norm(n, axis=1) + 1e-9
        e = np.minimum(e, ((a + b) * .5 * n).sum(1) / L)
    return i[:, 0].reshape(S, S), d[:, 0].reshape(S, S).astype(np.float32), e.reshape(S, S).astype(np.float32)


def rnd(n, seed):
    return np.random.default_rng(seed).random(n).astype(np.float32)


def wrapdraw(img, f, x, y, R):
    """draw something round x,y (pixels) and again on the other side when it hangs over a border"""
    for dx in (-S, 0, S):
        for dy in (-S, 0, S):
            if -R < x + dx < S + R and -R < y + dy < S + R:
                f(img, x + dx, y + dy)


def stones(n, r0, r1, seed, squash=.75, base=None):
    """round pebbles lying over each other: height, number of the pebble (or -1)"""
    r = np.random.default_rng(seed)
    H = np.zeros((S, S), np.float32) if base is None else base.copy()
    I = np.full((S, S), -1, np.int32)
    for m in range(n):
        R = (r0 + (r1 - r0) * r.random() ** 2.2) * S
        x, y, a = r.random() * S, r.random() * S, r.random() * np.pi
        sq = squash + (1 - squash) * r.random()
        q = int(R) + 2
        ix, iy = int(x), int(y)
        gy, gx = np.mgrid[-q:q + 1, -q:q + 1].astype(np.float32)
        ca, sa = np.cos(a), np.sin(a)
        u, v = (gx * ca + gy * sa) / R, (-gx * sa + gy * ca) / (R * sq)
        an = np.arctan2(v, u)
        k = 1 + .09 * np.sin(an * 3 + r.random() * 6) + .06 * np.sin(an * 5 + r.random() * 6)
        d = (u * u + v * v) / (k * k)
        yi, xi = (iy + gy.astype(int)) % S, (ix + gx.astype(int)) % S
        h0 = H[iy % S, ix % S]
        h = h0 * .55 + np.sqrt(np.clip(1 - d, 0, 1)) ** .7 * R / S * 1.1
        w = (d < 1) & (h > H[yi, xi])
        H[yi[w], xi[w]] = h[w]
        I[yi[w], xi[w]] = m
    return H, I


def cracks(n, seed, warp=.02, w=.004):
    P = pts(n, seed, .95)
    a, b = spec(seed + 1, 3, 60, .8) * warp, spec(seed + 2, 3, 60, .8) * warp
    _, _, e = voro(P, xx + a, yy + b)
    v = u01(spec(seed + 3, 2, 12, 1))
    return (1 - st(0, w, e + (1 - v) * w * 1.1)), e


def shade(c, h, s=6, k=1.0):
    """hollows are dirtier and darker, high places a little lighter"""
    d = h - G(h, s)
    d = d / (d.std() + 1e-9)
    return c * on3(np.clip(1 + k * .16 * np.clip(d, -2.5, 1.6), .3, 1.6))


T = {}


def tex(size, bump):
    def f(fn):
        T[fn.__name__[2:]] = (fn, size, bump)
        return fn
    return f


@tex(2.4, 1.0)
def t_earth():
    a = spec(1, 2, 200, 1.25)
    f = spec(2, 30, 500, .5)
    crk, e = cracks(110, 3, .018, .006)
    zone = st(.42, .7, u01(spec(8, 1.5, 9, 1.2)))
    crk = crk * zone
    base = a * .006 + f * .0011 - crk * .010
    H, I = stones(1500, .0022, .0105, 5)
    peb = (I >= 0) & (u01(spec(9, 2, 18, 1)) + rnd(1500, 4)[I] * .5 > .72)
    h = base + np.where(peb, H * .75, 0)
    t = u01(a * .7 + spec(4, 4, 90, 1) * .5)
    c = mix(col('#7a5f43'), col('#ab9272'), on3(t))
    c = mix(c, col('#c4b193'), on3(st(.6, .95, u01(spec(7, 3, 40, 1))) * .5))
    c = c * on3(1 + .10 * f) * on3(1 - .62 * crk)
    s = rnd(1500, 6)[I]
    sc = mix(col('#8d8373'), col('#cfc3ac'), on3(s))
    c = np.where(on3(peb), sc * on3(.9 + .1 * f), c)
    # bits of straw
    r = np.random.default_rng(12)
    m = np.zeros((S, S), np.float32)
    for _ in range(260):
        L, A = 8 + r.random() * 26, r.random() * 6.28
        wrapdraw(m, lambda im, x, y: cv2.line(im, (int(x), int(y)), (int(x + np.cos(A) * L), int(y + np.sin(A) * L)), .5 + r.random() * .5, 2, cv2.LINE_AA), r.random() * S, r.random() * S, 40)
    c = mix(c, col('#cdb887'), on3(m * .8))
    h = h + m * .002
    return shade(c, h, 5), h, .93 - .06 * peb


@tex(1.8, 1.0)
def t_gravel():
    b = spec(21, 3, 120, 1.2) * .004
    H0, I0 = stones(5200, .004, .012, 22, .7)
    H1, I1 = stones(1500, .010, .030, 23, .68, H0 * .8 + b)
    I = np.where(I1 >= 0, I1 + 5200, I0)
    h = H1
    r1, r2 = rnd(6701, 24), rnd(6701, 25)
    c = mix(col('#8b8378'), col('#c9bfae'), on3(r1[I]))
    c = mix(c, col('#8a6a4d'), on3((r2[I] > .82) * .65))
    c = mix(c, col('#5f5d5c'), on3((r2[I] < .14) * .7))
    f = spec(26, 40, 500, .4)
    c = c * on3(1 + .07 * f + .05 * spec(27, 8, 80, .6))
    c = np.where(on3(I < 0), col('#6f5b45') * on3(1 + .12 * f), c)
    # dust between the stones
    lo = st(.25, -.9, (h - G(h, 14)) / h.std())
    c = mix(c, col('#8a755a'), on3(lo * .75))
    return shade(c, h, 7, 1.5), h, .86 + .08 * lo


@tex(2.0, 1.0)
def t_straw():
    base = spec(31, 2, 160, 1.2) * .004
    c = mix(col('#6d5a3c'), col('#94805a'), on3(u01(spec(32, 8, 300, .6)))) * on3(1 + .1 * spec(33, 40, 400, .4))
    h = base.copy()
    r = np.random.default_rng(34)
    C = [col(k) for k in ('#b7a263', '#c9b77c', '#a08f52', '#8c8a4a', '#7d8244', '#d6c791', '#8a7440')]
    dens = u01(spec(35, 4, 40, .9))
    for lay in range(7):
        m = np.full((S, S), -1, np.int32)
        hh = np.zeros((S, S), np.float32)
        n = 2100
        cc = np.zeros((n, 3), np.float32)
        for i in range(n):
            x, y = r.random() * S, r.random() * S
            if dens[int(y), int(x)] < .02 + .42 * r.random() ** 2:
                continue
            A = r.normal(1.2, 1.1)
            L = 24 + r.random() * 66
            bd = r.normal(0, .5)
            q = np.linspace(0, 1, 6)
            px = np.cumsum(np.cos(A + bd * q)) * L / 6
            py = np.cumsum(np.sin(A + bd * q)) * L / 6
            cc[i] = C[int(r.random() ** 1.2 * 6.99)] * (.75 + r.random() * .5)
            z = .004 + lay * .0016 + r.random() * .002
            th = 1 + int(r.random() * 2.4)

            def dr(im, X, Y, i=i, z=z, th=th, px=px, py=py):
                P = np.stack([px + X, py + Y], -1).astype(np.int32).reshape(-1, 1, 2)
                cv2.polylines(m, [P], False, i, th)
                cv2.polylines(hh, [P], False, z, th)
            wrapdraw(None, dr, x, y, 100)
        k = m >= 0
        c = np.where(on3(k), cc[m] * on3(.55 + .07 * lay), c)
        h = np.where(k, base + hh, h)
    return shade(c, G(h, .7), 5, 1.4), G(h, .8), np.full((S, S), .95)


@tex(2.6, 1.0)
def t_asphalt():
    H, I = stones(9000, .0025, .0062, 41, .75)
    r1 = rnd(9000, 42)
    f = spec(43, 60, 500, .3)
    lum = u01(spec(44, 2, 20, 1.2))
    c = mix(col('#4c4b4a'), col('#6d6a66'), on3(r1[I] ** 2)) * on3(1 + .09 * f)
    c = np.where(on3((I >= 0) & (r1[I] > .955)), col('#a39e94'), c)
    c = np.where(on3(I < 0), col('#3c3b3a') * on3(1 + .1 * f), c)
    c = c * on3(.8 + .42 * lum)
    k1, e1 = cracks(20, 45, .035, .0065)
    k2, e2 = cracks(260, 46, .012, .0032)
    zone = st(.68, .86, u01(spec(47, 1.5, 7, 1.2)))
    k = np.maximum(k1, k2 * zone)
    h = H * .22 + spec(48, 2, 30, 1.4) * .0022 - k * .012 - zone * .003
    c = c * on3(1 - .74 * k)
    near = (1 - st(0, .02, e1)) * (1 - k)
    c = mix(c, col('#8c7d68'), on3(near * .28))
    # dust blown over it
    d = st(.45, 1, u01(spec(49, 5, 200, .75)))
    c = mix(c, col('#a08e72'), on3(d * .30))
    return shade(c, h, 5, .8), h, .88 + .08 * d - .12 * k


@tex(3.2, 1.0)
def t_plaster():
    a = spec(51, 2, 300, 1.1)
    f = spec(52, 60, 500, .3)
    p = u01(spec(53, 1.6, 90, 1.35))
    peel = st(.735, .75, p)                    # paint is gone
    deep = st(.905, .918, p + .015 * spec(54, 10, 90, 1))    # the coat below is gone too
    rim = np.clip(st(.70, .735, p) - peel, 0, 1)
    k, e = cracks(16, 55, .05, .0028)
    k = k * (1 - peel)
    trow = spec(56, 5, 160, .8)
    h = a * .0014 + trow * .0009 + rim * .0022 - peel * .0055 - deep * .014 - k * .006 + f * .0002
    h = h + peel * (1 - deep) * f * .0011 + deep * spec(57, 20, 200, .8) * .0028
    paint = mix(col('#d9d2c2'), col('#c7bca6'), on3(u01(a))) * on3(1 + .018 * f + .03 * trow)
    under = mix(col('#a5957c'), col('#8d7d66'), on3(u01(spec(58, 5, 200, .8)))) * on3(1 + .07 * f)
    raw = mix(col('#8a6b50'), col('#6f5743'), on3(u01(spec(59, 8, 200, .7)))) * on3(1 + .1 * f)
    c = mix(paint, under, on3(peel * .92))
    c = mix(c, raw, on3(deep))
    # rain has washed dirt down
    run = st(.6, .97, u01(spec(60, 3, 90, .9, 1.0, .12)))
    c = c * on3(1 - .20 * run) * on3(1 - .5 * k)
    c = mix(c, col('#75705f'), on3(st(.75, 1, u01(spec(61, 2, 60, 1.1))) * .25))
    return shade(c, h, 5, .9), h, .82 + .12 * peel + .04 * run


@tex(2.1, 1.0)
def t_rubble():
    # stones laid in rough rows
    r = np.random.default_rng(71)
    rows, P = 8, []
    for j in range(rows):
        n = 5 + int(r.random() * 3)
        o = r.random()
        w = r.random(n) * .8 + .6
        x = (np.cumsum(w) / w.sum() + o) % 1
        for i in range(n):
            P.append([x[i], ((j + .5 + (r.random() - .5) * .30) / rows) % 1])
    # small stones that fill the corners
    for _ in range(26):
        P.append([r.random(), (round(r.random() * rows) / rows) % 1])
    P = np.array(P)
    wx, wy = spec(72, 3, 40, 1) * .006, spec(73, 3, 40, 1) * .006
    # rows are flatter than they are high: measure y a little longer
    Q = P.copy()
    i, d, e = voro_aniso(Q, xx + wx, yy + wy, 1.45)
    n = len(P)
    joint = 1 - st(.004, .017, e + spec(74, 12, 140, .8) * .0016)
    face = st(.0, .05, e) ** .6
    rough = spec(75, 6, 300, .95)
    chip = spec(76, 15, 200, .6)
    tl = rnd(n, 77)[i]
    dx = (rnd(n, 78)[i] - .5)
    dy = (rnd(n, 79)[i] - .5)
    rel = (xx - P[i, 0] + .5) % 1 - .5
    rey = (yy - P[i, 1] + .5) % 1 - .5
    h = face * .015 * (.75 + .5 * tl) + (rel * dx + rey * dy) * .06 + rough * .0024 + chip * .0010
    mort = spec(80, 20, 400, .5) * .0011
    h = mix(h, mort - .004, joint)
    c = mix(col('#9c917f'), col('#c6b99f'), on3(tl))
    h2 = rnd(n, 81)[i]
    c = mix(c, col('#a9835c'), on3((h2 > .84) * .55))
    c = mix(c, col('#7c7a76'), on3((h2 < .16) * .6))
    c = c * on3(1 + .10 * rough * .8 + .06 * chip) * on3(1 + .06 * spec(82, 90, 500, .2))
    c = mix(c, col('#83775f'), on3(st(.72, 1, u01(spec(83, 4, 90, 1))) * .45))
    m = mix(col('#8b7e69'), col('#a59880'), on3(u01(mort)))
    c = mix(c, m, on3(joint))
    return shade(c, h, 9, 1.35), h, .88 + .06 * joint


def voro_aniso(P, x, y, ay):
    """cells that are wider than high: the picture is stacked so that it still repeats"""
    q = np.stack([x % 1, y % 1], -1).reshape(-1, 2).astype(np.float64)
    R = np.concatenate([P + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)])
    idx = np.tile(np.arange(len(P)), 9)
    k = np.array([1, ay])
    d, i = cKDTree(R * k).query(q * k, k=5, workers=-1)
    a = R[i[:, 0]] * k - q * k
    e = np.full(len(q), 9.)
    for j in range(1, 5):
        b = R[i[:, j]] * k - q * k
        n = b - a
        e = np.minimum(e, ((a + b) * .5 * n).sum(1) / (np.linalg.norm(n, axis=1) + 1e-9))
    return idx[i[:, 0]].reshape(S, S), d[:, 0].reshape(S, S).astype(np.float32), e.reshape(S, S).astype(np.float32)


@tex(3.0, 1.0)
def t_concrete():
    a = spec(91, 2, 60, 1.3)
    f = spec(92, 80, 500, .2)
    fl = spec(93, 8, 120, .9)
    H, I = stones(520, .0014, .0052, 94, .85)
    hole = (I >= 0) & (rnd(520, 95)[I] > .35)
    k, e = cracks(9, 96, .06, .0030)
    seam = np.minimum(np.abs(((yy * 4 + .002 * a) % 1) - .5), 1)
    seam = 1 - st(.004, .014, seam)
    h = a * .0008 + fl * .0006 + f * .00022 - hole * H * 1.3 - k * .007 - seam * .0035 + np.floor(yy * 4) % 2 * .0010
    c = mix(col('#9a9890'), col('#bab6ab'), on3(u01(a * .6 + fl * .5))) * on3(1 + .035 * f)
    run = st(.55, 1, u01(spec(97, 3, 70, .9, 1.0, .10)))
    c = c * on3(1 - .30 * run)
    c = mix(c, col('#8a6e50'), on3(st(.86, 1, u01(spec(98, 3, 60, 1, 1.0, .16))) * .42))
    c = c * on3(1 - .45 * hole) * on3(1 - .55 * k) * on3(1 - .35 * seam)
    return shade(c, h, 5, .7), h, .84 + .08 * run


@tex(1.5, 1.0)
def t_brick():
    rows, cols = 18, 6
    wx, wy = spec(101, 6, 90, .9) * .0011, spec(102, 6, 90, .9) * .0011
    v = (yy + wy) * rows
    j = np.floor(v).astype(int) % rows
    r = rnd(rows, 103)
    u = (xx + wx) * cols + (j % 2) * .5 + (r[j] - .5) * .08
    i = np.floor(u).astype(int) % cols
    fu, fv = u % 1, v % 1
    ex = np.minimum(fu, 1 - fu) / cols
    ey = np.minimum(fv, 1 - fv) / rows
    e = np.minimum(ex, ey) + spec(104, 25, 250, .6) * .0009
    # corners are rounded by age
    e = np.where((ex < .012) & (ey < .012), .012 - np.hypot(.012 - ex, .012 - ey) + spec(105, 25, 250, .6) * .0009, e)
    joint = 1 - st(.0030, .0062, e)
    n = j * cols + i
    a1, a2, a3 = rnd(rows * cols, 106)[n], rnd(rows * cols, 107)[n], rnd(rows * cols, 108)[n]
    f = spec(109, 30, 400, .5)
    g = spec(110, 6, 90, .8)
    h = st(0, .02, e) * .006 + (a3 - .5) * .004 + f * .0008 + g * .0006
    chip = st(1.45, 1.75, spec(111, 10, 120, .8)) * (1 - joint)
    h = mix(h, .0002 * f - .001, joint) - chip * .005
    c = mix(col('#8e4a34'), col('#b87355'), on3(a1))
    c = mix(c, col('#6b3c33'), on3((a2 < .15) * .7))
    c = mix(c, col('#c69a72'), on3((a2 > .86) * .6))
    c = c * on3(1 + .09 * f + .08 * g)
    c = mix(c, col('#c98c6a'), on3(chip * .7))
    c = mix(c, mix(col('#a2978a'), col('#8b8073'), on3(u01(g))) * on3(1 + .08 * f), on3(joint))
    c = mix(c, col('#d8d0c4'), on3(st(.82, 1, u01(spec(112, 3, 100, 1))) * .30))
    return shade(c, h, 6, .8), h, .86 + .06 * joint


@tex(1.5, 1.0)
def t_corrug():
    w = xx * 14
    wave = np.cos(w * 2 * np.pi)
    a = spec(121, 3, 300, 1.05)
    f = spec(122, 60, 500, .3)
    rust = u01(spec(123, 2, 140, 1.15, 1.0, .45) + .35 * spec(124, 4, 90, .8, 1.0, .1))
    lap = (yy + .001 * a) % 1
    line = 1 - st(.0015, .006, np.abs(lap - .5))
    edge = st(.5, .53, lap) * (1 - st(.53, .66, lap))
    rust = np.clip(rust + edge * .22, 0, 1)
    m = st(.42, .60, rust)
    d = st(.80, .93, rust)
    h = wave * .0115 + m * .0012 * a * .5 + f * m * .0009 - line * .006
    zinc = mix(col('#8f9393'), col('#b3b6b4'), on3(u01(spec(125, 8, 200, .7)))) * on3(1 + .03 * f)
    r1 = mix(col('#8a4a26'), col('#b06a37'), on3(u01(spec(126, 6, 300, .7)))) * on3(1 + .10 * f)
    c = mix(zinc, r1, on3(m))
    c = mix(c, col('#4a2c20') * on3(1 + .1 * f), on3(d * .8))
    run = st(.6, 1, u01(spec(127, 8, 120, .8, 1.0, .05))) * (1 - m)
    c = mix(c, col('#9a6a45'), on3(run * .55))
    # nails
    s = np.zeros((S, S), np.float32)
    for gx in range(7):
        for gy in (.08, .46, .62):
            wrapdraw(s, lambda im, x, y: cv2.circle(im, (int(x), int(y)), 6, 1., -1, cv2.LINE_AA), (gx * 2 + 1.0) / 14 * S, gy * S, 9)
    h = h + G(s, 1.5) * .006
    c = mix(c, col('#5a4336'), on3(s * .7))
    c = c * on3(1 - .6 * line)
    return c * on3(.90 + .12 * wave), h, .42 + .45 * m


@tex(1.3, 1.0)
def t_paint():
    r = np.random.default_rng(131)
    f = spec(132, 60, 500, .3)
    sc = np.zeros((S, S), np.float32)
    dp = np.zeros((S, S), np.float32)
    for n in range(210):
        A = r.normal(0, .35) + (1.57 if r.random() < .2 else 0)
        L = 20 + r.random() ** 3 * 520
        b = r.normal(0, .10)
        q = np.linspace(0, 1, 14)
        px, py = np.cumsum(np.cos(A + b * q)) * L / 14, np.cumsum(np.sin(A + b * q)) * L / 14
        v = .25 + r.random() * .75
        deep = r.random() < .12
        X, Y = r.random() * S, r.random() * S
        P = np.stack([px, py], -1)
        wrapdraw(dp if deep else sc, lambda im, x, y: cv2.polylines(im, [(P + [x, y]).astype(np.int32).reshape(-1, 1, 2)], False, float(v), 3 if deep else 2, cv2.LINE_AA), X, Y, 600)
    p = u01(spec(133, 3, 160, 1.0))
    chip = st(.945, .957, p)
    rim = np.clip(st(.925, .945, p) - chip, 0, 1)
    dust = u01(spec(134, 2, 200, .9))
    h = spec(135, 2, 14, 1.5) * .0012 - chip * .0022 - dp * .0016 - sc * .0005 + f * .00005 + rim * .0004
    c = np.full((S, S, 3), .60, np.float32) * on3(1 + .012 * f)
    c = mix(c, c * col('#d8c8ae') / .62, on3(st(.45, 1, dust) * .32))
    c = mix(c, np.full(3, .86, np.float32), on3(sc * .30))
    c = mix(c, col('#8b8a86'), on3(dp * .75))
    c = mix(c, col('#7c4a2c') * on3(1 + .15 * f), on3(chip * .92))
    c = mix(c, col('#9c7a5e'), on3(rim * .35))
    return c, h, .34 + .16 * dust + .4 * chip + .10 * sc


@tex(1.7, 1.0)
def t_planks():
    n = 8
    r1, r2, r3, r4 = rnd(n * 3, 141), rnd(n * 3, 142), rnd(n * 3, 143), rnd(n * 3, 144)
    w = np.cumsum(.8 + .4 * r1[:n])
    w = np.concatenate([[0], w / w[-1]])
    j = np.clip(np.searchsorted(w, xx.ravel(), 'right').reshape(S, S) - 1, 0, n - 1)
    x0, x1 = w[j], w[j + 1]
    cut = r2[j]
    v = (yy - cut) % 1
    k = j + n * (v > .55 + .2 * r3[j])          # two boards one above the other
    e = np.minimum(xx - x0, x1 - xx).astype(np.float32)
    ev = np.minimum(np.minimum(v, 1 - v), np.abs(v - (.55 + .2 * r3[j]))).astype(np.float32)
    # grain: long streaks, bent round the knots
    u = (xx - x0) / (x1 - x0)
    kn = np.zeros((S, S), np.float32)
    bend = np.zeros((S, S), np.float32)
    for m in range(n * 2):
        cx = w[m % n] + (w[m % n + 1] - w[m % n]) * (.25 + .5 * r4[m])
        cy = (cut_of(r2, m % n) + .12 + .8 * rnd(n * 3, 145)[m]) % 1
        dx = (xx - cx + .5) % 1 - .5
        dy = (yy - cy + .5) % 1 - .5
        q = np.exp(-((dx / .012) ** 2 + (dy / .020) ** 2))
        on = (j == m % n)
        kn = np.maximum(kn, q * on * (r1[m] > .35))
        bend = bend + on * np.sign(dx) * np.exp(-((dx / .03) ** 2 + (dy / .055) ** 2)) * .02 * (r1[m] > .35)
    sx = xx - bend + spec(146, 1, 6, 1.3) * .006
    ph = r3[k % (n * 3)] * 7
    ring = np.sin((sx * 95 + ph * 9 + spec(147, 2, 30, 1.2, 1.0, .15) * 1.1) * 2 * np.pi)
    fine = spec(148, 40, 500, .35, 1.0, .03)
    med = spec(149, 12, 200, .6, 1.0, .05)
    split = st(1.9, 2.5, spec(150, 14, 140, .5, 1.0, .035))
    gap = 1 - st(.0018, .0052, np.minimum(e, ev) + spec(151, 10, 100, .8) * .0006)
    h = st(0, .012, np.minimum(e, ev)) * .005 + (r1[k] - .5) * .004 + ring * .00045 + fine * .0006 + med * .0006 - split * .006 - gap * .012 - kn * .002
    c = mix(col('#8a6c4c'), col('#b49672'), on3(r2[k]))
    c = mix(c, col('#8f8a80'), on3(.32 + .45 * r4[k]))         # weathered grey
    c = c * on3(1 + .055 * ring + .085 * fine + .09 * med)
    c = mix(c, col('#4a3322'), on3(kn * .85))
    c = c * on3(1 - .62 * split) * on3(1 - .8 * gap)
    c = c * on3(1 - .25 * st(.75, 1, u01(spec(152, 2, 60, 1.1, 1, .4))))
    # nail heads with rust under them
    s, q = np.zeros((S, S), np.float32), np.zeros((S, S), np.float32)
    for m in range(n):
        for o in (.03, .52 + .2 * r3[m], .97):
            for z in (.28, .72):
                X, Y = (w[m] + (w[m + 1] - w[m]) * z) * S, ((cut_of(r2, m) + o) % 1) * S
                wrapdraw(s, lambda im, a, b: cv2.circle(im, (int(a), int(b)), 4, 1., -1, cv2.LINE_AA), X, Y, 60)
                wrapdraw(q, lambda im, a, b: cv2.line(im, (int(a), int(b)), (int(a), int(b + 34)), 1., 5, cv2.LINE_AA), X, Y, 60)
    c = mix(c, c * col('#a06a48') / .3, on3(np.clip(G(q, 4), 0, 1) * .55))
    c = mix(c, col('#4b3a30'), on3(s))
    return shade(c, h, 5, .8), h, .80 + .1 * fine.clip(-1, 1) * .5 + .05


def cut_of(r2, m):
    return float(r2[m])


@tex(1.1, 1.0)
def t_bark():
    wx = spec(161, 2, 40, 1.1) * .018
    r = np.random.default_rng(162)
    P = pts(150, 163, .95)
    # plates that are three times as high as wide
    P = np.stack([P[:, 0], P[:, 1]], -1)
    i, d, e = voro_aniso(P, xx + wx, yy + spec(164, 2, 40, 1) * .02, .33)
    f = spec(165, 20, 400, .55, 1.0, .35)
    m = spec(166, 5, 120, .9, 1.0, .3)
    e2 = e + m * .0032 + f * .0013
    pl = st(.0, .026, e2)
    h = pl * .022 + f * .0016 + m * .0026 + (rnd(150, 167)[i] - .5) * .010
    lay = np.sin((yy * 60 + m * 1.4 + rnd(150, 168)[i] * 9) * 2 * np.pi) * .0007
    h = h + lay * pl
    c = mix(col('#3f3226'), col('#8d7c67'), on3(pl))
    c = mix(c, col('#a59883'), on3(st(.7, 1, u01(h)) * .45))
    c = c * on3(1 + .12 * f + .05 * m) * on3(.86 + .28 * rnd(150, 169)[i])
    c = mix(c, col('#8b9168'), on3(st(.84, .97, u01(spec(170, 4, 160, .9))) * pl * .55))
    return shade(c, h, 8, 1.0), h, np.full((S, S), .93)


@tex(2.5, 1.0)
def t_boulder():
    a = spec(181, 2, 300, 1.15)
    rg = -np.abs(spec(182, 3, 200, 1.0))
    b = spec(183, 12, 400, .75)
    f = spec(184, 90, 500, .2)
    k1, e1 = cracks(14, 185, .06, .0055)
    k2, _ = cracks(70, 186, .035, .0030)
    k2 = k2 * st(.5, .8, u01(spec(187, 2, 10, 1)))
    pit = st(1.3, 2.2, -spec(188, 25, 200, .5))
    i, _, _ = voro(pts(14, 185, .95), xx + spec(186, 3, 60, .8) * .06, yy + spec(187, 3, 60, .8) * .06)
    h = a * .0080 + rg * .0060 + b * .0011 + f * .0003 - k1 * .014 - k2 * .006 - pit * .003
    t = u01(a * .6 + b * .5)
    c = mix(col('#8a8276'), col('#bfb5a2'), on3(t))
    c = mix(c, col('#a98e6b'), on3(st(.62, 1, u01(spec(189, 2, 60, 1.1))) * .5))
    c = c * on3(1 + .07 * f + .05 * b) * on3(1 - .5 * k1) * on3(1 - .4 * k2) * on3(1 - .25 * pit)
    lp = u01(spec(190, 5, 120, .85))
    lic = st(.875, .90, lp)
    ring = .75 + .25 * st(.90, .95, lp)
    c = mix(c, col('#c9cbb6') * on3(ring) * on3(1 + .08 * f), on3(lic * .62))
    l2 = st(.93, .945, u01(spec(191, 6, 140, .8)))
    c = mix(c, col('#c08a3e') * on3(1 + .1 * f), on3(l2 * .55))
    l3 = st(.90, .93, u01(spec(192, 5, 120, .9)))
    c = mix(c, col('#5b5a52'), on3(l3 * .5))
    return shade(c, h, 8, 1.1), h, .88 + .05 * lic


@tex(1.6, 1.0)
def t_rooft():
    # half-round clay tiles that lap over each other
    cols, rows = 8, 4
    r = lambda s: rnd(cols * 2 * rows, s)
    g = spec(201, 5, 90, .9)
    v = yy * rows
    j = np.floor(v).astype(int) % rows
    u = xx * cols + (rnd(rows * cols * 2, 202)[j * cols * 2] - .5) * .05
    U = u * 2
    k = np.floor(U).astype(int) % (cols * 2)
    up = k % 2 == 0                              # hollow side down or up
    fu = (U % 1) - .5
    n = j * cols * 2 + k
    ti = (r(203)[n] - .5) * .10
    fv = (v % 1)
    fvj = np.clip(fv + ti, 0, 1)
    rnd_ = np.sqrt(np.clip(1 - (fu * 1.86) ** 2, 0, 1))
    hh = np.where(up, .012 + rnd_ * .032, .010 - rnd_ * .012)
    lapv = fvj * .016                             # each tile rises towards its free end (down the roof)
    f = spec(204, 30, 450, .45)
    h = hh + lapv + (r(205)[n] - .5) * .006 + f * .0007 + g * .0006
    end = 1 - st(.0, .035, np.abs(fvj - .995))
    c = mix(col('#9c5638'), col('#c98a62'), on3(r(206)[n]))
    c = mix(c, col('#75493a'), on3((r(207)[n] < .16) * .6))
    c = mix(c, col('#c9ab86'), on3((r(207)[n] > .86) * .55))
    c = c * on3(1 + .08 * f + .08 * g)
    c = mix(c, col('#6f6a55'), on3(st(.72, 1, u01(spec(208, 4, 160, .9))) * .5))
    c = mix(c, col('#aeb09a'), on3(st(.93, .96, u01(spec(209, 6, 160, .8))) * .55))
    dark = np.where(up, 1, .62) * (1 - .45 * st(.10, .0, fv)) * (1 - .35 * st(.40, .5, np.abs(fu)))
    c = c * on3(dark) * on3(1 - .3 * end * up)
    return shade(c, h, 6, .7), h, .80 + .06 * g.clip(-1, 1)


@tex(1.6, 1.0)
def t_floort():
    # old cement tiles with an eight-pointed star
    n = 4
    u, v = xx * n, yy * n
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    a, b = u % 1 - .5, v % 1 - .5
    A, B = np.abs(a), np.abs(b)
    star = np.maximum(np.maximum(A, B), 0) * 1.0
    dia = (A + B) * .7071
    s8 = np.minimum(np.maximum(A, B), dia)
    P = {}
    base, dk, red, bl, cr = col('#cbbf9f'), col('#3e4a4c'), col('#8f4a34'), col('#4c6f78'), col('#ded4b8')
    c = np.broadcast_to(base, (S, S, 3)).copy()
    put = lambda m, k: np.where(on3(m), k, c)
    c = put(np.maximum(A, B) > .455, dk)
    q = np.hypot(.5 - A, .5 - B)
    c = put(q < .235, bl)
    c = put(q < .195, cr)
    c = put(q < .12, red)
    c = put(s8 < .285, dk)
    c = put(s8 < .262, cr)
    c = put(s8 < .205, red)
    c = put(s8 < .165, cr)
    c = put(np.hypot(a, b) < .095, bl)
    c = put(np.hypot(a, b) < .05, cr)
    e = np.minimum(.5 - A, .5 - B) / n
    joint = 1 - st(.0012, .0032, e + spec(211, 20, 200, .6) * .0004)
    f = spec(212, 50, 500, .35)
    w = u01(spec(213, 2, 140, 1.1))
    wear = st(.52, .9, w)
    idx = (j * n + i) % 16
    tint = rnd(16, 214)[idx]
    c = c * on3(.88 + .2 * tint) * on3(1 + .04 * f)
    c = mix(c, col('#a99a80') * on3(1 + .06 * f), on3(wear * .62))
    k, _ = cracks(30, 215, .03, .0030)
    k = k * (rnd(16, 216)[idx] > .62)
    chip = st(.965, .975, u01(spec(217, 6, 120, .8)))
    dirt = st(.6, 1, u01(spec(218, 2, 90, 1)))
    c = mix(c, col('#7d6e58'), on3(np.clip(joint + .35 * dirt, 0, 1) * .85))
    c = c * on3(1 - .6 * k)
    c = mix(c, col('#8d7f69'), on3(chip))
    h = (tint - .5) * .0014 - joint * .0032 - k * .004 - chip * .003 + f * .00016 + spec(219, 3, 40, 1) * .0004
    return shade(c, h, 4, .5), h, .50 + .30 * wear + .16 * joint + .1 * dirt


@tex(1.5, 1.0)
def t_kilim():
    # flat-woven rug: stepped diamonds, hooked borders and small combs. Each cell of the grid is one knot group
    N = 96
    g = np.zeros((N, N), int)
    X, Y = np.meshgrid(np.arange(N), np.arange(N))
    m = 32
    a = np.abs((X % m) - m // 2 + .5).astype(int)
    b = np.abs((Y % m) - m // 2 + .5).astype(int)
    d = a + b
    odd = ((X // m) + (Y // m)) % 2
    g[:] = 0                                     # red ground
    g[d < 15] = 1
    g[d < 13] = np.where(odd, 2, 3)[d < 13]
    g[(d < 10)] = 4
    g[(d < 8)] = np.where(odd, 3, 2)[d < 8]
    g[(d < 5)] = 5
    g[(d < 2)] = 1
    hook = ((a == 14) & (b % 4 < 2)) | ((b == 14) & (a % 4 < 2))
    g[hook] = 5
    g[(a > 12) & (b > 12) & (a + b > 26)] = 3
    g[(a > 13) & (b > 13)] = 4
    bd = (Y % 48) < 7                            # bands across the rug
    z = (X + np.where((Y % 48) < 3, 0, 3)) % 6
    g[bd] = np.where(z < 3, 2, 4)[bd]
    g[(Y % 48 == 0) | (Y % 48 == 6)] = 1
    C = np.stack([col(k) for k in ('#8e2a24', '#2b2422', '#27405e', '#a8662a', '#e2d3ae', '#c79a3c')])
    c = np.repeat(np.repeat(C[g], 11, 0), 11, 1)
    c = cv2.resize(c, (S, S), interpolation=cv2.INTER_AREA)
    thr = np.sin(xx * 192 * 2 * np.pi)
    wf = np.sin((yy * 128 + .5 * (np.floor(xx * 192) % 2)) * 2 * np.pi)
    f = spec(221, 60, 500, .3)
    ab = spec(222, 3, 120, .7, .15, 1.6)
    c = c * on3(1 + .06 * f + .085 * ab) * on3(.93 + .10 * thr + .04 * wf)
    old = u01(spec(223, 2, 60, 1.1))
    c = mix(c, col('#a08a6c'), on3(st(.55, 1, old) * .30))
    h = thr * .0016 + wf * .0011 + f * .0003 + spec(224, 2, 10, 1.4) * .0012
    return c, h, np.full((S, S), .94)


def weave(nx, ny, seed, twill=0):
    """threads over and under: height and which thread is on top"""
    j = np.floor(yy * ny)
    i = np.floor(xx * nx)
    over = ((i + j) % 2 == 0) if not twill else ((i + j) % 4 < 2)
    a = np.sin((xx * nx % 1) * np.pi)
    b = np.sin((yy * ny % 1) * np.pi)
    return np.where(over, .55 + .45 * a * (.6 + .4 * b), .30 + .45 * b * (.6 + .4 * a)).astype(np.float32), over


@tex(.55, 1.0)
def t_burlap():
    w1, w2 = spec(231, 2, 20, 1.1) * .0028, spec(232, 2, 20, 1.1) * .0028
    n = 40
    x, y = xx + w1, yy + w2
    i, j = np.floor(x * n).astype(int) % n, np.floor(y * n).astype(int) % n
    tx, ty = rnd(n, 233)[i], rnd(n, 234)[j]
    a = np.sqrt(np.clip(1 - ((x * n % 1 - .5) * (2.1 + .5 * tx)) ** 2, 0, 1))
    b = np.sqrt(np.clip(1 - ((y * n % 1 - .5) * (2.1 + .5 * ty)) ** 2, 0, 1))
    ov = np.cos((x * n + np.floor(y * n)) * np.pi)
    ov = np.cos(np.pi * (y * n - .5)) * np.where(i % 2, 1, -1)
    ov2 = np.cos(np.pi * (x * n - .5)) * np.where(j % 2, -1, 1)
    ha, hb = a * (.6 + .4 * ov), b * (.6 + .4 * ov2)
    h0 = np.maximum(ha, hb)
    top = ha > hb
    f = spec(235, 80, 500, .2)
    fib = np.where(top, spec(236, 60, 500, .2, 1, .15), spec(237, 60, 500, .2, .15, 1))
    h = h0 * .016 + f * .0008 + fib * .0010 + spec(238, 2, 9, 1.4) * .004
    c = mix(col('#94805a'), col('#c3ae84'), on3(np.where(top, tx, ty))) * on3(.42 + .62 * h0) * on3(1 + .10 * fib)
    c = mix(c, col('#7a6448'), on3(st(.62, 1, u01(spec(239, 2, 40, 1))) * .35))
    return c, h, np.full((S, S), .95)


@tex(.24, 1.0)
def t_twill():
    n = 48
    d = (xx * n + yy * n)
    r = np.sin(d * np.pi * 2 / 2)
    th = np.sin(xx * n * 2 * np.pi)
    f = spec(241, 60, 500, .25)
    fo = spec(242, 1.5, 7, 1.5, 1.0, .55)
    h = r * .0036 + th * .0010 + f * .0008 + fo * .005
    lint = st(2.2, 3.0, spec(243, 60, 300, .2))
    c = np.full((S, S, 3), .5, np.float32) * on3(1 + .13 * r + .05 * th + .05 * f + .05 * fo)
    c = mix(c, col('#d8d2c4'), on3(lint * .35))
    c = mix(c, c * col('#c9b08c') / .6, on3(st(.6, 1, u01(spec(244, 2, 60, 1))) * .5))
    return c, h, np.full((S, S), .93)


@tex(.62, 1.0)
def t_zskin():
    f = spec(251, 60, 500, .3)
    a = spec(252, 2, 60, 1.1)
    _, _, e = voro(pts(2300, 253, .95), xx + spec(254, 10, 90, .8) * .003, yy + spec(255, 10, 90, .8) * .003)
    pore = 1 - st(0, .006, e)
    # veins: thin branching lines
    v = np.abs(spec(256, 2.5, 26, 1.35)) + .5 * np.abs(spec(257, 4, 40, 1.2))
    vein = (1 - st(.02, .17, v))
    sore = u01(spec(258, 3, 70, 1.05))
    s1, s2 = st(.86, .90, sore), st(.935, .955, sore)
    wr = spec(259, 6, 120, .8, .5, 1.6)
    h = a * .0040 + wr * .0012 + f * .0003 - pore * .0013 + G(vein, 3) * .0050 + s1 * .002 - s2 * .010
    c = mix(col('#8c9276'), col('#b4b08f'), on3(u01(a)))
    c = mix(c, col('#7d6b77'), on3(st(.55, .95, u01(spec(260, 3, 60, 1.1))) * .5))
    c = mix(c, col('#4d5a5e'), on3(G(vein, 2) * .55))
    c = c * on3(1 + .06 * f + .05 * wr) * on3(1 - .13 * pore)
    c = mix(c, col('#8c4a3a'), on3(s1 * .7))
    c = mix(c, col('#4a1512') * on3(1 + .25 * f), on3(s2 * .92))
    return shade(c, h, 6, .8), h, .62 - .28 * s2 + .06 * f.clip(-1, 1)


@tex(1.2, 1.0)
def t_steel():
    f = spec(271, 60, 500, .25)
    br = spec(272, 30, 500, .25, .05, 1)
    a = u01(spec(273, 2, 200, 1.05))
    sp = st(.955, .985, a)
    ha = st(.80, 1, a)
    r = np.random.default_rng(274)
    sc = np.zeros((S, S), np.float32)
    for _ in range(150):
        A, L = r.random() * 6.28, 12 + r.random() ** 2 * 150
        X, Y, v = r.random() * S, r.random() * S, .3 + .7 * r.random()
        wrapdraw(sc, lambda im, x, y: cv2.line(im, (int(x), int(y)), (int(x + np.cos(A) * L), int(y + np.sin(A) * L)), v, 1, cv2.LINE_AA), X, Y, 170)
    h = f * .00012 + br * .00012 - sc * .0007 + sp * f * .0011 + spec(275, 2, 16, 1.4) * .0009
    c = np.full((S, S, 3), .5, np.float32) * on3(1 + .035 * br + .02 * f)
    c = mix(c, np.full(3, .72, np.float32), on3(sc * .35))
    c = c * on3(.90 + .2 * u01(spec(276, 4, 200, .7)))
    c = mix(c, col('#8a6042') * on3(1 + .12 * f), on3(ha * .30 + sp * .55))
    return c, h, .36 + .10 * u01(spec(277, 3, 120, .9)) + .42 * sp + .15 * ha + .08 * sc


ABS = ('kilim', 'floort')       # these keep their own colours
GREY = ('paint', 'steel', 'corrug')   # grey here means 'the colour of the model'; what is coloured is rust and stays as it is
FLAT = ('earth', 'gravel', 'straw', 'boulder', 'bark')   # wide ground: every dark spot would show in rows
MEAN = .36                      # average of all others after evening out (light, not screen, values)


def bake(k):
    fn, size, bump = T[k]
    c, h, ro = fn()
    c = np.clip(c.astype(np.float32), 0, 4)
    if k not in ABS + GREY:
        c = c / c.reshape(-1, 3).mean(0) * MEAN
        # no large dark or light areas: they would show the repeat
        l = c.mean(-1)
        b = G(l, S * (.035 if k in FLAT else .11))
        c = c / on3(1 + (b / b.mean() - 1) * (.92 if k in FLAT else .75))
        c = c / c.reshape(-1, 3).mean(0) * MEAN
        l = on3(c.mean(-1))
        c = np.maximum(l + (c - l) * .72, .004)
    elif k in GREY:
        l = c.mean(-1)
        b = G(l, S * .11)
        c = c / on3(1 + (b / b.mean() - 1) * .6) / np.median(l) * .42
    over = (c > 1).any(-1).mean()
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * S / 2
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * S / 2
    n = np.stack([-dx, -dy, np.ones_like(dx)], -1) * [bump, bump, 1]
    # the size steps down here, so shine that comes from bumps too small to see goes into the roughness
    shr = lambda a: cv2.resize(a.astype(np.float32), (OUT, OUT), interpolation=cv2.INTER_AREA)
    n = n / np.linalg.norm(n, axis=-1, keepdims=True)
    n = shr(n)
    L = np.linalg.norm(n, axis=-1)
    ro = np.clip(np.sqrt(shr(np.broadcast_to(ro, (S, S))) ** 2 + (1 - L) * .9), .05, 1)
    n = n / on3(L)
    rgb = (np.clip(shr(c), 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)
    d = np.clip(np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, ro], -1) * 255 + .5, 0, 255).astype(np.uint8)
    a, b = Image.fromarray(rgb), Image.fromarray(d)
    pa, pb = os.path.join(DST, f'w_{k}.webp'), os.path.join(DST, f'v_{k}.webp')
    a.save(pa, quality=74, method=6)
    b.save(pb, quality=72, method=6)
    print(f'{k:9s} tile {size}  {os.path.getsize(pa) // 1024:4d} + {os.path.getsize(pb) // 1024:4d} KB  slope {np.abs(n[..., :2]).mean():.3f}  rough {ro.mean():.2f}  clipped {over * 100:.2f}%', flush=True)
    return rgb, n, ro


def ball(rgb, n, ro):
    """a lit 2x2 repeat, to judge it by eye"""
    c = np.tile((rgb / 255.) ** 2.2, (2, 2, 1))
    n = np.tile(n, (2, 2, 1))
    r = np.tile(ro, (2, 2))
    L = np.array([-.55, -.45, .7])
    L = L / np.linalg.norm(L)
    H = L + [0, 0, 1]
    H = H / np.linalg.norm(H)
    d = np.clip((n * L).sum(-1), 0, 1)
    s = np.clip((n * H).sum(-1), 0, 1) ** (2 / np.clip(r, .1, 1) ** 4) * (1 - r) * .5
    o = c * on3(d * 1.35 + .28) + on3(s)
    return (np.clip(o, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)


if __name__ == '__main__':
    prev = sys.argv[1] if len(sys.argv) > 1 else None
    only = sys.argv[2:] or list(T)
    for k in only:
        r = bake(k)
        if prev:
            os.makedirs(prev, exist_ok=True)
            Image.fromarray(ball(*r)).save(os.path.join(prev, k + '.png'))
