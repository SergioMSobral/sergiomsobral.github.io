'use strict';
/* The summary of the year, as a short series of cards. */
/* browsers from before 2023 cannot draw a rounded square by themselves */
if (!CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };

const ez = (t) => 1 - Math.pow(1 - clamp(t), 3);

const back = (t) => {
  t = clamp(t);
  const c = 1.4;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

const setBig = (el, c) => {
  const [i, d] = eur(Math.round(c)).slice(1).split('.');
  el.replaceChildren(h('span.q', '€'), i, h('span.q', '.' + d));
};

const snap = (p) => {
  const k = Geo.s * (devicePixelRatio || 1);
  return Math.max(2, Math.floor(p * k + 0.02)) / k;
};

const onPart = (p) => {
  const k = Geo.s * (devicePixelRatio || 1);
  return Math.max(1, Math.round(p * k * 0.64)) / k;
};

const Story = {
  facts() {
    const y = M.last.slice(0, 4),
      ls = M.lines.filter((l) => l.m.slice(0, 4) === y),
      all = payRows(ls),
      pays = all,
      total = ls.reduce((a, l) => a + l.v, 0);
    const ms = Object.keys(M.tot).filter((m) => m.slice(0, 4) === y),
      full = ms.filter((m) => !isPart(m)),
      hi = full.slice().sort((a, z) => M.tot[z] - M.tot[a])[0],
      lo = full.slice().sort((a, z) => M.tot[a] - M.tot[z])[0];
    const cats = groupBy(ls, (l) => l.c);

    const pl = {};
    for (const p of M.pays) if (p.pd.slice(0, 4) === y) (pl[p.title] = pl[p.title] || []).push(p);
    const out = (p) =>
      !p.place || AUTO.has(p.c) || /^Public/.test(p.s) || p.lines.some((l) => l.kind === 'Person');
    const places = Object.entries(pl).filter(([, ps]) =>
      ps.filter(out).length < ps.length / 2).sort((a, z) => z[1].length - a[1].length).slice(
      0,
      5
    ).map(([k, ps]) => {
      const c = {};
      ps.forEach((p) => { c[p.c] = (c[p.c] || 0) + p.v; });
      return {
        n: ps.length,
        v: ps.reduce((a, p) => a + p.v, 0),
        name: k.replace(/\s*\([^)]*\)/g, ''),
        c: Object.entries(c).sort((a, z) => z[1] - a[1])[0][0]
      };
    });
    const trips = (M.D.trips || [])
      .map((t) => {
        const x = M.lines.filter((l) => l.tags.includes(t));
        const m = t.match(/^(.*?)\s*\(([^)]*)\)$/);
        return {
          ls: x,
          y: x.length && x[0].m.slice(0, 4),
          name: (m ? m[1] : t).split(' · ').pop(),
          when: m ? m[2] : '',
          n: new Set(x.map((l) => l.g)).size,
          v: x.reduce((a, l) => a + l.v, 0)
        };
      })
      .filter((t) => t.y === y && t.n);
    const byD = {};
    ls.forEach((l) => { byD[l.d] = (byD[l.d] || 0) + l.v; });
    const top = Object.entries(byD).sort((a, z) => z[1] - a[1])[0];
    const dl = ls.filter((l) => top && l.d === top[0]),
      big = dl.filter((l) => l.kind !== 'Person').sort((a, z) => z.v - a.v)[0];
    return {
      y, ls, pays, total, ms, hi, lo, cats, places, trips, byD,
      day:
        top &&
        { d: top[0], v: top[1], n: payRows(dl).length, big: big && { t: big.lab, v: big.v } },
      upto: M.newest,
      whole: !isPart(M.last) && M.last.slice(5) === '12'
    };
  },

  cards(F) {
    const { W, H } = Geo, cw = W - 48, out = [],
      sofar = F.whole ? F.y : F.y + ' so far';
    const head = (...k) => h('div.st-h', k),
      art = (s) => h('div.st-art', { style: s || null });
    const cnv = (w, hh) => {
      const c = h('canvas'),
        r = Math.min(3, (devicePixelRatio || 1) * Math.max(1, Geo.s) * 1.25);
      c.width = w * r;
      c.height = hh * r;
      c.style.width = w + 'px';
      c.style.height = hh + 'px';
      const x = c.getContext('2d');
      x.scale(r, r);
      return [c, x];
    };

    out.push({
      dur: 8,

      build(el) {
        const big = h('div.amt.big.st-n'),
          ps = F.pays.slice().reverse(),
          ah = H - 372 - Math.max(BOT(), 20),
          cell = Math.sqrt((cw * ah) / ps.length),
          nc = Math.max(1, Math.floor(cw / Math.min(cell, 26))),
          sz = cw / nc,
          rows = Math.ceil(ps.length / nc),
          [c, x] = cnv(cw, rows * sz);
        el.append(
          head(
            h('small', sofar),
            big,
            h(
              'p',
              `${num(ps.length)} payments from 1 January to ${+F.upto.slice(8)} ${mName(F.upto)}, one square each`,
              '.'
            )
          ),
          h('div.st-art', c)
        );
        const cc = ps.map((o) => col(o.lines[0].c));
        let end = 0;
        let done = 0, sum = -1;
        const g = Math.min(2.2, sz * 0.18), D = 2.4;
        return (t) => {
          const v = Math.round(F.total * ez((t - 0.2) / 1.9));
          if (v !== sum) {
            sum = v;
            setBig(big, v);
          }
          if (end) return;
          for (let i = done; i < ps.length; i++) {
            const k = (t - 0.25 - (i / ps.length) * D) / 0.35;
            if (k <= 0) break;
            if (k >= 1 && i === done) {
              done++;
              if (done === ps.length) end = 1;
            }
            x.clearRect((i % nc) * sz - 0.3, Math.floor(i / nc) * sz - 0.3, sz, sz);
            const s = back(k) * (sz - g),
              px = (i % nc) * sz + (sz - g - s) / 2,
              py = Math.floor(i / nc) * sz + (sz - g - s) / 2;
            x.fillStyle = cc[i];
            x.beginPath();
            x.roundRect(px, py, s, s, Math.min(2.5, s * 0.25));
            x.fill();
          }
        };
      }
    });

    if (F.hi && F.hi !== F.lo)
      out.push({
        dur: 7,

        build(el) {
          const mx = Math.max(...F.ms.map((m) => M.tot[m])),
            hh = H - 392,
            bars = F.ms.map((m) => {
              const b = h('i'), v = h('span.amt', eur0(M.tot[m]));
              return {
                m,
                b,
                v,
                el: h(
                  'div.sm',
                  {
                    class:
                      'sm' +
                      (m === F.hi ? ' hi' : m === F.lo ? ' lo' : '') +
                      (isPart(m) ? ' part' : '')
                  },
                  h(
                    'div.sm-c',
                    { style: `height:${hh}px` },
                    m === F.hi || m === F.lo ? v : null,
                    b
                  ),
                  h('span', mShort(m)[0])
                )
              };
            });
          el.append(
            head(
              h('small', 'Months'),
              h('h3', `${mName(F.hi)} was the highest`),
              h(
                'p', amt(M.tot[F.hi], 'on'), `. ${mName(F.lo)} was the lowest, `,
                amt(M.tot[F.lo], 'on'), '.'
              )
            ),
            h('div.st-art.months', bars.map((b) => b.el)),
            isPart(M.last)
              ? h('p.st-f', `${mName(M.last)} is still running, so it is not compared.`)
              : h('p.st-f')
          );
          bars.forEach((b) => { b.b.style.height = hh * 0.9 + 'px'; });
          return (t) => bars.forEach((b, i) => {
            const k = back((t - 0.25 - i * 0.07) / 0.75), z = (M.tot[b.m] / mx) * hh * 0.9;
            b.b.style.transform = `scaleY(${Math.max(0.004, (z / (hh * 0.9)) * k)})`;
            b.v.style.transform = `translate(-50%,${-z * clamp(k, 0, 1)}px)`;
            b.v.style.opacity = clamp((t - 0.9 - i * 0.07) / 0.4);
          });
        }
      });

    if (F.cats.length > 2)
      out.push({
        dur: 7.5,

        build(el) {
          const top = F.cats.slice(0, 7),
            rest = F.cats.slice(7),
            rv = rest.reduce((a, o) => a + o.v, 0),
            its = top.map((o) => ({ n: o.key, v: o.v, c: col(o.key) }));
          if (rest.length)
            its.push({
              n: plural(rest.length, 'other category', 'other categories'),
              v: rv,
              c: '#55555a'
            });
          const ah = H - 330 - Math.max(BOT(), 20),
            gap = 3,
            un = ah - gap * (its.length - 1),
            min = 26,
            big = its.filter((o) => (o.v / F.total) * un > min),
            sB = big.reduce((a, o) => a + o.v, 0),
            left = un - (its.length - big.length) * min;
          const w = whole(its.map((o) => o.v), F.total),
            sl = its.map((o, i) => {
              const f = big.includes(o);
              return h(
                'div.slab',
                { style: `--c:${o.c};height:${f ? (o.v / sB) * left : min}px` },
                h('i'),
                h('span', o.n),
                h('b', { class: 'amt' }, eur0(w[i]))
              );
            });
          el.append(
            head(
              h('small', 'Where it went'),
              h('h3', `${F.cats[0].key} took the most`),
              h(
                'p',
                amt(F.cats[0].v, 'on'),
                `, ${Math.round((F.cats[0].v / F.total) * 100)}% of the year.`
              )
            ),
            h('div.st-art.slabs', { style: `gap:${gap}px` }, sl)
          );
          return (t) => sl.forEach((s, i) => {
            const k = ez((t - 0.25 - i * 0.12) / 0.8);
            s.firstChild.style.transform = `scaleX(${Math.max(0.001, k)})`;
            const o = clamp((t - 0.6 - i * 0.12) / 0.4);
            s.children[1].style.opacity = o;
            s.children[2].style.opacity = o;
          });
        }
      });

    if (F.places.length > 2)
      out.push({
        dur: 7,

        build(el) {
          const mx = F.places[0].n,
            pitch = snap(cw / mx),
            rows = F.places.map((p, i) => {
              const tk = h(
                  'i.tkw',
                  h('i.ticks', {
                    style: `--c:${i ? col(p.c) : 'var(--ac)'};--p:${pitch}px;--o:${onPart(pitch)}px;width:${p.n * pitch}px`
                  })
                ),
                nb = h('b');
              return { p, tk, nb, el: h('div.pl', h('div', h('span', p.name), nb), tk) };
            });
          el.append(
            head(
              h('small', 'Places'),
              h('h3', `${F.places[0].name}, ${F.places[0].n} times`),
              h(
                'p',
                'Where you paid most often, not counting public transport. Each line is one payment.'
              )
            ),
            h('div.st-art.places', rows.map((r) => r.el))
          );
          return (t) => rows.forEach((r, i) => {
            const k = ez((t - 0.3 - i * 0.16) / 1.5),
              n = Math.round(r.p.n * k),
              d = (r.p.n - n) * pitch;
            if (n !== r.at) {
              r.at = n;
              r.tk.style.transform = `translate3d(${-d}px,0,0)`;
              r.tk.firstChild.style.transform = `translate3d(${d}px,0,0)`;
              r.nb.textContent = n;
            }
            r.el.style.opacity = clamp((t - 0.2 - i * 0.16) / 0.3);
          });
        }
      });

    if (F.trips.length)
      out.push({
        dur: 7,

        build(el) {
          const tk = F.trips.slice(0, 3).map((tr) => {
              const ds = {};
              tr.ls.forEach((l) => { ds[l.d] = (ds[l.d] || 0) + l.v; });
              const v = tr.ls.map((l) => l.v), m = Math.max(...v);
              return h(
                'div.ticket',
                h(
                  'div.tk-a', h('small', tr.when), h('b', tr.name),
                  h('span', plural(tr.n, 'payment'))
                ),
                h(
                  'div.tk-b',
                  h(
                    'div.tk-s',
                    v.slice(0, 26).map((x) =>
                      h('i', { style: `height:${Math.max(8, (x / m) * 100)}%` }))
                  ),
                  bigAmt(tr.v)
                )
              );
            }),
            sum = F.trips.reduce((a, x) => a + x.v, 0);
          el.append(
            head(
              h('small', 'Away'),
              h('h3', plural(F.trips.length, 'trip')),
              h('p', amt(sum, 'on'), ' in all, by the trip labels.')
            ),
            h('div.st-art.tickets', { style: `top:${TOP() + 200}px` }, tk)
          );
          return (t) => tk.forEach((x, i) => {
            const k = back((t - 0.3 - i * 0.28) / 0.9), r = (i % 2 ? 2.2 : -2.2);
            x.style.transform = `translate3d(${(1 - k) * 420}px,${(1 - k) * 60}px,0) rotate(${r + (1 - k) * 14}deg)`;
            x.style.opacity = clamp((t - 0.3 - i * 0.28) / 0.2);
            x.querySelector('.tk-s').style.transform = `scaleY(${ez((t - 0.9 - i * 0.28) / 0.6)})`;
          });
        }
      });

    if (F.day)
      out.push({
        dur: 7,

        build(el) {
          const hh = H - 470,
            [c, x] = cnv(cw, hh + 26),
            a = new Date(+F.y, 0, 1),
            days = [];
          for (
            let d = new Date(a);
            isoDay(d) <= F.upto && d.getFullYear() === +F.y;
            d.setDate(d.getDate() + 1)
          )
            days.push(isoDay(d));
          const p = cw / days.length, ti = days.indexOf(F.day.d);
          el.append(
            head(
              h('small', 'The biggest day'),
              h('h3', dLong(F.day.d)),
              h(
                'p',
                amt(F.day.v, 'on'),
                ` in ${plural(F.day.n, 'payment')}. `,
                F.day.big && F.day.big.v > F.day.v * 0.25
                  ? ['The largest: ', txt(F.day.big.t), ', ', amt(F.day.big.v, 'on'), '.']
                  : null
              )
            ),
            h('div.st-art', c),
            h('p.st-f', 'Bank days: card payments made at a weekend often arrive on Monday.')
          );
          let done = 0;
          return (t) => {
            if (done) return;
            x.clearRect(0, 0, cw, hh + 26);
            const sw = clamp((t - 0.2) / 1.6) * days.length;
            days.forEach((d, i) => {
              const v = F.byD[d] || 0;
              if (i > sw) return;
              const k = back((t - 0.2 - (i / days.length) * 1.6) / 0.5),
                z = Math.max(1.2, (v / F.day.v) * (hh - 6) * k),
                on = i === ti;
              if (on) return;
              x.fillStyle = v ? 'rgba(235,235,245,.42)' : 'rgba(235,235,245,.14)';
              x.fillRect(i * p, hh - z, Math.max(0.8, p * 0.7), z);
            });
            const k = back((t - 1.5) / 0.7);
            if (t > 1.5) {
              x.fillStyle = '#2be4ff';
              const z = (hh - 6) * k;
              x.beginPath();
              x.roundRect(clamp(ti * p - 2, 0, cw - 5), hh - z, 5, z, 1.5);
              x.fill();
            }
            x.fillStyle = 'rgba(235,235,245,.5)';
            x.font = '500 11px "Segoe UI Variable Text","Segoe UI",-apple-system,sans-serif';
            days.forEach((d, i) => {
              if (d.slice(8) === '01') x.fillText(MON[+d.slice(5, 7) - 1][0], i * p, hh + 19);
            });
            if (t > 2.4) done = 1;
          };
        }
      });

    out.push({
      dur: 12,

      build(el) {
        const mx = Math.max(...F.ms.map((m) => M.tot[m]), 1),
          li = [
            ['Payments', num(F.pays.length)],
            F.hi ? ['Highest month', mName(F.hi)] : null,
            ['Most spent on', F.cats[0].key],
            F.places[0] ? ['Paid most often at', F.places[0].name] : null,
            F.trips.length ? ['Trips', F.trips.map((t) => t.name).join(', ')] : null,
            F.day ? ['Biggest day', dShort(F.day.d)] : null
          ].filter(Boolean);
        const bars = F.ms.map((m) =>
            h('i', { style: `height:${Math.max(3, (M.tot[m] / mx) * 100)}%` })),
          rows = li.map(([a, b]) => h('div.su-r', h('span', a), h('b', b))),
          card = h(
            'div.sum',
            h('div.su-t', appIcon(40), h('div', h('b', sofar), h('small', 'to ' + dYear(F.upto)))),
            bigAmt(F.total, 'su-v'),
            h('div.su-b', bars),
            rows
          );
        el.append(h(
          'div.su-w',
          card,
          h('button.big-b', { 'data-p': '', onclick: () => Story.close() }, 'Done')
        ));
        return (t) => {
          const k = back((t - 0.1) / 0.8);
          card.style.transform = `translate3d(0,${(1 - k) * 90}px,0) scale(${lerp(0.9, 1, k)}) rotate(${(1 - k) * -5}deg)`;
          card.style.opacity = clamp(t / 0.3);
          bars.forEach((b, i) => {
            b.style.transform = `scaleY(${ez((t - 0.4 - i * 0.04) / 0.6)})`;
          });
          rows.forEach((r, i) => {
            const o = ez((t - 0.6 - i * 0.09) / 0.5);
            r.style.opacity = o;
            r.style.transform = `translateX(${(1 - o) * 24}px)`;
          });
        };
      }
    });
    return out;
  },

  prep() {
    const k = M.D.exported_at + Geo.W + Geo.H + Geo.s;
    if (this.pk !== k) {
      this.pk = k;
      this.pl = this.cards(this.facts());
    }
    return this.pl;
  },

  open(from) {
    if (this.on) return;
    this.on = true;
    this.list = this.prep();
    const root = $('#story');
    this.root = root;
    this.ticks = h('div.st-ticks', this.list.map(() => h('span', h('i'))));
    this.stage = h('div.st-stage');
    this.dim = h('i.shade');
    this.inn = h(
      'div.st-in',
      this.stage,
      this.ticks,
      h(
        'button.st-x',
        {
          'aria-label': 'Close',
          'data-p': '',

          onclick: (e) => {
            e.stopPropagation();
            this.close();
          }
        },
        icon('x', 17, 2.2)
      )
    );
    this.panel = h('div.st-p.noback', this.inn);
    root.replaceChildren(this.dim, this.panel);
    root.style.display = 'block';
    this.src = from;
    this.R = from && from.isConnected ? rectOf(from) : { x: 40, y: 300, w: 300, h: 200 };
    this.sp = new Spring(0, () => this.draw(), { r: 0.46, z: 0.88, eps: 0.0008 });
    this.dy = new Spring(0, () => this.draw(), { r: 0.4, z: 0.9 });
    const g = {
      down: () => {
        this.hold = performance.now();
        this.paused = true;
      },

      up: (p) => {
        this.paused = false;
        if (
          !p.h &&
          !p.dead &&
          Math.hypot(p.dx, p.dy) < 7 &&
          performance.now() - this.hold < 260 &&
          !p.target.closest('button')
        )
          this.go(this.i + (p.x < Geo.W * 0.32 ? -1 : 1));
      },

      can: (p) => p.ax === 'y' && p.dy > 0,
      start: () => this.dy.stop(),
      move: (p, dx, dy) => this.dy.set(Math.max(0, dy)),

      end: (p) => {
        if (this.dy.x > 130 || p.vy > 700) this.close();
        else this.dy.to(0);
      }
    };
    this.panel._g = [g];
    if (from) from.style.visibility = 'hidden';
    Tried.done('story');
    this.go(0);
    this.draw();
    this.sp.to(1);
    this.last = 0;
    this.loop();
  },

  draw() {
    const p = clamp(this.sp.x),
      R = this.R,
      { W, H } = Geo,
      st = this.panel.style,
      d = this.dy.x,
      k = clamp(d / 500);
    if (p >= 1 && !d) windowOff(st, this.inn.style);
    else {
      const r = lerp(18, 50, p);
      windowOn(
        st,
        this.inn.style,
        { x: lerp(R.x, 0, p), y: lerp(R.y, 0, p), w: lerp(R.w, W, p), h: lerp(R.h, H, p) },
        r,
        r,
        0,
        0,
        1,
        d ? mid(1 - k * 0.25, 0, d * 0.7) + ' ' : ''
      );
      st.opacity = smooth(0, 0.35, p);
    }
    this.dim.style.opacity = 0.8 * p * (1 - k);
  },

  go(i) {
    if (i >= this.list.length) return this.close();
    i = Math.max(0, i);
    this.i = i;
    this.t = 0;
    const c = this.list[i], el = h('div.st-c');
    this.stage.replaceChildren(el);
    this.frame = c.build(el);
    this.frame(RM() ? 99 : 0);
    if (!RM())
      el.animate(
        [{ opacity: 0, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }],
        { duration: 260, easing: 'ease-out' }
      );
    [
      ...this.ticks.children
    ].forEach((s, j) => { s.firstChild.style.transform = `scaleX(${j < i ? 1 : 0})`; });
    if (document.hidden) this.frame(99);
  },

  loop() {
    if (!this.on) return;
    clearTimeout(this.wd);
    this.wd = setTimeout(() => {
      if (this.on && !this.paused && !this.closing) this.frame(99);
    }, 900);
    requestAnimationFrame((ts) => {
      const dt = this.last ? Math.min(ts - this.last, 60) / 1000 : 0;
      this.last = ts;
      if (this.on && !this.paused && !this.leaving && !this.closing && this.sp.x > 0.6) {
        this.t += dt;
        const c = this.list[this.i];
        this.frame(RM() ? 99 : this.t);
        this.ticks.children[this.i].firstChild.style.transform = `scaleX(${clamp(this.t / c.dur)})`;
        if (this.t > c.dur && this.i < this.list.length - 1) this.go(this.i + 1);
      }
      this.loop();
    });
  },

  close() {
    if (!this.on || this.closing) return;
    this.closing = true;
    const f = this.src;
    if (f && f.isConnected && f.offsetWidth) this.R = rectOf(f);
    this.dy.to(0, { r: 0.36 });
    this.sp.to(0, {
      r: 0.38,
      z: 0.95,

      done: () => {
        this.on = this.closing = false;
        this.root.style.display = 'none';
        this.root.replaceChildren();
        if (f) f.style.visibility = '';
        Motion.rest();
      }
    });
  },

  kill() {
    this.sp.stop();
    this.dy.stop();
    this.on = this.closing = this.paused = this.leaving = false;
    this.root.style.display = 'none';
    this.root.replaceChildren();
    if (this.src) this.src.style.visibility = '';
  },

  key(d) { this.go(this.i + d); },
};
