'use strict';
/* The spending screens: categories, months, single payments and choosing a category. */
const NSVG = 'http://www.w3.org/2000/svg';

const s$ = (t, a) => {
  const e = document.createElementNS(NSVG, t);
  for (const k in a) e.setAttribute(k, a[k]);
  return e;
};

function paceChart(per, W, H) {
  const m = per.id,
    pm = addMonth(m, -1),
    cur = cumOf(m),
    prev = pm >= M.first ? cumOf(pm) : null,
    cut = cutDay(m);
  const N = Math.max(cur.length, prev ? prev.length : 0), base = H - 19, top = 22;
  const max = Math.max(cur[cur.length - 1], prev ? prev[prev.length - 1] : 0, 1);
  const X = (d) => (d / N) * W, Y = (v) => base - (v / max) * (base - top);
  const pts = (a, n) => [[0, base]].concat(a.slice(0, n).map((v, i) => [X(i + 1), Y(v)]));
  const str = (p) => p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const svg = (cls) => s$('svg', { class: cls, width: W, height: H, viewBox: `0 0 ${W} ${H}` }),
    back = svg('pace'),
    id = 'pg' + m.replace('-', '');
  back.append(s$('line', { x1: 0, x2: W, y1: base + .5, y2: base + .5, class: 'ax' }));
  const ticks = [1, 8, 15, 22, 29];
  ticks.forEach((d) => {
    if (d > N) return;
    const t = s$('text', {
      x: d === 1 ? 0 : X(d),
      y: H - 3,
      class: 'tk',
      'text-anchor': d === 1 ? 'start' : 'middle'
    });
    t.textContent = d;
    back.append(t);
  });
  if (prev) back.append(s$('polyline', { class: 'l-prev', points: str(pts(prev, prev.length)) }));
  const cp = pts(cur, cut),
    end = cp[cp.length - 1],
    el = h('div.pace-b', { style: `width:${W}px;height:${H}px` }, back);
  if (prev) {
    const e = pts(prev, prev.length).pop(),
      near = cut && end[0] > W * 0.72 && Math.abs(end[1] - e[1]) < 20 && end[1] <= e[1];
    const t = s$('text', {
      x: W,
      y: near ? Math.min(e[1] + 15, base - 4) : e[1] - 8,
      class: 'lb',
      'text-anchor': 'end'
    });
    t.textContent = mShort(pm);
    back.append(t);
  }
  if (cut) {
    const front = svg('pace');
    front.innerHTML = `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2be4ff" stop-opacity=".22"/><stop offset="1" stop-color="#2be4ff" stop-opacity="0"/></linearGradient></defs>`;
    front.append(
      s$('polygon', {
        class: 'area',
        fill: `url(#${id})`,
        points: str(cp) + ` ${end[0].toFixed(1)},${base} 0,${base}`
      }),
      s$('polyline', { class: 'l-cur', points: str(cp) })
    );
    el.append(
      h('div.rev', h('div.rev-in', front)),
      h('i.now', { style: `left:${end[0]}px;top:${end[1]}px` })
    );
  }
  let hair = null, d1, d2;
  const put = (e, x, y) => { e.style.transform = `translate3d(${x}px,${y}px,0)`; };
  return {
    el,

    read(x) {
      if (!hair) {
        hair = h('div.hair', { style: `height:${base}px` });
        d1 = h('i.h-d.pv');
        d2 = h('i.h-d');
        el.append(hair, d1, d2);
      }
      const d = clamp(Math.round((x / W) * N), 1, N),
        k = Math.min(d, Math.max(cut, 1)),
        has = d <= cut,
        pv = prev ? prev[Math.min(d, prev.length) - 1] : null,
        px = X(d);
      el.classList.add('scrub');
      put(hair, px, 0);
      if (pv != null) put(d1, px, Y(pv));
      d1.style.opacity = pv == null ? 0 : '';
      if (has) put(d2, px, Y(cur[d - 1]));
      d2.style.opacity = has ? '' : 0;
      return { d, x: px, has, v: has ? cur[d - 1] : null, k, pv, pm };
    },

    clear() { el.classList.remove('scrub'); },
  };
}

const EZ = 'cubic-bezier(.18,.95,.22,1)';

function growIn(root, wait = 0) {
  if (RM() || !root) return;
  root.classList.add('grow');
  Idle.add(() => root.classList.remove('grow'), root);
  const go = (e, from, duration, delay, easing = EZ) => e.animate(
    [from, { transform: 'none', opacity: 1 }],
    { duration, delay: delay + wait, easing, fill: 'backwards' }
  );
  [...root.querySelectorAll('.r-b i')]
    .slice(0, 14)
    .forEach((e, i) => go(e, { transform: 'scaleX(0)', opacity: 1 }, 750, 60 + i * 32));
  root.querySelectorAll('.mb-t i').forEach((e, i) =>
    go(e, { transform: 'scaleY(0)', opacity: 1 }, 700, i * 26));
  const rev = root.querySelector('.rev');
  if (rev) {
    const ez = 'cubic-bezier(.35,.1,.2,1)';
    go(rev, { transform: 'translate3d(-100%,0,0)', opacity: 1 }, 950, 0, ez);
    go(rev.firstChild, { transform: 'translate3d(100%,0,0)', opacity: 1 }, 950, 0, ez);
    go(root.querySelector('.now'), { transform: 'scale(.2)', opacity: 0 }, 300, 800);
  }
}

function monthBars(o) {
  const vals = o.ms.map(o.val), max = Math.max(...vals, 1);
  const el = h(
    'div.mbars',
    { class: 'mbars' + (o.on ? '' : ' all'), style: `--h:${o.H}px;--c:${o.color || 'var(--ac)'}` },
    o.ms.map((m, i) => {
      const v = vals[i], dis = m < M.first || m > lastMonth();
      return spoken(
        h(
          'button.mb',
          {
            class: 'mb' + (m === o.on ? ' on' : '') + (isPart(m) ? ' part' : ''),
            disabled: dis,
            'data-v': v,
            onclick: () => o.pick && o.pick(m)
          },
          h('span.mb-t', h('i', { style: `--v:${v > 0 ? Math.max(0.025, v / max) : 0};--i:${i}` })),
          h('span.mb-l', mShort(m)[0])
        ),
        `${mName(m)} ${m.slice(0, 4)}`,
        v
      );
    })
  );
  return el;
}

const last12 = (m) => {
  const e = lastMonth(), a = addMonth(e, -11);
  if (m >= a) return Array.from({ length: 12 }, (_, i) => addMonth(a, i));
  const y = m.slice(0, 4);
  return Array.from({ length: 12 }, (_, i) => y + '-' + pad(i + 1));
};

function row(o) {
  const r = h(
    'button.row',
    {
      'data-p': '',
      'data-key': o.key,
      onpointerdown: () => o.path && Drill.ahead(o.path, true),
      onclick: (e) =>
        (o.path ? Nav.push(Drill.get(o.path), e.currentTarget) : o.open(e.currentTarget))
    },
    h('span.r-s', { 'data-fly': 'sym' }, o.sym),
    h(
      'span.r-nm',
      h('span.r-nmt', { 'data-fly': 'name' }, txt(o.name)),
      o.n ? h('span.r-k', String(o.n)) : null
    ),
    h('span.r-v', { 'data-fly': 'amt' }, amt(o.v)),
    h(
      'span.r-b',
      h('i', {
        'data-fly': 'bar',
        style: `--v:${clamp(o.v / Math.max(o.max, 1), 0.006, 1)};--c:${o.color}`
      })
    )
  );
  r._path = o.path;
  return r;
}

const Drill = {
  c: new Map(),
  key: (path) => JSON.stringify(path) + perKey() + M.D.exported_at,

  get(path) {
    const k = this.key(path), p = this.c.get(k);
    this.c.delete(k);
    return p || new DrillPage(path);
  },

  drop(k) {
    const p = this.c.get(k);
    if (p) p.el.remove();
    this.c.delete(k);
  },

  ahead(path, near) {
    const k = this.key(path);
    let p = this.c.get(k);
    if (p) {
      if (near) this.near(p);
      return;
    }
    p = new DrillPage(path);
    p.render(true);
    p.ready = perKey();
    while (this.c.size > 9) this.drop(this.c.keys().next().value);
    this.c.set(k, p);
    if (near) this.near(p);
  },

  near(p) {
    const n = [...this.c.values()].find((x) => x !== p && x.el.isConnected);
    if (n) n.el.remove();
    p.el.classList.add('wait');
    p.el.setAttribute('aria-hidden', 'true');
    tabEl(S.tab).append(p.el);
  },

  clear() {
    for (const k of [...this.c.keys()]) this.drop(k);
  },

  later(path) {
    const k = this.key(path);
    if (!this.c.has(k)) Idle.add(() => this.ahead(path), k);
  },
};

const dotSym = (c) => h('span.dot', { style: `--c:${c}` });

class SpendingPage extends Page {
  constructor() {
    super({ root: true });
    this.el.classList.add('sp-root');
    this.sc.el.remove();
    this.mt = h('span.sp-m');
    this.title = h(
      'button.sp-title',
      { 'data-p': '', 'aria-label': 'Choose a month', onclick: () => openPicker() },
      this.mt,
      h('span.chev', icon('down', 15, 2.4))
    );
    this.yb = h('button.glass.cap', { 'data-p': '', onclick: () => this.flip() });
    this.roll = new Roll('hero');
    this.cmp = h('div.sp-cmp');
    this.pill = h('button.pill', { 'data-p': '', onclick: () => openWaiting() });
    this.glint = h('button.glint', { 'data-p': '', onclick: (e) => Story.open(e.currentTarget) });
    this.call = h('div.call.glass');
    this.sw = new Swipe({
      cur: () => S.per,
      step: (d) => stepPer(S.per, d),
      panel: (p, d) => this.panel(p, d),

      go: (p) => {
        S.per = p;
        this.top(p);
        this.others();
      },

      peek: (p) => this.top(p),
      swiped: () => Tried.done('swipe'),
      on: this.el,
      can: (p) => !p.target.closest('.pace-w') && p.x0 > 0
    });
    this.shift = h(
      'div.sp-in',
      h('div.sp-head', this.title, h('div.sp-hr', this.yb, eyeBtn())),
      h('div.sp-hero', this.roll.el, this.glint),
      h('div.sp-line', this.cmp, this.pill),
      this.sw.el,
      this.call
    );
    this.inn.prepend(this.shift);

    this.py = new Spring(
      0,
      (y) => { this.shift.style.transform = y ? `translate3d(0,${y}px,0)` : ''; },
      { r: 0.42, z: 0.86 }
    );
    gesture(this.el, {
      can: (p) => p.ax === 'y',
      start: () => this.py.stop(),

      move: (p, dx, dy) => {
        const y = rubber(dy, 520) * 0.9;
        this.py.set(y);
        Island.pull(clamp(y / 68));
      },

      end: () => {
        const go = this.py.x > 68;
        this.py.to(0);
        if (go) {
          Tried.done('pull');
          Refresh.run();
        } else Island.pull(0);
      }
    });
    let wh = 0, wt = 0;
    this.el.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
          if (Date.now() - wt < 420) return;
          const d = Math.sign(e.deltaX || e.deltaY);
          if (Math.abs(e.deltaX || e.deltaY) > 8 && stepPer(S.per, d)) {
            wt = Date.now();
            this.sw.shift(d);
          }
          return;
        }
        if (e.deltaY < 0 && !Island.busy) {
          wh += 34;
          this.py.set(rubber(wh, 520) * 0.9);
          Island.pull(clamp(this.py.x / 68));
          clearTimeout(this.wx);
          if (this.py.x > 68) {
            wh = 0;
            this.py.to(0);
            Tried.done('pull');
            Refresh.run();
          } else
            this.wx = setTimeout(() => {
              wh = 0;
              this.py.to(0);
              Island.pull(0);
            }, 260);
        }
      },
      { passive: true }
    );
    Pend.subs.push(() => this.pend());
  }

  others() {
    for (const t of ['da']) Nav.st[t].forEach((p) => { p.dirty = true; });
  }

  flip() {
    S.per = S.per.k === 'm'
      ? perY(S.per.id.slice(0, 4))
      : perM(
        this.lastM && this.lastM.slice(0, 4) === S.per.id ? this.lastM
          : S.per.id === lastMonth().slice(0, 4) ? lastMonth()
          : S.per.id + '-12'
      );
    this.render(true);
  }

  to(p) {
    S.per = p;
    this.render(true);
    this.others();
  }

  top(p, o = {}) {
    if (p.k === 'm') this.lastM = p.id;
    const nm = p.k === 'y'
      ? h('b', p.id)
      : h(
        'b',
        mName(p.id),
        p.id.slice(0, 4) !== lastMonth().slice(0, 4) ? h('span', ' ' + p.id.slice(0, 4)) : null
      );
    if (this.mt.textContent !== nm.textContent) {
      this.mt.replaceChildren(nm);
      if (!RM() && !o.now)
        nm.animate(
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }
        );
    }
    this.yb.textContent = p.k === 'm' ? 'Year' : 'Month';
    this.roll.set(perTotal(p), o);
    this.say(cmpNode(compare(p, perLines(p))));
  }

  say(n) { this.cmp.replaceChildren(n); }

  render(grow) {
    this.top(S.per, { now: !this.done });
    this.done = true;
    this.sw.build();
    this.pend();
    if (grow) this.grow();
    const y = M.last.slice(0, 4),
      bars = Array.from({ length: 12 }, (_, i) => M.tot[y + '-' + pad(i + 1)] || 0),
      mx = Math.max(...bars, 1);
    this.glint.replaceChildren(
      h('span.gl-b', bars.map((v) => h('i', { style: `height:${Math.max(6, (v / mx) * 100)}%` }))),
      h(
        'span.gl-t',
        h('b', y),
        h('span', isPart(M.last) || +M.last.slice(5, 7) < 12 ? ' so far' : ' in full')
      )
    );
  }

  shown(ch) {
    if (ch) this.grow();
  }

  grow(wait) { growIn(this.sw.pan[1], wait); }

  warm() {
    const p = this.sw.pan[1];
    if (p) p.querySelectorAll('.row').forEach((r) => r._path && Drill.later(r._path));
  }

  pend() {
    const n = Pend.list.length;
    this.pill.style.display = n ? '' : 'none';
    this.pill.replaceChildren(icon('wait', 14, 1.8), n + ' waiting');
  }

  panel(p, d) {
    const { W, H } = Geo,
      cw = W - 40,
      ch = Math.round(clamp(H * 0.143, 104, 128)),
      wrap = h('div.panel');
    const box = h('div.pace-w.noback', { style: `height:${ch}px` });
    if (p.k === 'm') {
      const c = paceChart(p, cw, ch);
      box.append(c.el);
      gesture(box, {
        can: (q) => q.ax === 'x',
        start: (q) => this.scrub(q, c, p),
        move: (q) => this.scrub(q, c, p),

        end: () => {
          c.clear();
          this.call.classList.remove('on');
          this.top(p, { fast: true });
          Tried.done('line');
        }
      });
    } else {
      const ms = Array.from({ length: 12 }, (_, i) => p.id + '-' + pad(i + 1));
      box.append(monthBars({
        ms,
        val: (m) => M.tot[m] || 0,
        on: null,
        H: ch - 22,
        pick: (m) => this.to(perM(m))
      }));
      box.classList.add('yr');
    }

    const its = groupBy(perLines(p), (l) => l.c),
      top = TOP() + 46 + 62 + 30 + ch + 12,
      av = H - top - (Geo.real ? 88 + Math.max(BOT() - 14, 0) : 94),
      fit = Math.max(4, Math.floor((av - 12) / 44));
    const card = h('div.card.rows', { style: `height:${av}px` });
    if (!its.length)
      card.append(
        h(
          'div.empty',
          icon('spend', 30, 1.6),
          h(
            'b',
            cutDay(p.k === 'm' ? p.id : lastMonth()) || p.k === 'y'
              ? 'Nothing spent'
              : 'Nothing yet in ' + mName(p.id)
          ),
          h(
            'span',
            p.k === 'm' && p.id > M.last ? 'New payments show here after the next refresh.' : ''
          )
        )
      );
    const shown = its.length <= fit ? its : its.slice(0, fit - 1),
      rest = its.slice(shown.length),
      rh = Math.min(52, (av - 12) / Math.max(1, Math.min(its.length, fit)));
    card.style.setProperty('--rh', rh + 'px');
    if (its.length && its.length < fit) card.style.height = rh * its.length + 12 + 'px';
    const rv = rest.reduce((a, o) => a + o.v, 0),
      mx = its.length ? Math.max(its[0].v, rv) : 1;
    shown.forEach((o, i) => card.append(row({
      key: o.key,
      sym: disc(o.key),
      name: o.key,
      v: o.v,
      max: mx,
      color: col(o.key),
      i,
      path: [{ k: 'cat', v: o.key }]
    })));
    if (rest.length) {
      card.append(row({
        key: 'other',
        sym: h('span.disc.oth', { style: '--c:#9a9aa0;--s:30px' }, h('i'), h('i'), h('i')),
        name: `Other (${rest.length})`,
        v: rv,
        max: mx,
        color: '#77777d',
        i: shown.length,
        path: [{ k: 'other', v: 'Other', start: shown.length }]
      }));
    }
    wrap.append(box, card);
    return wrap;
  }

  scrub(q, c, p) {
    const r = c.read(clamp(q.x - 20, 0, Geo.W - 40));
    if (r.d === this.sd && this.call.classList.contains('on')) return;
    this.sd = r.d;
    const m = p.id, lab = (mm, d) => Math.min(d, daysIn(mm)) + ' ' + mShort(mm);
    const day = r.has ? cumOf(m)[r.d - 1] - (r.d > 1 ? cumOf(m)[r.d - 2] : 0) : 0;
    this.call.replaceChildren(
      ...(r.has
        ? [
          h('b', lab(m, r.d)),
          day ? amt(day) : null,
          h('span', day ? 'that day' : 'nothing spent')
        ]
        : [h('b', lab(r.pm, r.d)), r.pv != null ? amt(r.pv) : null]).filter(Boolean)
    );
    this.call.classList.add('on');
    const t = this.call.textContent.length;
    if (t !== this.cl) {
      this.cl = t;
      this.cw = this.call.offsetWidth;
    }
    this.call.style.translate = `${clamp(20 + r.x - this.cw / 2, 12, Geo.W - this.cw - 12)}px 0`;
    if (r.has) {
      this.roll.set(r.v, { fast: true });
      if (r.pv != null) { this.say(cmpNode(diff(r.v - r.pv, lab(r.pm, r.d), true))); }
    } else this.top(p, { fast: true });
  }

  rowFor(key) {
    return this.sw.pan[1] && this.sw.pan[1].querySelector(`[data-key="${CSS.escape(key)}"]`);
  }
}

class DrillPage extends Page {
  constructor(path, o = {}) {
    super();
    this.path = path;
    this.all = o.all;
    this.el.classList.add('dr');
    this.hd = h('div.dr-h');
    this.roll = new Roll('mid');
    this.rest = h('div.dr-b');
    this.sc.in.append(this.hd, this.rest);
    this.body = [this.rest];
    this.navR.append(
      this.per = h('button.glass.cap', { 'data-p': '', onclick: () => openPicker() })
    );
  }

  get cat() {
    const c = this.path.find((x) => x.k === 'cat');
    return c ? c.v : null;
  }

  render(first) {
    const p = S.per,
      cat = this.cat,
      c = cat ? col(cat) : '#8e8e93',
      oth = this.path.find((x) => x.k === 'other');
    let D;
    if (oth) {
      const items = groupBy(perLines(p), (l) => l.c).slice(oth.start),
        set = new Set(items.map((o) => o.key));
      D = { lv: 'cat', path: [], items, ls: perLines(p).filter((l) => set.has(l.c)) };
    } else D = drill(this.path, p);
    const last = this.path[this.path.length - 1],
      v = D.ls.reduce((a, l) => a + l.v, 0),
      pick = oth ? null : inPath(this.path);
    const up = this.path.slice(0, -1).map((x) => x.v).join(' › ');

    const vis = this.path,
      parentLs = oth || vis.length < 2
        ? perLines(p)
        : perLines(p).filter(inPath(this.path.slice(0, -1))),
      pv = parentLs.reduce((a, l) => a + l.v, 0),
      sh = pv ? v / pv : 0;
    this.per.textContent = perShort(p);
    this.navT.replaceChildren(...txt(last.v));
    const symNode = oth ? h(
        'span.disc.oth',
        { style: '--c:#9a9aa0;--s:44px' },
        h('i'),
        h('i'),
        h('i')
      )
      : this.path.length === 1 ? disc(cat, 44)
      : last.k === 'place' ? tile(last.v, cat, 44)
      : disc(cat, 44);
    const fr = !this.hero;
    this.hero = true;
    this.bar = this.bar || h('i', { 'data-to': 'bar' });
    this.bar.style.cssText = `--c:${c};width:${Math.max(sh * 100, 0.6)}%`;
    if (fr) {
      this.hd.append(
        this.hs = h('div.dr-t'),
        h('div.dr-a', h('span', { 'data-to': 'amt' }, this.roll.el)),
        this.cl = h('div.dr-c'),
        h('div.dr-sh', h('span.tr', this.trk = h('u'), this.bar), this.sl = h('span.sl'))
      );
      this.late = [this.nav, this.cl, this.sl, this.trk];
    }
    this.hs.replaceChildren(
      h('span', { 'data-to': 'sym' }, symNode),
      h(
        'div.dr-n',
        up ? h('small', txt(up)) : null,
        h('h1', h('span', { 'data-to': 'name' }, txt(last.v)))
      )
    );
    this.roll.set(v, { now: fr });
    this.cl.replaceChildren(
      oth
        ? h('span', plural(D.items.length, 'category', 'categories'))
        : cmpNode(compare(p, D.ls, pick))
    );
    this.sl.replaceChildren(
      (sh * 100 < 1 && sh > 0 ? '<1' : Math.round(sh * 100)) + '% of ',
      ...txt(oth || vis.length < 2 ? perName(p) : vis[vis.length - 2].v)
    );
    const parts = [];
    if (!oth) {
      const ms = p.k === 'y'
          ? Array.from({ length: 12 }, (_, i) => p.id + '-' + pad(i + 1))
          : last12(p.id),
        by = {};
      ms.forEach((m) => { by[m] = (M.byM[m] || []).filter(pick).reduce((a, l) => a + l.v, 0); });
      parts.push(h(
        'div.card.mcard.noback',
        monthBars({
          ms,
          val: (m) => by[m],
          on: p.k === 'm' ? p.id : null,
          H: 84,
          color: c,

          pick: (m) => {
            S.per = perM(m);
            Spending.dirty = true;
            this.render();
            this.grow();
            this.under && this.chain();
          }
        })
      ));
    }
    if (this.all || D.lv === 'pay') parts.push(this.pays(D.ls, last));
    else {
      const its = D.items, card = h('div.card.rows', { style: '--rh:52px' });
      if (!its.length) card.append(h('div.empty.sm', h('b', 'Nothing here in ' + perName(p))));
      its.forEach((o, i) => {
        const one = D.lv === 'place' && o.n === 1,
          np = D.path.filter((x) => !x.skip).concat([{ k: D.lv, v: o.key }]),
          cc = D.lv === 'cat' ? col(o.key) : c;
        card.append(row({
          key: o.key,
          sym: D.lv === 'cat' ? disc(o.key) : D.lv === 'place' ? tile(o.key, cat, 30) : dotSym(c),
          name: o.key,
          n: D.lv === 'cat' || o.n < 2 || o.key.length > 24 ? 0 : o.n + '×',
          v: o.v,
          max: its[0].key === PNK && its[1] ? its[1].v : Math.max(...its.map((x) => x.v)),
          color: cc,
          i,
          path: one ? null : D.lv === 'cat' ? [{ k: 'cat', v: o.key }] : np,

          open: () => {
            {
              const l = D.ls.find((x) => placeOf(x) === o.key);
              openPay(M.payOf[l.g], { lines: D.ls.filter((x) => placeOf(x) === o.key) });
            }
          }
        }));
      });
      parts.push(card);
      const n = new Set(D.ls.map((l) => l.g)).size;
      if (!oth && n && n <= 6) parts.push(this.pays(D.ls, last));
      if (n > 6 && !oth)
        parts.push(h(
          'button.card.link',
          {
            'data-p': '',
            'data-key': '*all',
            onclick: (e) => Nav.push(new DrillPage(this.path, { all: true }), e.currentTarget)
          },
          h('span', 'All payments'),
          h('span.lk-n', num(n)),
          icon('next', 16, 2.2)
        ));
    }
    this.rest.replaceChildren(...parts, h('div.endpad'));
  }

  chain() {
    for (const p of Nav.st[S.tab]) if (p !== this) p.dirty = true;
  }

  pays(ls, last) {
    const rs = payRows(ls), box = h('div.card.plist');
    if (!rs.length)
      return h('div.card', h('div.empty.sm', h('b', 'No payments in ' + perName(S.per))));
    const draw = (n) => {
      const from = box.childElementCount;
      rs.slice(from, n).forEach((o) =>
        box.append(payRow(o, { shop: !(last.k === 'place' && !isItem(o.lines[0])) || this.all })));
      this.more = n < rs.length ? () => draw(n + 20) : null;
    };
    draw(26);
    this.onscroll = (y) => {
      if (this.more && box.isConnected && y > rs.length && y > (box.childElementCount - 26) * 62)
        this.more();
    };
    return h('div', h('div.sec', plural(rs.length, 'payment')), box);
  }

  grow(wait) { growIn(this.rest, wait); }
  rowFor(key) { return this.rest.querySelector(`[data-key="${CSS.escape(key)}"]`); }
}

function payRow(o, opt = {}) {
  const p = o.pay,
    ti = lineTitle(o),
    its = o.lines.filter((l) => l.lab && l.lab !== (l.shop || l.lab)),
    sub = [];
  if (!opt.noDate)
    sub.push(
      dShort(o.pd) +
        (o.pd.slice(0, 4) !== lastMonth().slice(0, 4) && !opt.year ? ' ' + o.pd.slice(0, 4) : '')
    );
  const ms = [...new Set(o.lines.map((l) => l.m))].sort();
  if (ms.length > 1)
    sub.splice(
      0,
      1,
      `${mShort(ms[0])}${ms[0].slice(0, 4) !== ms[ms.length - 1].slice(0, 4) ? ' ' + ms[0].slice(0, 4) : ''} to ${mShort(ms[ms.length - 1])} ${ms[ms.length - 1].slice(0, 4)} · paid ${dYear(o.pd)}`
    );
  else if (o.lines[0].d !== o.pd) sub.splice(0, 1, o.lines[0].lab + ' · paid ' + dYear(o.pd));
  else if (its.length === 1) sub.push(its[0].lab);
  else if (its.length > 1) sub.push(its.length + ' items');
  else if (p.place) sub.push(p.place.replace(/, Portugal$/, ''));
  if (!sub.length) sub.push(p.c);
  const w = Pend.of(payKey(p)).length;
  return h(
    'button.prow',
    { 'data-p': '', onclick: () => openPay(p, { lines: o.lines }) },
    tile(ti, o.lines[0].c, 40),
    h(
      'span.p-m',
      h('b', txt(ti)),
      h('small', w ? icon('wait', 12, 1.6) : null, txt(sub.join(' · ')))
    ),
    h('span.p-v', amt(o.v))
  );
}

function qtyText(l) {
  const r = l.raw;
  if (r.length <= 15) return '';
  const paid = l.paid || l.v, n = r[14] || r[19] || 0;
  if (!n) return '';
  const kg = (q) =>
    q.toLocaleString('en-IE', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  if (r[15] === 'kg') return [kg(n) + ' kg at ', amt(Math.round(paid / n)), '/kg'];
  const pack = r[18] && r[18] !== 'each' ? r[18] : '';
  const out = [];
  if (n !== 1) out.push(num(n) + ' × ', amt(Math.round(paid / n)));
  if (pack) out.push((out.length ? ' · ' : '') + pack);
  if (!out.length) return r[14] || r[19] ? '1 unit' : '';
  return out;
}

function openPay(p, o = {}) {
  if (Sheets.top() && Sheets.top().pay === p) return;
  const sh = new Sheet({ half: 0.36 });
  sh.pay = p;
  const key = payKey(p);
  const draw = () => {
    const mine = o.lines ? o.lines.reduce((a, l) => a + l.v, 0) : p.v,
      part = mine !== p.v,
      back = p.lines.reduce((a, l) => a + (l.back || 0), 0),
      paid = p.lines.reduce((a, l) => a + (l.paid || 0), 0);
    const its = p.lines.filter((l) => l.lab && l.lab !== (l.shop || l.lab)),
      free = M.free[p.g] || [],
      tags = [...new Set(p.lines.flatMap((l) => l.tags))],
      spread = p.lines.some((l) => l.d !== l.pd);
    const here = M.byTitle[p.title] || [p],
      sum = here.reduce((a, x) => a + x.v, 0),
      cats = [...new Set(p.lines.map((l) => l.c))],
      waits = Pend.of(key);
    const fact = (ic, a, b) =>
      h('div.fact', icon(ic, 19, 1.6), h('div', h('span', txt(a)), b ? h('small', b) : null));
    sh.head.replaceChildren(
      h(
        'div.pay-h',
        tile(p.title, p.c, 52),
        h(
          'div.pay-n',
          h('h2', p.title),
          h('small', cats.length > 1 ? cats.join(', ') : [p.c, p.s].filter(Boolean).join(' › '))
        ),
        h(
          'button.sh-x',
          { 'aria-label': 'Close', 'data-p': '', onclick: () => sh.close() },
          icon('x', 15, 2.2)
        )
      )
    );
    const vis = here.slice(0, 14).reverse(),
      mx = Math.max(...vis.map((x) => x.v), 1);
    const cap = h('div.vis-c');
    const say = (x) => cap.replaceChildren(h('span', dYear(x.pd)), amt(x.v));
    say(p);
    const bars = h(
      'div.vis',
      vis.map((x, i) => h(
        'button',
        {
          class: x === p ? 'on' : '',
          'data-i': i,

          onclick: (e) => {
            bars.querySelectorAll('.sel').forEach((b) => b.classList.remove('sel'));
            e.currentTarget.classList.add('sel');
            say(x);
          }
        },
        h('i', { style: `height:${Math.max(4, (x.v / mx) * 100)}%;--c:${col(p.c)};--i:${i}` })
      ))
    );
    vis.forEach((x, i) => spoken(bars.children[i], dYear(x.pd), x.v));
    sh.body.replaceChildren(h(
      'div.pay',
      h(
        'div.pay-a',
        bigAmt(mine),
        part ? h('small', 'of ', amt(p.v), ' in the whole payment') : null
      ),
      waits.map((w) => h(
        'div.waits',
        icon('wait', 18, 1.7),
        h(
          'div',
          h('b', w.type === 'note' ? 'Note' : w.to),
          h('small', w.text ? txt(w.text) : 'Waiting for the PC. It still says ' + p.c + '.')
        ),
        h(
          'button',
          {
            onclick: () => {
              Pend.drop(w.id);
              draw();
            }
          },
          'Undo'
        )
      )),
      h(
        'div.two',
        h(
          'button.act',
          {
            'data-p': '',
            onclick: () => pickCategory(p.title, p.c, suggest(p.title, p.bank, p.c), (to) => {
              Pend.add({
                type: 'cat', key, name: p.title, date: p.pd, cents: p.v, bank: p.bank, from: p.c,
                to
              });
              draw();
            })
          },
          icon('swap', 20, 1.8),
          'Wrong category?'
        ),
        h(
          'button.act',
          {
            'data-p': '',
            onclick: () => writeNote(p.title, (text) => {
              Pend.add({
                type: 'note', key, name: p.title, date: p.pd, cents: p.v, bank: p.bank, text
              });
              draw();
            })
          },
          icon('note', 20, 1.8),
          'Add note'
        )
      ),
      h(
        'div.card2',
        fact(
          'days',
          dLong(p.pd) + ' ' + p.pd.slice(0, 4),
          spread ? 'Counts in the months it covers' : null
        ),
        p.place ? fact('pin', p.place) : null,
        p.bank ? fact('bank', p.bank, 'Bank text') : null,
        tags.length ? fact('tag', tags.join(' · ')) : null,
        back
          ? h(
            'div.fact',
            icon('people', 19, 1.6),
            h('div', h('span', 'Shared: paid ', amt(paid), ', your part ', amt(p.v)))
          )
          : null
      ),
      its.length || free.length
        ? h(
          'div',
          h(
            'div.sec',
            spread ? 'Months'
              : its.length + free.length === 1 ? 'Item'
              : plural(its.length + free.length, 'item')
          ),
          h(
            'div.card2.items',
            its.slice()
              .sort((a, z) => (spread ? (a.m < z.m ? -1 : 1) : z.v - a.v))
              .map((l) => h(
                'div.item',
                h(
                  'div',
                  h('span', txt(l.lab)),
                  h('small', qtyText(l) || (l.kind ? txt(l.kind) : null))
                ),
                amt(l.v)
              )),
            free.map((f) => h(
              'div.item',
              h('div', h('span', f[3]), h('small', f[4] !== 'each' ? f[4] : null)),
              h('span.fr', 'free')
            ))
          )
        )
        : null,
      h('div.sec', 'Every time here'),
      h(
        'div.card2.here',
        h(
          'div.st3',
          h(
            'div',
            h('b', num(here.length)),
            h('small', here.length === 1 ? 'payment' : 'payments')
          ),
          h('div', h('b', amt(Math.round(sum / here.length))), h('small', 'average')),
          h('div', h('b', amt(sum)), h('small', 'since ' + here[here.length - 1].pd.slice(0, 4)))
        ),
        here.length > 1 ? [bars, cap] : h('div.once', 'The only time so far.'),
        here.length > 1
          ? h(
            'button.more',
            {
              'data-p': '',

              onclick: () => {
                sh.close();
                Find.open(p.title, true);
              }
            },
            'See them all',
            icon('next', 14, 2.2)
          )
          : null
      )
    ));
  };
  draw();
  sh.open();
  return sh;
}

const STOP = new Set('geral loja shop store the and dos das com restaurante cafe'.split(' '));

const words = (s) => [
  ...new Set(plain(s)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !/\d/.test(w)))
];

const HINT = [
  [/restaur|\bcafe|pastel|padar|churras|pizz|burger|tasca|snack|bifan/, 'Eating Out'],
  [/farmac|clinic|dentar/, 'Health'],
  [/supermerc|mercad|talho|frutar|pomar|mercear/, 'Groceries'],
  [/hotel|hostel|airport|aerop/, 'Travel']
];
const AUTO = new Set([TBC, 'Housing Bills']);

function suggest(name, bank, not) {
  const c = M.sug || (M.sug = {}), k = name + '|' + not;
  return c[k] || (c[k] = guess(name, not));
}

function guess(name, not) {
  const sc = {}, why = {}, w = words(name),
    add = (c, s, t) => {
      if (!(c in sc) || s > why[c].s) why[c] = { s, t };
      sc[c] = (sc[c] || 0) + s;
    };
  for (const p of M.byTitle[name] || []) if (p.c !== TBC) add(p.c, 5, 'This shop was there before');
  if (w.length > 1)
    for (const t in M.byTitle) {
      if (t === name) continue;
      const x = words(t);
      if (w.filter((v) => x.includes(v)).length > 1)
        for (const p of M.byTitle[t].slice(0, 5))
          if (p.c !== TBC) add(p.c, 1, `Used before for ${t}`);
    }
  for (const [re, c] of HINT) if (re.test(plain(name))) add(c, 0.4, 'A guess from the name');
  const out = Object.keys(sc)
    .sort((a, z) => sc[z] - sc[a])
    .map((c) => ({ c, why: why[c].t, ok: true }));
  Object.keys(M.catCount)
    .filter((c) => !(c in sc) && !AUTO.has(c))
    .sort((a, z) => M.catCount[z] - M.catCount[a])
    .forEach((c) => out.push({ c, why: num(M.catCount[c]) + ' payments so far' }));
  return out.filter((x) => x.c !== not && x.c !== TBC);
}

function pickCategory(name, cur, sug, done) {
  const sh = new Sheet({ half: 0.3 });
  sh.title('Which category?', name);
  const top = sug.slice(0, 3),
    rest = M.cats.filter((c) => c !== TBC && c !== cur && !top.some((t) => t.c === c)).sort();
  const pick = (c) => {
    sh.close();
    done(c);
  };
  sh.body.replaceChildren(h(
    'div.pick',
    h('div.sec', 'Most likely'),
    h(
      'div.card2',
      top.map((t) => h(
        'button.pk',
        { 'data-p': '', onclick: () => pick(t.c) },
        disc(t.c, 36),
        h('span', t.c, h('small', t.why))
      ))
    ),
    h('div.sec', 'All'),
    h(
      'div.card2',
      rest.map((c) =>
        h('button.pk', { 'data-p': '', onclick: () => pick(c) }, disc(c, 36), h('span', c)))
    ),
    h('div.now-c', 'Now in: ' + cur)
  ));
  sh.open();
}

function writeNote(name, done) {
  const sh = new Sheet({ fit: true });
  sh.title('Note', name);
  const ta = h('textarea', { rows: 4, placeholder: 'What was it?', maxlength: 400 }),
    ok = h(
      'button.big-b',
      {
        'data-p': '',
        disabled: true,

        onclick: () => {
          const t = ta.value.trim();
          if (!t) return;
          sh.close();
          done(t);
        }
      },
      'Save'
    );
  ta.addEventListener('input', () => { ok.disabled = !ta.value.trim(); });
  ta.addEventListener('pointerdown', (e) => e.stopPropagation());
  sh.body.append(h('div.note', ta, ok));
  sh.open();
  setTimeout(() => ta.focus({ preventScroll: true }), 60);
}

function openWaiting() {
  const sh = new Sheet({ half: 0.34 });
  sh.title('Waiting for the PC');
  const draw = () => sh.body.replaceChildren(h(
    'div.pick',
    h(
      'p.info',
      'Nothing has changed yet. These answers stay on this phone until your PC takes them.'
    ),
    Pend.list.length
      ? h(
        'div.card2',
        Pend.list.map((w) => h(
          'div.wt',
          w.text
            ? h('span.disc', { style: '--c:#c7c7cc;--s:36px' }, icon('note', 20, 1.8))
            : disc(w.to, 36),
          h(
            'div',
            h('b', w.name),
            h('small', w.text ? txt(w.text) : (w.from ? w.from + ' → ' : '') + w.to),
            h('small.t3', dShort(w.date) + ' ' + w.date.slice(0, 4) + ' · ', amt(w.cents))
          ),
          h(
            'button',
            {
              'data-p': '',

              onclick: () => {
                Pend.drop(w.id);
                Check.changed();
                draw();
              }
            },
            'Undo'
          )
        ))
      )
      : h('div.empty.sm', icon('tick', 28, 1.8), h('b', 'Nothing is waiting'))
  ));
  draw();
  sh.open();
}

function openPicker() {
  const sh = new Sheet({ fit: true });
  let y = S.per.id.slice(0, 4);
  const box = h('div.pkr');
  sh.body.append(box);
  const go = (p) => {
    sh.close();
    S.per = p;
    for (const t of TABS) Nav.st[t].forEach((x) => { x.dirty = true; });
    const top = Nav.top();
    top.dirty = false;
    top.render(true);
    top.grow && top.grow();
  };
  const mx = Math.max(...Object.values(M.tot), 1);
  const draw = (d) => {
    const ys = yearList(), i = ys.indexOf(y);
    const grid = h(
      'div.pk-g',
      MON.map((n, k) => {
        const m = y + '-' + pad(k + 1),
          off = m < M.first || m > lastMonth(),
          v = M.tot[m] || 0;
        return h(
          'button',
          {
            'data-p': '',
            disabled: off,
            class: S.per.k === 'm' && S.per.id === m ? 'on' : '',
            onclick: () => go(perM(m))
          },
          h('i', { style: `--v:${off ? 0 : v / mx}` }),
          h('b', n),
          off ? h('small', '') : h('small', { class: 'amt' }, eur0(v))
        );
      })
    );
    box.replaceChildren(
      h(
        'div.pk-y',
        h(
          'button.rnd2',
          {
            'aria-label': 'Earlier year',
            'data-p': '',
            disabled: i <= 0,

            onclick: () => {
              y = ys[i - 1];
              draw(-1);
            }
          },
          icon('back', 18, 2.2)
        ),
        h('b', y),
        h(
          'button.rnd2',
          {
            'aria-label': 'Later year',
            'data-p': '',
            disabled: i >= ys.length - 1,

            onclick: () => {
              y = ys[i + 1];
              draw(1);
            }
          },
          icon('next', 18, 2.2)
        )
      ),
      grid,
      h(
        'button.big-b.alt',
        {
          'data-p': '',
          class: 'big-b alt' + (S.per.k === 'y' && S.per.id === y ? ' on' : ''),
          onclick: () => go(perY(y))
        },
        'All of ' + y,
        h('span.amt', eur(perTotal(perY(y))))
      )
    );
    if (d && !RM())
      grid.animate(
        [{ transform: `translateX(${d * 46}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1)' }
      );
  };
  gesture(box, {
    can: (p) => p.ax === 'x',

    end: (p, dx) => {
      const ys = yearList(), i = ys.indexOf(y), n = dx < 0 ? i + 1 : i - 1;
      if (Math.abs(dx) > 40 && ys[n]) {
        y = ys[n];
        draw(dx < 0 ? 1 : -1);
      }
    }
  });
  draw();
  sh.open();
  sh.key = (d) => {
    const ys = yearList(), n = ys.indexOf(y) + d;
    if (ys[n]) {
      y = ys[n];
      draw(d);
    }
  };
}

let Spending = null;
