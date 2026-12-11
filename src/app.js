/*
 * Pay Mex — estado y eventos de la app dentro del teléfono.
 */
(function (root) {
  'use strict';

  const L = root.PayMexLogic;
  const D = root.PayMexData;
  const V = root.PayMexViews;

  const SWIPE_THRESHOLD = 90;
  const PROMO_INTERVAL_MS = 4200;
  const TOAST_MS = 2200;
  const SLOGAN_INTERVAL_MS = 3600;
  const DEFAULT_QTY = 1000;

  const screen = document.getElementById('screen');
  const navEl = document.getElementById('nav');
  const toastEl = document.getElementById('toast');

  let state = Object.freeze({
    tab: 'inicio',
    productId: null,
    returnTab: 'inicio',
    filter: 'Todo',
    cart: [{ id: 'sudadera', qty: 100 }, { id: 'audifonos', qty: 100 }],
    saved: ['luces', 'taza', 'proyector'],
    deckIndex: 0,
    qtyDraft: DEFAULT_QTY,
    credit: { amount: 150000, term: 24 },
    sound: true,
  });

  let viewKey = '';
  let promoTimer = 0;
  let toastTimer = 0;
  let toastIdx = 0;

  /** Actualiza el estado de forma inmutable y vuelve a pintar. */
  function setState(patch) {
    state = Object.freeze({ ...state, ...patch });
    render();
  }

  function currentView(now) {
    if (state.productId) return V.detail(state, now);
    const views = { inicio: V.home, tendencias: V.trends, creditos: V.credits, guardados: V.saved, carrito: V.cart };
    return (views[state.tab] || V.home)(state, now);
  }

  function render() {
    const now = new Date();
    const key = state.productId ? `p:${state.productId}` : `t:${state.tab}`;
    const keepScroll = key === viewKey ? screen.scrollTop : 0;
    screen.innerHTML = currentView(now);
    screen.classList.toggle('is-detail', Boolean(state.productId));
    navEl.hidden = Boolean(state.productId);
    navEl.innerHTML = V.nav(state);
    screen.scrollTop = keepScroll;
    viewKey = key;
    afterRender();
  }

  function afterRender() {
    clearInterval(promoTimer);
    if (!state.productId && state.tab === 'inicio') wirePromos();
    if (!state.productId && state.tab === 'tendencias') wireSwipe();
    if (!state.productId && state.tab === 'creditos') wireCredit();
  }

  /* ---------- acciones ---------- */

  function openProduct(id) {
    const p = V.byId(id);
    if (!p) return;
    const line = V.cartLine(state, id);
    const qty = line ? line.qty : Math.max(p.min, p.bulk ? p.bulk.minQty : p.min * 10);
    setState({ productId: id, returnTab: state.tab, qtyDraft: qty });
  }

  function upsertCart(id, qty) {
    const exists = state.cart.some((l) => l.id === id);
    const cart = exists ? state.cart.map((l) => (l.id === id ? { ...l, qty } : l)) : [...state.cart, { id, qty }];
    setState({ cart });
    bumpCart();
    beep();
    toast(D.TOASTS[toastIdx++ % D.TOASTS.length]);
  }

  function toggleSave(id) {
    const saved = state.saved.includes(id) ? state.saved.filter((x) => x !== id) : [...state.saved, id];
    setState({ saved });
  }

  function step(dir) {
    const p = V.byId(state.productId);
    const limits = V.qtyLimits(p);
    const qty = L.clampQty(state.qtyDraft + dir * limits.step, limits);
    setState({ qtyDraft: qty });
  }

  function deck(choice) {
    const p = D.PRODUCTS[state.deckIndex];
    if (!p) return;
    const saved = choice === 'like' && !state.saved.includes(p.id) ? [...state.saved, p.id] : state.saved;
    if (choice === 'like') toast(`¡Me late! ${p.short} guardado`);
    setState({ saved, deckIndex: state.deckIndex + 1 });
  }

  function checkout() {
    const total = L.cartTotal(state.cart.map((l) => ({ product: V.byId(l.id), qty: l.qty })));
    toast(`¡Pedido confirmado por ${L.formatMXN(total, { decimals: 0 })}! Llega antes del 24, jefe (demo)`);
    setState({ cart: [], tab: 'inicio' });
  }

  const ACTIONS = {
    back: () => setState({ productId: null, tab: state.returnTab }),
    add: () => upsertCart(state.productId, state.qtyDraft),
    sound: () => setState({ sound: !state.sound }),
    restart: () => setState({ deckIndex: 0 }),
    checkout,
    factories: () => toast('Comparando fábricas en China, Bangladesh y Vietnam… ¡la mejor opción te ahorra 14%!'),
  };

  function onClick(e) {
    const t = e.target.closest('button, [data-open]');
    if (!t) return;
    const d = t.dataset;
    if (d.save) return toggleSave(d.save);
    if (d.quick) return upsertCart(d.quick, Math.max(V.byId(d.quick).min, (V.cartLine(state, d.quick) || { qty: 0 }).qty + V.byId(d.quick).min));
    if (d.open) return openProduct(d.open);
    if (d.tab) return setState({ tab: d.tab, productId: null });
    if (d.filter) return setState({ filter: d.filter });
    if (d.step) return step(Number(d.step));
    if (d.deck) return deck(d.deck);
    if (d.remove) return setState({ cart: state.cart.filter((l) => l.id !== d.remove) });
    if (d.term) return setState({ credit: { ...state.credit, term: Number(d.term) } });
    if (d.toast) return toast(d.toast);
    if (d.promo) return onPromo(d.promo);
    if (d.action && ACTIONS[d.action]) return ACTIONS[d.action]();
  }

  function onPromo(raw) {
    let action;
    try {
      action = JSON.parse(raw);
    } catch (err) {
      return;
    }
    if (action.type === 'product') openProduct(action.id);
    if (action.type === 'tab') setState({ tab: action.id, productId: null });
  }

  /* ---------- widgets ---------- */

  function wirePromos() {
    const track = document.getElementById('promos');
    const dots = document.getElementById('dots');
    if (!track || !dots) return;
    const sync = () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    };
    track.addEventListener('scroll', sync, { passive: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    promoTimer = setInterval(() => {
      const n = track.children.length;
      const i = (Math.round(track.scrollLeft / track.clientWidth) + 1) % n;
      track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
    }, PROMO_INTERVAL_MS);
  }

  function wireSwipe() {
    const card = document.getElementById('swipe');
    if (!card) return;
    let startX = 0;
    let dx = 0;
    let dragging = false;
    card.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      card.setPointerCapture(e.pointerId);
      card.classList.add('dragging');
    });
    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      card.style.setProperty('--like', String(Math.max(0, Math.min(1, dx / SWIPE_THRESHOLD))));
      card.style.setProperty('--nope', String(Math.max(0, Math.min(1, -dx / SWIPE_THRESHOLD))));
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('dragging');
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        card.style.transform = `translateX(${Math.sign(dx) * 500}px) rotate(${dx / 8}deg)`;
        const choice = dx > 0 ? 'like' : 'nope';
        setTimeout(() => deck(choice), 180);
      } else {
        card.style.transform = '';
        card.style.setProperty('--like', '0');
        card.style.setProperty('--nope', '0');
      }
      dx = 0;
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
  }

  function wireCredit() {
    const range = document.getElementById('amount');
    const out = document.getElementById('amount-out');
    const pay = document.getElementById('pay-out');
    if (!range || !out || !pay) return;
    range.addEventListener('input', () => {
      const amount = Number(range.value);
      out.textContent = L.formatMXN(amount, { decimals: 0 });
      pay.textContent = L.formatMXN(L.monthlyPayment(amount, state.credit.term, D.CREDIT.rateAnnualPct), { decimals: 0 });
    });
    range.addEventListener('change', () => {
      state = Object.freeze({ ...state, credit: { ...state.credit, amount: Number(range.value) } });
    });
  }

  /* ---------- feedback ---------- */

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), TOAST_MS);
  }

  function bumpCart() {
    document.querySelectorAll('.cart-btn').forEach((b) => {
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    });
  }

  let audioCtx = null;
  function beep() {
    if (!state.sound) return;
    const Ctx = root.AudioContext || root.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = audioCtx || new Ctx();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.06, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.18);
      o.connect(g).connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.2);
    } catch (err) {
      state = Object.freeze({ ...state, sound: false });
    }
  }

  /* ---------- reloj y página ---------- */

  function tickClock() {
    const el = document.getElementById('clock');
    if (el) el.textContent = new Date().toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: false });
  }

  function fitPhone() {
    const phone = document.querySelector('.phone');
    if (!phone || matchMedia('(max-width: 640px)').matches) {
      if (phone) phone.style.removeProperty('--scale');
      return;
    }
    const scale = Math.min(1, (root.innerHeight - 48) / phone.offsetHeight);
    phone.style.setProperty('--scale', String(Math.max(0.6, scale)));
  }

  function rotateSlogans() {
    const el = document.getElementById('slogan');
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    setInterval(() => {
      i = (i + 1) % D.SLOGANS.length;
      el.classList.add('out');
      setTimeout(() => {
        el.textContent = D.SLOGANS[i];
        el.classList.remove('out');
      }, 350);
    }, SLOGAN_INTERVAL_MS);
  }

  function renderPageExtras() {
    const stats = document.getElementById('stats');
    if (stats) {
      stats.innerHTML = D.STATS.map((s) => `<li><b>${V.esc(s.value)}</b><span>${V.esc(s.label)}</span></li>`).join('');
    }
    const pillars = document.getElementById('pillars');
    if (pillars) {
      pillars.innerHTML = D.PILLARS.map((p) => `<article><small>${V.esc(p.name)}</small><h3>${V.esc(p.line)}</h3><p>${V.esc(p.body)}</p></article>`).join('');
    }
  }

  screen.addEventListener('click', onClick);
  navEl.addEventListener('click', onClick);
  root.addEventListener('resize', fitPhone);
  tickClock();
  setInterval(tickClock, 15000);
  renderPageExtras();
  rotateSlogans();
  render();
  fitPhone();
})(typeof globalThis !== 'undefined' ? globalThis : this);
