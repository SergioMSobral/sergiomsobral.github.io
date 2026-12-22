'use strict';
/* The calendar, the search and the payments to check. */

class DaysPage extends Page {
  constructor() {
    super({ root: true });
    this.el.classList.add('da-root');
    this.mt = h('span.sp-m');
    this.title = h(
      'button.sp-title',
      { 'data-p': '', 'aria-label': 'Choose a month', onclick: () => openPicker() },
      this.mt,
      h('span.chev', icon('down', 15, 2.4))
    );
    this.sum = h('div.da-sum');
    this.list = h('div.da-list');
    this.sw = new Swipe({
      cur: () => perM(this.mon()),
      step: (d) => stepPer(perM(this.mon()), d),
      panel: (p) => this.grid(p.id),

      go: (p) => {
        S.per = p;
        S.day = null;
        this.head(p.id);
        this.pickDay();
        this.fit();
        Nav.st.sp.forEach((x) => { x.dirty = true; });
      },

      peek: (p) => this.head(p.id)
    });
    this.sc.in.append(
      h('div.sp-head', this.title, h('div.sp-hr', eyeBtn())),
      this.sum,
      h('div.dow', ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => h('span', x))),
      this.sw.el,
      this.list,
      h('div.endpad')
    );
  }

  last() {
    const ds = (M.byM[this.mon()] || []).map((l) => l.d).sort();
    return ds[ds.length - 1] || null;
  }

  mon() {
    if (S.per.k === 'm') return S.per.id;
    const y = S.per.id;
    return y === M.newest.slice(0, 4) ? M.newest.slice(0, 7) : y + '-12';
  }

  head(m) {
    const n = h(
      'b',
      mName(m),
      m.slice(0, 4) !== lastMonth().slice(0, 4) ? h('span', ' ' + m.slice(0, 4)) : null
    );
    if (n.textContent !== this.mt.textContent) this.mt.replaceChildren(n);
    const ds = new Set((M.byM[m] || []).map((l) => l.d)).size;
    this.sum.replaceChildren(amt(M.tot[m] || 0, 'on'), ds ? ` on ${plural(ds, 'day')}` : '');
  }

  render() {
    const m = this.mon();
    this.head(m);
    if (!S.day || S.day.slice(0, 7) !== m) this.pickDay(true);
    this.sw.build();
    this.fit();
    this.days();
  }

  pickDay(quiet) {
    const m = this.mon(), ds = (M.byM[m] || []).map((l) => l.d).sort();
    S.day = ds.length ? ds[ds.length - 1] : null;
    if (!quiet) {
      this.mark();
      this.days();
    }
  }

  fit() {
    const g = this.sw.pan[1];
    if (g) this.sw.el.style.height = g.dataset.h + 'px';
  }

  grid(m) {
    const n = daysIn(m), first = (dow(m + '-01') + 6) % 7, by = {};
    for (const l of M.byM[m] || []) by[l.d] = (by[l.d] || 0) + l.v;
    const mx = Math.max(...Object.values(by), 1);
    const g = h('div.cal', { 'data-h': Math.ceil((first + n) / 7) * 50 - 4 });
    for (let i = 0; i < first; i++) g.append(h('i'));
    for (let d = 1; d <= n; d++) {
      const id = m + '-' + pad(d),
        v = by[id] || 0,
        a = v ? 0.12 + 0.88 * Math.pow(v / mx, 0.62) : 0,
        off = id > (M.newest > isoDay(now()) ? M.newest : isoDay(now()));
      g.append(spoken(
        h(
          'button.day',
          {
            class:
              'day' +
              (id === S.day ? ' on' : '') +
              (off ? ' fut' : '') +
              (a > 0.56 ? ' hot' : '') +
              (id === M.newest ? ' last' : ''),
            'data-d': id,
            style: v ? `--a:${a.toFixed(3)};--i:${first + d}` : null,

            onclick: () => {
              S.day = id;
              this.mark();
              this.days(true);
            }
          },
          h('span', String(d))
        ),
        dLong(id),
        v || null
      ));
    }
    return g;
  }

  mark() {
    this.sw.pan.forEach((g) =>
      g &&
      g.querySelectorAll('.day').forEach((b) => b.classList.toggle('on', b.dataset.d === S.day)));
  }

  days(anim) {
    const d = S.day, L = this.list;
    if (!d) {
      L.replaceChildren(
        h('div.empty', icon('days', 30, 1.6), h('b', 'Nothing yet in ' + mName(this.mon())))
      );
      return;
    }
    const rs = payRows((M.byM[d.slice(0, 7)] || []).filter((l) => l.d === d)),
      t = rs.reduce((a, o) => a + o.v, 0);
    L.replaceChildren(
      h('div.da-h', h('b', dLong(d)), rs.length ? amt(t) : null),
      rs.length
        ? h('div.card.plist', rs.map((o) => payRow(o, { noDate: true })))
        : h('div.card', h('div.empty.sm', 'Nothing on this day')),
      h('p.foot', 'Days are bank days. What you pay by card at a weekend often shows on Monday.')
    );
    if (anim && !RM())
      L.animate(
        [{ opacity: 0.2, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
  }

  shown(ch) { this.grow(ch ? 0 : -1); }

  grow(wait) {
    const g = this.sw.pan[1];
    if (g && wait >= 0 && !RM())
      g.animate(
        [
          { opacity: 0.25, transform: 'translate3d(0,12px,0) scale(.97)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 420, delay: wait, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' }
      );
  }

  key(dx, dy) {
    if (dy) return false;
    if (stepPer(perM(this.mon()), dx)) {
      if (S.per.k !== 'm') S.per = perM(this.mon());
      this.sw.shift(dx);
    }
    return true;
  }
}

const Check = {
  later: new Set(),
  hist: [],
  answered(k) { return Pend.list.some((x) => x.key === k && x.type !== 'note'); },
  all() { return M.check; },
  open() { return (M.check || []).filter((x) => !this.answered(x.key)); },
  left() { return M.check ? this.open().length : null; },

  soft() {
    Bar.count();
    Home.stale = true;
    const p = Nav.st.ck[0];
    if (p && S.tab !== 'ck') p.dirty = true;
  },

  changed() {
    Bar.sync();
    const p = Nav.st.ck[0];
    if (p) {
      if (S.tab === 'ck') p.render();
      else p.dirty = true;
    }
    if (Nav.st.sp[0]) Nav.st.sp[0].pend();
    Home.stale = true;
  },
};

class CheckPage extends Page {
  constructor() {
    super({ root: true });
    this.el.classList.add('ck-root');
    this.sc.el.remove();
    this.undoB = h(
      'button.glass.rnd',
      { 'aria-label': 'Undo', 'data-p': '', onclick: () => this.undo() },
      icon('undo', 21, 2)
    );
    this.prog = h('div.ck-p');
    this.barI = h('i');
    this.deck = h('div.deck.noback');
    this.chips = h('div.chips');
    this.acts = h('div.ck-a');
    this.main = h('div.ck-main', this.deck, this.chips, this.acts);
    this.done = h('div.ck-done');
    this.inn.prepend(
      h('div.sp-head', h('h1.big-t', 'To check'), h('div.sp-hr', this.undoB, eyeBtn())),
      h('div.ck-l', this.prog, h('div.ck-bar', this.barI)),
      this.main,
      this.done
    );
    this.x = new Spring(0, () => this.draw(), { r: 0.42, z: 0.72, eps: 0.1 });
    this.y = new Spring(0, () => this.draw(), { r: 0.42, z: 0.78, eps: 0.1 });
    this.up = new Spring(1, () => this.draw(), { r: 0.42, z: 0.78, eps: 0.001 });
    gesture(this.deck, {
      can: () => !!this.cur,

      start: (p) => {
        this.x.stop();
        this.y.stop();
        this.x0 = this.x.x;
        this.y0 = this.y.x;
        this.grip = p.y0 > rectOf(this.deck).y + 190 ? -1 : 1;
      },

      move: (p, dx, dy) => {
        this.x.x = this.x.t = this.x0 + dx;
        this.y.x = this.y.t = this.y0 + dy;
        this.draw();
      },

      end: (p) => {
        const px = this.x.x + p.vx * 0.16;
        if (Math.abs(px) > 135) {
          if (px < 0 || this.sel) Tried.done('card');
          this.act(px > 0 ? 'yes' : 'later', p);
        } else {
          this.x.to(0, { v: p.vx, r: 0.42, z: 0.62 });
          this.y.to(0, { v: p.vy, r: 0.42, z: 0.62 });
        }
      },
    });
  }

  queue() {
    return Check.open()
      .filter((x) => !Check.later.has(x.key))
      .sort((a, z) => (a.date < z.date ? 1 : a.date > z.date ? -1 : 0));
  }

  render() {
    this.at = null;
    const all = Check.all();
    this.undoB.style.visibility = Check.hist.length ? '' : 'hidden';
    if (!all) {
      this.end(
        h(
          'div.empty',
          icon('check', 34, 1.6),
          h('b', 'Not available'),
          h('span', 'This copy has no list of things to check.')
        )
      );
      this.prog.textContent = '';
      this.barI.style.transform = 'scaleX(0)';
      return;
    }
    const q = this.queue(), seen = all.length - q.length, left = Check.left();
    this.q = q;
    this.cur = q[0] || null;
    this.barI.style.transform = `scaleX(${all.length ? seen / all.length : 0})`;
    if (!this.cur) {
      this.prog.textContent = left ? plural(left, 'left for later', 'left for later') : '';
      const n = all.filter((x) => Check.answered(x.key)).length, old = M.older;
      this.end(h(
        'div.empty',
        h('span.ring', icon('tick', 40, 2)),
        h('b', left ? 'That is all for now' : 'All checked'),
        h('span', n ? plural(n, 'answer') + ' waiting for the PC. Nothing has changed yet.' : ''),
        left
          ? h(
            'button.big-b',
            {
              'data-p': '',

              onclick: () => {
                Check.later.clear();
                Check.hist = [];
                this.render();
              }
            },
            `Look at the ${left} left`
          )
          : null,
        n
          ? h('button.big-b.alt', { 'data-p': '', onclick: () => openWaiting() }, 'See the answers')
          : null,
        old
          ? h('p.ck-old', `${num(old.n)} older transfers, `, amt(old.v), ', are not listed here.')
          : null
      ));
      return;
    }
    this.main.style.display = '';
    this.done.style.display = 'none';
    this.prog.textContent = `${seen + 1} of ${all.length}`;
    this.ask();
    this.fillChips();
    this.fillDeck();
  }

  ask() {
    this.sug = suggest(this.cur.name, this.cur.bank, null);
    this.sel = this.sug[0].ok ? this.sug[0] : null;
  }

  end(node) {
    this.cur = null;
    this.main.style.display = 'none';
    this.done.style.display = '';
    this.done.replaceChildren(node);
  }

  fillDeck() {
    this.x.set(0);
    this.y.set(0);
    const cs = this.q.slice(0, 3).map((it, i) => this.card(it, i));
    this.cards = cs;
    this.deck.replaceChildren(...cs.slice().reverse());
    this.draw();
  }

  card(it, i) {
    const g = suggest(it.name, it.bank, null)[0],
      s = g.ok ? g : null,
      here = M.byTitle[it.pay ? it.pay.title : it.name] || [];
    const c = h(
      'div.ck-c',
      { style: `--c:${s ? col(s.c) : '#9a9aa0'}` },
      h('div.ck-w', h('span.why', it.why)),
      h(
        'div.ck-h',
        tile(it.name, TBC, 60),
        h(
          'div',
          h('h2', it.name),
          h(
            'small',
            [
              dLong(it.date) + ' ' + it.date.slice(0, 4),
              (it.place || '').replace(/, Portugal$/, '')
            ]
              .filter(Boolean)
              .join(' · ')
          )
        )
      ),
      h('div.ck-v', bigAmt(it.cents)),
      h('div.ck-bk', txt(it.bank)),
      h(
        'div.ck-ev',
        it.person ? 'Not counted as spending yet.'
          : !it.pay ? 'Not counted in the spending here.'
          : here.length >
            1 ? [
            'Paid there ' + here.length + ' times, ',
            amt(here.reduce((a, x) => a + x.v, 0)),
            ' in all.'
          ]
          : 'The only payment there.'
      ),
      h(
        'div.ck-q',
        h('span.ck-qs', disc(s ? s.c : TBC, 40)),
        h(
          'div',
          h('b', s ? s.c + '?' : it.person ? 'What was it for?' : 'Which category?'),
          h(
            'small',
            s ? s.why : it.person ? 'Pick one below, or say it in words' : 'No similar shop so far'
          )
        )
      ),
      h('i.ov.y'),
      h('i.ov.n'),
      h('i.ov.k'),
      h('span.st.yes', s ? s.c : 'Pick one'),
      h('span.st.no', 'Later')
    );
    const k = c.children, n = k.length;
    c.o = { y: k[n - 5], n: k[n - 4], k: k[n - 3], yes: k[n - 2], no: k[n - 1] };
    return c;
  }

  hint(c, x, dark) {
    const y = x > 0 ? smooth(24, 130, x) : 0,
      n = x < 0 ? smooth(24, 130, -x) : 0,
      o = c.o;
    o.y.style.opacity = y * 0.26;
    o.n.style.opacity = n * 0.4;
    o.k.style.opacity = dark;
    o.yes.style.opacity = y;
    o.yes.style.transform = `scale(${0.8 + y * 0.2})`;
    o.no.style.opacity = n;
    o.no.style.transform = `scale(${0.8 + n * 0.2})`;
  }

  setSel(s) {
    this.sel = s;
    const c = this.cards[0];
    c.style.setProperty('--c', s.none ? '#9a9aa0' : col(s.c));
    c.querySelector('.ck-qs').replaceChildren(
      s.none ? h('span.disc', { style: '--c:#9a9aa0;--s:40px' }, icon('x', 20, 2)) : disc(s.c, 40)
    );
    c.querySelector('.ck-q b').textContent = s.c + '?';
    c.querySelector('.ck-q small').textContent = s.why;
    c.querySelector('.st.yes').textContent = s.c;
    this.lit();
  }

  lit() {
    this.chips
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('on', this.sel && b.dataset.c === this.sel.c));
    this.acts.replaceChildren(
      h('button.big-b.alt', { 'data-p': '', onclick: () => this.act('later') }, 'Later'),
      h(
        'button.big-b.wide',
        { 'data-p': '', disabled: !this.sel, onclick: () => this.act('yes') },
        h('span', this.sel ? this.sel.c : 'Pick a category')
      )
    );
  }

  fillChips() {
    const opts = this.sug.slice(0, 7);
    if (this.cur.person)
      opts.unshift({ c: 'Not spending', why: 'Money that only moved', none: true });
    const chip = (s) => h(
      'button.chip',
      {
        'data-p': '',
        'data-c': s.c,
        style: `--c:${s.none ? '#9a9aa0' : col(s.c)}`,

        onclick: () => {
          const cur = this.cur;
          if (!cur) return;
          this.setSel(s);
          setTimeout(() => {
            if (this.cur === cur) this.act('yes');
          }, RM() ? 0 : 170);
        }
      },
      h('i'),
      s.c
        .replace('Clothing & Footwear', 'Clothing')
        .replace('Home & Household', 'Home')
        .replace('Gifts & Donations', 'Gifts')
    );
    this.chips.replaceChildren(
      ...opts.map(chip),
      h(
        'button.chip.mo',
        {
          'data-p': '',

          onclick: () => {
            const cur = this.cur;
            writeNote(cur.name, (text) => {
              if (this.cur === cur) {
                this.setSel({ c: 'In words', why: text, none: true, text });
                this.act('yes');
              }
            });
          }
        },
        'In words'
      ),
      h(
        'button.chip.mo',
        {
          'data-p': '',

          onclick: () => {
            const cur = this.cur;
            pickCategory(cur.name, TBC, this.sug, (c) => {
              if (this.cur === cur) {
                this.setSel({ c, why: 'Your choice' });
                this.act('yes');
              }
            });
          }
        },
        'More'
      )
    );
    this.lit();
    this.trim();
  }

  trim() {
    const k = [...this.chips.children],
      W = this.chips.clientWidth,
      rows = Math.max(1, Math.floor((this.chips.clientHeight + 9) / 50)),
      w = k.map((e) => e.offsetWidth),
      end = w.splice(-2),
      fits = (n) => {
        let x = 0, r = 1;
        for (const v of [...w.slice(0, n), ...end]) {
          if (x && x + v > W + 0.5) {
            r++;
            x = 0;
          }
          x += v + 8;
        }
        return r <= rows;
      };
    let n = w.length;
    while (n > 1 && !fits(n)) n--;
    k.slice(n, -2).forEach((e) => e.remove());
  }

  draw() {
    if (!this.cards) return;
    const x = this.x.x, y = this.y.x, u = this.up.x, k = clamp(Math.abs(x) / 160);
    this.cards.forEach((c, i) => {
      if (i === 0 && !c.gone) {
        c.style.transform = `translate3d(${x}px,${y}px,0) rotate(${(x / 22) * (this.grip || 1)}deg) scale(${lerp(0.94, 1, u)})`;
        this.hint(c, x, 0);
        c.style.zIndex = 5;
      } else {
        const d = Math.max(0, i - k + (1 - u) * 0);
        c.style.transform = `translate3d(0,${d * 26}px,0) scale(${1 - d * 0.07})`;
        this.hint(c, 0, d * 0.3);
        c.style.zIndex = 4 - i;
      }
    });
  }

  act(kind, p) {
    const it = this.cur;
    if (!it) return;
    if (kind === 'yes' && !this.sel) {
      this.x.to(0, { v: p ? p.vx * 0.4 : 900, r: 0.42, z: 0.5 });
      this.y.to(0);
      if (!RM())
        this.chips.animate(
          [
            { transform: 'none' },
            { transform: 'translateX(-7px)' },
            { transform: 'translateX(6px)' },
            { transform: 'translateX(-3px)' },
            { transform: 'none' }
          ],
          { duration: 340 }
        );
      return;
    }
    const c = this.cards[0],
      go = kind === 'yes' ? 1 : -1,
      at = this.at || rectOf(this.deck);
    this.at = at;
    let id = null;
    if (kind === 'yes')
      id = Pend.add({
        type: 'check', key: it.key, name: it.name, date: it.date, cents: it.cents, bank: it.bank,
        from: it.person ? '' : TBC,
        to: this.sel.c,
        text: this.sel.text
      }).id;
    else Check.later.add(it.key);
    Check.hist.push({ key: it.key, id, go });
    if (!RM()) {
      c.remove();
      c.style.zIndex = 9;
      const x0 = this.x.x, y0 = this.y.x, vy = p ? p.vy : -120, gr = this.grip || 1;
      c.classList.add('gone');
      this.inn.appendChild(c);
      c.style.top = at.y + 'px';
      c.style.left = at.x + 'px';
      c.style.width = at.w + 'px';
      c.style.height = at.h + 'px';
      const fly = new Spring(
        x0,
        (x) => {
          const t = (x - x0) / (go * 620 - x0);
          c.style.transform = `translate3d(${x}px,${y0 + vy * 0.22 * t}px,0) rotate(${(x / 22) * gr}deg)`;
          this.hint(c, x, 0);
        },
        { r: 0.55, z: 1, eps: 4 }
      );
      fly.to(go * 620, {
        v: p ? clamp(p.vx, -2600, 2600) || go * 500 : go * 700,
        done: () => c.remove()
      });
    }
    this.next();
  }

  next() {
    const all = Check.all(), q = (this.q = this.queue());
    Bar.count();
    if (!q.length || !this.cards || this.cards.length < 2 || RM()) {
      this.render();
      return;
    }
    this.cards.shift();
    this.cur = q[0];
    this.ask();
    this.x.stop();
    this.y.stop();
    this.x.x = this.x.t = this.y.x = this.y.t = 0;
    const seen = all.length - q.length;
    this.barI.style.transform = `scaleX(${seen / all.length})`;
    this.prog.textContent = `${seen + 1} of ${all.length}`;
    this.undoB.style.visibility = '';
    this.draw();
    this.up.x = 0.2;
    this.up.v = 0;
    this.up.to(1);
    const cur = this.cur, cards = this.cards;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (this.cur === cur) this.fillChips();
    }));
    setTimeout(() => {
      if (this.cur !== cur || this.cards !== cards || cards.length > 2 || !this.q[cards.length])
        return;
      const c = this.card(this.q[cards.length], cards.length);
      cards.push(c);
      this.deck.prepend(c);
      this.draw();
    }, 420);
  }

  undo() {
    let u = Check.hist.pop();
    while (u && u.id && !Pend.list.some((x) => x.id === u.id)) u = Check.hist.pop();
    if (!u) return this.render();
    if (u.id) Pend.drop(u.id);
    else Check.later.delete(u.key);
    this.render();
    Bar.sync();
    const i = this.q.findIndex((x) => x.key === u.key);
    if (i > 0) {
      this.q.unshift(this.q.splice(i, 1)[0]);
      this.cur = this.q[0];
      this.ask();
      this.fillChips();
      this.fillDeck();
    }
    this.up.set(1);
    this.x.x = u.go * 420;
    this.x.v = 0;
    this.x.to(0, { r: 0.46, z: 0.78 });
  }

  key(dx) {
    if (!this.cur) return false;
    this.act(dx > 0 ? 'yes' : 'later');
    return true;
  }
}

const MWORD = {};
MONL.forEach((n, i) => { MWORD[n.toLowerCase()] = i + 1; });
'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'
  .split(' ')
  .forEach((n, i) => { MWORD[n] = i + 1; });

const MSURE = {
    jan: 1, feb: 2, fev: 2, apr: 4, abr: 4, jun: 6, jul: 7, aug: 8, ago: 8, sep: 9, sept: 9,
    oct: 10, nov: 11, dec: 12, dez: 12
  },
  MMAY = { mar: 3, may: 5, mai: 5, set: 9, out: 10 };

function parseQuery(q) {
  let s = ' ' + plain(q).replace(/[“”"']/g, ' ').replace(/€/g, ' € ').replace(/\s+/g, ' ') + ' ';
  const f = { ys: [], ms: [], min: null, max: null, ex: null, w: [], tags: [] },
    E = '(?:€ )?',
    N = E + '(\\d+(?:[.,]\\d{1,2})?)(?: €)?',
    n = (x) => Math.round(parseFloat(x.replace(',', '.')) * 100),
    short = (c) => eur(c).replace('.00', '');
  s = s.replace(/ (20\d\d) ?(?:-|–|\.\.|to|a) ?(20\d\d) /, (_, a, b) => {
    for (let y = +a; y <= +b; y++) f.ys.push(String(y));
    f.tags.push(a + ' to ' + b);
    return ' ';
  });
  const range = (_, a, b) => {
    f.min = n(a);
    f.max = n(b);
    f.tags.push(short(f.min) + ' to ' + short(f.max));
    return ' ';
  };
  s = s.replace(new RegExp(' (?:between|entre) ' + N + ' (?:and|e) ' + N + ' '), range).replace(
    new RegExp(' ' + N + ' ?(?:-|–|\\.\\.|to|a) ?' + N + ' '),
    range
  );
  s = s.replace(new RegExp(' (>=|>|over|above|mais de|acima de) ?' + N + ' '), (_, o, a) => {
    f.min = n(a) + (o === '>=' ? 0 : 1);
    f.tags.push('over ' + short(n(a)));
    return ' ';
  });
  s = s.replace(new RegExp(' (<=|<|under|below|menos de|ate) ?' + N + ' '), (_, o, a) => {
    f.max = n(a) - (o === '<=' ? 0 : 1);
    f.tags.push('under ' + short(n(a)));
    return ' ';
  });
  s = s.replace(/ (?:€ (\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?) €) /, (_, a, b) => {
    f.ex = n(a || b);
    f.tags.push(eur(f.ex));
    return ' ';
  });
  const t = s.replace(/€/g, ' ').trim().split(/\s+/).filter(Boolean),
    yr = (x) => /^20\d\d$/.test(x || '') && M.years.includes(x);
  t.forEach((x, i) => {
    if (yr(x)) {
      if (!f.ys.includes(x)) f.ys.push(x);
      return;
    }

    const m = isMonth(
      x,
      (yr(t[i - 1]) || yr(t[i + 1])) &&
        !(MMAY[x] && t[i - 1] && M.lines.some((l) => hay(l).includes(` ${t[i - 1]} ${x} `)))
    );
    if (m) {
      if (!f.ms.includes(m)) {
        f.ms.push(m);
        f.tags.push(MONL[m - 1]);
      }
      return;
    }
    if (/^\d+[.,]\d{2}$/.test(x)) {
      f.ex = n(x);
      f.tags.push(eur(f.ex));
      return;
    }
    if (/^[<>]=?$/.test(x)) return;
    f.w.push(x);
  });
  return f;
}

const isMonth = (x, byYear) => MWORD[x] || MSURE[x] || (byYear ? MMAY[x] : 0) || 0;
const flat = (s) => ' ' + plain(s).replace(/[^a-z0-9.&]+/g, ' ').trim() + ' ';

const hay = (l) =>
  l.hay ||
  (
    l.hay = flat(
      [l.lab, l.shop, l.raw[11], l.place, l.bank, l.c, l.s, l.k, l.kind, l.tags.join(' ')].join(' ')
    )
  );

const shopHay = (l) => l.shay || (l.shay = flat(l.shop || l.lab) + '|' + flat(l.raw[11] || ''));

const shopSet = () =>
  M.shops ||
  (
    M.shops = new Set(
      M.lines.flatMap((l) => [flat(l.shop || l.lab), flat(l.raw[11] || '')]).filter((x) => x.trim())
    )
  );

function searchFor(q, o = {}) {
  const ex = o.exact && q.startsWith(o.exact) ? o.exact : null,
    f = parseQuery(ex ? q.slice(ex.length) : q),
    w = f.w.flatMap((x) => flat(x).trim().split(' ')).filter(Boolean);
  if (
    !ex &&
    !w.length &&
    !f.ys.length &&
    !f.ms.length &&
    f.min == null &&
    f.max == null &&
    f.ex == null
  )
    return null;
  let shop = null;
  if (!ex)
    for (let n = w.length; n && !shop; n--)
      for (let i = 0; i + n <= w.length; i++) {
        const p = ' ' + w.slice(i, i + n).join(' ') + ' ';
        if (p.length > 3 && shopSet().has(p)) {
          shop = { p, i, n };
          break;
        }
      }
  const rest = shop ? w.filter((_, i) => i < shop.i || i >= shop.i + shop.n) : w;
  const inYs = M.lines.filter((l) =>
      (!f.ys.length || f.ys.includes(l.m.slice(0, 4))) &&
      (!ex || M.payOf[l.g].title === ex) &&
      rest.every((x) => hay(l).includes(' ' + x))),
    base = f.ms.length ? inYs.filter((l) => f.ms.includes(+l.m.slice(5, 7))) : inYs;
  const rowsOf = (ls) => payRows(ls)
    .filter((r) =>
      (f.min == null || r.v >= f.min) &&
      (f.max == null || r.v <= f.max) &&
      (f.ex == null || r.v === f.ex))
    .sort((a, z) => (a.pd < z.pd ? 1 : a.pd > z.pd ? -1 : z.v - a.v));
  const pick = (ls) => (!shop
    ? ls
    : ls.filter((l) => shopHay(l).includes(shop.p) || (o.wide && hay(l).includes(shop.p))));
  let rows = rowsOf(pick(base)), also = null;
  if (shop) {
    const more = rowsOf(base.filter((l) =>
      !shopHay(l).includes(shop.p) && hay(l).includes(shop.p)));
    if (more.length)
      also = { n: more.length, bank: more.every((r) => flat(r.pay.bank).includes(shop.p)) };
  }
  const sum = rows.reduce((a, r) => a + r.v, 0), by = {}, byM = {};
  M.years.forEach((y) => { by[y] = 0; });
  rows.forEach((r) => r.lines.forEach((l) => { by[l.m.slice(0, 4)] += l.v; }));
  (f.ms.length ? rowsOf(pick(inYs)) : rows).forEach((r) =>
    r.lines.forEach((l) => { byM[l.m] = (byM[l.m] || 0) + l.v; }));
  return { f, rows, sum, by, byM, also, shop: ex || (shop && shop.p.trim()), exact: !!ex };
}

const Find = {
  q: '',
  exact: null,
  wide: false,

  set(q, typed) {
    this.q = q;
    this.wide = false;
    if (!typed) Bar.input.value = q;
    if (this.exact && !q.startsWith(this.exact)) this.exact = null;
    Bar.draw();
    const p = Nav.st.se[0];
    if (Nav.st.se.length > 1) Nav.popAll('se');
    p.render();
    p.sc.top(0);
  },

  open(q, exact) {
    while (Sheets.top()) Sheets.top().close();
    this.exact = exact ? q : null;
    this.set(q);
    Tab.go('se');
  },

  swap(drop, add) {
    const e = this.exact || '',
      t = this.q.slice(e.length).split(/\s+/).filter(Boolean),
      k = t.filter((x, i) => !drop(plain(x), plain(t[i - 1]), plain(t[i + 1])));
    this.set([e, ...k, add].filter(Boolean).join(' '));
  },
};

class SearchPage extends Page {
  constructor() {
    super({ root: true });
    this.el.classList.add('se-root');
    this.res = h('div.se');
    this.sc.in.append(
      h('div.sp-head', this.t = h('h1.big-t', 'Search'), h('div.sp-hr', eyeBtn())),
      this.res
    );
    this.onscroll = (y) => {
      if (this.more && y > this.sc.el.scrollHeight - this.sc.el.clientHeight - 700) this.more();
    };
  }

  render() {
    this.more = null;
    const q = Find.q.trim();
    if (!q) return this.ideas();
    const r = searchFor(q, { exact: Find.exact, wide: Find.wide });
    if (!r) return this.ideas();
    const f = r.f,
      isY = (x) => /^20\d\d$/.test(x),
      one = f.ys.length === 1 ? f.ys[0] : null,
      near = (a) => /^20\d\d$/.test(a || '');
    const tags = [
      ...f.ys.length && !f.tags.some((t) => / to 20\d\d$/.test(t))
        ? f.ys.map((y) => h(
          'button.x',
          {
            'aria-label': 'Take ' + y + ' out of the search',
            'data-p': '',
            onclick: () => Find.swap((x) => x === y)
          },
          y,
          icon('x', 10, 2)
        ))
        : [],
      ...f.tags.map((t) => h('span', txt(t))),
      r.exact ? h('span', 'This shop only') : null
    ];
    const also = r.also
      ? h(
        'button.also',
        {
          'data-p': '',

          onclick: () => {
            Find.wide = !Find.wide;
            this.render();
          }
        },
        Find.wide
          ? 'Only the shop'
          : `Also ${r.also.bank ? 'in the bank text' : 'elsewhere'} (${r.also.n})`
      )
      : null;
    if (!r.rows.length) {
      this.res.replaceChildren(
        h(
          'div.empty.lg',
          icon('search', 32, 1.7),
          h('b', 'No payments found'),
          h(
            'span',
            f.tags.length || f.ys.length
              ? [
                'Looked for ',
                ...txt([r.shop, f.w.join(' '), ...f.ys, ...f.tags]
                  .filter((x, i, a) => x && a.indexOf(x) === i)
                  .join(', ')),
                '.'
              ]
              : 'Try a shop, an item, a town or a year.'
          ),
          also
        )
      );
      return;
    }
    const n = r.rows.length;
    let bars;
    if (one) {
      const ms = Array.from({ length: 12 }, (_, i) => one + '-' + pad(i + 1)),
        mx = Math.max(...ms.map((m) => r.byM[m] || 0), 1);
      bars = h(
        'div.se-y.mm',
        ms.map((m, i) => {
          const on = !f.ms.length || f.ms.includes(i + 1), v = r.byM[m] || 0;
          return spoken(
            h(
              'button',
              {
                class: on ? '' : 'low',
                disabled: m < M.first || m > lastMonth(),
                'data-v': v,

                onclick: () => {
                  const same = f.ms.length === 1 && f.ms[0] === i + 1;
                  Find.swap(
                    (x, a, b) => isMonth(x, near(a) || near(b)),
                    same ? null : MONL[i].toLowerCase()
                  );
                }
              },
              h('span.b', h('i', { style: `--v:${v / mx}` })),
              h('span.y', MON[i][0])
            ),
            mName(m) + ' ' + one,
            v
          );
        })
      );
    } else {
      const mx = Math.max(...Object.values(r.by), 1);
      bars = h(
        'div.se-y',
        M.years.map((y) => spoken(
          h(
            'button',
            {
              class: f.ys.length && !f.ys.includes(y) ? 'low' : '',
              'data-v': r.by[y],
              onclick: () => Find.swap(isY, y)
            },
            h('span.amt', r.by[y] ? eur0(r.by[y]) : ''),
            h('span.b', h('i', { style: `--v:${r.by[y] / mx}` })),
            h('span.y', y)
          ),
          y,
          r.by[y]
        ))
      );
    }
    const head = h(
      'div.card.se-s',
      h(
        'div.se-top',
        h(
          'div',
          bigAmt(r.sum),
          h('small', plural(n, 'payment') + ' · average ', amt(Math.round(r.sum / n)))
        ),
        tags.some(Boolean) ? h('div.se-tags', tags) : null
      ),
      bars,
      also
    );
    const box = h('div');
    this.res.replaceChildren(head, box, h('div.endpad'));
    let i = 0, cm = null, card = null;
    const add = (k) => {
      for (const e = Math.min(n, i + k); i < e; i++) {
        const o = r.rows[i], m = o.pd.slice(0, 7);
        if (m !== cm) {
          cm = m;
          let t = 0, j = i;
          while (j < n && r.rows[j].pd.slice(0, 7) === m) t += r.rows[j++].v;
          card = h('div.card.plist');
          box.append(h('div.sec.mo', h('span', mName(m) + ' ' + m.slice(0, 4)), amt(t)), card);
        }
        card.append(payRow(o, { year: true }));
      }
      this.more = i < n ? () => add(50) : null;
    };
    add(40);
  }

  ideas() {
    if (!this.id || this.idM !== M) {
      this.idM = M;
      const y = M.last.slice(0, 4), cnt = {}, it = {}, pe = {}, pl = {};
      for (const p of M.pays) {
        if (p.pd.slice(0, 4) !== y) continue;
        if (p.place && !AUTO.has(p.c)) cnt[p.title] = (cnt[p.title] || 0) + 1;
      }
      for (const l of M.lines) {
        if (l.kind === 'Person') pe[l.shop] = (M.byTitle[l.shop] || []).length;
        if (l.m.slice(0, 4) === y && isRcpt(l) && !/\bfee\b/i.test(l.lab))
          it[l.lab] = (it[l.lab] || 0) + 1;
        const c = l.place.split(', ');
        if (c.length > 1 && !/Lisbon/.test(l.place))
          pl[c[c.length - 2]] = (pl[c[c.length - 2]] || 0) + 1;
      }
      const top = (o) => (Object.entries(o).sort((a, z) => z[1] - a[1])[0] || [])[0];
      this.id = [
        [top(cnt), y], ['> 100', y], [top(it)], [top(pe)], [top(pl)], ['Pizza'], ['June > 50']
      ]
        .filter((x) => x[0])
        .map((x) => x.filter(Boolean).join(' '))
        .map((q) => ({ q, r: searchFor(q) }))
        .filter((x) => x.r && x.r.rows.length);
    }
    this.res.replaceChildren(
      h(
        'p.se-i',
        'Every payment since ' + M.years[0] + '. Words, years, months and amounts work together.'
      ),
      h('div.sec', 'Try'),
      h(
        'div.card.ideas',
        this.id.map((x) => h(
          'button.idea',
          {
            'data-p': '',

            onclick: () => {
              Find.set(x.q);
              Bar.input.blur();
            }
          },
          icon('search', 18, 1.7),
          h('span', x.q),
          h('small', plural(x.r.rows.length, 'payment')),
          amt(x.r.sum)
        ))
      ),
      h('div.endpad')
    );
  }

  again() { Bar.input.focus({ preventScroll: true }); }
}
