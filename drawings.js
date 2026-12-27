/* The drawings made of small squares, the line under each one, and what a press does. */
/* ---------- squares ---------- */
/* N: room for the largest drawing. LINES: one square for each line in the bank statements */
const N = 3624,
  LINES = 3531,
  cv = document.getElementById('c'),
  g = cv.getContext('2d'),
  $ = s => document.querySelector(s);

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, dpr = 1, small = false, B = { x: 0, y: 0, w: 1, h: 1 };
const rnd = (s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s)) ^ s >>> 7) >>> 0)(20261222),
  R = Array.from({ length: N * 4 }, () => rnd() / 4294967296);

const F32 = () => new Float32Array(N),
  cx = F32(), cy = F32(), cz = F32(), cw = F32(), ch = F32(), ca = F32(), kick = F32(), sx = F32(),
  sy = F32(), ss = F32(), key = F32(),
  ord = Uint16Array.from({ length: N }, (_, i) => i);

const speed = Float32Array.from({ length: N }, (_, i) => .05 + .075 * R[i]);

/* a drawing: positions around the middle of the box, sizes, blue or not */
const mk = o => Object.assign({
  x: F32(), y: F32(), z: F32(), w: F32(), h: F32(),
  a: F32().fill(1),
  t: new Uint8Array(N),
  labels: [], cl: null, rx: 0, ry: 0, spin: 0, flat: false, n: 0
}, o);

const put = (T, x, y, z, w, hot = 0, a = 1, h = w) => {
  const i = T.n++;
  if (i >= N) return;
  T.x[i] = x;
  T.y[i] = y;
  T.z[i] = z;
  T.w[i] = w;
  T.h[i] = h;
  T.t[i] = hot;
  T.a[i] = a
};

const end = T => {
  while (T.n < N) put(T, 0, 0, 0, 0, 0, 0);
  return T
};

const S = () => Math.min(B.w, B.h),
  gauss = i =>
    Math.sqrt(-2 * Math.log(R[i % (4 * N)] + 1e-6)) * Math.cos(6.283 * R[(i + N) % (4 * N)]);

/* a solid block of nx·ny·nz squares, d wide */
const block = (T, x, y, z, nx, ny, nz, s, hot = 0, a = 1, f = .56) => {
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++)
        put(
          T, x + (i - (nx - 1) / 2) * s, y + (j - (ny - 1) / 2) * s, z + (k - (nz - 1) / 2) * s,
          s * f, hot, a
        )
};

const pick = (n, k, i) => {
  const s = new Set();
  while (s.size < k) s.add(Math.floor(R[i++ % (4 * N)] * n));
  return s
};

const OUT = pick(143, 20, 50),
  ODD = pick(3600, 26, 400),
  GONE = pick(2989, 939, 700);
const MONTHS = [
  47, 54, 62, 59, 72, 46, 82, 80, 58, 61, 55, 24,
  39, 48, 44, 63, 94, 44, 45, 48, 40, 41, 49, 48,
  53, 70, 50, 62, 70, 96, 34, 62, 37, 61, 33, 42,
  42, 44, 54, 74, 86, 78, 57, 53, 44, 34, 36, 69,
  81, 93, 117, 101, 131, 133, 76, 42, 72, 41
];
const MN = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'
];

const FR = [['Ana', 1], ['Bruno', 1], ['Carla', 1], ['Diogo', 0], ['Eva', 1]],
  OFF = new Set([17]),
  ST = { cube: 1, check: 0, funnel: 0, rubik: 0, sun: 0, links: 0, hello: 0, door: -1 };

function words(lines, sq) {
  const T = mk({ flat: true }),
    o = document.createElement('canvas'),
    q = o.getContext('2d', { willReadFrequently: true }),
    F = '900 ' + (sq || 'expanded') + ' 100px Archivo,Bahnschrift,Arial',
    bw = B.w * .98,
    bh = B.h * .8;
  q.font = F;
  const m = lines.map(t => {
      const z = q.measureText(t);
      return {
        t,
        w: z.actualBoundingBoxRight + z.actualBoundingBoxLeft,
        l: z.actualBoundingBoxLeft,
        u: z.actualBoundingBoxAscent,
        d: z.actualBoundingBoxDescent
      }
    }),
    gap = bh * .05;
  const tot = m.reduce((s, z) => s + (z.u + z.d) * bw / z.w, 0) + gap * (m.length - 1),
    f = Math.min(1, bh / tot);
  o.width = Math.ceil(bw);
  o.height = Math.ceil(Math.min(bh, tot * f) + 2);
  let y = 0;
  m.forEach(z => {
    const k = bw / z.w * f;
    q.setTransform(k, 0, 0, k, z.l * k + (bw - z.w * k) / 2, y + z.u * k);
    q.font = F;
    q.fillText(z.t, 0, 0);
    y += (z.u + z.d) * k + gap * f
  });
  const D = q.getImageData(0, 0, o.width, o.height).data,
    at = (x, y) => D[((y | 0) * o.width + (x | 0)) * 4 + 3] > 120,
    pts = s => {
      const P = [];
      for (let x = s / 2; x < o.width; x += s)
        for (let y = s / 2; y < o.height; y += s) if (at(x, y)) P.push([x, y]);
      return P
    };
  let lo = 2, hi = 40;
  for (let i = 0; i < 15; i++) {
    const s = (lo + hi) / 2;
    pts(s).length > N ? lo = s : hi = s
  }
  for (const p of pts(hi)) put(T, p[0] - o.width / 2, p[1] - o.height / 2, 0, hi * .84);
  return end(T)
}

function disc(k) {
  const T = mk({ rx: .95, spin: .22 }),
    r1 = S() * .47,
    r0 = r1 * .22,
    s = (r1 - r0) / 24,
    list = [];
  for (let j = 0; j < 60 && list.length < 2989; j++) {
    const r = r0 + (j % 24) * s, c = Math.floor(6.283 * r / s), lay = j / 24 | 0;
    for (let q = 0; q < c && list.length < 2989; q++)
      list.push([r * Math.cos(q / c * 6.283), lay * s * 1.3, r * Math.sin(q / c * 6.283)])
  }
  let n = 0;
  for (let i = 0; i < 2989; i++) {
    const o = GONE.has(i);
    if (k === 2 && o) {
      const p = list[i];
      put(T, p[0] * 3, p[1] - S() * .5 * R[i], p[2] * 3, s * .8, 1, 0);
      continue
    }
    const p = list[k === 2 ? n++ : i];
    put(T, p[0], p[1], p[2], s * .66, o && k === 1 ? 1 : 0)
  }
  return end(T)
}

function building(T, x, y, z, nx, ny, nz, s, a = 1, hotf) {
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++) {
        if (i && i < nx - 1 && k && k < nz - 1 && j) continue;
        const win =
          (j % 4 === 1 || j % 4 === 2) &&
          (
            (i % 3 === 1 && (k === 0 || k === nz - 1)) || (k % 3 === 1 && (i === 0 || i === nx - 1))
          );
        const hot = hotf && hotf(i, j, k);
        if (win && !hot) continue;
        put(
          T, x + (i - (nx - 1) / 2) * s, y - (ny - 1 - j) * s, z + (k - (nz - 1) / 2) * s, s * .64,
          hot ? 1 : 0, a
        )
      }
}

const MAKE = {
  cube() {
    if (!ST.cube) {
      const T = mk({ spin: .12 }), r = S() * .52;
      for (let i = 0; i < LINES; i++) {
        const u = R[i] * 2 - 1,
          a = R[i + N] * 6.283,
          q = Math.sqrt(1 - u * u),
          d = r * (.35 + .75 * R[i + 2 * N]);
        put(T, d * q * Math.cos(a), d * u, d * q * Math.sin(a), 4 + 5 * R[i + 3 * N])
      }
      return end(T)
    }
    const T = mk({ rx: .5, ry: .6, spin: .28 }), s = S() * .56 / 15;
    block(T, 0, 0, 0, 15, 16, 15, s);
    for (let q = 0, h = 3600 - LINES; h; q++) {
      const i = q / 240 | 0, j = (q / 15 | 0) % 16, k = q % 15;
      if (i > 4 && i < 10 && j > 4 && j < 11 && k > 4 && k < 10) {
        T.a[q] = T.w[q] = T.h[q] = 0;
        h--
      }
    }
    return end(T)
  },

  pyramid() {
    const T = mk({ rx: .32, ry: .55, spin: .16 }),
      d = Math.min(B.w / 6.6, B.h / 6),
      s = d * .84 / 6;
    for (let l = 0; l < 4; l++) {
      const c = 4 - l;
      for (let i = 0; i < c; i++)
        for (let k = 0; k < c; k++)
          block(T, (i - (c - 1) / 2) * d, d * 1.25 - l * d * .78, (k - (c - 1) / 2) * d, 6, 4, 5, s)
    }
    return end(T)
  },

  check() {
    const T = mk({ flat: true, rx: .12, ry: -.3 }), q = B.h < 200 ? 36 : 60,
      c = 3600 / q,
      s = Math.min(B.w * .86 / c, B.h * (q < 60 ? .78 : .86) / q);
    for (let i = 0; i < 3600; i++) {
      const o = ODD.has(i) && !ST.check;
      put(
        T, ((i / q | 0) - (c - 1) / 2) * s, ((i % q) - (q - 1) / 2) * s, o ? -(small ? S() * .16 : Math.min(150, W * .125)) * (1 + .6 * R[i]) : 0,
        o ? s * 1.9 : s * .84, o ? 1 : 0
      )
    }
    return end(T)
  },

  ring() {
    const T = mk({ rx: .55, spin: .2 }), r = Math.min(B.w * .37, B.h * .56), s = r * .033;
    for (let q = 0; q < 12; q++) {
      const a = q / 12 * 6.283;
      block(T, r * Math.cos(a), 0, r * Math.sin(a), 6, 8, 6, s, q === 0 ? 1 : 0)
    }
    block(T, 0, r * .05, 0, 13, 1, 13, r * .079);
    return end(T)
  },

  lanes() {
    const T = mk({ flat: true, rx: .1, ry: .38 }),
      n = B.h < 200 ? 6 : 12,
      c = 1200 / n,
      s = B.w * .9 / c,
      gy = B.h * .78 / n;
    for (let l = 0; l < n; l++)
      for (let j = 0; j < c * 3; j++)
        put(
          T, ((j / 3 | 0) - (c - 1) / 2) * s, (l - (n - 1) / 2) * gy + (j % 3 - 1) * s,
          (l - (n - 1) / 2) * 9, s * .84
        );
    return end(T)
  },

  funnel() {
    const T = mk({ rx: .12, spin: .3 }), h = B.h * .82, r = S() * .36;
    for (let i = 0; i < N; i++) {
      const u = R[i], a = R[i + N] * 6.283, q = Math.sqrt(R[i + 2 * N]);
      let y, m;
      if (ST.funnel) {
        y = (u - .5) * h;
        m = r * .5
      } else if (u < .86) {
        y = -h / 2 + Math.pow(u / .86, .8) * h * .52;
        m = r * (1 - .88 * Math.pow((y + h / 2) / (h * .52), 1.5))
      } else if (u < .92) {
        y = h * .02 + (u - .86) / .06 * h * .16;
        m = r * .1
      } else {
        y = h * .2 + (u - .92) / .08 * h * .28;
        m = r * .16 + r * .5 * (u - .92) / .08
      }
      const near = !ST.funnel && y > -h * .12 && y < h * .05;
      put(T, m * q * Math.cos(a), y, m * q * Math.sin(a), S() * .0125, near ? 1 : 0)
    }
    return T
  },

  bars() {
    const T = mk({ rx: .3, ry: -.42, spin: 0 }),
      h = [5, 6, 5.4, 6.8, 7.4, 6.9, 8.3, 9, 9.9, 9.3, 10.8, 12],
      sum = h.reduce((a, c) => a + c),
      bw = B.w * .9 / 12,
      low = B.h < 110,
      s = Math.min(bw * .8 / 4, B.h * (low ? .66 : .78) / (N * 12 / sum / 16));
    h.forEach((v, q) => {
      const n = Math.floor(N * v / sum / 16);
      for (let j = 0; j < n * 16; j++)
        put(
          T, (q - 5.5) * bw + (j % 4 - 1.5) * s, B.h * (low ? .24 : small ? .33 : .3) - ((j / 16 | 0) + .5) * s,
          ((j % 16 / 4 | 0) - 1.5) * s, s * .6
        )
    });
    return end(T)
  },

  two() {
    const T = mk({ rx: .15, ry: .2 }), r = Math.min(S() * .25, B.w * .23);
    for (const [x, n, h] of [[-1, N / 2 | 0, 1], [1, N - (N / 2 | 0), 0]])
      for (let i = 0; i < n; i++) {
        const u = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - u * u);
        put(T, x * B.w * .24 + r * q * Math.cos(a), r * u, r * q * Math.sin(a), S() * .0125, h)
      }
    T.sway = .4;
    return end(T)
  },

  three() {
    const T = mk({ rx: .1, ry: 0, spin: 0 }),
      r = S() * .19,
      low = small ? .04 : .12,
      P = [
        [-B.w * .27, B.h * low, 1500, r, 0, 'Claude builds'],
        [B.w * .27, B.h * low, 1200, r * .86, 0, 'another AI checks'],
        [0, -B.h * (small ? .25 : .2), 900, r * .74, 1, 'I decide']
      ];
    for (const p of P) {
      for (let i = 0; i < p[2]; i++) {
        const u = 1 - 2 * (i + .5) / p[2], a = i * 2.39996, q = Math.sqrt(1 - u * u);
        put(
          T, p[0] + p[3] * q * Math.cos(a), p[1] + p[3] * u, p[3] * q * Math.sin(a), S() * .0115,
          p[4]
        )
      }
      T.labels.push([p[5], p[0], p[1] + p[3] + (small ? 15 : 24), 0])
    }
    T.sway = .5;
    return end(T)
  },

  wall() {
    const T = mk({ rx: .1, ry: -.6 }), s = B.h * .78 / 44;
    for (let i = 0; i < 34; i++)
      for (let j = 0; j < 44; j++) put(T, S() * .15, (j - 21.5) * s, (i - 16.5) * s, s * .84);
    for (let i = 0; i < 1500; i++)
      put(T, S() * (.02 - .44 * R[i]), gauss(i) * B.h * .13, gauss(i + 900) * B.h * .13, s * .62);
    for (let i = 0; i < 90; i++)
      put(T, S() * .15 - s * 1.4, gauss(i + 50) * B.h * .12, gauss(i + 300) * B.h * .12, s * 1.15, 1);
    return end(T)
  },

  rubik() {
    const T = mk({ rx: .45, ry: .6 }), d = S() * .19, s = d * .8 / 5;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) {
          const o = i === 0 && j === 0 && k === 0 && !ST.rubik;
          block(
            T, (i - 1) * d - (o ? d * .62 : 0), (j - 1) * d - (o ? d * .42 : 0),
            (k - 1) * d - (o ? d * .3 : 0), 5, 5, 5, s, o ? 1 : 0
          )
        }
    T.sway = .35;
    return end(T)
  },

  phone() {
    const T = mk({ flat: true, still: true }), p = phoneBox(), s = small ? 4 : 7;
    let i = 0;
    for (let r = 0; r < 3; r++) {
      const w = p.w + (r * 2 + 1) * s + 6,
        h = p.h + (r * 2 + 1) * s + 6,
        c = Math.floor(w / s),
        d = Math.floor(h / s);
      for (let q = 0; q < c; q++) {
        put(T, -w / 2 + (q + .5) * w / c, -h / 2, 0, s * .8);
        put(T, -w / 2 + (q + .5) * w / c, h / 2, 0, s * .8)
      }
      for (let q = 0; q < d; q++) {
        put(T, -w / 2, -h / 2 + (q + .5) * h / d, 0, s * .8);
        put(T, w / 2, -h / 2 + (q + .5) * h / d, 0, s * .8)
      }
    }
    if (small)
      for (let q = 0; q < 8; q++)
        for (let j = 0, c = Math.round(p.w / 5 * (.86 - .09 * q)); j < c; j++)
          for (let e = 0; e < 2; e++)
            put(T, -p.w * .43 + j * 5, -p.h * .38 + q * p.h * .108 + e * 5, 0, 4, q === 0 ? 1 : 0);
    /* on a phone the frame is small: clean, without the loose squares */
    if (small) return end(T);
    while (T.n < N) {
      i = T.n;
      const a = R[i] * 6.283,
        far =
          28 +
          Math.pow(R[i + N], 2.4) * Math.min(S() * .34, Math.max(20, (B.w - p.w) / 2 - 14)),
        ux = Math.cos(a),
        uy = Math.sin(a),
        e = Math.min(
          (p.w / 2) / Math.max(.001, Math.abs(ux)),
          (p.h / 2) / Math.max(.001, Math.abs(uy))
        );
      put(
        T, ux * (e + far), uy * (e + 14 + (far - 28) * .14), 0, s * .8 * (1 - .6 * R[i + N]), 0,
        1 - .75 * R[i + N]
      )
    }
    return T
  },

  crowd() {
    const T = mk({ rx: .2, spin: .14 }), s = S() * .0125;
    for (let q = 0; q < 40; q++)
      block(
        T, (R[q] - .5) * B.w * .62, (R[q + 99] - .5) * B.h * .66, (R[q + 200] - .5) * S() * .55, 3,
        6, 5, s, q % 7 === 3 ? 1 : 0
      );
    return end(T)
  },

  nine() {
    const T = mk({ rx: .42, ry: .5, spin: .12 }), d = Math.min(B.w * .25, B.h * .36), s = d * .78 / 12;
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 3; k++) block(T, (i - 1) * d, 0, (k - 1) * d, 10, 4, 10, s);
    return end(T)
  },

  players() {
    const T = mk({ flat: true, rx: .2, ry: -.25 }),
      dx = B.w * .92 / 8,
      dy = B.h * .78 / 5,
      s = Math.min(dx * .72 / 9, dy * .72 / 10);
    T.cl = [];
    for (let q = 0; q < 40; q++) {
      const x = ((q % 8) - 3.5) * dx, y = ((q / 8 | 0) - 2) * dy, o = OFF.has(q);
      T.cl.push([x, y, 0, q]);
      for (let i = 0; i < 90; i++) {
        const a = i % 9, b = i / 9 | 0, edge = a === 0 || a === 8 || b === 0 || b === 9;
        put(
          T, x + (a - 4) * s, y + (b - 4.5) * s, o ? 170 : 0, s * .84, o ? 1 : 0,
          o && !edge ? 0 : 1
        )
      }
    }
    return end(T)
  },

  disc0: () => disc(0),
  disc1: () => disc(1),
  disc2: () => disc(2),

  pilot() {
    const T = mk({ flat: true, rx: .25, ry: .32 }),
      d = Math.min(B.w * .94 / 7, B.h * .84 / 6),
      s = d * .78 / 9;
    for (let q = 0; q < 41; q++)
      for (let i = 0; i < 81; i++)
        put(
          T,
          ((q % 7) - 3) * d + (i % 9 - 4) * s,
          ((q / 7 | 0) - 2.5) * d + ((i / 9 | 0) - 4) * s,
          -R[q] * 60,
          s * .84
        );
    return end(T)
  },

  paid(all) {
    const T = mk({ flat: true, still: true }),
      lw = all === 0 ? 0 : small ? (W >= 600 ? 140 : 92) : 112,
      rh = B.h * .86 / 5,
      bh = rh * .64,
      bw = B.w * .96 - lw,
      s = Math.sqrt(bw * bh / 724),
      c = Math.floor(bw / s),
      r = Math.floor(724 / c);
    FR.forEach((f, q) => {
      const ok = f[1] && all !== 0;
      for (let j = 0; j < c * r; j++) {
        const a = j / r | 0,
          b = j % r,
          e = a === 0 || a === c - 1 || b === 0 || b === r - 1;
        put(
          T, -B.w * .48 + lw + a * s, -B.h * .43 + q * rh + b * s + s / 2, 0, ok || e ? s * .84 : 0,
          ok ? 0 : 1, ok || e ? 1 : 0
        )
      }
    });
    return end(T)
  },

  paid0: () => MAKE.paid(0),

  count() {
    const T = mk({ flat: true, rx: .12, ry: .2 }),
      /* as wide as the room, unless the two rows would then run into each other */
      wide = Math.min(B.w * .88, B.h * (small ? .92 : 1.08)),
      up = -B.h * (small ? .22 : .2),
      low = B.h * (small ? .28 : .2),
      u = wide / 3,
      s = u * .86 / 24;
    for (let q = 0; q < 3; q++)
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 24; j++)
          put(T, (q - 1) * u + (i - 11.5) * s, up + (j - 11.5) * s, 0, s * .84);
    const n = 1728, c = 72, s2 = wide * .977 / 72;
    for (let i = 0; i < n; i++)
      put(T, ((i % c) - 35.5) * s2, low + ((i / c | 0) - 11.5) * s2, 0, s2 * .84, 1);
    /* in a low room the names would run into the squares; the line under the drawing says it */
    if (B.h > 170) T.labels = [
      ['three payments', -wide * .489, up - 12.5 * s - 14, 0],
      ['one payment, the same share', -wide * .489, low - 12 * s2 - 14, 0]
    ];
    T.left = true;
    return end(T)
  },

  house() {
    const T = mk({ rx: .3, ry: .62, spin: .13 }), s = S() * .86 / 36;
    building(T, 0, S() * .4, 0, 19, 33, 16, s, 1, (i, j, k) =>
      j > 28 && i < 10 && (k === 0 || k === 15 || i === 0 || j === 29 || j === 32));
    return end(T)
  },

  claims() {
    const T = mk({ flat: true, rx: .18, ry: -.34 }),
      d = Math.min(B.w * .94 / 8, B.h * .84 / 6),
      s = d * .74 / 9;
    for (let q = 0; q < 47; q++)
      for (let i = 0; i < 72; i++)
        put(
          T,
          ((q % 8) - 3.5) * d + (i % 9 - 4) * s,
          ((q / 8 | 0) - 2.5) * d + ((i / 9 | 0) - 3.5) * s,
          0,
          s * .84,
          i < 9 && R[q + 500] < .6 ? 1 : 0
        );
    return end(T)
  },

  sun() {
    const T = mk({ rx: .34, ry: .35 }), s = S() * .0178, y0 = S() * .26, on = ST.sun;
    building(T, -S() * .2, y0, 0, 9, 13, 8, s, 1, (i, j, k) =>
      i === 8 && j > 8 && j < 12 && k > 2 && k < 6);
    const m = T.n;
    for (const z of [-S() * .22, S() * .16]) {
      const n0 = T.n;
      building(T, S() * .2, y0, z, 9, on ? 25 : 1, 11, s, on ? .9 : .45);
      while (T.n < n0 + 720)
        put(
          T, S() * .2 + (R[T.n] - .5) * 9 * s, y0 + 4, z + (R[T.n + N] - .5) * 11 * s, s * .5, 0,
          on ? 0 : .5
        )
    }
    while (T.n < N) {
      const i = T.n,
        u = R[i],
        lost = R[i + 2 * N] < .667 && on,
        k = (R[i + N] - .5) * S() * .42;
      let q = lost ? .62 + .38 * u : u;
      put(
        T,
        -S() * .1 + q * S() * .6,
        y0 - S() * .05 - q * S() * .6 + (R[i + 3 * N] - .5) * S() * .06,
        k * (.35 + q * .65),
        s * .62,
        1,
        lost ? .42 : 1
      )
    }
    T.sway = .35;
    return T
  },

  heaps() {
    const T = mk({ rx: .15, ry: 0 }),
      P = [
        [-.27, -.3, 'bank statements'],
        [.25, -.32, 'meal card'],
        [-.02, -.04, 'bills'],
        [-.29, .2, 'receipts'],
        [.28, .18, 'emails']
      ];
    P.forEach((p, q) => {
      for (let i = 0; i < 724; i++) {
        const j = q * 724 + i,
          a = R[j] * 6.283,
          c = 2 * R[j + N] - 1,
          e = S() * .135 * Math.pow(R[j + 2 * N], .6),
          f = e * Math.sqrt(1 - c * c);
        put(
          T, p[0] * B.w + f * Math.cos(a), p[1] * B.h + e * c, f * Math.sin(a), S() * .013
        )
      }
      T.labels.push([p[2], p[0] * B.w, p[1] * B.h + S() * (small ? .22 : .19), 0])
    });
    T.sway = .4;
    return end(T)
  },

  months() {
    const T = mk({ rx: .5, ry: -.5 }),
      px = Math.min(B.w * .72 / 12, B.h * .078),
      pz = px * 1.6,
      s = px * .74 / 3,
      low = S() * (small ? .16 : .08);
    T.cl = [];
    MONTHS.forEach((c, m) => {
      const x = (m % 12 - 5.5) * px, z = (2 - (m / 12 | 0)) * pz * -1;
      T.cl.push([x, low - S() * .02 - c / 18 * s, z, `<b>${MN[m%12]} ${2022+(m/12|0)}</b>: ${c} lines`]);
      for (let j = 0; j < c; j++)
        put(
          T, x + (j % 3 - 1) * s, low - ((j / 9 | 0) + .5) * s, z + ((j % 9 / 3 | 0) - 1) * s,
          s * .62
        )
    });
    /* where the rows are close together, only the first and the last year */
    for (let y = 0; y < 5 && B.h > 100; y += W >= 600 ? 1 : 4)
      T.labels.push([String(2022 + y), -7.1 * px, low, (y - 2) * pz]);
    T.sway = .25;
    return end(T)
  },

  links() {
    const on = ST.links,
      T = mk({ flat: true, rx: .14, ry: -.24 }),
      d = Math.min(B.w * .96 / 13, B.h * .86 / 11),
      s = d * .82 / 5;
    let n = 0;
    for (let q = 0; q < 143; q++) {
      const o = OUT.has(q),
        out = o && on,
        k = out ? .6 : 1,
        x = out ? (n++ - 9.5) * d * .64 : ((q % 13) - 6) * d,
        y = out ? d * 5.75 : ((q / 13 | 0) - 5 - (on ? .5 : 0)) * d;
      for (let i = 0; i < 25; i++)
        put(T, x + (i % 5 - 2) * s * k, y + ((i / 5 | 0) - 2) * s * k, 0, s * .86 * k, o ? 1 : 0)
    }
    return end(T)
  },

  phases() {
    const T = mk({ flat: true, rx: .1, ry: .16 }),
      L = ['goals', 'measurements', 'options', 'design', 'preparation', 'works'],
      bw = B.w * .42,
      rh = B.h * .86 / 6,
      s = Math.min(bw / 60, rh * .62 / 10);
    L.forEach((t, q) => {
      const x0 = -B.w * .48 + q * B.w * .108, y = (q - 2.5) * rh;
      for (let i = 0; i < 600; i++)
        put(T, x0 + (i / 10 | 0) * s + s / 2, y + (i % 10 - 4.5) * s, 0, s * .84, q === 0 ? 1 : 0);
      const d = q < 3 ? 1 : -1, g = t.length * (small ? 3.7 : 4.7) + 10;
      if (B.h > 120) T.labels.push([t, d > 0 ? x0 + 60 * s + g : x0 - g, y, 0])
    });
    return end(T)
  },

  mail() {
    const on = ST.mail,
      T = mk({ flat: true, rx: .12, ry: on ? .2 : .3 }),
      C = [36, 30, 30, 24],
      cw = B.w * .94 / 4,
      e = Math.min(cw / 3.25, B.h * .76 / 11),
      s = e * .86 / 6;
    let q = 0;
    C.forEach((n, c) => {
      for (let k = 0; k < n; k++, q++) {
        const x = on ? (c - 1.5) * cw + (k % 3 - 1) * e : (R[q * 7] - .5) * B.w * .86,
          y = on ? B.h * .34 - (k / 3 | 0) * e * .86 : (R[q * 7 + 3] - .5) * B.h * .74,
          z = on ? 0 : (R[q * 7 + 5] - .5) * S() * .6;
        for (let i = 0; i < 30; i++)
          put(T, x + (i % 6 - 2.5) * s, y + ((i / 6 | 0) - 2) * s, z, s * .84, on && i < 6 ? 1 : 0)
      }
    });
    if (on)
      T.labels = ['receipts', 'bills', 'bank', 'other'].map((t, c) => [
        t,
        (c - 1.5) * cw,
        B.h * .34 + e * .5 + (small ? 12 : 22),
        0
      ]);
    return end(T)
  },

  wave() {
    const T = mk({ rx: .78, ry: .5, spin: .1 }), s = S() * .78 / 60;
    for (let i = 0; i < 3600; i++)
      put(T, ((i / 60 | 0) - 29.5) * s, 0, ((i % 60) - 29.5) * s, s * .7);
    end(T);
    T.dyn = (i, t) => {
      if (i >= 3600) return 0;
      const r = Math.hypot(T.x[i], T.z[i]) / s * .42;
      return -Math.sin(r - t * 2.2) / (r * .35 + 1) * S() * .2
    };
    return T
  },

  sum: () => words(['2+2', '=4']),

  ball() {
    const T = mk({ rx: .25, ry: .5, spin: .7 }), r = S() * .25;
    for (let i = 0; i < 3600; i++) {
      const u = 1 - 2 * (i + .5) / 3600, a = i * 2.39996, q = Math.pow(1 - u * u, .62);
      const y = r * q * Math.cos(a), z = r * q * Math.sin(a), x = r * 1.62 * u;
      const seam =
        Math.abs(z) < r * .035 ||
        Math.abs(y) < r * .035 ||
        (
          y < 0 && Math.abs(x) < r * .42 && Math.abs(z) < r * .13 && Math.abs((x / r * 9) % 1) < .42
        );
      put(T, x, y, z, S() * .013, seam ? 1 : 0)
    }
    return end(T)
  },

  hello: () => words([['OLÁ', 'HELLO', 'HOLA'][ST.hello]]),

  /* the start page: one drawing in each door, turning on its own. Each has its own colour (2, 3, 4: site.js), and the one that is pointed at grows */
  doors() {
    const T = mk({ fix: true }), F = [...document.querySelectorAll('.doors i')], P = [];
    const bars = q => {
      for (let i = 0; i < 7; i++)
        for (let k = 0; k < 7; k++) {
          const h = 2 + Math.round((i + k) * .62 + 2.2 * R[i * 7 + k + 60]);
          for (let j = 0; j < h; j++) P.push([q, (i - 3) * 1.5, 5.6 - j, (k - 3) * 1.5, j > h - 3 ? 1 : 0, 1.05])
        }
    };
    const cube = q => {
      const n = 11, c = (n - 1) / 2;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          for (let k = 0; k < n; k++)
            if (!i || !j || !k || i === n - 1 || j === n - 1 || k === n - 1)
              P.push([q, i - c, j - c, k - c, R[P.length + 900] < .25 ? 1 : 0, 1])
    };
    /* a room without its roof: two walls with windows, a row of cupboards, a table */
    const roomy = q => {
      const X = 17, Z = 13, u = .82, at = (x, y, z, h) => P.push([q, (x - 8) * u, 3.2 - y * u, (z - 6) * u, h, u]);
      for (let x = 0; x < X; x++) for (let z = 0; z < Z; z++) at(x, 0, z, 0);
      for (let y = 1; y < 9; y++) {
        for (let x = 0; x < X; x++) if (!(y > 3 && y < 7 && (x > 9 && x < 15))) at(x, y, 0, 0);
        for (let z = 1; z < Z; z++) if (!(y < 7 && z > 8 && z < 12)) at(0, y, z, 0)
      }
      for (let x = 2; x < X; x++) for (let y = 1; y < 4; y++) { at(x, y, 3, 1); if (y === 3) for (let z = 1; z < 3; z++) at(x, y, z, 1) }
      for (let x = 7; x < 12; x++) for (let z = 7; z < 10; z++) at(x, 3, z, 0);
      for (const [x, z] of [[7, 7], [11, 7], [7, 9], [11, 9]]) for (let y = 1; y < 3; y++) at(x, y, z, 0)
    };
    bars(0);
    cube(1);
    roomy(2);
    T.P = P;
    const s = F.map(f => {
      let x = f.offsetWidth / 2, y = f.offsetHeight / 2, e = f;
      while (e && e.id !== 'text') { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent }
      const t = document.getElementById('text');
      return { x: x + t.offsetLeft - B.x - B.w / 2, y: y + t.offsetTop - B.y - B.h / 2, r: Math.min(f.offsetWidth / 21, f.offsetHeight / 17.5) }
    });
    /* called for every picture: t in seconds */
    const g = [1, 1, 1], d = [1, 1, 1], tilt = [.5, .56, .62], start = [.42, .6, 2.5];
    let was = 0, a = start.slice();
    T.go = t => {
      const dt = Math.min(.1, t - was || 0);
      was = t;
      for (let q = 0; q < 3; q++) {
        const on = ST.door === q, off = ST.door > -1 && !on;
        g[q] += ((on ? 1.13 : 1) - g[q]) * (still ? 1 : .12);
        d[q] += ((off ? .42 : 1) - d[q]) * (still ? 1 : .12);
        /* the room swings a little, so that its open side is always in front */
        if (q < 2) a[q] += dt * (on ? .85 : .2);
        else a[q] = start[q] + Math.sin(t * (still ? 0 : .35)) * .42
      }
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = p[0], z = s[q];
        if (!z || !z.r) { T.a[i] = 0; continue }
        const c = Math.cos(a[q]), n = Math.sin(a[q]), ct = Math.cos(tilt[q]), st = Math.sin(tilt[q]),
          x = p[1] * c + p[3] * n, w = p[3] * c - p[1] * n, y = p[2] * ct + w * -st, k = p[2] * st + w * ct, r = z.r * g[q];
        T.x[i] = z.x + x * r;
        T.y[i] = z.y + y * r;
        T.z[i] = k * 3;
        T.w[i] = T.h[i] = Math.max(1.6, r * .62 * p[5]);
        T.a[i] = Math.max(.12, Math.min(1, (.62 - k * .055) * d[q]));
        T.t[i] = p[4] && (ST.door === q || ST.door < 0) ? q + 2 : 0
      }
    };
    T.go(0);
    T.n = P.length;
    return end(T)
  },

  sheet() {
    const T = mk({ flat: true, rx: .2, ry: .36 }),
      dx = B.w * .9 / 12,
      dy = B.h * .78 / 25,
      s = Math.min(dx * .86 / 6, dy * .8 / 2);
    for (let r = 0; r < 25; r++)
      for (let c = 0; c < 12; c++)
        for (let i = 0; i < 12; i++)
          put(
            T, (c - 5.5) * dx + (i % 6 - 2.5) * dx * .14, (r - 12) * dy + ((i / 6 | 0) - .5) * s,
            r === 0 ? -26 : 0, dx * .12, r === 0 ? 1 : 0, 1, s * .8
          );
    return end(T)
  },

  thanks: () => words(['OBRI', 'GADO'])
};

/* what a press on the drawing does, and the line under it */
const flip = k => () => { ST[k] = ST[k] ? 0 : 1 };

const ACT = {
  cube: flip('cube'),
  check: flip('check'),
  funnel: flip('funnel'),
  rubik: flip('rubik'),
  sun: flip('sun'),
  mail: flip('mail'),
  links: flip('links'),
  hello: () => { ST.hello = (ST.hello + 1) % 3 },

  players: c => {
    if (c) OFF.has(c[3]) ? OFF.delete(c[3]) : OFF.add(c[3])
  }
};

const D = ' A drawing, not real figures.';

const HINT = {
  doors: () => '',
  cube: () =>
    ST.cube
      ? '<b>Press the squares</b> to scatter them. Drag to turn.'
      : '<b>Press again</b> to put them back in order.',
  pyramid: () => 'One layer on top of the other. Drag to turn it.' + D,
  check: () =>
    (ST.check
      ? 'All in place. <b>Press</b> to take them out again.'
      : 'Some of these are out of place. <b>Press</b> to put them right.') +
    D,
  ring: () => 'A meeting with people from outside the company. Drag to turn it.' + D,
  lanes: () => 'Line by line, every day.' + D,
  funnel: () =>
    (ST.funnel
      ? 'Flowing. <b>Press</b> to see it stuck again.'
      : 'This is where it gets stuck. <b>Press</b> to open it up.') +
    D,
  bars: () => 'A sales trend. Drag to turn it.' + D,
  two: () => 'One problem, two sides working on it. In blue, mine.',
  three: () => 'Claude builds, a second AI checks the important work, and I decide.',
  wall: () => 'What needs my yes stops here.' + D,
  rubik: () =>
    ST.rubik
      ? '<b>27 test commands.</b> The gap is closed. Press to see it again.'
      : '<b>27 test commands, one gap.</b> Press to close it.',
  phone: () => '<b>Try it.</b> Press, swipe and search. Everything in it is invented.',
  crowd: () => 'Forty people, and in blue, the ones who look after the others.' + D,
  nine: () => '<b>Nine options</b>, down from “everything”.',
  players: () =>
    `<b>${40-OFF.size} of 40 are in.</b> ` +
    (OFF.size
      ? (OFF.size === 1
        ? 'The countdown of the one who left is paused.'
        : `The countdowns of the ${OFF.size} who left are paused.`)
      : 'Each block is a person. <b>Press</b> one to make them leave.') +
    D,
  disc0: () => '<b>59,782 files</b>, 456 GB. One square is 20 files.',
  pilot: () => '<b>41 files</b> first. One block is one file.',
  disc1: () => 'In blue: how many fewer files there were by 21 December. One square is 20 files.',
  disc2: () => '<b>40,994 files</b>, 394 GB, by 21 December. One square is 20 files.',
  paid0: () => 'Who has paid?' + D,
  count: () => 'The same amount, paid in two ways.' + D,

  paid: () => {
    const w = FR.filter(f => !f[1]).map(f => f[0]);
    return (w.length
      ? `<b>${5-w.length} of 5 have paid.</b> Waiting for ${w.length>1?w.slice(0,-1).join(', ')+' and '+w[w.length-1]:w[0]}.`
      : '<b>All five have paid.</b>') +
      ' Everything here is invented.'
  },

  phases: () => 'The six phases of the plan. In blue, where I am now.',
  house: () => 'One flat, in blue, in a building.' + D,
  claims: () => '<b>47 claims</b>, reviewed one by one. In blue: a drawing of the corrections.',
  sun: () =>
    (ST.sun
      ? '<b>With the buildings around</b>, about a third of the hours of direct sun in midwinter is left, by estimate. Press to remove them.'
      : 'The winter sun, in blue, on its way to the window. <b>Press</b> to add the buildings around.') +
    D,
  heaps: () => 'The same money, in five places.' + D,
  months: () =>
    '<b>Each square is one real line from my bank.</b> Point at a month, or drag to turn.',
  links: () =>
    ST.links
      ? '<b>123 kept, 20 removed.</b> Press to put them back.'
      : '<b>143 links.</b> The blue ones did not make sense. Press to take them out.',
  mail: () =>
    (ST.mail
      ? 'Every one has its label. <b>Press</b> to mix them again.'
      : 'Emails, just as they arrive. <b>Press</b> to sort them.') +
    D,
  wave: () => 'A wave, drawn point by point. Drag to turn it.',
  sum: () => '',
  ball: () => 'Drag it to spin it.',
  hello: () => '<b>Press</b> to change the language.',
  sheet: () => 'Rows and columns.',
  thanks: () => '“Thank you”, in Portuguese.'
};
