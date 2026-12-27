# Looks in each picture for the titles, lines and paragraphs that walk.js said are on the screen.
# Safari can keep a text in the page and still not paint it; only a picture shows that.
import json, os, re, time, glob, struct, subprocess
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
    if 'mark' in d:
        # the number on the strip: another number means that the picture is of an earlier moment
        C = [px(int((d['mark'][1] + 8 * i + 4) * k), int(dy + 2 * k)) for i in range(7)]; seen = sum(1 << i for i, c in enumerate(C) if c[0] > c[2])
        if all(abs(c[0] - c[2]) > 90 for c in C) and seen != d['mark'][0]: return ['STUCK, shows screen %d' % seen]
    bad = []
    for name, l, t, r, b in d['items']:
        A = [px(X, Y) for Y in range(max(0, int(t * k + dy)), min(H, int(b * k + dy)), 2) for X in range(int(l * k), min(W, int(r * k)), 2)]
        if not A: continue
        q = {}
        for c in A: c = tuple(v // 16 for v in c); q[c] = q.get(c, 0) + 1
        g = max(q, key=q.get); ink = sum(v for c, v in q.items() if sum(abs(a - b) for a, b in zip(c, g)) > 5) / len(A)
        if ink < .008: bad.append(name)
    return bad
def differ(f, g, d):
    """the same screen before and after it was painted afresh: how many points of the text part differ (0 = nothing old was left standing)"""
    w, h = size(f); turn = d['w'] > d['h'] and w < h; W, H, a = bmp(f, turn); W2, H2, b = bmp(g, turn); k = W / d['w']
    if (W, H) != (W2, H2): return 'another size'
    blue = lambda c: c[2] - c[0] > 50 and c[2] > 180
    x = min(int((d['next'][2] - 5) * k), W - 3); want = (d['next'][3] - d['next'][1]) * k * .6; run = 0; dy = None
    for y in range(H - 1, -1, -1):
        if blue(a(x, y)): run += 1
        else:
            if run > want: dy = y + 1 - d['next'][1] * k; break
            run = 0
    if dy is None: return 'page not found'
    l, t, r, u = d['area']; n = 0
    for Y in range(int(t * k + dy), min(H, int(u * k + dy)), 2):
        v = (Y - dy) / k; S = [s for s in d['skip'] if s[1] <= v <= s[3]]
        for X in range(int(l * k), min(W, int(r * k)), 2):
            p, q = a(X, Y), b(X, Y)
            if abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2]) > 150 and not any(s[0] <= X / k <= s[2] for s in S): n += 1
    return n if n > 12 else 0
TIMES = 4
def look(f, d, again):
    """the picture f; with something missing it is taken again after 1.5 seconds, up to TIMES in all: only what stays missing is a fault"""
    L = []
    for t in range(TIMES):
        g = f if not t else f[:-4] + '_again%d.png' % t
        if t: time.sleep(1.5); again(g)
        try: bad = one(g, d)
        except Exception as e: bad = ['could not look: ' + repr(e)[:80]]
        L.append(bad)
        if not bad: break
        BAD.add(g)
    return L
def check(OUT):
    """from looks.txt (server.py looked while the page stood still), or else from the pictures"""
    T = {}; L = []
    if os.path.exists(OUT + 'looks.txt'): L = [json.loads(l) for l in open(OUT + 'looks.txt', encoding='utf-8')]
    elif os.path.exists(OUT + 'rects.txt'):
        for l in open(OUT + 'rects.txt', encoding='utf-8'):
            d = json.loads(l); F = glob.glob(OUT + '*__' + re.sub(r'[^\w-]', '_', d['n']) + '.png')
            if not F: L.append([d['n'], None, '']); continue
            try: bad = one(F[0], d)
            except Exception as e: bad = ['could not look: ' + repr(e)[:80]]
            L.append([d['n'], [bad], F[0]])
    if not L: return ['paint: NOTHING WAS CHECKED']
    for n, looks, f in L:
        m = re.match(r'(.*)-(\d\d_.*)$', n); r = T.setdefault(m[1], dict(looked=0, nopage=[], stay=[], late=[], stuck=[]))
        if looks is None: continue
        r['looked'] += 1; last = looks[-1]; g = f[:-4] + ('_again%d' % (len(looks) - 1) if len(looks) > 1 else '') + '.png'
        if last is None: r['nopage'].append(m[2])
        elif not last:
            if len(looks) > 1: r['late'].append(m[2] + ' [' + '; '.join(looks[0] or ['no page']) + '; there after %d looks]' % len(looks))
        elif last[0].startswith('STUCK'): r['stuck'].append(m[2] + ' ' + last[0])
        else: r['stay'].append(m[2] + ' [' + '; '.join(last) + ']')
        if last or last is None or len(looks) > 1: BAD.add(f); BAD.add(g)
    return ['## painted?'] + ['  %s: %d pictures looked at | MISSING AND STAYS MISSING: %d %s | late: %d %s | Mac stuck: %d %s | page not found: %d %s%s' % (t, r['looked'], len(r['stay']), ' '.join(r['stay']), len(r['late']), ' '.join(r['late']), len(r['stuck']), ' '.join(r['stuck']), len(r['nopage']), ' '.join(r['nopage']), '' if r['looked'] else ' <-- NOTHING WAS CHECKED') for t, r in T.items()]
