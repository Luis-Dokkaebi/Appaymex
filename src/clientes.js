/*
 * Pay Mex — "Ver como cliente": diálogo con los tres tipos de cliente, el
 * diagnóstico del importador/exportador, el modelo SURA + Medallion, la
 * calculadora de la tarjeta del UNO y los 33 agentes.
 * Usa PayMexClientes, PayMexHedge, PayMexFX, PayMexLogic, PayMexViews y
 * PayMexOrquestaView (pestaña azul).
 */
(function (root) {
  'use strict';

  const C = root.PayMexClientes;
  const H = root.PayMexHedge;
  const L = root.PayMexLogic;
  const V = root.PayMexViews;
  const OV = root.PayMexOrquestaView;

  const QUINCENAS = 4;
  const PLAZOS = [30, 60, 90];
  const PERCENT = 100;

  const esc = V.esc;
  const mxn = (n) => L.formatMXN(n, { decimals: 0 });
  const list = (items) => `<ul class="cl-list">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

  function intro(p) {
    return `<div class="cl-intro"><h3>${esc(p.who)}</h3><p>${esc(p.line)}</p>
      <h4>Lo que quiere</h4>${list(p.wants)}</div>`;
  }

  /* ---------- Cliente 1: importa toneladas ---------- */

  function diagnosis() {
    const cards = C.PAINS.map((p, i) => `<article><span class="num">${i + 1}</span><h4>${esc(p.title)}</h4><p>${esc(p.body)}</p></article>`);
    return `<section class="cl-block"><p class="cl-eyebrow">1 · Diagnóstico del problema</p>
      <h3>El "pain" del importador/exportador</h3>
      <p class="cl-lead">Cuatro dolores operativos y financieros que hoy las empresas mexicanas absorben como "merma natural".</p>
      <div class="cl-pains">${cards.join('')}</div></section>`;
  }

  function model() {
    const m = C.MODEL;
    return `<section class="cl-block"><p class="cl-eyebrow">2 · El modelo de negocio</p>
      <h3>${esc(m.title)}</h3><p class="cl-lead">${esc(m.lead)}</p>
      <div class="cl-two"><article><h4>Para el cliente</h4><p>${esc(m.client)}</p></article>
      <article><h4>Para Pay Mex</h4><p>${esc(m.payMex)}</p></article></div></section>`;
  }

  function unoForm() {
    const d = C.UNO_DEFAULTS;
    const plazos = PLAZOS.map((n) => `<option value="${n}" ${n === d.days ? 'selected' : ''}>${n} días</option>`).join('');
    return `<form class="cl-form" id="uno-form" novalidate>
      <label>Operación<select name="side"><option value="exporta" selected>Exporto: cobro dólares</option><option value="importa">Importo: pago dólares</option></select></label>
      <label>Monto (USD)<input name="amountUSD" type="number" min="1" step="1000" value="${d.amountUSD}" inputmode="numeric"></label>
      <label>Tipo de cambio hoy (t₀)<input name="spotToday" type="number" min="0.01" step="0.01" value="${d.spotToday}" inputmode="decimal"></label>
      <label>Tipo de cambio al liquidar<input name="spotSettle" type="number" min="0.01" step="0.01" value="${d.spotSettle}" inputmode="decimal"></label>
      <label>Prima del seguro (%)<input name="premiumPct" type="number" min="0" max="99" step="0.1" value="${d.premiumPct * PERCENT}" inputmode="decimal"></label>
      <label>Plazo<select name="days">${plazos}</select></label>
    </form>`;
  }

  function unoResult(input, days) {
    const r = H.fxInsurance(input);
    const exporta = input.side === 'exporta';
    const verbSpot = exporta ? 'Tus dólares valen en el mercado' : 'Tus dólares te cuestan en el mercado';
    const lossLabel = exporta ? 'Pérdida cambiaria sin seguro' : 'Sobrecosto cambiario sin seguro';
    const position = exporta ? 'short' : 'long';
    const netLabel = exporta ? 'Recibes con Pay Mex' : 'Pagas con Pay Mex';
    const hedgeNote = r.hedgePnlMXN >= 0
      ? `La posición ${position} del fondo ganó ${mxn(r.hedgePnlMXN)} y con eso se pagó tu indemnización.`
      : `El tipo de cambio se movió a tu favor: no hay indemnización y la posición ${position} del fondo perdió ${mxn(-r.hedgePnlMXN)}. Pa' eso existen la reserva (agentes 16–17), el reaseguro (19) y el stop-loss (27).`;
    return `<div class="cl-uno-out">
      <p><span>Valor pactado hoy (t₀)</span><b>${mxn(r.expectedMXN)}</b></p>
      <p><span>Prima del seguro</span><b>${mxn(r.premiumMXN)}</b></p>
      <p><span>${verbSpot} a los ${days} días</span><b>${mxn(r.spotMXN)}</b></p>
      <p class="bad"><span>${lossLabel}</span><b>${mxn(r.marketLossMXN)}</b></p>
      <p><span>Indemnización automática (agente 20)</span><b>${mxn(r.payoutMXN)}</b></p>
      <p class="hl"><span>${netLabel}</span><b>${mxn(r.clientNetMXN)}</b></p>
      <p class="pm"><span>Resultado de Pay Mex (prima + cobertura − indemnización)</span><b>${mxn(r.payMexResultMXN)}</b></p>
      <small>${esc(hedgeNote)}</small>
    </div>`;
  }

  function uno() {
    return `<section class="cl-block"><p class="cl-eyebrow">4 · Ejemplo matemático</p>
      <h3>La tarjeta del UNO</h3>
      <p class="cl-lead">Exportador que vende $1,000,000 USD a cobrar en 60 días. Hoy el dólar está en $19.60: espera $19,600,000 MXN y contrata el seguro FX con prima de 1.5% ($294,000 MXN). Los agentes detectan con Cadenas de Markov un 78% de probabilidad de que el USD/MXN caiga hacia $17.00, y el agente 22 abre un short de futuros USD/MXN por $1,000,000 USD a 60 días. Cambia los números:</p>
      <div class="cl-uno">${unoForm()}<div id="uno-out" aria-live="polite"></div></div></section>`;
  }

  function agents() {
    const asr = C.ASR.map((a) => `<article><h4>${esc(a.name)}</h4><p>${esc(a.body)}</p></article>`).join('');
    const clusters = C.CLUSTERS.map((c, i) => `<details class="cl-cluster" ${i === 0 ? 'open' : ''}>
      <summary>${esc(c.name)} <small>Agentes ${c.agents[0].n}–${c.agents[c.agents.length - 1].n}</small></summary>
      <ol>${c.agents.map((a) => `<li value="${a.n}"><b>Agente ${a.n} · ${esc(a.name)}</b><span>${esc(a.body)}</span></li>`).join('')}</ol>
    </details>`).join('');
    return `<section class="cl-block"><p class="cl-eyebrow">3 · Arquitectura</p>
      <h3>33 agentes orquestadores: autoevolutivos, semánticos y recursivos</h3>
      <p class="cl-lead">Operan sin intervención humana en cada microdecisión, bajo reglas estrictas de gobernanza matemática. Cada uno sigue el ciclo ASR:</p>
      <div class="cl-asr">${asr}</div>
      <div class="cl-clusters">${clusters}</div></section>`;
  }

  /* ---------- Clientes 2 y 3 ---------- */

  function painsAndSolution(p) {
    return `<div class="cl-two"><article><h4>Su dolor</h4>${list(p.pains)}</article>
      <article><h4>Lo que hace Pay Mex</h4>${list(p.solution)}</article></div>`;
  }

  function shopifyExample(p) {
    const prod = V.byId(p.example.productId);
    const q = V.importQuote(prod, p.example.qty);
    const revenue = prod.sale * p.example.qty;
    const profit = revenue - q.totalMXN;
    return `<section class="cl-block"><p class="cl-eyebrow">Ejemplo de preventa</p>
      <h3>${p.example.qty.toLocaleString('es-MX')} × ${esc(prod.short)}</h3>
      <div class="cl-uno-out">
        <p><span>Tipo de cambio</span><b>1 ${q.currency} = ${L.formatMXN(q.rate)} MXN</b></p>
        <p><span>Mercancía</span><b>${mxn(q.merchandiseMXN)}</b></p>
        <p><span>Seguro cambiario</span><b>${mxn(q.insuranceMXN)}</b></p>
        <p><span>Costo total fijo</span><b>${mxn(q.totalMXN)}</b></p>
        <p><span>Venta en Shopify a ${mxn(prod.sale)} c/u</span><b>${mxn(revenue)}</b></p>
        <p class="hl"><span>Utilidad, pase lo que pase con el yuan</span><b>${mxn(profit)} · ${L.netMarginPct(q.totalMXN, revenue)}%</b></p>
      </div></section>`;
  }

  function giftsExample(p) {
    const items = p.basket.map((b) => ({ product: V.byId(b.productId), qty: b.qty }));
    const total = items.reduce((s, i) => s + i.product.sale * i.qty, 0);
    const rows = items.map((i) => `<p><span>${i.qty} × ${esc(i.product.short)}</span><b>${mxn(i.product.sale * i.qty)}</b></p>`).join('');
    return `<section class="cl-block"><p class="cl-eyebrow">Ejemplo de compra</p>
      <h3>Los regalos de la familia</h3>
      <div class="cl-uno-out">${rows}
        <p><span>Seguro de tipo de cambio y entrega</span><b>Incluido</b></p>
        <p class="hl"><span>Total congelado en pesos</span><b>${mxn(total)}</b></p>
        <p><span>O en ${QUINCENAS} quincenas sin intereses (demo)</span><b>${mxn(total / QUINCENAS)}</b></p>
      </div></section>`;
  }

  /* ---------- Diálogo ---------- */

  const PANELS = {
    toneladas: (p) => `${intro(p)}${diagnosis()}${model()}${agents()}${uno()}`,
    shopify: (p) => `${intro(p)}${painsAndSolution(p)}${shopifyExample(p)}`,
    regalos: (p) => `${intro(p)}${painsAndSolution(p)}${giftsExample(p)}`,
  };

  function tabs(active) {
    const profileTabs = C.PROFILES.map((p) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="cl-panel" aria-selected="${p.id === active}" data-cliente="${p.id}">${esc(p.tab)}</button>`);
    const blueTab = `<button type="button" role="tab" class="cl-tab-blue" id="tab-${OV.ID}" aria-controls="cl-panel" aria-selected="${OV.ID === active}" data-cliente="${OV.ID}">${esc(OV.TAB)}</button>`;
    return [...profileTabs, blueTab].join('');
  }

  function readUno(form) {
    const f = new FormData(form);
    return {
      input: {
        side: String(f.get('side')),
        amountUSD: Number(f.get('amountUSD')),
        spotToday: Number(f.get('spotToday')),
        spotSettle: Number(f.get('spotSettle')),
        premiumPct: Number(f.get('premiumPct')) / PERCENT,
      },
      days: Number(f.get('days')),
    };
  }

  function renderUno() {
    const form = document.getElementById('uno-form');
    const out = document.getElementById('uno-out');
    if (!form || !out) return;
    const { input, days } = readUno(form);
    try {
      out.innerHTML = unoResult(input, days);
    } catch (err) {
      out.innerHTML = `<p class="cl-error">${esc(err instanceof RangeError ? err.message : 'No pudimos calcular, revisa los datos.')}</p>`;
    }
  }

  function show(dialog, id) {
    const panel = dialog.querySelector('#cl-panel');
    panel.scrollTop = 0;
    if (id === OV.ID) {
      dialog.querySelector('[role="tablist"]').innerHTML = tabs(OV.ID);
      panel.setAttribute('aria-labelledby', `tab-${OV.ID}`);
      panel.innerHTML = OV.render();
      OV.wire(panel);
      return;
    }
    const profile = C.PROFILES.find((p) => p.id === id) || C.PROFILES[0];
    dialog.querySelector('[role="tablist"]').innerHTML = tabs(profile.id);
    panel.setAttribute('aria-labelledby', `tab-${profile.id}`);
    panel.innerHTML = PANELS[profile.id](profile);
    const form = panel.querySelector('#uno-form');
    if (form) {
      form.addEventListener('input', renderUno);
      form.addEventListener('submit', (e) => e.preventDefault());
      renderUno();
    }
  }

  const dialog = document.getElementById('clientes');
  const openBtn = document.getElementById('ver-cliente');
  const orquestarBtn = document.getElementById('orquestar-agentes');
  if (!dialog || !openBtn) return;

  const open = (id) => {
    show(dialog, id);
    dialog.showModal();
  };
  openBtn.addEventListener('click', () => open(C.PROFILES[0].id));
  if (orquestarBtn) orquestarBtn.addEventListener('click', () => open(OV.ID));
  dialog.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-cliente]');
    if (tab) show(dialog, tab.dataset.cliente);
    if (e.target.closest('[data-close]') || e.target === dialog) dialog.close();
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
