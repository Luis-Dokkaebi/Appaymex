/*
 * Pay Mex — vistas. Funciones puras: reciben estado, regresan HTML.
 */
(function (root) {
  'use strict';

  const L = root.PayMexLogic;
  const D = root.PayMexData;
  const { art } = root.PayMexArt;
  const { icon } = root.PayMexIcons;

  const MAX_QTY = 20000;
  const REYES = new Date(2027, 0, 6);

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const money = (n, decimals) => L.formatMXN(n, { decimals: decimals === undefined ? 2 : decimals });
  const byId = (id) => D.PRODUCTS.find((p) => p.id === id);
  const saleDate = () => new Date(`${D.TARGET_SALE_DATE}T00:00:00`);
  const daysToSale = (now) => L.daysUntil(saleDate(), now);
  const qtyLimits = (p) => ({ min: p.min, max: MAX_QTY, step: p.min >= 100 ? 100 : 10 });
  const cartLine = (state, id) => state.cart.find((l) => l.id === id);
  const cartLines = (state) => state.cart.map((l) => ({ product: byId(l.id), qty: l.qty }));
  const isSaved = (state, id) => state.saved.includes(id);
  const SHIELD_SCENARIOS = 2000;
  const SHIELD_LOADING = 0.25;
  const seedOf = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  /** Costo fijo con blindaje para un producto (Monte Carlo, semilla fija por producto). */
  function shieldFor(p, unit) {
    const R = root.PayMexRisk;
    const { costs } = R.simulateLandedCost({ baseCost: unit, n: SHIELD_SCENARIOS, seed: seedOf(p.id) });
    const s = R.summarize(costs, unit);
    return { fixed: R.hedgedUnitCost(unit, s, SHIELD_LOADING), share: s.shareAbove, p95: s.p95 };
  }

  /** Cotización con tipo de cambio y seguro para una línea (producto + piezas). */
  function importQuote(p, qty) {
    const unit = L.unitPrice(p, qty);
    const sh = shieldFor(p, unit);
    return root.PayMexFX.quoteImport({ unitMXN: unit, insuranceMXN: sh.fixed - unit, qty, origin: p.origin });
  }

  /** Totales del carrito: mercancía, seguro y total a pagar en pesos. */
  function cartQuote(state) {
    const quotes = cartLines(state).map((l) => importQuote(l.product, l.qty));
    const merchandise = quotes.reduce((s, q) => s + q.merchandiseMXN, 0);
    const insurance = quotes.reduce((s, q) => s + q.insuranceMXN, 0);
    return { merchandise, insurance, total: merchandise + insurance };
  }

  const foreign = (amount, symbol) =>
    `${symbol}${amount.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  function header(state) {
    const count = state.cart.length;
    return `<header class="app-head">
      <div class="brand">
        <span class="logo" aria-hidden="true">${logoMark()}</span>
        <div><b>Pay Mex</b><small>${icon('pin', { size: 13 })} Ciudad de México</small></div>
      </div>
      <div class="head-actions">
        <button class="icon-btn ghost" data-action="sound" aria-label="${state.sound ? 'Silenciar' : 'Activar sonido'}">${icon(state.sound ? 'sound' : 'mute', { size: 18 })}</button>
        <button class="cart-btn" data-tab="carrito" aria-label="Carrito, ${count} productos">${icon('bag')}${count ? `<i class="badge">${count}</i>` : ''}</button>
      </div>
    </header>`;
  }

  function logoMark() {
    return '<img src="assets/paymex-btc-icon.svg" alt="" width="20" height="26" class="logo-img">';
  }

  function promo(p, now) {
    const kicker = p.kicker.replace('{dias}', String(daysToSale(now)));
    return `<button class="promo" data-promo='${esc(JSON.stringify(p.action))}'>
      <span class="kicker">${esc(kicker)}</span>
      <strong>${esc(p.title)}</strong>
      <span class="sub">${esc(p.sub)}</span>
      <span class="promo-art">${art(p.art)}</span>
    </button>`;
  }

  function productCard(state, p) {
    const bulk = p.bulk ? `<span class="tag-red">−${p.bulk.pct}% desde ${p.bulk.minQty.toLocaleString('es-MX')}</span>` : '';
    return `<article class="card tone-${p.tone}">
      <button class="card-media" data-open="${p.id}" aria-label="Ver ${esc(p.name)}">
        <span class="trend">▲ ${p.trend}%</span>
        ${art(p.art)}
      </button>
      <button class="heart ${isSaved(state, p.id) ? 'on' : ''}" data-save="${p.id}" aria-label="Guardar ${esc(p.short)}">${icon('heart', { size: 16, fill: isSaved(state, p.id) })}</button>
      <div class="card-body">
        <h3 data-open="${p.id}">${esc(p.short)}</h3>
        <p class="price"><b>${money(p.price)}</b>/pza</p>
        <p class="muted">Mín. ${p.min} · venta ${money(p.sale, 0)}</p>
        <div class="card-foot">${bulk}<button class="add-mini" data-quick="${p.id}" aria-label="Agregar ${esc(p.short)}">${icon('plus', { size: 16 })}</button></div>
      </div>
    </article>`;
  }

  function home(state, now) {
    const date = now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
    const list = D.PRODUCTS.filter((p) => p.tags.includes(state.filter));
    return `${header(state)}
      <p class="date">${esc(date.charAt(0).toUpperCase() + date.slice(1))}</p>
      <h1 class="title">Lo que se va a vender en <em>Ciudad de México</em></h1>
      <div class="promos" id="promos">${D.PROMOS.map((p) => promo(p, now)).join('')}</div>
      <div class="dots" id="dots">${D.PROMOS.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
      <div class="chips" role="tablist">${D.CATEGORIES.map((c) => `<button class="chip ${c === state.filter ? 'on' : ''}" data-filter="${c}">${c}</button>`).join('')}</div>
      <div class="grid">${list.map((p) => productCard(state, p)).join('')}</div>
      <p class="fine">Precios ilustrativos por pieza, puestos en México. ¡Échale ganas!</p>`;
  }

  function chart() {
    const pts = '0,120 30,96 70,95 110,94 150,96 182,52 222,76 262,78 302,78 332,80 360,118';
    return `<svg class="chart" viewBox="0 0 360 150" role="img" aria-label="Costo estimado por semana">
      <rect x="182" y="10" width="150" height="130" fill="#fde6ec"/>
      <text x="190" y="24" class="chart-tag">Año Nuevo Chino</text>
      <path d="M0,104 30,80 70,79 110,78 150,80 182,36 222,58 262,62 302,62 332,60 360,98 360,140 332,104 302,98 262,96 222,94 182,68 150,112 110,110 70,110 30,112 0,136Z" fill="#1f8a6a" opacity=".14"/>
      <polyline points="${pts}" fill="none" stroke="#1f8a6a" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="0" cy="120" r="6" fill="#1f8a6a"/><circle cx="182" cy="52" r="6" fill="#c2185b" stroke="#fff" stroke-width="2"/>
      <text x="4" y="148" class="chart-ax">11 dic</text><text x="170" y="148" class="chart-ax">26 ene</text><text x="322" y="148" class="chart-ax">9 mar</text>
    </svg>`;
  }

  function detail(state, now) {
    const p = byId(state.productId);
    const qty = state.qtyDraft;
    const unit = L.unitPrice(p, qty);
    const margin = L.netMarginPct(unit, p.sale);
    const inCart = cartLine(state, p.id);
    const saved = p.bulk && qty >= p.bulk.minQty ? (p.price - unit) * qty : 0;
    const similar = D.PRODUCTS.filter((x) => x.id !== p.id);
    return `<div class="detail">
      <div class="hero tone-${p.tone}">${art(p.art, 'art hero-art')}</div>
      <div class="float-bar">
        <button class="icon-btn" data-action="back" aria-label="Regresar">${icon('back')}</button>
        <button class="icon-btn ${isSaved(state, p.id) ? 'on' : ''}" data-save="${p.id}" aria-label="Guardar">${icon('heart', { fill: isSaved(state, p.id) })}</button>
      </div>
      <section class="sheet">
        <p class="eyebrow">${esc(p.category.toUpperCase())} <span class="up">▲ ${p.trend}% · ${p.weeks} SEM</span></p>
        <h2>${esc(p.name)}</h2>
        <p class="muted">${esc(p.blurb)}</p>
        <p class="big-price">${money(unit)} <small>/pza puesta en México</small></p>
        <p class="muted">Precio de venta sugerido ${money(p.sale, 0)} · <b class="up">margen ${margin}%</b></p>
        ${p.bulk ? `<div class="bulk ${saved ? 'ok' : ''}"><b>−${p.bulk.pct}% en ${esc(p.category.toLowerCase())} desde ${p.bulk.minQty.toLocaleString('es-MX')} piezas</b><span>${saved ? `Aplicado: ahorras ${money(saved, 0)}` : 'Súbele a 1,000 y ahorras'}</span></div>` : ''}
        ${fxCard(p, qty)}
        ${shieldCard(p, unit)}
        <h4>Tendencia en redes</h4>
        <p class="muted">Pico estimado: <b>${esc(p.peak)}</b>. Más fuerte en ${esc(p.states)}.</p>
        <ul class="tags">${p.hashtags.map((h) => `<li><span>${esc(h)}</span><i class="soc tt">TikTok</i><i class="soc ig">IG</i><i class="soc fb">FB</i></li>`).join('')}</ul>
        <h4>¿Cuándo conviene comprar?</h4>
        ${chart()}
        <p class="muted">Mejor semana pa' cerrar: <b>esta</b> (${money(unit)}/pza). Año Nuevo Chino 2027 (6 de febrero): el costo sube hasta 8% en la peor semana. Faltan <b>${daysToSale(now)} días</b> pa'l 24.</p>
        <button class="dark-card" data-action="factories">
          <span class="orb"></span>
          <span><b>Buscar fábricas en China, Bangladesh y Vietnam</b><small>Pay Mex Import compara costo puesto, aranceles y riesgo</small></span>
          ${icon('chevron', { size: 18 })}
        </button>
        <h4>Especificaciones</h4>
        <ul class="specs">${p.specs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <p class="muted">Pedido mínimo ${p.min} pzs · origen ${esc(p.origin)} · aéreo exprés 7–12 días, llega antes del 24.</p>
        <h4>Similares en tendencia</h4>
        <div class="similar">${similar.map((s) => `<button class="sim tone-${s.tone}" data-open="${s.id}">${art(s.art)}<b>${esc(s.short)}</b><small>${money(s.price)} · <span class="up">▲${s.trend}%</span></small><em>${esc(s.hashtags[0])}</em></button>`).join('')}</div>
        ${inCart ? `<p class="in-cart">${esc(p.short)} · ${inCart.qty.toLocaleString('es-MX')} pzs en el carrito</p>` : ''}
      </section>
      <div class="buy-bar">
        <div class="stepper"><button data-step="-1" aria-label="Menos">${icon('minus', { size: 18 })}</button><output id="qty">${qty.toLocaleString('es-MX')}</output><button data-step="1" aria-label="Más">${icon('plus', { size: 18 })}</button></div>
        <button class="cta" data-action="add"><span>${inCart ? 'Actualizar' : 'Agregar'}</span><b>${money(importQuote(p, qty).totalMXN, 0)}</b></button>
      </div>
    </div>`;
  }

  function fxCard(p, qty) {
    const q = importQuote(p, qty);
    const pct = (q.insurancePct * 100).toLocaleString('es-MX', { maximumFractionDigits: 1 });
    return `<section class="fx-card" aria-label="Tipo de cambio y seguro">
      <p class="fx-title">Calculamos el tipo de cambio de México a ${esc(p.origin)} y te cobramos un seguro</p>
      <p><span>Tipo de cambio</span><b>1 ${q.currency} = ${money(q.rate)} MXN</b></p>
      <p><span>Precio fábrica</span><b>${foreign(q.unitForeign, q.symbol)}/pza</b></p>
      <p><span>Mercancía · ${qty.toLocaleString('es-MX')} pzs</span><b>${money(q.merchandiseMXN, 0)}</b></p>
      <p><span>Seguro cambiario y geopolítico (${pct}%)</span><b>${money(q.insuranceMXN, 0)}</b></p>
      <p class="fx-total"><span>Total con seguro</span><b>${money(q.totalMXN, 0)}</b></p>
      <small>Pagas en pesos; nosotros le compramos ${esc(q.currencyName)}es a la fábrica. Tipo de cambio ilustrativo.</small>
    </section>`;
  }

  function shieldCard(p, unit) {
    const sh = shieldFor(p, unit);
    return `<div class="shield-card">
      <span class="shield-ico" aria-hidden="true">${logoMark()}</span>
      <div><b>Con blindaje: ${money(sh.fixed)}/pza fijo</b><small class="prima">Incluye prima de ${money(sh.fixed - unit)}/pza</small>
      <small>En ${Math.round(sh.share * 100)}% de ${SHIELD_SCENARIOS.toLocaleString('es-MX')} escenarios tu costo habría subido (peor 5%: ${money(sh.p95)}). Si sube el yuan o cambian aranceles, lo absorbemos nosotros.</small></div>
    </div>`;
  }

  function trends(state, now) {
    const deck = D.PRODUCTS;
    const i = state.deckIndex;
    const top = deck[i];
    const next = deck[i + 1];
    const counters = `<div class="counters">
      <div><b>${daysToSale(now)}</b><small>días pa'l 24</small></div>
      <div><b>${L.daysUntil(REYES, now)}</b><small>días pa' Reyes</small></div>
      <div><b>10–22 dic</b><small>pico de pedidos</small></div>
    </div>`;
    if (!top) {
      return `${header(state)}${counters}<div class="empty"><b>¡Ya viste todo, jefe!</b><p>Échale un ojo a tus guardados o vuelve a empezar.</p><button class="cta slim" data-action="restart"><span>Ver otra vez</span></button></div>`;
    }
    const card = (p, cls) => `<article class="swipe ${cls} tone-${p.tone}" ${cls === 'top' ? 'id="swipe"' : ''}>
      ${art(p.art, 'art swipe-art')}
      <div class="swipe-info"><p><span class="pill">${esc(p.category)}</span><span class="up">▲ ${p.trend}%</span></p>
      <h3>${esc(p.name)}</h3><small>Pico ${esc(p.peak)} · ${money(p.price)}/pza · venta ${money(p.sale, 0)}</small><small>${esc(p.states)}</small></div>
      <span class="stamp like">¡CHIDO!</span><span class="stamp nope">NEL</span>
    </article>`;
    return `${header(state)}${counters}
      <div class="deck">${next ? card(next, 'under') : ''}${card(top, 'top')}</div>
      <div class="deck-actions">
        <button class="round" data-deck="nope" aria-label="Nel, siguiente">${icon('x')}</button>
        <button class="round sm" data-open="${top.id}" aria-label="Ver detalle">${icon('info', { size: 18 })}</button>
        <button class="round like" data-deck="like" aria-label="Me late, guardar">${icon('heart', { fill: true })}</button>
      </div>
      <p class="center muted">${i + 1} de ${deck.length} · desliza: derecha "me late", izquierda "nel"</p>`;
  }

  function credits(state) {
    const c = state.credit;
    const pay = L.monthlyPayment(c.amount, c.term, D.CREDIT.rateAnnualPct);
    return `${header(state)}
      <h1 class="title">Haz lana con <em>Pay Mex</em></h1>
      <div class="bank-card">
        <small>Pay Mex Bank · Cuenta Chamba</small>
        <b>${money(48250)}</b>
        <span class="up-light">+${money(312.4)} de rendimiento este mes</span>
        <div class="bank-foot"><span>•••• 2412</span><span>Débito digital</span></div>
      </div>
      <div class="quick">
        <button data-toast="Muestra tu QR y cobra al instante, sin terminal">${icon('qr')}<span>Cobrar QR</span></button>
        <button data-toast="Transferencia enviada en friega (demo)">${icon('send')}<span>Transferir</span></button>
        <button data-toast="Tu Shopify ya cobra con Pay Mex (demo)">${icon('store')}<span>Shopify</span></button>
      </div>
      <section class="panel credit">
        <p class="eyebrow">PAY MEX CREDIT · MATERIALES</p>
        <h3>Construye tu casa y la de tus hijos y sus hijos</h3>
        <p class="muted">Pa'l colado, el segundo piso o el local. Te pagamos directo en la tlapalería o la casa de materiales.</p>
        <label class="range-label" for="amount">Monto <output id="amount-out">${money(c.amount, 0)}</output></label>
        <input id="amount" type="range" min="${D.CREDIT.min}" max="${D.CREDIT.max}" step="${D.CREDIT.step}" value="${c.amount}">
        <div class="terms">${D.CREDIT.terms.map((t) => `<button class="chip ${t === c.term ? 'on' : ''}" data-term="${t}">${t} meses</button>`).join('')}</div>
        <div class="pay-row"><span>Pagarías</span><b id="pay-out">${money(pay, 0)}</b><span>al mes</span></div>
        <button class="cta wide" data-toast="¡Órale! Tu solicitud va en camino. Te avisamos en 24 h (demo)"><span>Pedir mi crédito de materiales</span></button>
        <p class="fine">Tasa ilustrativa ${D.CREDIT.rateAnnualPct}% anual. Sujeto a aprobación. Demo sin valor contractual.</p>
      </section>
      <section class="panel dream">
        <p class="eyebrow">EL NEGOCIO DE TUS SUEÑOS</p>
        <h3>Crea el negocio de tus sueños con Pay Mex</h3>
        <p class="muted">Cuenta, crédito e importación en una sola app. Del changarro al imperio, carnal.</p>
      </section>
      <section class="panel shop">
        <span class="promo-art inline">${art('store')}</span>
        <div><p class="eyebrow">PAY MEX × SHOPIFY</p><h3>Crea un imperio nacional en Shopify</h3>
        <p class="muted">Sube tu catálogo, cobra con Pay Mex Bank y financia inventario con Pay Mex Credit.</p>
        <button class="cta slim" data-toast="¡Listo, carnal! Tienda conectada (demo)"><span>Conectar mi tienda</span></button></div>
      </section>`;
  }

  function saved(state) {
    const list = state.saved.map(byId).filter(Boolean);
    const rows = list.map((p) => `<li class="row"><button class="thumb tone-${p.tone}" data-open="${p.id}">${art(p.art)}</button>
      <div><b>${esc(p.short)}</b><small>${money(p.price)}/pza · <span class="up">margen ${L.netMarginPct(p.price, p.sale)}%</span></small></div>
      <button class="icon-btn on" data-save="${p.id}" aria-label="Quitar">${icon('heart', { size: 18, fill: true })}</button></li>`);
    return `${header(state)}<h1 class="title">Tus <em>guardados</em></h1>
      ${list.length ? `<ul class="rows">${rows.join('')}</ul>` : '<div class="empty"><b>Todavía no guardas nada</b><p>Dale ♥ en Tendencias, ándale.</p><button class="cta slim" data-tab="tendencias"><span>Ir a Tendencias</span></button></div>'}`;
  }

  function cart(state, now) {
    const lines = cartLines(state);
    if (!lines.length) {
      return `${header(state)}<h1 class="title">Tu <em>carrito</em></h1><div class="empty"><b>Tu carrito está vacío</b><p>¿Qué vas a vender el 24? Échale un ojo a lo que se está moviendo.</p><button class="cta slim" data-tab="inicio"><span>Ver productos</span></button></div>`;
    }
    const q = cartQuote(state);
    const total = q.total;
    const revenue = lines.reduce((s, l) => s + l.product.sale * l.qty, 0);
    const profit = revenue - total;
    const rows = lines.map(({ product: p, qty }) => `<li class="row">
      <button class="thumb tone-${p.tone}" data-open="${p.id}">${art(p.art)}</button>
      <div><b>${esc(p.short)}</b><small>${qty.toLocaleString('es-MX')} pzs · ${money(L.unitPrice(p, qty))}/pza</small><small class="strong">${money(L.lineTotal(p, qty), 0)}</small></div>
      <button class="icon-btn" data-remove="${p.id}" aria-label="Quitar ${esc(p.short)}">${icon('trash', { size: 18 })}</button></li>`);
    return `${header(state)}<h1 class="title">Tu <em>carrito</em></h1>
      <ul class="rows">${rows.join('')}</ul>
      <section class="panel summary">
        <p class="fx-title">Calculamos el tipo de cambio de México a China y te cobramos un seguro</p>
        <p><span>Tipo de cambio</span><b>1 CNY = ${money(root.PayMexFX.RATES.CNY)} · 1 USD = ${money(root.PayMexFX.RATES.USD)}</b></p>
        <p><span>Mercancía</span><b>${money(q.merchandise, 0)}</b></p>
        <p><span>Seguro cambiario y geopolítico</span><b>${money(q.insurance, 0)}</b></p>
        <p><span>Inversión total con seguro</span><b>${money(total, 0)}</b></p>
        <p><span>Venta proyectada el 24 dic</span><b>${money(revenue, 0)}</b></p>
        <p class="profit"><span>Utilidad neta estimada</span><b>${money(profit, 0)} · ${L.netMarginPct(total, revenue)}%</b></p>
        <p class="fine">Faltan ${daysToSale(now)} días pa'l 24. Aéreo exprés incluido.</p>
        <button class="cta wide" data-action="checkout"><span>Pagar con Pay Mex Bank</span><b>${money(total, 0)}</b></button>
        <button class="ghost-btn" data-toast="Financiado a 6 meses con Pay Mex Credit (demo)">o finánciala con Pay Mex Credit</button>
      </section>`;
  }

  function nav(state) {
    const items = [
      ['inicio', 'home', 'Inicio', 0],
      ['tendencias', 'flame', 'Tendencias', 0],
      ['creditos', 'card', 'Créditos', 0],
      ['guardados', 'heart', 'Guardados', state.saved.length],
      ['carrito', 'bag', 'Carrito', state.cart.length],
    ];
    return items.map(([id, ic, label, n]) => `<button class="${state.tab === id ? 'on' : ''}" data-tab="${id}" ${state.tab === id ? 'aria-current="page"' : ''}>
      <span class="nav-ico">${icon(ic, { fill: state.tab === id })}${n ? `<i class="badge">${n}</i>` : ''}</span>${label}</button>`).join('');
  }

  root.PayMexViews = Object.freeze({
    home, detail, trends, credits, saved, cart, nav, byId, qtyLimits, cartLine, cartQuote, importQuote, esc,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
