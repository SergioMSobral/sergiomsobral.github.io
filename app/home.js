'use strict';
/* The home screen of the phone: wallpaper, widgets and opening the app. */

const vis = (id, on) => {
  const e = $('#' + id);
  if (id !== 'home') e.classList.toggle('away', !on);
  if (on) e.removeAttribute('aria-hidden');
  else e.setAttribute('aria-hidden', 'true');
};

/* what is hidden from a screen reader is also out of reach of the Tab key */
new MutationObserver((list) => list.forEach(({ target: e }) => {
  if (e.matches('.tab, .page')) e.toggleAttribute('inert', e.getAttribute('aria-hidden') === 'true');
})).observe(document.documentElement, { attributes: true, attributeFilter: ['aria-hidden'], subtree: true });

const wallpaper = () => h('div.wall', h('i.w1'), h('i.w2'), h('i.w3'), h('i.w4'));

const Widgets = {
  per: () => perM(M.last),
  cmp() { return compare(this.per(), perLines(this.per())); },

  month() {
    const m = M.last, W = 126, H = 38, cur = cumOf(m),
      pm = addMonth(m, -1),
      prev = pm >= M.first ? cumOf(pm) : [],
      cut = cutDay(m),
      N = Math.max(cur.length, prev.length),
      mx = Math.max(cur[cur.length - 1], prev[prev.length - 1] || 0, 1);
    const pt = (a, n) =>
        '0,' +
        (H - 3) +
        ' ' +
        a.slice(0, n)
          .map(
            (v, i) => `${(((i + 1) / N) * (W - 5)).toFixed(1)},${(H - 3 - (v / mx) * (H - 8)).toFixed(1)}`
          )
          .join(' '),
      e = [(cut / N) * (W - 5), H - 3 - (cur[Math.max(cut - 1, 0)] / mx) * (H - 8)];
    return h(
      'button.wg.sm-w',
      { 'data-w': 'sp', 'data-p': '' },
      h('div.wg-l', mName(m)),
      bigAmt(M.tot[m] || 0, 'wg-v'),
      svgEl(`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><polyline class="l-prev" points="${pt(prev, prev.length)}"/><polyline class="l-cur" points="${pt(cur, cut)}"/><circle class="dot" cx="${e[0]}" cy="${e[1]}" r="3.6"/></svg>`),
      h('div.wg-s.two-l', this.short(this.cmp()))
    );
  },

  short(c) {
    return c.kind !== 'diff' ? c.text
      : c.d === 0 ? 'The same as ' + c.when
      : h('span', h('span.amt', eur0(c.v)), ' ' + c.word, h('br'), `than ${c.when}`);
  },

  check() {
    const n = Check.left();
    return h(
      'button.wg.sm-w',
      { 'data-w': 'ck', 'data-p': '' },
      h('div.wg-l', 'To check'),
      h('div.wg-v', n == null ? h('span.na', 'Not available') : num(n)),
      h('div.wg-k', n ? [h('i'), h('i'), h('i')] : icon('tick', 34, 2)),
      h('div.wg-s', n == null ? '' : n ? 'waiting for you' : 'All checked')
    );
  },

  days() {
    const e = M.newest, a = [];
    for (let i = 13; i >= 0; i--) {
      const t = new Date(+e.slice(0, 4), +e.slice(5, 7) - 1, +e.slice(8, 10) - i);
      a.push(isoDay(t));
    }
    const by = {};
    for (const m of new Set(a.map((d) => d.slice(0, 7))))
      for (const l of M.byM[m] || []) by[l.d] = (by[l.d] || 0) + l.v;
    const mx = Math.max(...a.map((d) => by[d] || 0), 1),
      t = a.reduce((x, d) => x + (by[d] || 0), 0);
    return h(
      'button.wg.md-w',
      { 'data-w': 'da', 'data-p': '' },
      h('div.wg-t', h('div.wg-l', 'Last 14 days'), h('span.amt', eur(t))),
      h(
        'div.wg-b',
        a.map((d) => h(
          'div',
          { class: d === e ? 'on' : '' },
          h('span', h('i', { style: `height:${by[d] ? Math.max(5, (by[d] / mx) * 100) : 0}%` })),
          h('small', DOWL[dow(d)][0])
        ))
      )
    );
  },

  cats() {
    const p = this.per(),
      its = groupBy(perLines(p), (l) => l.c),
      top = its.slice(0, 7),
      rest = its.slice(7),
      rv = rest.reduce((a, o) => a + o.v, 0),
      mx = its.length ? Math.max(its[0].v, rv) : 1,
      w = whole(top.map((o) => o.v).concat(rest.length ? [rv] : []), M.tot[M.last] || 0);
    return h(
      'button.wg.lg-w',
      { 'data-w': 'sp', 'data-p': '' },
      h('div.wg-t', h('div.wg-l', mName(M.last)), h('span.amt', eur(M.tot[M.last] || 0))),
      h(
        'div.wg-c',
        top.map((o, i) => h(
          'div',
          { style: `--c:${col(o.key)}` },
          disc(o.key, 26),
          h('span', o.key),
          h('b', { class: 'amt' }, eur0(w[i])),
          h('i', h('u', { style: `width:${Math.max(1, (o.v / mx) * 100)}%` }))
        )),
        rest.length
          ? h(
            'div.o',
            { style: '--c:#77777d' },
            h('span.disc.oth', { style: '--c:#9a9aa0;--s:26px' }, h('i'), h('i'), h('i')),
            h('span', `Other (${rest.length})`),
            h('b', { class: 'amt' }, eur0(w[top.length])),
            h('i', h('u', { style: `width:${Math.max(1, (rv / mx) * 100)}%` }))
          )
          : null
      )
    );
  },

  pace() {
    const c = this.cmp();
    if (c.kind !== 'diff') return { big: '–', txt: 'Nothing to compare yet' };
    const cur = perTotal(this.per()), prev = cur - c.d;
    if (!prev) return { big: '–', txt: 'Nothing to compare yet' };
    const p = Math.round((c.d / prev) * 100);
    return {
      big: Math.abs(p) + '%',
      txt: p === 0 ? 'the same as ' + c.when : `${c.word} than ${c.when}`,
      r: cur / prev
    };
  },
};

const Home = {
  pg: 0, view: 'app', src: null, stale: true,

  init() {
    const el = $('#home');
    this.x = new Spring(0, () => this.slide(), { r: 0.42, z: 0.9, eps: 0.1 });
    this.pages = h('div.h-pages');
    this.dots = h(
      'button.h-dots',
      { 'aria-label': 'Next page', onclick: () => this.flip(this.pg ? 0 : 1) },
      h('i'),
      h('i')
    );
    this.dock = h('div.dock.glass', [0, 1, 2, 3].map((i) => h('i.ph', { class: 'ph p' + i })));
    this.zoomer = h('div.h-z', this.pages, this.dots, this.dock);
    this.dimm = h('i.h-dim');
    el.append(wallpaper(), this.zoomer, this.dimm);
    gesture(el, {
      can: (p) => p.ax === 'x',

      start: () => {
        this.x.stop();
        this.x0 = this.x.x;
      },

      move: (p, dx) => {
        let x = this.x0 + dx;
        if (x > 0) x = rubber(x, 393);
        if (x < -Geo.W) x = -Geo.W + rubber(x + Geo.W, 393);
        this.x.set(x);
      },

      end: (p) => {
        const to = this.x.x + p.vx * 0.2;
        this.flip(to < -Geo.W / 2 ? 1 : 0, p.vx);
      }
    });
    el.addEventListener(
      'wheel',
      (e) => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(d) > 20) this.flip(d > 0 ? 1 : 0);
      },
      { passive: true }
    );
    el.addEventListener('click', (e) => {
      const w = e.target.closest('[data-w]');
      if (w) this.launch(w);
    });

    const d = () => this.draw();
    const o = { r: 0.44, z: 0.88, eps: 0.1 };
    this.f = {
      x: new Spring(0, d, o),
      y: new Spring(0, d, o),
      w: new Spring(393, d, o),
      h: new Spring(852, d, o),
      p: new Spring(1, d, { r: 0.4, z: 1, eps: 0.002 })
    };
    gesture($('#hi'), {
      can: (p) => p.ax === 'y' && p.dy < 0,

      start: () => {
        if (this.view === 'app') {
          Object.values(this.f).forEach((s) => s.stop());
          this.fresh();
          this.seat();
          vis('home', true);
        }
      },

      move: (p, dx, dy) => {
        if (this.view === 'lock') return this.lockMove(dy);
        if (this.view !== 'app') return;
        const k = clamp(-dy / (Geo.H * 0.62)),
          s = 1 - 0.62 * ez(k * 1.1),
          W = Geo.W * s,
          H = Geo.H * s;
        this.f.w.x = W;
        this.f.h.x = H;
        this.f.x.x = (Geo.W - W) / 2 + dx * 0.8;
        this.f.y.x = Geo.H - H + dy * 0.62;
        this.f.p.x = 1;
        this.held = true;
        this.draw();
      },

      end: (p, dx, dy) => {
        if (this.view === 'lock') return this.lockEnd(p, dy);
        this.held = false;
        if (this.view !== 'app') return this.flip(0);
        if (-dy > 90 || p.vy < -350) {
          Tried.done('up');
          this.close(p);
        } else this.full();
      },
    });
    $('#hi').addEventListener('click', () => {
      if (this.view === 'app') {
        this.fresh();
        this.seat();
        this.close();
      } else if (this.view === 'lock') this.unlock();
    });
  },

  fresh() {
    if (!this.stale && this.made) return;
    this.stale = false;
    this.made = true;
    const lab = (w, t) => h('div.w-b', w, h('small', t || 'Spending')),
      ph = (n, a = 0) =>
        Array.from({ length: n }, (_, i) => h('i.ph', { class: 'ph p' + ((i * 5 + a) % 8) }));
    this.icon = h('button.h-icon', { 'data-w': 'icon', 'data-p': '' }, appIcon(60));
    this.pages.replaceChildren(
      h(
        'div.h-pg',
        h('div.w-r', lab(Widgets.month()), lab(Widgets.check())),
        lab(Widgets.days()),
        h('div.i-g', h('div.w-b', this.icon, h('small', 'Spending')), ph(3, 1), ph(4, 4))
      ),
      h('div.h-pg', lab(Widgets.cats()), h('div.i-g', ph(4, 2), ph(3, 6)))
    );
    this.slide();
  },

  slide() {
    const x = this.x.x;
    this.pages.style.transform = `translate3d(${x}px,0,0)`;
    const k = clamp(-x / Geo.W);
    this.dots.children[0].style.opacity = lerp(1, 0.35, k);
    this.dots.children[1].style.opacity = lerp(0.35, 1, k);
  },

  flip(i, v) {
    this.pg = i;
    this.x.to(-i * Geo.W, { v: v || 0 });
  },

  seat() {
    let s = this.src && this.src.isConnected ? this.src : null;
    if (!s && this.key)
      s = [...this.pages.querySelectorAll('[data-w]')].find((e) =>
        e.dataset.w === this.key.w && e.className === this.key.c);
    if (!s) s = this.icon;
    const pg = s.closest('.h-pg') === this.pages.children[1] ? 1 : 0;
    this.pg = pg;
    this.x.set(-pg * Geo.W);
    this.zoomer.style.transform = '';
    this.src = s;
    s.classList.remove('pr');
    s.style.visibility = '';
    this.R = rectOf(s);
    this.rad = s === this.icon ? 14 : 26;
    const c = s.cloneNode(true);
    c.removeAttribute('data-p');
    c.style.cssText = `position:absolute;left:0;top:0;margin:0;width:${this.R.w}px;height:${this.R.h}px`;
    $('#snap').replaceChildren(c);
    this.sn = c;
  },

  draw() {
    const { x, y, w, h: hh, p } = this.f,
      a = $('#app').style,
      b = $('#app-in').style,
      W = Geo.W, H = Geo.H, s = w.x / W,
      open = clamp((w.x - this.R.w) / (W - this.R.w)),
      full =
        s >= 0.9995 && Math.abs(y.x) < 0.5 && Math.abs(x.x) < 0.5 && !this.held && hh.x > H - 1;
    if (full && !w.busy) windowOff(a, b);
    else {
      const r = lerp(this.rad, 50, smooth(0, 0.5, open));
      windowOn(a, b, { x: x.x, y: y.x, w: w.x, h: Math.min(hh.x, H * s) }, r, r, x.x, y.x, s);
      a.opacity = smooth(0.02, 0.5, p.x);
    }
    if (this.sn) {
      const o = 1 - smooth(0.12, 0.6, p.x);
      this.sn.style.opacity = o;
      this.sn.style.visibility = o ? '' : 'hidden';
      const z = w.x / this.R.w;
      this.sn.style.transform = `translate3d(${x.x}px,${y.x}px,0) scale(${z})`;
    }
    if (this.src) this.src.style.visibility = 'hidden';
    this.zoomer.style.transform = `scale(${1 + 0.1 * open})`;
    this.zoomer.style.opacity = 1 - 0.75 * smooth(0, 1, open);
    this.dimm.style.opacity = 0.45 * open;
    if (!this.held && !Object.values(this.f).some((q) => q.busy)) {
      if (this.view === 'app') this.landed();
      else if (this.view === 'home') this.closed();
    }
  },

  put(v) {
    for (const k in v) {
      const q = this.f[k];
      q.stop();
      q.x = q.t = v[k];
      q.v = 0;
    }
  },

  to(t, v = {}) {
    for (const k of ['x', 'y', 'w', 'h']) this.f[k].to(t[k], { v: v[k] || 0 });
  },

  launch(e) {
    if (this.view !== 'home') return;
    const w = e.dataset.w;
    this.src = e;
    this.key = { w, c: e.className };
    this.seat();
    this.tidy();
    this.view = 'app';
    App.mark();
    vis('app', true);
    $('#app').style.pointerEvents = '';
    if (w !== 'icon') {
      const p = perM(M.last);
      if ((w === 'sp' || w === 'da') && !samePer(S.per, p)) {
        S.per = p;
        for (const t of TABS) Nav.st[t].forEach((x) => { x.dirty = true; });
      }
      if (w === 'da' && S.day !== Nav.st.da[0].last()) {
        S.day = null;
        Nav.st.da[0].dirty = true;
      }
      Tab.go(w, { reset: true, quiet: true, force: true });
    }
    const R = this.R;
    this.put({ x: R.x, y: R.y, w: R.w, h: R.h, p: 0 });
    const top = Nav.top();
    Nav.touch(top);
    this.to({ x: 0, y: 0, w: Geo.W, h: Geo.H });
    this.f.p.to(1, { r: 0.34 });
    top.grow && top.grow(90);
  },

  landed() {
    if (this.view !== 'app') return;
    this.put({ x: 0, y: 0, w: Geo.W, h: Geo.H, p: 1 });
    windowOff($('#app').style, $('#app-in').style);
    vis('home', false);
    $('#snap').replaceChildren();
    this.sn = null;
    if (this.src) this.src.style.visibility = '';
  },

  full() {
    this.to({ x: 0, y: 0, w: Geo.W, h: Geo.H });
    this.f.p.to(1);
  },

  close(p) {
    this.view = 'home';
    App.mark();
    while (Sheets.top()) Sheets.top().close();
    if (Story.on) Story.paused = Story.leaving = true;
    vis('home', true);
    $('#app').style.pointerEvents = 'none';
    Bar.input.blur();
    const R = this.R;
    const v = p ? { x: p.vx * 0.6, y: clamp(p.vy * 0.5, -1800, 400) } : {};
    for (const k of ['x', 'y', 'w', 'h']) this.f[k].t = this.f[k].x;
    this.to(R, v);
    this.f.p.to(0, { r: 0.42 });
  },

  tidy() {
    if (Story.on) Story.kill();
    Sheets.list = [];
    $('#sheets').replaceChildren();
    Sheets.behind();
  },

  closed() {
    vis('app', false);
    this.tidy();
    $('#snap').replaceChildren();
    this.sn = null;
    this.zoomer.style.transform = this.zoomer.style.opacity = '';
    if (this.src) {
      this.src.style.visibility = '';
      if (!RM())
        this.src.animate([{ transform: 'scale(1.04)' }, { transform: 'none' }], {
          duration: 240,
          easing: 'ease-out'
        });
    }
  },

  initLock() {
    const el = $('#lock');
    this.lk = h('div.lk-in');
    el.append(this.lw = wallpaper(), this.lk);
    this.ly = new Spring(
      -900,
      (y) => {
        const k = clamp(-y / Geo.H);
        this.lk.style.transform = y ? `translate3d(0,${y}px,0)` : '';
        this.lk.style.opacity = 1 - k * 1.3;
        this.lw.style.opacity = 1 - smooth(0.05, 0.62, k);
        if (this.view !== 'app') {
          this.zoomer.style.transform = `scale(${1 + 0.16 * (1 - k)})`;
          this.zoomer.style.opacity = smooth(0.36, 0.95, k);
        }
      },
      { r: 0.46, z: 0.95 }
    );
    gesture(el, {
      can: (p) => p.ax === 'y',

      start: () => {
        this.ly.stop();
        this.fresh();
        vis('home', true);
      },

      move: (p, dx, dy) => this.lockMove(dy),
      end: (p, dx, dy) => this.lockEnd(p, dy)
    });
    el.addEventListener(
      'wheel',
      (e) => {
        if (e.deltaY > 20) this.unlock();
      },
      { passive: true }
    );
    vis('lock', false);
  },

  lockMove(dy) { this.ly.set(dy < 0 ? dy : rubber(dy, 300) * 0.3); },

  lockEnd(p, dy) {
    if (dy < -150 || p.vy < -500) this.unlock(p.vy);
    else this.ly.to(0);
  },

  fillLock() {
    const t = now(), pc = Widgets.pace(), n = Check.left(), e = M.newest, wk = [];
    for (let i = 6; i >= 0; i--) {
      const d = isoDay(new Date(+e.slice(0, 4), +e.slice(5, 7) - 1, +e.slice(8, 10) - i));
      wk.push((M.byM[d.slice(0, 7)] || []).filter((l) => l.d === d).reduce((a, l) => a + l.v, 0));
    }
    const mx = Math.max(...wk, 1);
    this.lk.replaceChildren(
      h('div.lk-d', DOWL[t.getDay()] + ' ' + t.getDate() + ' ' + MONL[t.getMonth()]),
      this.lt = h('div.lk-t', App.time()),
      h(
        'div.lk-w',
        h('div.lw.re', h('small', mName(M.last)), h('b', pc.big), h('span', pc.txt)),
        h('div.lw.ci', n == null ? h('b.na', '–') : h('b', num(n)), h('small', 'to check')),
        h(
          'div.lw.ci',
          h('div.lw-b', wk.map((v) => h('i', { style: `height:${Math.max(8, (v / mx) * 100)}%` }))),
          h('small', '7 days')
        )
      ),
      h(
        'div.lk-f',
        h(
          'button.glass.rnd3',
          {
            'aria-label': 'Torch',
            'data-p': '',
            onclick: (ev) => ev.currentTarget.classList.toggle('lit')
          },
          svgEl('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.500h8v3.200L14 9.500v10h-4v-10L8 6.700zM8 6.500h8M12 12.500v1.500"/></svg>')
        ),
        h('span', 'Swipe up to open'),
        h(
          'button.glass.rnd3',
          { 'aria-label': 'Camera', 'data-p': '' },
          svgEl('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7.500h2.500L9 5.200h6l1.500 2.300H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.500a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.300"/></svg>')
        )
      )
    );
  },

  lockNow() {
    if (this.view === 'lock') return;
    this.fresh();
    while (Sheets.top()) Sheets.top().close();
    this.fillLock();
    this.was = this.view;
    this.view = 'lock';
    App.mark();
    const el = $('#lock');
    vis('lock', true);
    Bar.input.blur();
    this.ly.stop();
    this.ly.x = this.ly.t = 0;
    this.lk.style.transform = this.lk.style.opacity = this.lw.style.opacity = '';
    if (!RM()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    setTimeout(() => this.park(), RM() ? 0 : 270);
  },

  park() {
    if (this.view !== 'lock') return;
    vis('app', false);
    this.tidy();
    $('#app').style.pointerEvents = 'none';
    vis('home', true);
    $('#snap').replaceChildren();
    this.sn = null;
    if (this.src) this.src.style.visibility = '';
    Object.values(this.f).forEach((s) => s.stop());
    this.zoomer.style.opacity = 0;
    this.dimm.style.opacity = 0;
  },

  unlock(v) {
    if (this.view !== 'lock') return;
    this.park();
    this.view = 'home';
    App.mark();
    if (!Island.busy) {
      Island.show(94, 94, h('div.is-face', icon('face', 48, 2.2)), 'face');
      setTimeout(
        () => Island.box.replaceChildren(h('div.is-face.ok', icon('tick', 46, 2.6))),
        RM() ? 0 : 430
      );
      Island.hide(RM() ? 600 : 900);
    }
    this.ly.to(-Geo.H - 30, {
      v: v || -600,
      r: 0.5,
      z: 1,

      done: () => {
        vis('lock', false);
        this.zoomer.style.transform = this.zoomer.style.opacity = '';
      }
    });
  },

  goHome() {
    if (this.view === 'app') {
      this.fresh();
      this.seat();
      this.close();
    } else if (this.view === 'lock') this.unlock();
  },

  goApp() {
    if (this.view === 'app') return;
    if (this.view === 'lock') {
      this.unlock();
      setTimeout(() => this.launch(this.icon), RM() ? 0 : 620);
    } else {
      if (this.pg) this.x.set(0), (this.pg = 0);
      this.launch(this.icon);
    }
  },
};
