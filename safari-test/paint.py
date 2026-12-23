# Looks in each picture for the titles, lines and paragraphs that walk.js said are on the screen.
# Safari can keep a text in the page and still not paint it; only a picture shows that.
import json, os, re, glob, struct, subprocess
BAD = set()
def bmp(f, turn):
    """the picture as (width, height, pixel function); sips on a Mac, Pillow elsewhere"""
    try:
        from PIL import Image
        im = Image.open(f).convert('RGB')
        if turn: im = im.rotate(90, expand=True)
        p = im.load(); return im.width, im.height, lambda x, y: p[x, y]
    except ImportError: pass
    o = f + '.bmp'; c = ['sips', '-s', 'format', 'bmp'] + (['-r', '270'] if turn else []) + [f, '--out', o]
    subprocess.run(c, capture_output=True); b = open(o, 'rb').read(); os.remove(o)
    off = struct.unpack('<I', b[10:14])[0]; w, h = struct.unpack('<ii', b[18:26]); n = struct.unpack('<H', b[28:30])[0] // 8; row = (w * n + 3) // 4 * 4; up = h > 0; h = abs(h)
    def px(x, y):
        i = off + (h - 1 - y if up else y) * row + x * n; return b[i + 2], b[i + 1], b[i]
    return w, h, px
def size(f):
    b = open(f, 'rb').read(24); return struct.unpack('>II', b[16:24])
def one(f, d):
    w, h = size(f); W, H, px = bmp(f, d['w'] > d['h'] and w < h); k = W / d['w']
    # how far down the page starts: the top of the light blue Next button
    blue = lambda c: c[2] - c[0] > 50 and c[2] > 180
    x = int((d['next'][2] - 5) * k); x = min(x, W - 3); want = (d['next'][3] - d['next'][1]) * k * .6; run = 0; dy = None
    for y in range(H - 1, -1, -1):
        if blue(px(x, y)): run += 1
        else:
            if run > want: dy = y + 1 - d['next'][1] * k; break
            run = 0
    if dy is None: return None
    bad = []
    for name, l, t, r, b in d['items']:
        A = [px(X, Y) for Y in range(max(0, int(t * k + dy)), min(H, int(b * k + dy)), 2) for X in range(int(l * k), min(W, int(r * k)), 2)]
        if not A: continue
        q = {}
        for c in A: c = tuple(v // 16 for v in c); q[c] = q.get(c, 0) + 1
        g = max(q, key=q.get); ink = sum(v for c, v in q.items() if sum(abs(a - b) for a, b in zip(c, g)) > 5) / len(A)
        if ink < .008: bad.append(name)
    return bad
def check(OUT):
    T = {}
    if not os.path.exists(OUT + 'rects.txt'): return ['paint: nothing to check']
    for l in open(OUT + 'rects.txt', encoding='utf-8'):
        d = json.loads(l); F = glob.glob(OUT + '*__' + re.sub(r'[^\w-]', '_', d['n']) + '.png'); tag = d['n'].rsplit('-', 1)[0] if not d['n'][-1].isdigit() else d['n'].rsplit('_', 1)[0].rsplit('-', 1)[0]
        r = T.setdefault(tag, [0, 0, []])
        if not F: continue
        try: bad = one(F[0], d)
        except Exception as e: bad = ['could not look: ' + repr(e)[:80]]
        if bad is None: r[1] += 1
        else:
            r[0] += 1
            if bad: BAD.add(F[0]); r[2].append(d['n'].rsplit('-', 1)[-1] if '_' in d['n'].rsplit('-', 1)[-1] else d['n'][len(tag) + 1:]); r[2][-1] += ' [' + '; '.join(bad) + ']'
    return ['## painted?'] + ['  %s: %d pictures looked at, %d without the page, %d with something missing %s' % (t, a, n, len(b), ' '.join(b)) + ('' if a else ' <-- NOTHING WAS CHECKED') for t, (a, n, b) in T.items()]
