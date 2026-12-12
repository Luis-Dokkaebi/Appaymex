/*
 * Pay Mex — pestaña azul "Orquestar agentes": formulario, corrida de la
 * orquestación (cono de Monte Carlo, métricas de cola, prima, freno y
 * consenso) y el contenido de la arquitectura.
 * Usa PayMexOrquesta, PayMexOrquestaData, PayMexFX, PayMexLogic y PayMexViews.
 */
(function (root) {
  'use strict';

  const O = root.PayMexOrquesta;
  const D = root.PayMexOrquestaData;
  const FX = root.PayMexFX;
  const L = root.PayMexLogic;
  const esc = root.PayMexViews.esc;

  const ID = 'orquestar';
  const PERCENT = 100;
  const PLAZOS = [30, 60, 90];
  const LOG_STEP_MS = 320;
  const CHART = { w: 640, h: 240, pad: 34 };

  const mxn = (n) => L.formatMXN(n, { decimals: 0 });
  const rate = (n) => n.toLocaleString('es-MX', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const pct = (x, digits) => `${(x * PERCENT).toLocaleString('es-MX', { maximumFractionDigits: digits === undefined ? 1 : digits })}%`;
  const dateText = (d) => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const startDate = () => new Date(D.START.year, D.START.month, D.START.day);

  let logTimers = [];

  /* ---------- formulario ---------- */

  function form() {
    const d = D.DEFAULTS;
    const pair = D.PAIRS[d.currency];
    const options = Object.entries(D.PAIRS).map(([code, p]) => `<option value="${code}" ${code === d.currency ? 'selected' : ''}>${esc(p.label)}</option>`).join('');
    const plazos = PLAZOS.map((n) => `<option value="${n}" ${n === d.days ? 'selected' : ''}>${n} días</option>`).join('');
    return `<form class="cl-form or-form" id="or-form" novalidate>
      <label>Divisa del pago<select name="currency">${options}</select></label>
      <label>Monto a pagar<input name="amount" type="number" min="1" step="1000" value="${pair.amount}" inputmode="numeric"></label>
      <label>Tipo de cambio 11 dic 2026 (MXN)<input name="spot" type="number" min="0.0001" step="0.01" value="${FX.RATES[d.currency]}" inputmode="decimal"></label>
      <label>Plazo<select name="days">${plazos}</select></label>
      <label>Volatilidad anual (%)<input name="vol" type="number" min="0" max="200" step="0.5" value="${pair.vol}" inputmode="decimal"></label>
      <label>Diferencial de tasas (%)<input name="carry" type="number" min="-20" max="40" step="0.25" value="${d.carry}" inputmode="decimal"></label>
      <label>Deducible (%)<input name="deductible" type="number" min="0" max="50" step="0.5" value="${d.deductible}" inputmode="decimal"></label>
      <button class="or-run" type="submit">Orquestar agentes</button>
    </form>`;
  }

  function readForm(formEl) {
    const f = new FormData(formEl);
    const num = (k) => Number(f.get(k));
    return {
      currency: String(f.get('currency')),
      amount: num('amount'),
      spot: num('spot'),
      days: num('days'),
      vol: num('vol') / PERCENT,
      carry: num('carry') / PERCENT,
      deductible: num('deductible') / PERCENT,
    };
  }

  /* ---------- cálculo ---------- */

  function orchestrate(input) {
    const d = D.DEFAULTS;
    if (!(input.amount > 0)) throw new RangeError('El monto debe ser mayor a 0');
    if (!(input.deductible >= 0)) throw new RangeError('El deducible no puede ser negativo');
    const paths = O.simulateFxPaths({ spot: input.spot, days: input.days, annualVol: input.vol, annualDrift: input.carry, n: d.scenarios, seed: d.seed });
    const cone = O.coneFrom(paths);
    const risk = O.assessRisk(paths, { amount: input.amount, spot: input.spot, deductiblePct: input.deductible, loading: d.loading, breakerPct: d.breakerPct });
    return { input, cone, risk, maturity: O.addDays(startDate(), input.days) };
  }

  /* ---------- salida ---------- */

  function coneSvg(cone, strike, maturity) {
    const lo = Math.min(...cone.map((c) => c.p5), strike);
    const hi = Math.max(...cone.map((c) => c.p95), strike);
    const span = hi - lo || 1;
    const innerW = CHART.w - CHART.pad * 2;
    const innerH = CHART.h - CHART.pad * 2;
    const last = cone.length - 1;
    const x = (day) => (CHART.pad + (day / last) * innerW).toFixed(1);
    const y = (v) => (CHART.pad + innerH - ((v - lo) / span) * innerH).toFixed(1);
    const upper = cone.map((c) => `${x(c.day)},${y(c.p95)}`);
    const lower = cone.slice().reverse().map((c) => `${x(c.day)},${y(c.p5)}`);
    const median = cone.map((c) => `${x(c.day)},${y(c.p50)}`).join(' ');
    return `<svg viewBox="0 0 ${CHART.w} ${CHART.h}" class="or-cone" role="img" aria-label="Cono de Monte Carlo del tipo de cambio hasta ${esc(dateText(maturity))}">
      <polygon class="band" points="${[...upper, ...lower].join(' ')}"/>
      <polyline class="median" points="${median}"/>
      <line class="strike" x1="${CHART.pad}" x2="${CHART.w - CHART.pad}" y1="${y(strike)}" y2="${y(strike)}"/>
      <text class="strike-t" x="${CHART.w - CHART.pad}" y="${Number(y(strike)) - 6}" text-anchor="end">Strike ${esc(rate(strike))}</text>
      <text class="lab" x="${Number(x(last)) - 4}" y="${Number(y(cone[last].p95)) - 6}" text-anchor="end">p95 ${esc(rate(cone[last].p95))}</text>
      <text class="lab" x="${Number(x(last)) - 4}" y="${Number(y(cone[last].p5)) + 14}" text-anchor="end">p5 ${esc(rate(cone[last].p5))}</text>
      <text class="ax" x="${CHART.pad}" y="${CHART.h - 8}">11 dic 2026</text>
      <text class="ax" x="${CHART.w - CHART.pad}" y="${CHART.h - 8}" text-anchor="end">${esc(dateText(maturity))}</text>
    </svg>`;
  }

  function metrics({ input, risk }) {
    const sym = D.PAIRS[input.currency].symbol;
    const cvarShare = risk.cvar995MXN / risk.exposureMXN;
    return `<div class="cl-uno-out or-metrics">
      <p><span>Exposición (${sym}${input.amount.toLocaleString('es-MX')} × ${rate(input.spot)})</span><b>${mxn(risk.exposureMXN)}</b></p>
      <p><span>Tipo de cambio asegurado (strike)</span><b>${rate(risk.strike)}</b></p>
      <p><span>Probabilidad de siniestro</span><b>${pct(risk.probClaim)}</b></p>
      <p class="bad"><span>VaR 95% sin seguro</span><b>${mxn(risk.var95MXN)}</b></p>
      <p class="bad"><span>CVaR 99.5% (cola extrema)</span><b>${mxn(risk.cvar995MXN)} · ${pct(cvarShare)}</b></p>
      <p><span>Siniestro esperado</span><b>${mxn(risk.expectedClaimMXN)}</b></p>
      <p class="hl"><span>Prima de la póliza (recargo ${pct(D.DEFAULTS.loading, 0)})</span><b>${mxn(risk.premiumMXN)} · ${pct(risk.premiumMXN / risk.exposureMXN, 2)}</b></p>
    </div>`;
  }

  function logLines({ input, risk, cone, maturity }) {
    const d = D.DEFAULTS;
    const sym = D.PAIRS[input.currency].symbol;
    const horizonVol = input.vol * Math.sqrt(input.days / 365);
    const end = cone[cone.length - 1];
    const cvarShare = risk.cvar995MXN / risk.exposureMXN;
    const lines = [
      ['Meta-Orquestador Actuarial', `Operación: importador paga ${sym}${input.amount.toLocaleString('es-MX')} el ${dateText(maturity)} (${input.days} días desde el 11 dic 2026). Reparte el presupuesto de riesgo a los clústeres A, B y C.`],
      ['A · Chokepoints y Logística Marítima', `Ventana de riesgo de la póliza: ${input.days} días. Si el tránsito Ningbo–Manzanillo se alarga, se extiende la ventana.`],
      ['B · Diferencial de Tasas', `Carry MXN vs ${input.currency}: ${pct(input.carry, 2)} anual. Se usa como tendencia (forward points) del cono.`],
      ['C · Volatilidad Multitemporal', `σ anual ${pct(input.vol)} → σ a ${input.days} días ${pct(horizonVol)}.`],
      ['Simulador de Monte Carlo', `${d.scenarios.toLocaleString('es-MX')} trayectorias diarias (semilla ${d.seed}). Cono al vencimiento: p5 ${rate(end.p5)} · p50 ${rate(end.p50)} · p95 ${rate(end.p95)}.`],
      ['Meta-Orquestador Actuarial', `Strike ${rate(risk.strike)} (deducible ${pct(input.deductible)}). Probabilidad de siniestro ${pct(risk.probClaim)}. Prima ${mxn(risk.premiumMXN)}.`],
    ];
    if (risk.breaker) {
      return [...lines,
        ['Circuit breaker', `CVaR 99.5% = ${pct(cvarShare)} de la exposición, arriba del límite de ${pct(d.breakerPct, 0)}. Freno automático de suscripción hasta recalibrar reservas.`, 'warn'],
        ['Consenso BFT', 'Sin firmas: la póliza queda retenida.', 'warn'],
      ];
    }
    return [...lines,
      ['Circuit breaker', `CVaR 99.5% = ${pct(cvarShare)} de la exposición, debajo del límite de ${pct(d.breakerPct, 0)}. Suscripción abierta.`, 'ok'],
      ['Consenso BFT', 'Firmas 3/3: Agente Técnico, Oráculo FIX Banxico y Agente de Tesorería (simulado). Póliza emitida y cobertura enviada al Hedging Router.', 'ok'],
    ];
  }

  function playLog(listEl, lines) {
    logTimers.forEach(clearTimeout);
    logTimers = [];
    listEl.innerHTML = '';
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
    lines.forEach(([who, msg, tone], i) => {
      const add = () => {
        const li = document.createElement('li');
        if (tone) li.className = tone;
        const head = document.createElement('b');
        head.textContent = who;
        const body = document.createElement('span');
        body.textContent = msg;
        li.append(head, body);
        listEl.append(li);
      };
      if (instant) add();
      else logTimers.push(setTimeout(add, i * LOG_STEP_MS));
    });
  }

  function run(panel) {
    const formEl = panel.querySelector('#or-form');
    const out = panel.querySelector('#or-out');
    const log = panel.querySelector('#or-log');
    try {
      const result = orchestrate(readForm(formEl));
      out.innerHTML = `${coneSvg(result.cone, result.risk.strike, result.maturity)}${metrics(result)}`;
      playLog(log, logLines(result));
    } catch (err) {
      out.innerHTML = `<p class="cl-error">${esc(err instanceof RangeError ? err.message : 'No pudimos orquestar, revisa los datos.')}</p>`;
      log.innerHTML = '';
    }
  }

  /* ---------- contenido ---------- */

  function content() {
    const arch = D.ARCHITECTURE.map((a, i) => `<article><span class="num">${i + 1}</span><h4>${esc(a.name)}</h4><p>${esc(a.body)}</p></article>`).join('');
    const clusters = D.CLUSTERS.map((c) => `<article class="or-cluster"><h4><span>${c.key}</span>${esc(c.name)}</h4><p class="role">${esc(c.role)}</p>
      <ul>${c.agents.map((a) => `<li><b>${esc(a.name)}</b><span>${esc(a.body)}</span></li>`).join('')}</ul></article>`).join('');
    const rows = D.FLOW.map((f) => `<tr><th scope="row">${esc(f.phase)}</th><td>${esc(f.client)}</td><td>${esc(f.agents)}</td><td>${esc(f.dashboard)}</td></tr>`).join('');
    const shields = D.SHIELDS.map((s) => `<article><h4>${esc(s.name)}</h4><p>${esc(s.body)}</p></article>`).join('');
    return `<section class="cl-block"><p class="cl-eyebrow or-eye">1 · Arquitectura de orquestación semántica recursiva</p>
        <h3>Un grafo vivo</h3><p class="cl-lead">La salida de un clúster alimenta recursivamente la memoria y las reglas de suscripción de los demás.</p>
        <div class="cl-two or-cards">${arch}</div></section>
      <section class="cl-block"><p class="cl-eyebrow or-eye">2 · Clústeres de agentes especializados</p>
        <div class="or-clusters">${clusters}</div></section>
      <section class="cl-block"><p class="cl-eyebrow or-eye">3 · Flujo completo end-to-end</p>
        <h3>Del trato en China a la liquidación sin pérdida cambiaria</h3>
        <div class="or-table-wrap"><table class="or-table"><thead><tr><th scope="col">Fase</th><th scope="col">Acción del importador</th><th scope="col">Acción autónoma de los agentes</th><th scope="col">Visualización en dashboard</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <section class="cl-block"><p class="cl-eyebrow or-eye">4 · Mecanismos de blindaje operativo</p>
        <h3>Sin puntos únicos de falla</h3><div class="cl-two or-cards">${shields}</div></section>`;
  }

  function render() {
    return `<div class="or-wrap">
      <div class="cl-intro"><p class="cl-eyebrow or-eye">Orquestación de agentes · 11 de diciembre de 2026</p><h3>${esc(D.TITLE)}</h3>
      <p>Un importador mexicano le compra a China y paga en ${D.DEFAULTS.days} días. Los agentes calculan cuánto puede moverse el tipo de cambio, cuánto cuesta asegurarlo y si la póliza se puede emitir.</p></div>
      <div class="or-lab">${form()}<div><div id="or-out" aria-live="polite"></div></div></div>
      <div class="or-feed"><p class="feed-head"><i></i> Bitácora de orquestación</p><ol id="or-log" aria-live="polite"></ol></div>
      ${content()}
    </div>`;
  }

  function wire(panel) {
    const formEl = panel.querySelector('#or-form');
    if (!formEl) return;
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      run(panel);
    });
    formEl.elements.currency.addEventListener('change', (e) => {
      const code = e.target.value;
      formEl.elements.amount.value = D.PAIRS[code].amount;
      formEl.elements.spot.value = FX.RATES[code];
      formEl.elements.vol.value = D.PAIRS[code].vol;
    });
    run(panel);
  }

  root.PayMexOrquestaView = Object.freeze({ ID, TAB: D.TITLE, render, wire, orchestrate });
})(typeof globalThis !== 'undefined' ? globalThis : this);
