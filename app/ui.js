'use strict';
/* Moving around the app: tabs, pages, sheets that slide up, and the refresh. */
const S = { per: null, tab: 'sp', hide: false, away: false, day: null };
const TOP = () => Geo.sat, BOT = () => Geo.sab;

const TABS = ['sp', 'da', 'ck', 'se'];
const tabEl = (t) => $('#tab-' + t);

const Nav = {
  st: { sp: [], da: [], ck: [], se: [] },

  top(t = S.tab) {
    const a = this.st[t];
    return a[a.length - 1];
  },

  root(t, page) {
    this.st[t] = [page];
    tabEl(t).replaceChildren(page.el);
    page.render();
  },

  depth(t = S.tab) { return this.st[t].length; },

  refreshAll() {
    for (const t of TABS) this.st[t].forEach((p) => { p.dirty = true; });
    const p = this.top();
    if (p) {
      p.dirty = false;
      p.render();
    }
  },

  warm() {
    for (const t of TABS) {
      const p = this.top(t);
      if (t !== S.tab && p && p.dirty && this.depth(t) === 1) Idle.add(() => this.touch(p), p);
    }
    if (S.tab === 'sp' && this.depth() === 1 && !Sheets.top()) this.top().warm();
    if (Home.stale && Home.view !== 'home') Idle.add(() => Home.fresh(), 'home');
    Idle.add(() => Story.prep(), 'story');
  },

  touch(p) {
    if (p && p.dirty) {
      p.dirty = false;
      p.render();
    }
  },

  push(page, row) {
    const t = S.tab, under = this.top(t);
    if (under.sp && under.sp.busy) under.sp.end();
    page.under = under;
    page.key = row && row.dataset.key;
    page.shade = h('i.shade');
    page.shade.style.opacity = 0;
    this.st[t].push(page);
    if (page.ready !== perKey()) page.render(true);
    page.el.classList.remove('wait');
    page.el.removeAttribute('aria-hidden');
    if (page.el.parentNode !== tabEl(t) || !(under.el.compareDocumentPosition(page.el) & 4))
      tabEl(t).append(page.el);
    page.el.before(page.shade);
    page.sp = new Spring(0, () => this.draw(page), { r: 0.44, z: 0.86, eps: 0.0008 });
    page.q = new Spring(0, () => this.draw(page), { r: 0.36, z: 0.95, eps: 0.0008 });
    page.qy = 0;
    this.measure(page, row);
    this.draw(page);
    Bar.mini(false);
    page.sp.to(1, { done: () => this.settle(page) });
    page.grow && page.grow();
    Bar.shade();
    Tick.last = 0;
  },

  measure(page, row) {
    page.row = row || null;
    page.fl = [];
    if (row && row.isConnected && row.offsetWidth) {
      page.R = rectOf(row);
      if (page.sc.el.scrollTop < 50)
        for (const a of row.querySelectorAll('[data-fly]')) {
          const b = page.el.querySelector(`[data-to="${a.dataset.fly}"]`);
          if (!b) continue;
          b.style.transform = '';
          const r0 = rectOf(a), r1 = rectOf(b);
          if (r0.w && r1.w)
            page.fl.push({
              b,
              r0,
              r1,
              bar: a.dataset.fly === 'bar',
              k: a.dataset.fly === 'name'
                ? parseFloat(getComputedStyle(a).fontSize) /
                  parseFloat(getComputedStyle(b).fontSize)
                : 0
            });
        }
      row.style.visibility = 'hidden';
    } else page.R = { x: 40, y: Geo.H * 0.4, w: Geo.W - 80, h: 90 };
  },

  draw(page) {
    const p = page.sp.x, q = page.q.x, pc = clamp(p), R = page.R, { W, H } = Geo,
      st = page.el.style,
      un = page.under;
    if (p >= 1 && !page.sp.busy && q === 0) windowOff(st, page.inn.style);
    else {
      const rad = lerp(16, Geo.real ? 0 : 52, pc) * (pc < 1 || q > 0 ? 1 : 0);
      windowOn(
        st,
        page.inn.style,
        { x: lerp(R.x, 0, pc), y: lerp(R.y, 0, pc), w: lerp(R.w, W, pc), h: lerp(R.h, H, pc) },
        rad,
        rad,
        0,
        0,
        1,
        q ? mid(1 - q * 0.2, q * W * 0.55, page.qy) + ' ' : ''
      );
      st.opacity = page.row ? '' : smooth(0, 0.6, p);
    }
    page.tint.style.opacity = 1 - smooth(0.1, 0.8, p);
    page.tint.style.display = p >= 1 ? 'none' : '';
    const o = smooth(0.3, 0.95, p);
    page.body.forEach((b) => {
      b.style.opacity = p >= 1 ? '' : o;
      b.style.transform = p >= 1 ? '' : `translate3d(0,${(1 - p) * 34}px,0)`;
    });
    const lt = smooth(0.72, 1, p);
    (page.late || []).forEach((b) => { b.style.opacity = p >= 1 ? '' : lt; });
    for (const f of page.fl) {
      const { r0, r1 } = f;
      const sx = f.k || (f.bar ? r0.w / r1.w : r0.h / r1.h), sy = f.k || r0.h / r1.h;
      f.b.style.transform = p === 1
        ? ''
        : `translate3d(${(r0.x - r1.x) * (1 - p)}px,${(r0.y - r1.y) * (1 - p)}px,0) scale(${lerp(sx, 1, p)},${lerp(sy, 1, p)})`;
    }
    const e = clamp(p * (1 - q));
    un.el.style.transform = e ? mid(1 - 0.06 * e) : '';
    page.shade.style.opacity = 0.65 * e;
  },

  settle(page) {
    this.draw(page);
    page.under.el.setAttribute('aria-hidden', 'true');
    if (page.row) page.row.style.visibility = '';
  },

  back(o = {}) {
    const t = S.tab, a = this.st[t];
    if (a.length < 2) return false;
    const page = a.pop(), under = page.under;
    under.el.removeAttribute('aria-hidden');
    this.touch(under);
    const row = page.key && under.rowFor ? under.rowFor(page.key) : null;
    page.q.stop();
    const q = page.q.x;
    under.el.style.transform = '';
    this.measure(page, row);
    this.draw(page);
    page.el.style.pointerEvents = 'none';
    Bar.mini(false);
    Bar.shade();
    page.sp.to(0, {
      r: 0.38,
      z: 0.92,
      v: o.v ? -clamp(o.v / Geo.W, 0, 6) : 0,

      done: () => {
        page.el.remove();
        page.shade.remove();
        under.el.style.cssText = '';
        if (row) { row.style.visibility = ''; }
      }
    });
    if (q) page.q.to(0, { r: 0.38 });
    return true;
  },

  home() {
    const a = this.st[S.tab], top = a[a.length - 1];
    if (a.length < 2) return;
    const first = a[1];
    for (const p of a.splice(1, a.length - 2)) {
      p.sp && p.sp.stop();
      p.el.remove();
      p.shade.remove();
    }
    top.sp.stop();
    top.sp.x = 1;
    top.under = a[0];
    top.key = first.key;
    this.back();
  },

  popAll(t = S.tab) {
    const a = this.st[t];
    while (a.length > 1) {
      const p = a.pop();
      p.sp && p.sp.stop();
      p.el.remove();
      p.shade && p.shade.remove();
    }
    const r = a[0];
    if (r) {
      r.el.style.cssText = '';
      r.el.removeAttribute('aria-hidden');
      r.el.querySelectorAll('[data-key]').forEach((x) => { x.style.visibility = ''; });
      this.touch(r);
    }
  },
};

class Page {
  constructor(o = {}) {
    this.o = o;
    this.tint = h('div.tint');
    this.sc = new Scroll({
      scroll: (y, was) => {
        this.nav && this.nav.classList.toggle('on', y > 56);
        if (y > 40 && y > was + 2) Bar.mini(true);
        else if (y < was - 3 || y < 10) Bar.mini(false);
        this.onscroll && this.onscroll(y);
      }
    });
    this.inn = h('div.page-in', this.sc.el);
    this.el = h('div.page', this.inn);
    this.body = [];
    if (!o.root) {
      this.navT = h('div.nav-t');
      this.navR = h('div.nav-r');
      this.nav = h(
        'div.nav',
        h(
          'button.glass.rnd',
          { 'aria-label': 'Back', 'data-p': '', onclick: () => Nav.back() },
          icon('back', 22, 2)
        ),
        this.navT,
        this.navR
      );
      this.inn.append(this.nav);
    } else this.inn.append(h('i.topsh'));
    this.inn.append(this.tint);
  }
}

function initBackSwipe(t) {
  gesture(tabEl(t), {
    can: (p) => p.ax === 'x' && p.dx > 0 && Nav.depth() > 1 && !p.target.closest('.noback'),

    start() {
      const g = Nav.top();
      this.g = g;
      g.sp.stop();
      if (g.sp.x < 1) g.sp.set(1);
      Nav.touch(g.under);
    },

    move(p, dx, dy) {
      const g = this.g;
      g.qy = rubber(dy, 300) * 0.5;
      g.q.set(clamp(rubber(Math.max(0, dx), Geo.W * 1.4) / Geo.W, 0, 1));
    },

    end(p, dx) {
      const g = this.g;
      if ((dx > Geo.W * 0.32 || p.vx > 380) && p.vx > -80) Nav.back({ v: p.vx });
      else {
        g.qy = 0;
        g.q.to(0, { done: () => Nav.settle(g) });
      }
    },
  });
}

const Bar = {
  q: null,
  m: null,
  lens: null,
  items: [['sp', 'spend', 'Spending'], ['da', 'days', 'Days'], ['ck', 'check', 'To check']],

  init() {
    const el = $('#tabbar');
    this.main = h(
      'div.glass.tb-main',
      this.lensEl = h('i.tb-lens'),
      this.btn = this.items.map(([k, ic, n]) => h(
        'button.tb',
        { 'data-t': k, 'aria-label': n, onclick: () => this.tap(k) },
        h('span.tb-i', icon(ic, 25)),
        h('span.tb-l', n)
      ))
    );
    this.badge = h('span.tb-n');
    this.btn[2].querySelector('.tb-i').appendChild(this.badge);
    this.input = h('input', {
      type: 'text',
      placeholder: 'Shop, item, > 50, june',
      'aria-label': 'Search',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      enterkeyhint: 'search',
      oninput: () => Find.set(this.input.value, true)
    });
    this.clr = h(
      'button.tb-x',
      {
        'aria-label': 'Clear',
        'data-p': '',

        onclick: (e) => {
          e.stopPropagation();
          Find.set('');
          this.input.focus();
        }
      },
      icon('x', 14, 2.2)
    );
    this.find = h(
      'div.glass.tb-find',
      {
        role: 'button',
        'aria-label': 'Search',
        'data-p': '',

        onclick: () => {
          if (S.tab !== 'se') Tab.go('se', { focus: true });
          else this.input.focus();
        }
      },
      h('span.tb-fi', icon('search', 24, 2)),
      this.input,
      this.clr
    );
    el.append(h('div.tb-fade'), this.main, this.find);
    this.q = new Spring(0, () => this.draw(), { r: 0.42, z: 0.82, eps: 0.001 });
    this.m = new Spring(0, () => this.draw(), { r: 0.4, z: 0.85, eps: 0.001 });
    this.lens = new Spring(0, () => this.draw(), { r: 0.36, z: 0.72, eps: 0.01 });
    gesture(this.main, {
      can: (p) => p.ax === 'x' && this.q.x < 0.5 && this.m.x < 0.5,

      move: (p) => {
        const w = this.full() / 3;
        this.held = true;
        this.lens.to(clamp((p.x - this.pad() - w / 2) / w, 0, 2), { r: 0.16, z: 0.9 });
        this.lit(Math.round(this.lens.t));
      },

      end: () => {
        this.held = false;
        this.tap(this.items[Math.round(this.lens.t)][0]);
      },
    });
    this.draw();
  },

  pad: () => 21,
  H: 62,
  full() { return Math.min(300, Geo.W - this.pad() * 2 - this.H - 10); },

  idx() {
    const i = this.items.findIndex((x) => x[0] === (S.tab === 'se' ? this.last || 'sp' : S.tab));
    return i;
  },

  draw() {
    if (!this.main) return;
    const F = this.full(),
      H = this.H,
      k = clamp(Math.max(this.q.x, this.m.x), -0.05, 1.05),
      q = this.q.x, on = this.idx(), w = F / 3;
    const mw = lerp(F, H, k);
    this.main.style.width = mw + 'px';
    this.find.style.width = lerp(H, Geo.W - this.pad() * 2 - H - 10, q) + 'px';
    this.btn.forEach((b, i) => {
      const c = i === on;
      b.style.transform = `translate3d(${lerp(i * w, c ? (H - w) / 2 : i * w * 0.5 - 20, clamp(k))}px,0,0)`;
      b.style.width = w + 'px';
      b.style.opacity = c ? 1 : 1 - clamp(k * 1.8);
      b.style.pointerEvents = !c && k > 0.5 ? 'none' : '';
      b.lastChild.style.opacity = 1 - clamp(k * 2);
      b.firstChild.style.transform = `translate3d(0,${clamp(k) * 8}px,0)`;
    });
    this.lensEl.style.width = w - 8 + 'px';
    this.lensEl.style.transform = `translate3d(${lerp(this.lens.x * w + 4, (H - w) / 2 + 4, clamp(k))}px,0,0)`;
    this.lensEl.style.opacity = 1 - clamp(k * 1.6);
    this.input.style.opacity = smooth(0.5, 1, q);
    this.input.style.pointerEvents = q > 0.6 ? 'auto' : 'none';
    this.clr.style.opacity = q > 0.6 && this.input.value ? 1 : 0;
    this.clr.style.pointerEvents = q > 0.6 && this.input.value ? 'auto' : 'none';
  },

  lit(i) { this.btn.forEach((b, j) => b.classList.toggle('on', j === i)); },

  tap(k) {
    if (this.m.t > 0.5 && S.tab !== 'se' && k === S.tab && Nav.depth() < 2) {
      this.mini(false);
      const p = Nav.top();
      p.sc.el.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
      return;
    }
    if (k === S.tab) {
      this.lens.to(this.idx(), { r: 0.36, z: 0.72 });
      if (Nav.depth() > 1) Nav.home();
      else {
        const p = Nav.top();
        p.sc.el.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
        p.again && p.again();
      }
      return;
    }
    Tab.go(k);
  },

  shade() {
    $('#tabbar').classList.toggle('plain', Nav.depth() < 2 && (S.tab === 'sp' || S.tab === 'ck'));
  },

  mini(on) {
    if (this.m && this.m.t !== +on) this.m.to(+on);
  },

  sync() {
    if (S.tab !== 'se') this.last = S.tab;
    this.q.to(S.tab === 'se' ? 1 : 0);
    this.lens.to(this.idx(), { r: 0.36, z: 0.72 });
    this.lit(this.idx());
    this.mini(false);
    this.shade();
    this.count();
  },

  count() {
    const n = Check.left();
    this.badge.textContent = n == null ? '' : n > 99 ? '99+' : n;
    this.badge.style.display = n ? '' : 'none';
  },
};

const perKey = () => S.per.k + S.per.id + (S.hide ? 'h' : '') + Pend.list.length;

const Tab = {
  go(k, o = {}) {
    if (k === S.tab && !o.force) {
      if (o.reset) Nav.popAll();
      return;
    }
    const same = k === S.tab;
    S.tab = k;
    for (const t of TABS) {
      const e = tabEl(t);
      e.classList.toggle('on', t === k);
      if (t === k) e.removeAttribute('aria-hidden');
      else e.setAttribute('aria-hidden', 'true');
    }
    if (o.reset) Nav.popAll(k);
    Nav.touch(Nav.top());
    Bar.sync();
    if (!same && !o.quiet && !RM()) {
      const e = tabEl(k);
      e.animate(
        [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }],
        { duration: 230, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }
    if (k === 'se') {
      if (o.focus) Bar.input.focus({ preventScroll: true });
    } else Bar.input.blur();
    const p = Nav.top();
    p.shown && p.shown(!same);
  },
};

const Sheets = {
  list: [],
  top() { return this.list[this.list.length - 1]; },

  behind() {
    let f = 0;
    for (const s of this.list)
      if (!s.fit) f = Math.max(f, clamp((s.half - s.y.x) / (s.half - s.full)));
    const e = $('#tabs');
    e.style.transform = f > 0.002 ? `scale(${1 - 0.075 * f}) translateY(${f * 10}px)` : '';
    e.style.borderRadius = f > 0.002 ? 44 * f + 'px' : '';
    e.style.overflow = f > 0.002 ? 'hidden' : '';
    $('#tabbar').style.transform = f > 0.002 ? `translateY(${f * 40}px)` : '';
  },
};

class Sheet {
  constructor(o = {}) {
    this.o = o;
    this.fit = !!o.fit;
    const { H } = Geo;
    this.full = TOP() + 8;
    this.half = Math.round(H * (o.half || 0.4));
    this.shut = H + 30;
    this.sc = new Scroll({
      can: (p) =>
        this.atTop() &&
        !(this.sc.el.scrollTop <= 0 && p.dy > 0) &&
        this.sc.el.scrollHeight > this.sc.el.clientHeight + 1
    });
    this.sc.el.classList.add('own');
    this.body = this.sc.in;
    this.head = h('div.sh-h');
    this.dim = h('div.dim', { onclick: () => this.close() });
    this.inn = h('div.sh-in', h('i.grab'), this.head, this.sc.el);
    this.el = h('div.sheet', { role: 'dialog' }, this.inn);
    this.inn.style.height = H - this.full + 'px';
    this.wrap = h('div.sh-w', this.dim, this.el);
    this.y = new Spring(this.shut, () => this.draw(), { r: 0.42, z: 0.84, eps: 0.1 });
    gesture(this.el, {
      can: (p) => p.ax === 'y',

      start: () => {
        this.y0 = this.y.x;
        this.y.stop();
      },

      move: (p, dx, dy) => {
        let y = this.y0 + dy;
        if (y < this.lo()) y = this.lo() - rubber(this.lo() - y, 160) * 0.5;
        this.y.set(y);
      },

      end: (p) => {
        const y = this.y.x, to = y + p.vy * 0.16;
        if (to > this.rest + (H - this.rest) * 0.38 || (p.vy > 900 && y > this.rest - 10))
          return this.close(p.vy);
        if (this.fit) return this.y.to(this.rest, { v: p.vy });
        this.y.to(to < (this.full + this.half) / 2 || p.vy < -500 ? this.full : this.half, {
          v: p.vy
        });
      },
    });
    this.sc.el.addEventListener(
      'wheel',
      (e) => {
        if (!this.fit && !this.atTop()) {
          e.preventDefault();
          if (e.deltaY > 0) this.y.to(this.full);
          else if (e.deltaY < -40) this.close();
        }
      },
      { passive: false }
    );
  }

  lo() { return this.fit ? this.rest : this.full; }

  atTop() {
    return this.fit || Math.abs(this.y.t - this.full) < 2 && Math.abs(this.y.x - this.full) < 12;
  }

  draw() {
    const { H } = Geo,
      y = this.y.x,
      f = this.fit ? 0 : clamp((this.half - y) / (this.half - this.full));
    const m = lerp(8, 0, f),
      rb = lerp(Geo.real ? 34 : 46, Geo.real ? 0 : 50, f),
      rt = lerp(36, 40, f);
    windowOn(
      this.el.style,
      this.inn.style,
      { x: m, y, w: Geo.W - 2 * m, h: H - m - Math.min(y, this.rest) },
      rt,
      rb,
      0,
      y,
      1
    );
    this.dim.style.opacity = clamp((H - y) / (H - this.rest)) * 0.55;
    Sheets.behind();
  }

  open() {
    $('#sheets').appendChild(this.wrap);
    Sheets.list.push(this);
    if (this.fit) {
      this.sc.el.style.flex = 'none';
      this.body.style.minHeight = 0;
      this.rest = this.need();
    } else this.rest = this.half;
    this.y.set(this.shut);
    this.y.to(this.rest);
    return this;
  }

  need() {
    this.sc.el.style.height = 'auto';
    const fix = this.sc.el.offsetTop,
      all = fix + this.body.offsetHeight + Math.max(BOT() - 14, 12),
      top = Math.max(this.full, Geo.H - 8 - all);
    this.sc.el.style.height = Geo.H - 8 - top - fix + 'px';
    return top;
  }

  refit() {
    if (this.fit) {
      this.rest = this.need();
      this.y.to(this.rest);
    }
  }

  close(v) {
    if (this.closing) return;
    this.closing = true;
    Sheets.list = Sheets.list.filter((s) => s !== this);
    this.wrap.style.pointerEvents = 'none';
    this.y.to(this.shut, {
      r: 0.34,
      z: 1,
      v: v || this.y.v,

      done: () => {
        this.wrap.remove();
        Sheets.behind();
      }
    });
    this.o.onclose && this.o.onclose();
  }

  title(t, sub) {
    this.head.replaceChildren(
      h('div.sh-t', t),
      h('div.sh-s', sub || ''),
      h(
        'button.sh-x',
        { 'aria-label': 'Close', 'data-p': '', onclick: () => this.close() },
        icon('x', 15, 2.2)
      )
    );
    return this;
  }
}

const Island = {
  init() {
    const el = $('#island');
    this.el = el;
    this.box = h('div.is-in');
    el.append(this.box);
    this.base = { w: 126, h: 37 };
    const d = () => {
      const w = this.w.x, hh = this.h.x;
      el.style.width = w + 'px';
      el.style.height = hh + 'px';
      el.style.marginLeft = -w / 2 + 'px';
      el.style.borderRadius = Math.min(hh / 2, 42) + 'px';
      $('#status').style.opacity = 1 - smooth(204, 250, w);
    };
    this.w = new Spring(126, d, { r: 0.42, z: 0.74, eps: 0.05 });
    this.h = new Spring(37, d, { r: 0.42, z: 0.74, eps: 0.05 });
    d();
    el.addEventListener('click', () => {
      if (this.busy) return;
      Refresh.run();
    });
  },

  show(w, hh, node, cls = '') {
    this.box.replaceChildren(node);
    this.el.className = 'open ' + cls;
    this.w.to(w, { r: 0.42, z: 0.74 });
    this.h.to(hh, { r: 0.42, z: 0.74 });
    clearTimeout(this.t);
  },

  hide(ms = 0) {
    clearTimeout(this.t);
    this.t = setTimeout(() => {
      this.el.className = '';
      this.w.to(this.base.w, { r: 0.45, z: 0.8 });
      this.h.to(this.base.h, { r: 0.45, z: 0.8 });
      setTimeout(() => {
        if (!this.el.classList.contains('open')) this.box.replaceChildren();
      }, 250);
    }, ms);
  },

  pull(k) {
    if (this.busy) return;
    if (k <= 0) {
      if (this.pulling) {
        this.pulling = false;
        this.hide();
      }
      return;
    }
    if (!this.pulling) {
      this.pulling = true;
      this.box.replaceChildren(
        h(
          'div.is-pair',
          this.ring = svgEl('<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="8" stroke="rgba(255,255,255,.18)"/><circle cx="11" cy="11" r="8" stroke="var(--ac)" pathLength="1" stroke-dasharray="1" transform="rotate(-90 11 11)"/></svg>'),
          this.ptx = h('span')
        )
      );
      this.el.className = 'open';
    }
    this.ring.lastChild.style.strokeDashoffset = 1 - k;
    this.ptx.textContent = k >= 1 ? 'Release' : 'Pull';
    this.w.set(lerp(126, 262, smooth(0, 1, k)));
    this.h.set(37 + 3 * k);
  },
};

const Refresh = {
  stamp() {
    const e = M.D.exported_at;
    return dShort(e.slice(0, 10)) + ', ' + e.slice(11, 16);
  },

  async run() {
    if (Island.busy) return;
    Island.busy = true;
    Island.pulling = false;
    const spin = h('i.spin');
    Island.show(262, 37, h('div.is-pair', spin, h('span', 'Your PC')));
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)),
      t0 = performance.now();
    let ok = false, fresh = false;
    if (!S.away)
      try {
        const r = await fetch('data.js?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw 0;
        const t = await r.text(),
          D = JSON.parse(t.slice(t.indexOf('=') + 1).replace(/;\s*$/, ''));
        ok = true;
        fresh = D.exported_at !== M.D.exported_at;
        if (fresh) { buildModel(D); }
      } catch (_) {
        ok = false;
      }
    await wait(Math.max(0, 1050 - (performance.now() - t0)));
    if (ok) {
      Island.show(
        318,
        92,
        h(
          'div.is-big',
          h('span.is-ic', icon('pc', 24)),
          h(
            'div',
            h('b', 'Copy of ' + this.stamp()),
            h('span', fresh ? 'Newer than the one before' : 'The same copy as before')
          )
        ),
        'big'
      );
      if (fresh) App.redraw();
      Island.hide(2400);
    } else {
      Island.show(
        318,
        92,
        h(
          'div.is-big',
          h('span.is-ic', icon('pc', 24)),
          h('div', h('b', 'Can’t see your PC'), h('span', 'Copy of ' + this.stamp()))
        ),
        'big'
      );
      Island.hide(2800);
    }
    setTimeout(() => { Island.busy = false; }, ok ? 2600 : 3000);
  },
};

const eyeBtn = () => h(
  'button.glass.rnd.eye',
  { 'aria-label': 'Hide or show amounts', 'data-p': '', onclick: () => App.eye() },
  icon(S.hide ? 'eyeoff' : 'eye', 22)
);

const syncEyes = () => document.querySelectorAll('.eye').forEach((b) =>
  b.replaceChildren(icon(S.hide ? 'eyeoff' : 'eye', 22)));

class Swipe {
  constructor(o) {
    this.o = o;
    this.el = h('div.swipe');
    this.x = new Spring(0, () => this.draw(), { r: 0.4, z: 0.92, eps: 0.1 });
    this.pan = [];
    gesture(o.on || this.el, {
      can: (p) => p.ax === 'x' && (!o.can || o.can(p)),

      start: (p) => {
        this.x.stop();
        this.x0 = this.x.x;
        this.fill(p.dx < 0 ? 1 : -1);
      },

      move: (p, dx) => {
        this.fill(dx < 0 ? 1 : -1);
        let x = this.x0 + dx;
        if (x > 0 && !o.step(-1)) x = rubber(x, Geo.W);
        if (x < 0 && !o.step(1)) x = rubber(x, Geo.W);
        this.x.set(x);
        this.peek();
      },

      end: (p) => {
        const to = this.x.x + p.vx * 0.18, W = Geo.W;
        const d = to < -W * 0.45 ? 1 : to > W * 0.45 ? -1 : 0;
        if (d && o.step(d)) {
          this.shift(d, p.vx);
          o.swiped && o.swiped();
        } else {
          this.x.to(0, { v: p.vx });
          this.peek(0);
        }
      },
    });
  }

  build() {
    this.x.stop();
    this.x.x = 0;
    this.pan = [null, this.make(0), null];
    this.el.replaceChildren(this.pan[1]);
    this.draw();
    Idle.add(() => this.fill(-1), this);
    Idle.add(() => this.fill(1), this.el);
  }

  fill(d) {
    const i = d + 1;
    if (this.pan[i] || !this.pan[1]) return;
    const p = (this.pan[i] = this.make(d));
    if (p) {
      d > 0 ? this.el.append(p) : this.el.prepend(p);
      this.draw();
    }
  }

  make(d) {
    const p = d ? this.o.step(d) : this.o.cur();
    return p ? this.o.panel(p, d) : null;
  }

  shift(d, v) {
    const W = Geo.W + 12;
    this.fill(d);
    this.o.go(this.o.step(d));
    this.x.x += W * d;
    this.x.v = v || this.x.v;
    if (d > 0) {
      this.pan[0] && this.pan[0].remove();
      this.pan = [this.pan[1], this.pan[2], null];
    } else {
      this.pan[2] && this.pan[2].remove();
      this.pan = [null, this.pan[0], this.pan[1]];
    }
    Idle.add(() => this.fill(d), this.el);
    this.draw();
    this.x.to(0, { v: this.x.v });
  }

  peek(force) {
    const W = Geo.W,
      x = this.x.x,
      d = force === 0 ? 0 : x < -W * 0.5 ? 1 : x > W * 0.5 ? -1 : 0;
    if (d !== this.pk) {
      this.pk = d;
      this.o.peek && this.o.peek(d ? this.o.step(d) : this.o.cur());
    }
  }

  draw() {
    this.pk = this.x.x === 0 ? 0 : this.pk;
    this.pan.forEach((p, i) => {
      if (p) {
        const px = (i - 1) * (Geo.W + 12) + this.x.x;
        p.style.transform = `translate3d(${px}px,0,0)`;
      }
    });
  }
}
