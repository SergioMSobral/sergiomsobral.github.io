'use strict';
/* The invented data in memory, the sums, and the small helpers that build the page. */
const $ = (s, r = document) => r.querySelector(s);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, p) => a + (b - a) * p;

const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const rubber = (d, dim) => {
  const s = Math.sign(d), a = Math.abs(d);
  return s * (1 - 1 / ((a * 0.55) / dim + 1)) * dim;
};

function h(sel, props, ...kids) {
  const parts = sel.split(/(?=[.#])/);
  const e = document.createElement(/^[.#]/.test(parts[0]) ? 'div' : parts.shift());
  for (const p of parts) {
    if (p[0] === '.') e.classList.add(p.slice(1));
    else e.id = p.slice(1);
  }
  if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) {
    kids.unshift(props);
    props = null;
  }
  if (props)
    for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'style') {
        if (typeof v === 'string') e.style.cssText = v;
        else
          for (const s in v)
            s.startsWith('--') ? e.style.setProperty(s, v[s]) : (e.style[s] = v[s]);
      } else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
  if (e.classList.contains('amt') && hidden()) e.setAttribute('aria-hidden', 'true');
  const add = (c) => {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(add);
    else e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  };
  kids.forEach(add);
  return e;
}

const svgEl = (str) => {
  const t = document.createElement('template');
  t.innerHTML = str.trim();
  return t.content.firstChild;
};

const hidden = () => typeof S !== 'undefined' && S.hide;

const spoken = (e, text, cents) => {
  e._al = [text, cents];
  e.classList.add('al');
  e.setAttribute('aria-label', text + (cents == null || hidden() ? '' : ', ' + eur(cents)));
  return e;
};

const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const plain = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONL = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'
];
const DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pad = (n) => String(n).padStart(2, '0');
const daysIn = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();

const addMonth = (m, n) => {
  const t = +m.slice(0, 4) * 12 + (+m.slice(5, 7) - 1) + n;
  return Math.floor(t / 12) + '-' + pad((t % 12) + 1);
};

const mName = (m) => MONL[+m.slice(5, 7) - 1];
const mShort = (m) => MON[+m.slice(5, 7) - 1];
const dShort = (d) => +d.slice(8, 10) + ' ' + mShort(d);
const dYear = (d) => dShort(d) + ' ' + d.slice(0, 4);
const dow = (d) => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)).getDay();
const dLong = (d) => DOWL[dow(d)] + ' ' + +d.slice(8, 10) + ' ' + mName(d);
const isoDay = (t) => t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
const num = (n) => n.toLocaleString('en-IE');

const eur = (c) =>
  (c < 0 ? '−' : '') +
  '€' +
  (Math.abs(c) / 100).toLocaleString('en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const eur0 = (c) =>
  (c < 0 ? '−' : '') + '€' + Math.round(Math.abs(c) / 100).toLocaleString('en-IE');

const amt = (c, cls = '') => h('span.amt', { class: 'amt ' + cls }, eur(c));

const txt = (s) => String(s == null ? '' : s)
  .split(/(€\s?\d[\d.,]*\d|€\s?\d|(?<![\d.,])\d+[.,]\d{2}(?![\d.,]))/)
  .filter(Boolean)
  .map((x) => (/^€|^\d+[.,]\d{2}$/.test(x) ? h('span.amt', x) : x));

const whole = (vals, total) => {
  const r = vals.map((v) => Math.round(v / 100)),
    d = Math.round(total / 100) - r.reduce((a, x) => a + x, 0);
  if (d && r.length) {
    const i = r[r.length - 1] + d >= 0 ? r.length - 1 : 0;
    r[i] += d;
  }
  return r.map((x) => x * 100);
};

const plural = (n, one, many) => num(n) + ' ' + (n === 1 ? one : many || one + 's');

const COL = {
  'Eating Out': '#e0795a',
  'Housing Bills': '#b08968',
  'Groceries': '#8cbf6a',
  'Transport': '#e3b341',
  'Technology': '#6ea8fe',
  'Travel': '#4fc1c9',
  'Clothing & Footwear': '#e88fb4',
  'Digital Services': '#9a8cff',
  'Health': '#ef6b73',
  'Gifts & Donations': '#f2a65a',
  'Home & Household': '#c2b280',
  'Leisure': '#f7d488',
  'To Be Classified': '#8b9198',
  'Sports': '#b6e36a'
};

const col = (c) => COL[c] || '#8b9198';

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

const NS = 'Not specified', PNK = 'Product Not Known', TBC = 'To Be Classified';

const ITEM_CATS = new Set([
  'Groceries', 'Technology', 'Home & Household', 'Gifts & Donations', 'Clothing & Footwear',
  'Sports', 'Digital Services'
]);
const SHOP_CATS = new Set(['Clothing & Footwear', 'Gifts & Donations']);

let M = null;

function buildModel(D) {
  const fix = (n) => (n && n.indexOf(TBC) === 0 ? TBC : n || '');
  const cntDay = (l) => (l[1] && l[1] !== l[0].slice(0, 7) ? l[1] + '-' + pad(daysIn(l[1])) : l[0]);
  const lines = D.lines.map((l, i) => ({
    n: i,
    g: D.grp[i] != null ? D.grp[i] : -1 - i,
    d: cntDay(l), pd: l[0], m: l[1], v: l[5],
    c: fix(D.cats[l[2]]),
    s: (l[3] != null && l[3] >= 0 && D.cats[l[3]]) || '',
    k: l[7] || '',
    lab: l[4] || '',
    shop: l[11] || '',
    place: l[13] || '',
    bank: l[10] || '',
    tags: l[6] || [],
    paid: l[8],
    back: l[9],
    kind: l[12] || '',
    raw: l,
  }));
  const byM = {}, groups = {};
  for (const l of lines) {
    (byM[l.m] = byM[l.m] || []).push(l);
    (groups[l.g] = groups[l.g] || []).push(l);
  }
  const tot = {};
  D.months.forEach((m, i) => { tot[m] = D.totals[i]; });
  const newest = D.newest_bank_date || D.exported_at.slice(0, 10);

  const isFee = (l) => /\bfee\b/i.test(l.lab) && l.lab !== l.shop;
  const pays = Object.values(groups)
    .map((ls) => {
      const main = ls.slice().sort((a, z) => (isFee(a) - isFee(z)) || z.v - a.v)[0];
      return {
        g: ls[0].g,
        lines: ls,
        v: ls.reduce((a, l) => a + l.v, 0),
        pd: ls[0].pd,
        title: main.shop || main.lab,
        place: main.place || (ls.find((l) => l.place) || {}).place || '',
        bank: main.bank, c: main.c, s: main.s, main
      };
    })
    .sort((a, z) => (a.pd < z.pd ? 1 : a.pd > z.pd ? -1 : z.g - a.g));
  const payOf = {}, same = {};
  pays.forEach((p) => {
    payOf[p.g] = p;
    const b = [p.pd, p.v, p.bank].join('|');
    same[b] = (same[b] || 0) + 1;
    p.key = b + '|' + same[b];
  });
  const byTitle = {};
  pays.forEach((p) => { (byTitle[p.title] = byTitle[p.title] || []).push(p); });
  const free = {};
  for (const f of D.free || [])
    if (f.length > 5 && f[5] != null && f[5] >= 0) (free[f[5]] = free[f[5]] || []).push(f);
  const years = [...new Set(D.months.map((m) => m.slice(0, 4)))];
  const cats = [...new Set(lines.map((l) => l.c))];
  const catCount = {};
  pays.forEach((p) => { catCount[p.c] = (catCount[p.c] || 0) + 1; });

  let check = null, older = null;
  if (D.to_check) {
    check = [];
    const seen = {}, used = new Set();
    for (const g of D.to_check.groups)
      for (const it of g.items) {
        const base = [it.date, it.cents, it.bank_text].join('|');
        seen[base] = (seen[base] || 0) + 1;
        const pay = pays.find((p) =>
          p.pd === it.date && p.bank === it.bank_text && p.v === it.cents && !used.has(p.g));
        if (pay) used.add(pay.g);
        check.push({
          key: pay ? pay.key : 'x|' + base + '|' + seen[base],
          date: it.date,
          cents: it.cents,
          name: it.name,
          bank: it.bank_text,
          why: it.why,
          group: g.id,
          person: g.id === 'unsorted_transfers',
          pay: pay || null,
          place: pay ? pay.place : ''
        });
      }
    for (const g of D.to_check.groups)
      if (g.older_count) older = { n: g.older_count, v: g.older_cents };
  }
  const last = D.months[D.months.length - 1];
  M = {
    D, lines, byM, groups, tot, newest, pays, payOf, byTitle, free, years, cats, catCount, check,
    older,
    first: D.months[0],
    last,
    cum: {}
  };
  return M;
}

const isRcpt = (l) => l.raw.length > 15 && !!l.raw[14];

const isItem = (l) => isRcpt(l) || (ITEM_CATS.has(l.c) && !!l.lab && !!l.shop && l.lab !== l.shop);

const noProd = (l) => ITEM_CATS.has(l.c) && l.c !== 'Digital Services' && !isItem(l);

const placeOf = (l) =>
  (SHOP_CATS.has(l.c) ? l.shop || l.lab : isItem(l) ? l.lab : noProd(l) ? PNK : l.shop || l.lab);

const FAKE = new URLSearchParams(location.search).get('today');
const now = () => (FAKE ? new Date(FAKE + 'T09:41:00') : new Date());

const lastMonth = () => {
  const c = isoDay(now()).slice(0, 7);
  return c > M.last ? c : M.last;
};

const monthList = () => {
  const a = [];
  for (let m = M.first; m <= lastMonth(); m = addMonth(m, 1)) a.push(m);
  return a;
};

const yearList = () => [...new Set(monthList().map((m) => m.slice(0, 4)))];

const perM = (id) => ({ k: 'm', id }), perY = (id) => ({ k: 'y', id });
const samePer = (a, b) => a && b && a.k === b.k && a.id === b.id;

const stepPer = (p, n) => {
  if (p.k === 'm') {
    const m = addMonth(p.id, n);
    return m < M.first || m > lastMonth() ? null : perM(m);
  }
  const y = String(+p.id + n);
  return yearList().includes(y) ? perY(y) : null;
};

const perLines = (p) =>
  (p.k === 'm' ? M.byM[p.id] || [] : M.lines.filter((l) => l.m.slice(0, 4) === p.id));

const perTotal = (p) => (p.k === 'm'
  ? M.tot[p.id] || 0
  : Object.keys(M.tot).reduce((a, m) => (m.slice(0, 4) === p.id ? a + M.tot[m] : a), 0));

const perName = (p, y) => (p.k === 'y'
  ? p.id
  : mName(p.id) +
    (y || p.id.slice(0, 4) !== lastMonth().slice(0, 4) ? ' ' + p.id.slice(0, 4) : ''));

const perShort = (p) => (p.k === 'y' ? p.id : mShort(p.id) + ' ' + p.id.slice(0, 4));

const cutDay = (m) => {
  const n = daysIn(m);
  if (m < M.newest.slice(0, 7)) return n;
  if (m > M.newest.slice(0, 7)) return 0;
  return Math.min(n, +M.newest.slice(8, 10));
};

const isPart = (m) => cutDay(m) < daysIn(m);
const sumTo = (ls, day) => ls.reduce((a, l) => (+l.d.slice(8, 10) <= day ? a + l.v : a), 0);

function cumOf(m) {
  if (M.cum[m]) return M.cum[m];
  const n = daysIn(m), a = Array(n).fill(0);
  for (const l of M.byM[m] || []) a[+l.d.slice(8, 10) - 1] += l.v;
  for (let i = 1; i < n; i++) a[i] += a[i - 1];
  return (M.cum[m] = a);
}

function compare(p, ls, pick) {
  if (p.k === 'y') {
    const ms = Object.keys(M.tot).filter((m) => m.slice(0, 4) === p.id && !isPart(m));
    if (ms.length < 2) return null;
    const t = ms.reduce(
      (a, m) => a + (pick ? (M.byM[m] || []).filter(pick).reduce((x, l) => x + l.v, 0) : M.tot[m]),
      0
    );
    return {
      kind: 'avg',
      v: Math.round(t / ms.length),
      text: ms.length === 12
        ? 'a month on average'
        : `a month on average, ${mShort(ms[0])} to ${mShort(ms[ms.length - 1])}`
    };
  }
  const pm = addMonth(p.id, -1);
  if (pm < M.first) return { kind: 'first', text: 'The first month here' };
  const prev = (M.byM[pm] || []).filter(pick || (() => true)),
    cur = ls.reduce((a, l) => a + l.v, 0);
  if (isPart(p.id)) {
    const cd = cutDay(p.id);
    if (!cd) return { kind: 'none', text: 'Nothing here yet' };
    const day = Math.min(cd, daysIn(pm));
    return diff(cur - sumTo(prev, day), day + ' ' + mShort(pm), true);
  }
  return diff(cur - prev.reduce((a, l) => a + l.v, 0), mName(pm));
}

const diff = (d, when, by) => ({
  kind: 'diff',
  d,
  v: Math.abs(d),
  word: d < 0 ? 'less' : 'more',
  when: (by ? 'by ' : '') + when
});

function cmpNode(c) {
  if (!c) return h('span');
  if (c.kind === 'diff')
    return c.d === 0
      ? h('span', 'The same as ' + c.when)
      : h('span', amt(c.v, 'on'), ` ${c.word} than ${c.when}`);
  if (c.kind === 'avg') return h('span', amt(c.v, 'on'), ' ' + c.text);
  return h('span', c.text);
}

const inPath = (path) => {
  const g = (k) => {
    const t = path.find((x) => x.k === k);
    return t && t.v;
  };
  const c = g('cat'), s = g('sub'), k = g('kind'), p = g('place');
  return (l) =>
    (c === undefined || l.c === c) &&
    (s === undefined || (l.s || NS) === s) &&
    (k === undefined || (l.k || NS) === k) &&
    (p === undefined || placeOf(l) === p);
};

function groupBy(ls, fn) {
  const g = {};
  for (const l of ls) {
    const k = fn(l), o = g[k] || (g[k] = { key: k, v: 0, set: new Set() });
    o.v += l.v;
    o.set.add(l.g);
  }
  return Object.values(g)
    .filter((o) => o.v !== 0)
    .map((o) => ({ key: o.key, v: o.v, n: o.set.size }))
    .sort((a, z) => (a.key === PNK) - (z.key === PNK) || z.v - a.v);
}

function drill(path, per) {
  let p = path.filter((x) => x.k !== 'other');
  const pl = perLines(per);
  for (;;) {
    const ls = pl.filter(inPath(p)), has = (k) => p.some((x) => x.k === k);
    let lv, items;
    if (has('place')) return { lv: 'pay', path: p, ls };
    if (!has('cat')) {
      lv = 'cat';
      items = groupBy(ls, (l) => l.c);
    } else if (!has('sub')) {
      lv = 'sub';
      items = groupBy(ls, (l) => l.s || NS);
    } else if (!has('kind') && ls.some((l) => l.k)) {
      lv = 'kind';
      items = groupBy(ls, (l) => l.k || NS);
    } else {
      lv = 'place';
      items = groupBy(ls, placeOf);
    }
    if (items.length === 1 && items[0].key === NS && lv !== 'cat') {
      p = p.concat([{ k: lv, v: NS, skip: true }]);
      continue;
    }
    return { lv, path: p, ls, items };
  }
}

function payRows(ls) {
  const g = {};
  for (const l of ls) {
    const o =
      g[l.g] || (g[l.g] = { key: l.g, pay: M.payOf[l.g], v: 0, d: l.d, pd: l.pd, lines: [] });
    o.v += l.v;
    if (l.d > o.d) o.d = l.d;
    o.lines.push(l);
  }
  return Object.values(g).sort((a, z) => (a.d < z.d ? 1 : a.d > z.d ? -1 : z.v - a.v));
}

const lineTitle = (o) => {
  const p = o.pay;
  const own = o.lines.find((l) => (l.shop || l.lab) === p.title);
  return own ? p.title : o.lines[0].shop || o.lines[0].lab;
};

const Idle = {
  q: [],
  h: 0,

  add(f, key) {
    if (key) this.q = this.q.filter((x) => x[1] !== key);
    this.q.push([f, key]);
    this.go();
  },

  go() {
    if (this.h || !this.q.length) return;
    const ask =
      window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 10 }), 50));
    this.h = ask((d) => {
      this.h = 0;
      if (Motion.a || Story.on || !this.q.length) return;
      do this.q.shift()[0](); while (this.q.length && d.timeRemaining() > 12);
      this.go();
    });
  },
};

const Motion = {
  a: false,
  t: 0,

  on() {
    clearTimeout(this.t);
    if (!this.a && Geo.el) {
      this.a = true;
      Geo.el.classList.add('moving');
    }
  },

  rest(ms = 170) {
    clearTimeout(this.t);
    this.t = setTimeout(() => {
      if (Tick.set.size || (Touch.p && Touch.p.h)) return this.rest();
      this.a = false;
      Geo.el.classList.remove('moving');
      Nav.warm();
      Idle.go();
    }, ms);
  },
};

const windowOn = (out, inn, r, rt, rb, ix, iy, is, pre) => {
  const { W, H } = Geo, sx = Math.max(r.w, 1) / W, sy = Math.max(r.h, 1) / H;
  out.transform = `${pre || ''}translate3d(${r.x}px,${r.y}px,0) scale(${sx},${sy})`;
  out.borderRadius = `${rt / sx}px ${rt / sx}px ${rb / sx}px ${rb / sx}px / ${rt / sy}px ${rt / sy}px ${rb / sy}px ${rb / sy}px`;
  inn.transform = `scale(${1 / sx},${1 / sy}) translate3d(${ix - r.x}px,${iy - r.y}px,0) scale(${is})`;
};

const windowOff = (out, inn) => {
  out.transform = out.borderRadius = out.opacity = inn.transform = '';
};

const mid = (k, x = 0, y = 0) => `translate3d(${x + Geo.W * (1 - k) / 2}px,${y + Geo.H * (1 - k) / 2}px,0) scale(${k})`;

const Tick = {
  set: new Set(), raf: 0, last: 0, wd: 0, speed: 1,

  add(s) {
    Motion.on();
    this.set.add(s);
    if (!this.raf) {
      this.last = 0;
      this.req();
    }
  },

  req() {
    this.raf = requestAnimationFrame((t) => this.step(t));
    clearTimeout(this.wd);
    this.wd = setTimeout(() => {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
        this.finish();
      }
    }, 500);
  },

  step(t) {
    this.raf = 0;
    const dt = this.last ? (Math.min(t - this.last, 40) / 1000) * this.speed : 1 / 60;
    this.last = t;
    for (const s of [...this.set]) if (this.set.has(s)) s.tick(dt);
    if (this.set.size) this.req();
    else {
      clearTimeout(this.wd);
      Motion.rest();
    }
  },

  finish() {
    for (let i = 0; i < 6 && this.set.size; i++)
      for (const s of [...this.set]) {
        this.set.delete(s);
        s.end();
      }
    Motion.rest();
  },
};

class Spring {
  constructor(x, cb, o = {}) {
    this.x = this.t = x;
    this.v = 0;
    this.cb = cb || (() => {});
    this.r = o.r || 0.42;
    this.z = o.z || 0.9;
    this.eps = o.eps || 0.05;
  }

  to(t, o = {}) {
    this.t = t;
    if (o.r) this.r = o.r;
    if (o.z) this.z = o.z;
    if (o.v != null) this.v = o.v;
    this.done = o.done;
    if (RM()) {
      this.end();
      return this;
    }
    Tick.add(this);
    return this;
  }

  set(x) {
    this.stop();
    this.x = this.t = x;
    this.v = 0;
    this.cb(x);
    return this;
  }

  stop() {
    Tick.set.delete(this);
    this.done = null;
  }

  get busy() { return Tick.set.has(this); }

  end() {
    this.x = this.t;
    this.v = 0;
    Tick.set.delete(this);
    const d = this.done;
    this.done = null;
    this.cb(this.x);
    if (d) d();
  }

  tick(dt) {
    const k = (2 * Math.PI / this.r) ** 2, c = (4 * Math.PI * this.z) / this.r;
    let n = Math.ceil(dt / 0.004);
    const st = dt / n;
    while (n--) {
      this.v += (-k * (this.x - this.t) - c * this.v) * st;
      this.x += this.v * st;
    }
    if (Math.abs(this.x - this.t) < this.eps && Math.abs(this.v) < this.eps * 12) this.end();
    else this.cb(this.x);
  }
}

class Glide {
  constructor(v, step, done) {
    this.v = v;
    this.step = step;
    this.fin = done;
  }

  start() {
    Tick.add(this);
    return this;
  }

  stop() { Tick.set.delete(this); }

  end() {
    Tick.set.delete(this);
    this.fin && this.fin(0);
  }

  tick(dt) {
    const d = this.v * dt;
    this.v *= Math.exp(-dt / 0.325);
    if (this.step(d, this.v) === false) {
      this.stop();
      return;
    }
    if (Math.abs(this.v) < 12) this.end();
  }
}

const Geo = { W: 393, H: 852, s: 1, el: null, real: false };

const toDev = (cx, cy) => {
  const r = Geo.at || Geo.el.getBoundingClientRect();
  return [(cx - r.left) / Geo.s, (cy - r.top) / Geo.s];
};

const rectOf = (e) => {
  const r = e.getBoundingClientRect(),
    d = Geo.at || Geo.el.getBoundingClientRect();
  return {
    x: (r.left - d.left) / Geo.s,
    y: (r.top - d.top) / Geo.s,
    w: r.width / Geo.s,
    h: r.height / Geo.s
  };
};

const Touch = { p: null, suppress: false };

const gesture = (el, g) => {
  (el._g || (el._g = [])).push(g);
  return g;
};

function initTouch(root) {
  Geo.el = root;
  let press = null, pt = 0;
  const unpress = () => {
    clearTimeout(pt);
    if (press) {
      const e = press;
      press = null;
      setTimeout(() => e.classList.remove('pr'), 90);
    }
  };
  root.addEventListener('pointerdown', (e) => {
    if (e.button || Touch.p) return;
    Touch.suppress = false;
    Motion.on();
    const [x, y] = toDev(e.clientX, e.clientY);
    const p = {
      id: e.pointerId,
      type: e.pointerType,
      target: e.target,
      x0: x, y0: y, x, y, dx: 0, dy: 0, vx: 0, vy: 0,
      t0: performance.now(),
      h: null,
      hs: [],
      log: [[performance.now(), x, y]]
    };
    for (let n = e.target; n && n !== root.parentNode; n = n.parentNode)
      if (n._g) p.hs.push(...n._g);
    Touch.p = p;
    p.hs.forEach((g) => g.down && g.down(p));
    const b = e.target.closest('[data-p]');
    if (b) {
      unpress();
      press = b;
      pt = setTimeout(() => b.classList.add('pr'), 30);
    }
  });
  const move = (e) => {
    const p = Touch.p;
    if (!p || e.pointerId !== p.id) return;
    const [x, y] = toDev(e.clientX, e.clientY), t = performance.now();
    p.x = x;
    p.y = y;
    p.dx = x - p.x0;
    p.dy = y - p.y0;
    p.log.push([t, x, y]);
    while (p.log.length > 2 && t - p.log[0][0] > 90) p.log.shift();
    if (!p.h) {
      if (Math.hypot(p.dx, p.dy) < 7 || p.dead) return;
      p.ax = Math.abs(p.dx) > Math.abs(p.dy) ? 'x' : 'y';
      p.h = p.hs.find((g) => g.can && g.can(p)) || null;
      unpress();
      Touch.suppress = true;
      if (!p.h) {
        p.dead = true;
        return;
      }
      try { root.setPointerCapture(p.id); } catch (_) {}
      p.sx = p.x;
      p.sy = p.y;
      document.body.classList.add('dragging');
      p.h.start && p.h.start(p);
    }
    p.h.move && p.h.move(p, p.x - p.sx, p.y - p.sy);
  };
  const up = (e) => {
    const p = Touch.p;
    if (!p || e.pointerId !== p.id) return;
    Touch.p = null;
    Motion.rest();
    unpress();
    document.body.classList.remove('dragging');
    const a = p.log[0], t = performance.now(), dt = Math.max(16, t - a[0]);
    const idle = t - p.log[p.log.length - 1][0] > 70;
    p.vx = idle ? 0 : ((p.x - a[1]) / dt) * 1000;
    p.vy = idle ? 0 : ((p.y - a[2]) / dt) * 1000;
    p.hs.forEach((g) => g.up && g.up(p));
    if (p.h) {
      p.h.end && p.h.end(p, p.x - p.sx, p.y - p.sy);
      setTimeout(() => { Touch.suppress = false; }, 30);
    }
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  root.addEventListener(
    'click',
    (e) => {
      if (Touch.suppress) {
        e.stopPropagation();
        e.preventDefault();
        Touch.suppress = false;
      }
    },
    true
  );
  root.addEventListener('dragstart', (e) => e.preventDefault());
}

class Scroll {
  constructor(o = {}) {
    this.in = h('div.sc-in');
    this.el = h('div.sc', this.in);
    this.o = o;
    this.over = new Spring(
      0,
      (y) => {
        this.in.style.transform = y ? `translate3d(0,${y}px,0)` : '';
        o.pull && o.pull(y);
      },
      { r: 0.45, z: 1 }
    );
    this.el.addEventListener(
      'scroll',
      () => {
        Motion.on();
        Motion.rest();
        o.scroll && o.scroll(this.el.scrollTop, this.lastTop || 0);
        this.lastTop = this.el.scrollTop;
      },
      { passive: true }
    );
    let top0 = 0;
    const max = () => this.el.scrollHeight - this.el.clientHeight - 0.5;
    gesture(this.el, {
      down: () => {
        if (this.gl) {
          this.gl.stop();
          this.gl = null;
          Touch.suppress = true;
        }
      },

      can: (p) =>
        p.ax === 'y' &&
        (p.type !== 'touch' || this.el.classList.contains('own')) &&
        (!o.can || o.can(p)),

      start: () => {
        top0 = this.el.scrollTop;
        this.over.stop();
      },

      move: (p, dx, dy) => {
        const t = top0 - dy;
        const m = Math.max(0, max());
        this.el.scrollTop = clamp(t, 0, m);
        const ov = t < 0 ? -t : t > m ? m - t : 0;
        this.over.set(ov ? rubber(ov, Geo.H) : 0);
      },

      end: (p) => {
        if (this.over.x) {
          this.over.to(0, { v: p.vy * 0.3 });
          return;
        }
        if (Math.abs(p.vy) < 60) return;
        let pos = this.el.scrollTop;
        this.gl = new Glide(
          -p.vy,
          (d, v) => {
            pos += d;
            const m = Math.max(0, max());
            this.el.scrollTop = clamp(pos, 0, m);
            if (pos < 0 || pos > m) {
              this.gl = null;
              this.over.to(0, { v: clamp(-v * 0.5, -900, 900) });
              return false;
            }
          },
          () => { this.gl = null; }
        ).start();
      },
    });
  }

  top(y = 0) {
    if (this.gl) {
      this.gl.stop();
      this.gl = null;
    }
    this.el.scrollTop = y;
  }
}

class Roll {
  constructor(cls = '') {
    this.el = h('div.roll', { class: 'roll amt ' + cls, role: 'img' });
    this.int = [];
    this.build();
  }

  build() {
    this.eu = h('span.r-eu', '€');
    this.box = h('span.r-int');
    this.dot = h('span.r-c', '.');
    this.dec = [this.digit(), this.digit()];
    this.el.append(this.eu, this.box, h('span.r-dec', this.dot, this.dec[0].el, this.dec[1].el));
  }

  digit() {
    const st = h('span.r-st', [...'0123456789'].map((c) => h('i', c)));
    const el = h('span.r-d', st);
    return {
      el,
      st,
      v: null,

      put(n, d) {
        st.style.transitionDelay = d + 'ms';
        st.style.transform = `translate3d(0,${-n * 10}%,0)`;
        this.v = n;
      }
    };
  }

  set(cents, o = {}) {
    this.el.classList.toggle('fast', !!o.fast);
    this.el.classList.toggle('now', !!o.now);
    if (!o.now) {
      this.el.classList.add('go');
      clearTimeout(this.gt);
      this.gt = setTimeout(() => this.el.classList.remove('go'), 950);
    }

    const c = Math.abs(Math.round(cents)),
      it = Math.floor(c / 100).toLocaleString('en-IE'),
      de = pad(c % 100);
    this.el.setAttribute('aria-label', eur(cents));
    this.v = cents;
    while (this.int.length < it.length) {
      const i = this.int.length, comma = i % 4 === 3;
      const s = comma ? { el: h('span.r-c.r-in', ','), comma } : this.digit();
      if (comma) s.el.classList.remove('r-in');
      else s.put(0, 0);
      this.box.prepend(s.el);
      this.int.push(s);
      if (!o.now && !RM())
        s.el.animate([{ width: 0, opacity: 0 }, {}], {
          duration: 400,
          easing: 'cubic-bezier(.2,.9,.25,1)'
        });
    }
    while (this.int.length > it.length) {
      const s = this.int.pop();
      s.el.classList.add('r-in');
      setTimeout(() => s.el.remove(), o.now ? 0 : 420);
    }
    const n = it.length;
    for (let i = 0; i < n; i++) {
      const s = this.int[i];
      if (!s.comma) s.put(+it[n - 1 - i], o.fast || o.now ? 0 : (n - 1 - i) * 22);
    }
    this.dec[0].put(+de[0], o.fast || o.now ? 0 : n * 22);
    this.dec[1].put(+de[1], o.fast || o.now ? 0 : (n + 1) * 22);
  }
}

const bigAmt = (c, cls = '') => {
  const [i, d] = eur(c).slice(1).split('.');
  return h('span.amt', { class: 'amt big ' + cls }, h('span.q', '€'), i, h('span.q', '.' + d));
};

const Pend = {
  key: 'ledger-phone-waiting',
  list: [],
  subs: [],

  load() {
    try {
      this.list = JSON.parse(localStorage.getItem(this.key) || '[]');
    } catch (_) {
      this.list = [];
    }
  },

  save() {
    Idle.add(() => this.write(), 'waiting');
    this.subs.forEach((f) => f());
  },

  write() {
    try { localStorage.setItem(this.key, JSON.stringify(this.list)); } catch (_) {}
  },

  add(o) {
    o.id = Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    o.at = new Date().toISOString();
    if (o.type !== 'note')
      this.list = this.list.filter((x) => !(x.key === o.key && x.type !== 'note'));
    this.list.unshift(o);
    this.save();
    return o;
  },

  drop(id) {
    this.list = this.list.filter((x) => x.id !== id);
    this.save();
  },

  of(key) { return this.list.filter((x) => x.key === key); },
};

const payKey = (p) => p.key;
