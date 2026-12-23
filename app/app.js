'use strict';
/* The list of things to try, and the app itself: opening, going back, hiding the amounts. */

const Tried = {
  key: 'ledger-phone-tried',

  get set() {
    try {
      return new Set(JSON.parse(localStorage.getItem(this.key) || '[]'));
    } catch (_) {
      return new Set();
    }
  },

  done(k) {
    Idle.add(() => {
      const s = this.set;
      if (s.has(k)) return;
      s.add(k);
      try { localStorage.setItem(this.key, JSON.stringify([...s])); } catch (_) {}
      this.show();
    });
  },

  show() {
    const s = this.set;
    document.querySelectorAll('#try [data-k]').forEach((e) =>
      e.classList.toggle('ok', s.has(e.dataset.k)));
  },
};

const App = {
  time() {
    const t = now();
    return t.getHours() + ':' + pad(t.getMinutes());
  },

  eye() {
    S.hide = !S.hide;
    document.body.classList.toggle('hide', S.hide);
    syncEyes();
    Tried.done('eye');
    document.querySelectorAll('.amt').forEach((e) =>
      (S.hide ? e.setAttribute('aria-hidden', 'true') : e.removeAttribute('aria-hidden')));
    document.querySelectorAll('.al').forEach((e) => e._al && spoken(e, ...e._al));
    Idle.add(() => {
      try { localStorage.setItem('ledger-phone-hide', S.hide ? '1' : ''); } catch (_) {}
    }, 'hide');
  },

  redraw() {
    Drill.clear();
    Pend.save();
    Home.stale = true;
    Story.F = null;
    Nav.refreshAll();
    Bar.sync();
    if (Home.view === 'home') Home.fresh();
  },

  mark() {
    document.querySelectorAll('#ctl [data-v]').forEach((b) =>
      b.classList.toggle('on', b.dataset.v === Home.view));
    const sb = $('#status');
    if (sb) sb.classList.toggle('lk', Home.view === 'lock');
  },

  away(on) {
    S.away = on;
    document.querySelectorAll('#ctl [data-a]').forEach((b) =>
      b.classList.toggle('on', (b.dataset.a === '1') === on));
    $('#status').classList.toggle('away', on);
  },

  fit() {
    const real = Geo.real,
      iw = innerWidth,
      ih = innerHeight,
      cs = getComputedStyle(document.documentElement);
    Geo.sat = real ? Math.max(parseFloat(cs.getPropertyValue('--esat')) || 0, 14) : 57;
    Geo.sab = real ? parseFloat(cs.getPropertyValue('--esab')) || 0 : 34;
    const d = $('#device'), c = $('#ctl');
    if (real) {
      Geo.W = iw;
      Geo.H = ih;
      Geo.s = 1;
      Geo.at = { left: 0, top: 0 };
    } else {
      const DW = 393 + 24,
        DH = 852 + 24,
        sAt = (free) => Math.min((ih - free) / DH, (iw - 16) / DW, 1.25),
        side = (iw - DW * sAt(20)) / 2 >= 206,
        s = sAt(side ? 20 : 118);
      Geo.W = 393;
      Geo.H = 852;
      Geo.s = s;
      d.style.transform = `scale(${s})`;
      const left = (iw - DW * s) / 2, tr = $('#try');
      d.style.left = left + 'px';
      const tp = side ? (ih - DH * s) / 2 : 8;
      Geo.at = { left: left + 12 * s, top: tp + 12 * s };
      tr.style.display = side && iw >= 1000 && left >= 236 ? '' : 'none';
      tr.style.right = iw - left + 30 + 'px';
      d.style.top = side ? (ih - DH * s) / 2 + 'px' : '8px';
      c.className = side ? 'side' : 'below';
      c.style.left = side ? left + DW * s + Math.min(30, (left - 186) / 2) + 'px' : '';
    }
    document.documentElement.style.setProperty('--W', Geo.W + 'px');
    document.documentElement.style.setProperty('--H', Geo.H + 'px');
    document.documentElement.style.setProperty('--sat', Geo.sat + 'px');
    document.documentElement.style.setProperty('--sab', Geo.sab + 'px');
  },

  status() {
    const el = $('#status');
    el.append(
      h('span.s-t', this.time()),
      h(
        'span.s-r',
        svgEl('<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.500" width="3" height="6.500" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>'),
        svgEl('<svg class="wf" width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"><path d="M1.300 4.300a10.500 10.500 0 0 1 14.400 0M4 7.200a6.500 6.500 0 0 1 9 0"/><path d="M8.500 10.300h.01" stroke-width="2.600"/></svg>'),
        h('b.g5', '5G'),
        svgEl('<svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".6" y=".6" width="22.800" height="11.800" rx="3.800" stroke="currentColor" stroke-opacity=".4" stroke-width="1.100"/><rect x="2.200" y="2.200" width="16" height="8.600" rx="2.300" fill="currentColor"/><path d="M25 4.600v3.800c.8-.3 1.400-1 1.400-1.900S25.800 4.900 25 4.600z" fill="currentColor" fill-opacity=".5"/></svg>')
      )
    );
    setInterval(() => {
      const t = this.time();
      const e = $('.s-t');
      if (e.textContent !== t) e.textContent = t;
      if (Home.lt && Home.lt.textContent !== t) Home.lt.textContent = t;
    }, 1000);
  },

  controls() {
    $('#ctl').append(
      h(
        'div.seg',
        { role: 'group', 'aria-label': 'What the phone shows' },
        [
          ['home', 'Home Screen', () => Home.goHome()],
          ['lock', 'Lock Screen', () => Home.lockNow()],
          ['app', 'App', () => Home.goApp()]
        ].map(([k, t, f]) => h('button', { 'data-v': k, onclick: f }, t))
      ),
      h(
        'div.seg',
        { role: 'group', 'aria-label': 'Where the phone is' },
        h('button.on', { 'data-a': '0', onclick: () => this.away(false) }, 'At home'),
        h('button', { 'data-a': '1', onclick: () => this.away(true) }, 'Away')
      ),
      h('p', 'A prototype. Every shop, date and amount here is invented.')
    );
  },

  tips() {
    const y = M.last.slice(0, 4),
      li = [
        ['line', 'Drag along the line'],
        ['swipe', 'Swipe the month sideways'],
        ['pull', 'Pull down to refresh'],
        ['card', 'Swipe a card in To check'],
        ['story', `Tap ${y} so far`],
        ['up', 'Swipe up from the bottom bar'],
        ['eye', 'Tap the eye']
      ];
    $('#try').append(
      h('b', 'Things to try'),
      ...li.map(([k, t]) => h('div', { 'data-k': k }, h('i', icon('tick', 9, 1.8)), t))
    );
    Tried.show();
  },

  keys(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = /^(INPUT|TEXTAREA)$/.test(
        document.activeElement && document.activeElement.tagName
      ),
      k = e.key,
      dx = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0,
      dy = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0;
    if (k === 'Escape') {
      e.preventDefault();
      if (Home.view !== 'app') return;
      if (Story.on) return Story.close();
      if (Sheets.top()) return Sheets.top().close();
      if (S.tab === 'se' && Find.q) return Find.set('');
      if (Nav.depth() > 1) return Nav.back();
      if (S.tab !== 'sp') return Tab.go('sp');
      /* opened large on the website: close it there */
      if (Geo.real && parent !== window) return parent.postMessage('close', '*');
      return Home.goHome && !Geo.real && Home.goHome();
    }
    if (typing) {
      if (k === 'Enter' && document.activeElement.tagName === 'INPUT')
        document.activeElement.blur();
      return;
    }
    if (Home.view === 'lock') {
      if (dy < 0 || k === ' ' || k === 'Enter') Home.unlock();
      return;
    }
    if (Home.view === 'home') {
      if (dx) Home.flip(clamp(Home.pg + dx, 0, 1));
      return;
    }
    if (Story.on) {
      if (dx) Story.key(dx);
      return;
    }
    const sh = Sheets.top();
    if (sh) {
      if (dx && sh.key) sh.key(dx);
      if (dy) sh.sc.el.scrollBy({ top: dy * 90, behavior: 'smooth' });
      return;
    }
    const top = Nav.top();
    if (dx) {
      e.preventDefault();
      if (S.tab === 'da') return top.key(dx, 0);
      if (S.tab === 'ck') return top.key(dx);
      if (S.tab === 'sp') {
        const n = stepPer(S.per, dx);
        if (!n) return;
        if (Nav.depth() === 1) return top.sw.shift(dx);
        S.per = n;
        for (const p of Nav.st.sp) p.dirty = true;
        top.dirty = false;
        top.render();
        top.grow();
        Nav.st.da[0].dirty = true;
      }
      return;
    }
    if (dy) {
      e.preventDefault();
      top.sc.el.scrollBy({ top: dy * 110, behavior: 'smooth' });
      return;
    }
    if (k === '/') {
      e.preventDefault();
      Tab.go('se', { focus: true });
    }
    if (k === 'r' || k === 'R') Refresh.run();
    if (k === 'h' || k === 'H') this.eye();
  },

  start() {
    if (!window.LEDGER) {
      document.body.replaceChildren(h('p.nodata', 'No data to show.'));
      return;
    }
    buildModel(window.LEDGER);
    window.LEDGER = null;
    Pend.load();
    Geo.real =
      matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 500 ||
      /[?&]real\b/.test(location.search);
    document.body.classList.toggle('real', Geo.real);
    this.fit();
    initTouch($('#screen'));
    this.status();
    this.controls();
    this.tips();
    Island.init();
    S.per = perM(lastMonth());
    try {
      if (localStorage.getItem('ledger-phone-hide')) {
        S.hide = true;
        document.body.classList.add('hide');
      }
    } catch (_) {}
    Bar.init();
    Spending = new SpendingPage();
    Nav.root('sp', Spending);
    Nav.root('da', new DaysPage());
    Nav.root('ck', new CheckPage());
    Nav.root('se', new SearchPage());
    TABS.forEach((t) => t !== 'ck' && initBackSwipe(t));
    Pend.subs.push(() => Check.soft());
    Tab.go('sp', { force: true, quiet: true });
    Home.init();
    Home.initLock();
    if (Geo.real) {
      Home.view = 'app';
      Spending.grow();
    } else {
      Home.R = { w: 60, h: 60, x: 0, y: 0 };
      Home.fresh();
      Home.view = 'home';
      vis('app', false);
      vis('lock', false);
      $('#app').style.pointerEvents = 'none';
      $('.b4').addEventListener('click', () =>
        (Home.view === 'lock' ? Home.unlock() : Home.lockNow()));
    }
    this.mark();
    let rt = 0;
    addEventListener('resize', () => {
      const w = Geo.W, hh = Geo.H;
      this.fit();
      clearTimeout(rt);
      if (Geo.real && w !== Geo.W)
        rt = setTimeout(() => {
          Nav.refreshAll();
          Bar.draw();
        }, 120);
    });
    addEventListener('keydown', (e) => this.keys(e));
    if (window.visualViewport)
      visualViewport.addEventListener('resize', () => {
        if (Geo.real)
          $('#tabbar').style.bottom = Math.max(0, innerHeight - visualViewport.height) + 'px';
      });
    addEventListener('pagehide', () => Pend.write());
    Motion.rest(400);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Story.on) Story.last = 0;
    });
  },
};

App.start();
