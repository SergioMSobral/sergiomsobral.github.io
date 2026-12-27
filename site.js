/* Moving between the pages, fitting the text to the screen, and the animation. */
let most = .4, fonts = 0;
let T = null, T0 = '', page = 0, step = 0, mx = -1e4, my = -1e4, px = 0, py = 0, yaw = 0, pit = 0,
  vy = 0, vp = 0, turn = 0, drag = null, last = 0,
  ink = [236, 236, 234],
  bgc = [12, 13, 15],
  tip = '';
const seen = new Set();

/* things that run inside the drawing: address, natural width and height */
const RUN = {
  phone: ['app/index.html?real&today=2026-12-21', 393, 780, 'The phone app, with invented data'],
  playpaid: ['play/paid.html', 430, 560, 'Who has paid, to play with'],
  playrules: ['play/rules.html', 430, 560, 'Try to get past my rules'],
  playflat: ['play/flat.html', 430, 560, 'How warm would it get'],
  playaddon: ['play/addon.html', 430, 560, 'One button for the whole team'],
  /* 'whole': opened large, it takes the whole window. Then the picture that a phone shows in its place */
  playinside: ['play/inside.html', 660, 540, 'Look inside the new kitchen', 'whole', 'play/inside/first.jpg']
};

function phoneBox() {
  const f = RUN[T0] || RUN.phone,
    k = Math.min(B.h * (small ? f[5] ? .8 : .7 : .88) / f[2], B.w * .94 / f[1], 1.12);
  return { h: f[2] * k, w: f[1] * k, k }
}

const cur = () => PAGES[page].steps[step];

/* browsers from before 2022 have no windows of this kind: open and close it by hand */
if (!$('#big').showModal)
  Object.assign($('#big'), {
    showModal() { this.open = true; this.setAttribute('open', '') },
    close() {
      if (!this.open) return;
      this.open = false;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'))
    },
    byHand: true
  });

function draw3(burst) {
  const f = cur()[1];
  T0 = f;
  T = MAKE[f]();
  wake();
  if (!still)
    for (let i = 0; i < N; i++) kick[i] = burst ? -(R[i + N] * R[i + N]) * 760 * burst : kick[i];
  hint()
}

/* the line under the drawing; on a phone there is only room for what it says about this drawing */
const line = k => small ? HINT[k]().replace(D, '') : HINT[k]();

function hint(s) {
  const t = s || line(T0);
  if (t !== tip) {
    tip = t;
    $('#hint').innerHTML = t
  }
  cv.tabIndex = ACT[T0] ? 0 : -1;
  if (ACT[T0]) {
    cv.setAttribute('role', 'button');
    cv.setAttribute('aria-label', $('#hint').textContent);
    cv.removeAttribute('aria-hidden')
  } else {
    cv.removeAttribute('role');
    cv.setAttribute('aria-hidden', 'true')
  }
  const pd = T0 === 'paid';
  $('#who').classList.toggle('show', pd);
  if (pd) people()
}

function people() {
  const w = $('#who'), rh = B.h * .86 / 5;
  Object.assign(w.style, {
    left: B.x + B.w * .02 + 'px',
    top: B.y + B.h * .07 + 'px',
    width: B.w * .96 + 'px',
    height: B.h * .86 + 'px'
  });
  if (!w.children.length)
    FR.forEach(f => {
      const e = document.createElement('button');
      e.type = 'button';
      e.onclick = () => {
        f[1] = f[1] ? 0 : 1;
        draw3(.12)
      };
      w.append(e)
    });
  [...w.children].forEach((e, q) => {
    const f = FR[q];
    e.style.top = q * rh - (small ? rh * .18 : 0) + 'px';
    e.style.height = rh * (small ? 1 : .64) + 'px';
    e.className = f[1] ? '' : 'no';
    e.setAttribute('aria-pressed', !!f[1]);
    e.innerHTML = f[0] + `<span>${f[1]?'paid':'not yet'}</span>`
  })
}

/* a page made for a computer screen keeps its width on a phone: shrunk to fit, and turned when the phone is upright */
function fitBig() {
  const f = $('#big iframe'), wide = f && +f.dataset.wide;
  if (!f) return;
  f.style.cssText = '';
  const r = Object.values(RUN).find(x => x[0] === f.dataset.src);
  if (r && r[4]) return;
  /* round the light demos, and while they load: the colour of the page, not black */
  $('#big').style.background = r && r !== RUN.phone ? 'var(--bg)' : '';
  if (!wide && !small) {
    /* a computer: the size of a phone, in the middle, as large as the window allows */
    if (!r) return;
    const h = $('#big').clientHeight - $('#big button').offsetHeight,
      k = Math.min((h - 24) / r[2], (W - 24) / r[1], 1.5);
    f.style.cssText = `position:absolute;flex:none;transform-origin:0 0;width:${r[1]}px;height:${r[2]}px;left:${(W-r[1]*k)/2}px;top:${(h-r[2]*k)/2}px;transform:scale(${k})`;
    return
  }
  if (!wide) return;
  const e = getComputedStyle($('#big')),
    l = parseFloat(e.paddingLeft) || 0,
    o = parseFloat(e.paddingTop) || 0,
    w = W - l - (parseFloat(e.paddingRight) || 0),
    h = $('#big').clientHeight - o - $('#big button').offsetHeight,
    up = h > w,
    k = (up ? h : w) / wide;
  f.style.cssText = `position:absolute;left:${l}px;top:${o}px;flex:none;transform-origin:0 0;width:${wide}px;height:${(up?w:h)/k}px;transform:${up?`translateX(${w}px) rotate(90deg) `:''}scale(${k})`
}

function openBig(src, name, wide = 0) {
  const d = $('#big');
  let f = d.querySelector('iframe');
  if (!f || f.dataset.src !== src) {
    if (f) f.remove();
    d.insertAdjacentHTML(
      'beforeend',
      `<iframe title="${name}" data-src="${src}" data-wide="${wide}" src="${src}"></iframe>`
    );
    /* Escape closes it from inside too; the app closes its own windows first, then says so */
    f = d.querySelector('iframe');
    f.onload = () => {
      try {
        f.contentWindow.addEventListener('keydown', e => {
          if (e.key === 'Escape' && !e.defaultPrevented) d.close()
        })
      } catch (e) {}
    }
  }
  d.showModal();
  history.pushState({ open: 1 }, '');
  fitBig()
}

/* what is open has its own place in the history: the back button closes it, and the page stays */
const opened = () => !!(history.state && history.state.open);
if (opened()) history.replaceState(null, '');
addEventListener('popstate', () => {
  /* forward again to something that has been closed: stay on the page */
  if (opened()) {
    if (!$('#big').open && !document.body.classList.contains('list')) history.back();
    return
  }
  if ($('#big').open) $('#big').close();
  shut()
});
addEventListener('message', e => {
  const f = $('#big iframe');
  if (e.data === 'close' && f && e.source === f.contentWindow) $('#big').close()
});
$('#big').addEventListener('close', () => {
  if (opened()) history.back();
  const b = $('#text .do');
  setTimeout(() => {
    if (b && b.isConnected && !$('#text').contains(document.activeElement)) b.focus()
  }, 0)
});

/* No scrolling. All the steps of a page are measured together, so the heading and the tabs stay where they are.
   Phone: the drawing gets the height that the longest step leaves free. Then a text that is still too long gets
   slightly smaller, and on a very small phone it takes the place of the drawing.
   Phone on its side: a short text takes the left half and the drawing the right half; a long one takes both. */
let room = 0, plan = '', tall = 0, long = false, top0 = 0;
const COMFORT = 13.25, SMALLEST = 12.5, LOWEST = 98;

function button() {
  const m = $('.mob'), f = RUN[cur()[1]];
  if (!m) return;
  m.innerHTML = f ? '<button type="button" class="do">Open it</button>' : '';
  if (m.firstChild) m.firstChild.onclick = () => openBig(f[0], f[3])
}

/* phone: the line goes right under the drawing; its height comes off the drawing */
function caption(x, w, foot) {
  const e = $('#hint');
  tip = line(cur()[1]);
  e.innerHTML = tip;
  Object.assign(e.style, { left: x + 'px', width: w + 'px', bottom: H - foot + 'px' });
  return e.offsetHeight + 3
}

/* a phone on its side, or a window just as low */
const flat = () => W <= 1000 && H <= (W < 560 ? 480 : 540);

/* the start page: the doors take the whole window, and the style sheet does the fitting */
function fitHome() {
  const t = $('#text'), was = [B.x, B.y, B.w, B.h].join();
  document.body.classList.remove('bare', 'half', 'under', 'cut');
  t.classList.remove('more');
  t.style.top = t.querySelector('.body').style.cssText = '';
  B = { x: 0, y: t.offsetTop, w: W, h: t.offsetHeight };
  plan = '';
  return was !== [B.x, B.y, B.w, B.h].join()
}

function fit() {
  if (PAGES[page].home) return fitHome();
  const t = $('#text'), b = t.querySelector('.body'), body = document.body, side = flat(),
    was = [B.x, B.y, B.w, B.h, body.className].join(), here = [page, W, H, fonts].join();
  const over = () => t.scrollHeight - t.clientHeight,
    smaller = low => {
      for (let z = parseFloat(getComputedStyle(b).fontSize); z > low && over() > 0;) {
        z = Math.max(low, z - .25);
        b.style.fontSize = z + 'px'
      }
    };
  const same = () => was === [B.x, B.y, B.w, B.h, body.className].join();
  body.classList.remove('bare', 'half', 'under', 'cut');
  if (small && !side) B.y = top0;
  b.style.fontSize = '';
  if (side) {
    b.style.minHeight = t.style.top = '';
    if (plan !== here) {
      /* one step too long: the whole page gets the smaller heading, so that it stays in its place */
      plan = here;
      const kept = b.innerHTML, at = step;
      long = PAGES[page].steps.some((x, i) => {
        step = i;
        b.innerHTML = x[2];
        button();
        b.style.fontSize = '';
        smaller(SMALLEST);
        return over() > 0
      });
      step = at;
      b.innerHTML = kept;
      b.style.fontSize = ''
    }
    body.classList.toggle('bare', long);
    button();
    if (W >= 560) {
      body.classList.add('half');
      smaller(COMFORT);
      if (over() > 0) {
        body.classList.remove('half');
        b.style.fontSize = ''
      } else {
        const y = b.getBoundingClientRect().top + 8, x = W * .53;
        /* not where it is on the screen: a new page may still be sliding in */
        const w = t.offsetLeft + t.offsetWidth - x, end = t.getBoundingClientRect().bottom - 6;
        B = { x, y, w, h: end - y - caption(x, w, end) }
      }
    }
    smaller(SMALLEST);
    if (over() > 0) {
      body.classList.add('cut');
      b.style.fontSize = '';
      smaller(SMALLEST)
    }
    t.classList.toggle('more', over() > 1);
    return !same()
  }
  if (plan !== here) {
    plan = here;
    b.style.minHeight = t.style.top = '';
    let low = small ? H * .15 + 12 : 0;
    const top = b.getBoundingClientRect().top - t.firstElementChild.getBoundingClientRect().top + 12,
      area = small ? t.clientHeight + parseFloat(getComputedStyle(t).top) - B.y : t.clientHeight,
      size = parseFloat(getComputedStyle(b).fontSize), kept = b.innerHTML, at = step;
    if (small) {
      /* a long step, on a middling phone: a lower drawing for the whole page, rather than none for that step */
      const need = Math.max(...PAGES[page].steps.map((x, i) => {
        step = i;
        b.innerHTML = x[2];
        button();
        b.style.fontSize = SMALLEST + 'px';
        return b.offsetHeight
      }));
      long = area - top - need - 8 < LOWEST;
      if (!long) low = Math.min(low, area - top - need - 8)
    }
    tall = 0;
    PAGES[page].steps.forEach((x, i) => {
      step = i;
      b.innerHTML = x[2];
      button();
      b.style.fontSize = '';
      let h = Math.ceil(b.getBoundingClientRect().height);
      if (top + h > area - low && size > COMFORT) {
        b.style.fontSize = COMFORT + 'px';
        h = Math.max(area - low - top, b.offsetHeight)
      }
      /* a step that cannot fit next to a drawing does not count */
      if (top + h <= area - low + 60 || !small) tall = Math.max(tall, h)
    });
    step = at;
    b.innerHTML = kept;
    b.style.fontSize = '';
    room = small ? Math.round(Math.max(low, Math.min(H * most, area - top - tall))) : 0;
    tall = Math.min(tall, area - top)
  }
  button();
  if (small && long) {
    /* no room for a drawing beside the longest step: the text of this page starts at the top, and the drawing
       goes under it where there is room left */
    body.classList.add('bare');
    t.style.top = '';
    smaller(SMALLEST);
    const y = b.getBoundingClientRect().bottom + 6, end = t.getBoundingClientRect().bottom - 8;
    if (end - y >= 100) {
      body.classList.add('under');
      B.y = y;
      B.h = Math.min(H * most, end - y - caption(B.x, B.w, end))
    }
  } else if (small) {
    t.style.top = B.y + room + 'px';
    B.h = room - 5 - caption(B.x, B.w, B.y + room - 5)
  } else b.style.minHeight = tall + 'px';
  smaller(SMALLEST);
  t.classList.toggle('more', over() > 1);
  return !same()
}

function app() {
  const f = RUN[cur()[1]], still1 = small && f && f[5], on = !!f && (!small || !!still1), p = $('#phone');
  p.onclick = null;
  if (still1) {
    /* a phone: a picture of what opens, and a press on it opens it */
    if (p.dataset.src !== f[5]) {
      p.dataset.src = f[5];
      p.innerHTML = `<img src="${f[5]}" alt="${f[3]}">`
    }
    p.onclick = () => openBig(f[0], f[3]);
    const b = phoneBox();
    Object.assign(p.style, {
      width: b.w + 'px',
      height: b.h + 'px',
      left: B.x + B.w / 2 - b.w / 2 + 'px',
      top: B.y + B.h / 2 - b.h / 2 + 'px'
    })
  } else if (on) {
    if (p.dataset.src !== f[0]) {
      p.dataset.src = f[0];
      p.innerHTML = `<iframe title="${f[3]}" src="${f[0]}" style="width:${f[1]}px;height:${f[2]}px"></iframe>`
    }
    /* the arrow keys go on to the next step from inside the small pages too */
    p.firstChild.onload = () => {
      try {
        p.firstChild.contentWindow.addEventListener('keydown', e => {
          const a = e.key === 'ArrowRight' ? nextOf() : e.key === 'ArrowLeft' ? prevOf() : null;
          if (!a || T0 === 'phone' || e.defaultPrevented) return;
          window.focus();
          go(a)
        })
      } catch (e) {}
    };
    const b = phoneBox();
    Object.assign(p.style, {
      width: b.w + 'px',
      height: b.h + 'px',
      left: B.x + B.w / 2 - b.w / 2 + 'px',
      top: B.y + B.h / 2 - b.h / 2 + 'px'
    });
    p.firstChild.style.transform = `scale(${b.k})`
  }
  p.classList.toggle('show', on);
  /* what runs in the drawing stops when its page is left */
  if (!on && p.firstChild)
    setTimeout(() => {
      if (p.classList.contains('show')) return;
      p.innerHTML = '';
      delete p.dataset.src
    }, 800);
  document.querySelectorAll('[data-open]').forEach(b =>
    b.onclick = () => openBig(b.dataset.open, b.textContent, +b.dataset.wide));
  /* the doors of the start page: the drawing answers to the mouse and to the keyboard */
  document.querySelectorAll('.doors a').forEach((e, q) => {
    const on = () => { ST.door = q; wake() }, off = () => { if (ST.door === q) ST.door = -1; wake() };
    e.onpointerenter = v => { if (v.pointerType !== 'touch') on() };
    e.onfocus = on;
    e.onpointerleave = e.onblur = off
  })
}

/* ---------- going around ---------- */
const nextOf = () =>
    step < PAGES[page].steps.length - 1 ? [page, step + 1]
      : page < PAGES.length - 1 ? [page + 1, 0]
      : null,
  prevOf = () =>
    step ? [page, step - 1] : page ? [page - 1, PAGES[page - 1].steps.length - 1] : null;

const url = (p, s) => '#' + PAGES[p].id + (s ? '-' + (s + 1) : '');

const go = a => {
  if (!a) return;
  if (document.body.classList.contains('list')) location.replace(url(...a));
  else location.hash = url(...a)
};

function shut() {
  if (!document.body.classList.contains('list')) return;
  document.body.classList.remove('list');
  if (opened()) history.back();
  $('#all').focus()
}

function bar() {
  const G = [...new Set(PAGES.map(p => p.g))];
  $('#bar').innerHTML = G.map(q => {
    const L = PAGES.map((p, i) => [p, i]).filter(x => x[0].g === q && !x[0].sub);
    return `<div class="grp" style="--n:${L.length}"><span>${q||'&nbsp;'}</span><div>${L.map(([p,i])=>`<a href="${url(i,0)}" data-i="${i}" class="c${p.id==='house'?3:['','At work','At home, with Claude'].indexOf(p.g)}">${p.nav}<small>${p.date}</small></a>`).join('')}</div></div>`
  }).join('') +
    `<button type="button" id="shut">Close it</button><button type="button" id="all"></button><div class="go"><button type="button" id="back" aria-label="Back">‹</button><button type="button" id="next"></button></div>`;
  $('#next').onclick = () => go(nextOf() || [0, 0]);
  $('#back').onclick = () => go(prevOf());
  $('#all').onclick = () => {
    document.body.classList.add('list');
    history.pushState({ open: 1 }, '');
    $('.grp a.on').focus()
  };
  $('#shut').onclick = shut;
  $('#bar').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !document.body.classList.contains('list')) return;
    e.preventDefault();
    if (a.classList.contains('on')) return shut();
    document.body.classList.remove('list');
    location.replace(a.getAttribute('href'))
  })
}

/* Safari now and then leaves a piece of an earlier screen standing: after each step the text is painted once more */
let again = 0;

function repaint() {
  const t = $('#text');
  t.style.visibility = 'hidden';
  void t.offsetHeight;
  t.style.visibility = ''
}

function show() {
  document.body.classList.remove('list');
  if ($('#big').open) $('#big').close();
  const [id, s] = location.hash.slice(1).split('-'),
    p = Math.max(0, PAGES.findIndex(x => x.id === id)),
    st = Math.min(PAGES[p].steps.length, Math.max(1, +s || 1)) - 1,
    moved = p !== page || !T;
  page = p;
  step = st;
  seen.add(p);
  const P = PAGES[p], c = P.steps[st], n = nextOf();
  document.body.classList.toggle('light', !!P.light);
  if (moved) {
    document.body.classList.toggle('home', !!P.home);
    ST.door = -1;
    box()
  }
  const tx = $('#text'), h = P.h1 ? 'h1' : 'h2', had = tx.contains(document.activeElement);
  if (moved && $('#big iframe')) $('#big iframe').remove();
  if (moved)
    tx.innerHTML =
      (P.role
        ? `<div class="meta"><span><b>${P.role}</b>${P.where?'<i>'+P.where+'</i>':''}</span><span>${P.when}</span></div>`
        : '') +
      `<${h}>${P.title}</${h}>` +
      (P.steps.length > 1
        ? `<div class="tabs" role="tablist">${P.steps.map((x,i)=>`<button type="button" role="tab" data-s="${i}" data-t="${x[0]}">${x[0]}</button>`).join('')}</div>`
        : '') +
      '<div class="body" role="tabpanel"></div>';
  tx.querySelectorAll('[data-s]').forEach((b, i) => {
    b.setAttribute('aria-selected', i === st);
    b.onclick = () => go([page, i])
  });
  const b = tx.querySelector('.body');
  b.innerHTML = c[2];
  const a = moved ? tx : b;
  a.classList.remove('swap');
  void a.offsetWidth;
  a.classList.add('swap');
  clearTimeout(again);
  again = setTimeout(repaint, still ? 60 : 480);
  /* the keyboard keeps its place: the open tab, or the title where there are none */
  if (had) {
    const f = tx.querySelector('[aria-selected=true]') || tx.querySelector(h);
    if (f.tagName !== 'BUTTON') f.tabIndex = -1;
    f.focus({ preventScroll: true })
  }
  tx.scrollTop = 0;
  const re = fit();
  document.querySelectorAll('.grp a').forEach(x => {
    const i = +x.dataset.i;
    x.classList.toggle('on', i === p || !!P.sub && i === p - 1);
    x.classList.toggle('seen', seen.has(i));
    i === p ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')
  });
  $('#next').innerHTML = n
    ? `<small>Next${n[0]!==p?' page':''}</small><b>${n[0]===p?PAGES[p].steps[n[1]][0]:PAGES[n[0]].nav}</b>`
    : '<small>That was all</small><b>Back to the start</b>';
  $('#back').disabled = !prevOf();
  const main = PAGES.filter(x => !x.sub);
  $('#all').innerHTML = `<small>All pages, ${main.indexOf(P.sub ? PAGES[p-1] : P)+1} of ${main.length}</small><b>${P.nav}</b>`;
  document.title = (p ? P.title + ' · ' : '') + 'Sérgio Medeiro';
  $('#said').textContent = P.title + (c[0] ? ', ' + c[0] : '');
  const same = T0 === c[1];
  yaw = pit = vy = vp = 0;
  if (!same || moved || re) {
    if (c[1] === 'cube') ST.cube = P.sub && moved ? 0 : 1;
    draw3(moved ? 1 : .35);
    if (c[1] === 'cube' && !ST.cube)
      setTimeout(() => {
        if (T0 === 'cube' && !ST.cube) {
          ST.cube = 1;
          draw3(0)
        }
      }, still ? 0 : 1100)
  }
  app()
}

/* ---------- drawing ---------- */
let calm = 0;
const wake = () => { calm = 0 };

function frame(now) {
  requestAnimationFrame(frame);
  if (!T || now - last < 12 || $('#big').open) return;
  /* nothing moves, or the drawing is hidden: rest */
  if (calm > 5 || !cv.offsetWidth) {
    last = now;
    return
  }
  const ms = Math.min(900, Math.max(1, now - last)), dt = ms / 16.7;
  last = now;
  const lite = document.body.classList.contains('light'),
    gi = lite ? [12, 13, 15] : [236, 236, 234],
    gb = lite ? [236, 235, 232] : [12, 13, 15],
    e = still ? 1 : 1 - Math.pow(.86, dt);
  for (let i = 0; i < 3; i++) {
    ink[i] += (gi[i] - ink[i]) * e;
    bgc[i] += (gb[i] - bgc[i]) * e
  }
  if (T.go) T.go(now / 1000);
  /* 0 the ink, 1 the blue of the drawings, 2 to 4 the doors of the start page */
  const L = 15, pal = [[], [], [], [], []],
    hue = [ink, lite ? [63, 118, 194] : [100, 150, 221], [111, 159, 224], [208, 117, 88], [158, 184, 127]];
  for (let q = 0; q <= L; q++) {
    const m = q / L * .66;
    for (let h = 0; h < 5; h++) {
      const c = hue[h];
      pal[h].push(`rgb(${c.map((v,i)=>Math.round(v+(bgc[i]-v)*m))})`)
    }
  }
  if (!still) turn += T.spin * ms / 1000;
  if (!drag) {
    yaw += vy * dt;
    pit += vp * dt;
    const f = Math.pow(.955, dt);
    vy *= f;
    vp *= f;
    if (T.flat || T.sway) {
      const r = Math.pow(.97, dt);
      yaw *= r;
      pit *= r
    }
  }
  pit = Math.max(-1.3, Math.min(1.3, pit));
  const look = T.still || still ? 0 : 1,
    ay = T.still || T.fix ? 0 : T.ry + (T.spin ? turn : 0) + yaw + px * .22 * look,
    ax = T.still || T.fix ? 0 : T.rx + pit + py * .16 * look,
    cy1 = Math.cos(ay),
    sy1 = Math.sin(ay),
    cp = Math.cos(ax),
    sp = Math.sin(ax),
    ox = B.x + B.w / 2,
    oy = B.y + B.h / 2,
    FO = 1150,
    Rz = S() * .55,
    fx = T.flat ? Math.max(.2, Math.abs(cy1)) : 1,
    fy = T.flat ? Math.max(.2, Math.abs(cp)) : 1,
    rad = T.fix ? 44 : small ? 54 : 92,
    t = now / 1000,
    kf = Math.pow(.9, dt);
  let most = 0;
  for (let i = 0; i < N; i++) {
    const k = still ? 1 : 1 - Math.pow(1 - speed[i] * (T.go ? 2.2 : 1), dt),
      ty = T.dyn ? T.dyn(i, still ? 0 : t) : T.y[i];
    cx[i] += (T.x[i] - cx[i]) * k;
    cy[i] += (ty - cy[i]) * (T.dyn ? Math.min(1, k * 2.4) : k);
    cz[i] += (T.z[i] - cz[i]) * k;
    cw[i] += (T.w[i] - cw[i]) * k;
    ch[i] += (T.h[i] - ch[i]) * k;
    ca[i] += (T.a[i] - ca[i]) * k;
    kick[i] *= kf;
    most = Math.max(
      most, Math.abs(T.x[i] - cx[i]), Math.abs(ty - cy[i]), Math.abs(T.z[i] - cz[i]), Math.abs(kick[i]),
      Math.abs(T.w[i] - cw[i]), Math.abs(T.a[i] - ca[i]) * 20
    );
    const X = cx[i] * cy1 + cz[i] * sy1,
      Z = cz[i] * cy1 - cx[i] * sy1,
      Y = cy[i] * cp - Z * sp,
      Q = cy[i] * sp + Z * cp + kick[i],
      m = FO / Math.max(180, FO + Q);
    let u = ox + X * m, v = oy + Y * m;
    const dx = u - mx, dy = v - my, d = dx * dx + dy * dy;
    if (d < rad * rad && !still && !drag && !T.still) {
      const q = Math.sqrt(d) || 1, f = (rad - q) / q * .5;
      u += dx * f;
      v += dy * f
    }
    sx[i] = u;
    sy[i] = v;
    ss[i] = m;
    key[i] = Q
  }
  if (!T.flat) ord.sort((a, b) => key[b] - key[a]);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  let fs = '', al = -1;
  for (let j = 0; j < N; j++) {
    const i = ord[j];
    if (ca[i] < .03 || cw[i] < .25) continue;
    const q = T.flat || T.fix ? 0 : Math.max(0, Math.min(L, Math.round((key[i] + Rz) / (2 * Rz) * L))),
      c = pal[T.t[i]][q];
    if (c !== fs) {
      fs = c;
      g.fillStyle = c
    }
    const a = Math.round(ca[i] * 20) / 20;
    if (a !== al) {
      al = a;
      g.globalAlpha = a
    }
    const w = cw[i] * ss[i] * fx, h = ch[i] * ss[i] * fy;
    g.fillRect(sx[i] - w / 2, sy[i] - h / 2, w, h)
  }
  calm = most < .05 && !drag && (still || !T.spin && !T.dyn && !T.go) && Math.abs(vy) + Math.abs(vp) < 1e-5 &&
    Math.abs(gi[0] - ink[0]) < .5 && (!(T.flat || T.sway) || Math.abs(yaw) + Math.abs(pit) < .001) ? calm + 1 : 0;
  g.globalAlpha = 1;
  T.proj = (x, y, z) => {
    const X = x * cy1 + z * sy1,
      Z = z * cy1 - x * sy1,
      Y = y * cp - Z * sp,
      Q = y * sp + Z * cp,
      m = FO / Math.max(180, FO + Q);
    return [ox + X * m, oy + Y * m]
  };
  if (T.labels.length) {
    g.fillStyle = lite ? '#33383c' : '#c5c9cd';
    g.font = `600 ${small && (W < 600 || flat()) ? 13 : 16}px Archivo,Arial`;
    g.textAlign = T.left ? 'left' : 'center';
    for (const l of T.labels) {
      const p = T.proj(l[1], l[2], l[3]);
      g.lineWidth = 7;
      g.lineJoin = 'round';
      g.strokeStyle = `rgb(${bgc.map(Math.round)})`;
      g.strokeText(l[0], p[0], p[1]);
      g.fillText(l[0], p[0], p[1])
    }
  }
}

const near = (x, y, max) => {
  if (!T || !T.cl || !T.proj) return null;
  let b = null, bd = max * max;
  for (const c of T.cl) {
    const p = T.proj(c[0], c[1], c[2]), d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
    if (d < bd) {
      bd = d;
      b = c
    }
  }
  return b
};

/* the drawing, with the keyboard: Enter or the space bar presses it */
let turnOf = 0;
cv.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ' || !ACT[T0]) return;
  e.preventDefault();
  ACT[T0](T.cl ? T.cl[turnOf++ % T.cl.length] : null);
  draw3(T0 === 'cube' ? .9 : .3)
});

cv.addEventListener('pointerdown', e => {
  if (e.clientX > B.x + B.w + 30 && !small) return;
  drag = { x: e.clientX, y: e.clientY, m: 0 };
  cv.setPointerCapture(e.pointerId);
  cv.style.cursor = 'grabbing'
});
addEventListener('pointermove', e => {
  wake();
  px = (e.clientX / W - .5) * 2;
  py = (e.clientY / H - .5) * 2;
  if (e.pointerType !== 'touch') {
    mx = e.clientX;
    my = e.clientY
  }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.m += Math.abs(dx) + Math.abs(dy);
    if (T && !T.still) {
      yaw -= dx * .008;
      pit += dy * .006;
      vy = -dx * .004;
      vp = dy * .003
    }
  } else if (T && T0 === 'months') {
    const c = near(e.clientX, e.clientY, 34);
    hint(c ? c[3] : '')
  } else if (e.target === cv) cv.style.cursor = ACT[T0] ? 'pointer' : 'grab'
});
addEventListener('pointerup', e => {
  wake();
  if (!drag) return;
  const click = drag.m < 7;
  drag = null;
  cv.style.cursor = '';
  if (click && T0 === 'months') {
    const c = near(e.clientX, e.clientY, 60);
    hint(c ? c[3] : '')
  }
  if (click && small && RUN[T0]) openBig(RUN[T0][0], RUN[T0][3]);
  else if (click && ACT[T0]) {
    ACT[T0](near(e.clientX, e.clientY, 70));
    draw3(T0 === 'cube' ? .9 : .3)
  } else if (click && !T.still && !still) {
    for (let i = 0; i < N; i++) kick[i] = -R[i + N] * 420
  }
});
addEventListener('pointercancel', () => drag = null);
document.addEventListener('pointerleave', () => {
  mx = my = -1e4;
  wake()
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#big').open && $('#big').byHand) return $('#big').close();
  if ($('#big').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') {
    e.preventDefault();
    go(nextOf())
  }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    go(prevOf())
  }
  if (e.key === 'Escape') shut()
});
/* a swipe on the text of a phone goes on or back */
{
  let q = null;
  const t = $('#text');
  t.addEventListener(
    'touchstart',
    e => q = e.touches.length > 1 || window.visualViewport && visualViewport.scale > 1.05
      ? null
      : [e.touches[0].clientX, e.touches[0].clientY],
    { passive: true }
  );
  t.addEventListener(
    'touchend',
    e => {
      if (!q) return;
      const x = e.changedTouches[0].clientX - q[0],
        y = e.changedTouches[0].clientY - q[1];
      q = null;
      if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.6) go(x < 0 ? nextOf() : prevOf())
    },
    { passive: true }
  )
}
$('#big button').onclick = () => $('#big').close();

/* where the drawing goes; the start page has its own place for it */
let box = () => {};

function size() {
  W = innerWidth;
  H = innerHeight;
  small = W <= 900 || flat();
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr;
  cv.height = H * dpr;
  const cs = getComputedStyle(document.documentElement),
    pad = Math.max(18, Math.min(68, W * .036)),
    top = parseFloat(cs.getPropertyValue('--top')) + (parseFloat(cs.getPropertyValue('--st')) || 0),
    b = parseFloat(cs.getPropertyValue('--bar')) + (parseFloat(cs.getPropertyValue('--sb')) || 0);
  most = parseFloat(cs.getPropertyValue('--room')) / 100;
  if (!small) {
    $('#hint').removeAttribute('style');
    shut()
  }
  box = () => {
    B = small
      ? { x: 18, y: top, w: W - 36, h: H * .25 }
      : { x: pad, y: top + 6, w: W * .43, h: H - top - b - (W < 1200 ? 62 : 46) }
  };
  box();
  top0 = top;
  if (T) {
    fit();
    draw3(0);
    app()
  }
  fitBig()
}

/* on a touch screen the frame round what has the focus shows only after a key has been pressed */
addEventListener('keydown', () => document.body.classList.add('keys'), true);
addEventListener('pointerdown', () => document.body.classList.remove('keys'), true);
addEventListener('resize', size);
/* an iPhone on its side first gives a width without the strips beside the camera, and corrects it without a word */
const measure = () => { if (Math.abs(document.documentElement.clientWidth - W) > 1 && Math.abs(innerWidth - W) > 1) size() };
if (window.ResizeObserver) new ResizeObserver(measure).observe(document.documentElement);
[300, 1000, 2500].forEach(x => setTimeout(measure, x));
addEventListener('hashchange', show);
Object.assign(MAKE, {
  playpaid: MAKE.phone,
  playrules: MAKE.phone,
  playflat: MAKE.phone,
  playaddon: MAKE.phone,
  playinside: MAKE.phone
});
Object.assign(HINT, {
  playpaid: () => '<b>Press the payments</b> and switch how they are counted.',
  playrules: () => '<b>You are the AI.</b> Pick something to do.',
  playflat: () => '<b>Switch things on</b> and see how much it helps.',
  playaddon: () => '<b>One button.</b> Keep the whole team covered.',
  playinside: () => small ? '<b>Press the picture</b> to look around.' : '<b>Drag to look around.</b> Press the blue square to walk there.'
});
bar();
size();
for (let i = 0; i < N; i++) {
  cx[i] = (R[i] - .5) * W * 1.4;
  cy[i] = (R[i + N] - .5) * H * 1.4;
  cz[i] = (R[i + 2 * N] - .5) * 1400;
  ca[i] = still ? 1 : 0;
  cw[i] = ch[i] = 4
}
/* start once the lettering is here, or after a moment without it; if it comes later, measure again */
const sheet = $('#lettering'),
  linked = sheet.media === 'all'
    ? Promise.resolve()
    : new Promise(r => {
      sheet.addEventListener('load', r);
      sheet.addEventListener('error', r)
    });
const letters = linked.then(() => Promise.all([
  document.fonts.load('900 expanded 100px Archivo', 'OBRIGADOLÁHE2+=4'),
  document.fonts.load('760 40px Archivo', 'a')
])).catch(() => {});
Promise.race([letters, new Promise(r => setTimeout(r, 1500))]).then(() => {
  show();
  requestAnimationFrame(frame)
});
document.fonts.addEventListener('loadingdone', () => {
  fonts++;
  if (T) size()
});
