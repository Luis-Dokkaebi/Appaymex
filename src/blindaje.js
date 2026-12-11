/*
 * Pay Mex — sección "Blindaje" de la página: laboratorio Monte Carlo y
 * bitácora de agentes. Usa PayMexRisk y PayMexLogic.
 */
(function (root) {
  'use strict';

  const R = root.PayMexRisk;
  const L = root.PayMexLogic;

  const N_SCENARIOS = 10000;
  const BINS = 36;
  const LOADING = 0.25;
  const FEED_INTERVAL_MS = 2600;
  const MAX_FEED = 5;
  const CHART = { w: 640, h: 220, pad: 28 };

  const AGENT_EVENTS = [
    ['Agente Aduanas', 'Nuevo criterio de clasificación arancelaria en Manzanillo. Impacto +0.6% en costo puesto. Cubierto.'],
    ['Agente Tipo de Cambio', 'El yuan sube 1.1% contra el peso en la sesión asiática. Cobertura activada; tu costo no se mueve.'],
    ['Agente Puertos', 'Congestión en Shanghái: retraso estimado de 3 días. Se reasigna naviera con salida desde Ningbo.'],
    ['Agente Geopolítica', 'Discurso sobre aranceles entre EE. UU., China y México. Probabilidad de alza recalculada: 21%.'],
    ['Agente Semántico', 'Huelga portuaria anunciada en redes locales. Tono: alta credibilidad. Se adelanta embarque 48 h.'],
    ['Agente Autoevolutivo', 'Predicción cambiaria de ayer falló por 0.9%. Error analizado; modelo recalibrado.'],
    ['Agente Textil', 'Precio del algodón en Zhengzhou estable. Ventana de compra óptima: esta semana.'],
    ['Agente Contenedores', 'Tarifa spot China–México +4%. Espacio ya reservado a tarifa fija para tus pedidos.'],
  ];

  const money = (n) => L.formatMXN(n);
  const pct = (x) => `${Math.round(x * 100)}%`;

  function histogramSvg(costs, base, fixed) {
    const h = R.histogram(costs, BINS);
    const peak = Math.max(...h.counts);
    const innerW = CHART.w - CHART.pad * 2;
    const innerH = CHART.h - CHART.pad * 2;
    const bw = innerW / BINS;
    const x = (v) => CHART.pad + ((v - h.min) / (h.max - h.min)) * innerW;
    const bars = h.counts.map((c, i) => {
      const bh = (c / peak) * innerH;
      const left = h.min + ((h.max - h.min) / BINS) * i;
      const cls = left >= fixed ? 'bar absorbed' : 'bar';
      return `<rect class="${cls}" x="${(CHART.pad + i * bw + 1).toFixed(1)}" y="${(CHART.pad + innerH - bh).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" rx="2"/>`;
    });
    const line = (v, cls, label) => `<line class="${cls}" x1="${x(v)}" x2="${x(v)}" y1="${CHART.pad - 8}" y2="${CHART.pad + innerH}"/><text class="${cls}-t" x="${x(v) + 6}" y="${CHART.pad - 10}">${label}</text>`;
    return `<svg viewBox="0 0 ${CHART.w} ${CHART.h}" class="mc-chart" role="img" aria-label="Distribución del costo puesto en ${N_SCENARIOS.toLocaleString('es-MX')} escenarios">
      ${bars.join('')}
      ${line(base, 'base', 'Costo hoy')}
      ${line(fixed, 'fixed', 'Tu costo fijo con blindaje')}
      <text class="ax" x="${CHART.pad}" y="${CHART.h - 6}">${money(h.min)}</text>
      <text class="ax" x="${CHART.w - CHART.pad}" y="${CHART.h - 6}" text-anchor="end">${money(h.max)}</text>
    </svg>`;
  }

  function runSimulation() {
    const input = document.getElementById('mc-cost');
    const qtyInput = document.getElementById('mc-qty');
    const out = document.getElementById('mc-out');
    if (!input || !out || !qtyInput) return;
    const base = Number(input.value);
    const qty = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
    if (!(base > 0)) {
      out.innerHTML = '<p class="mc-error">Ponle un costo mayor a $0, jefe.</p>';
      return;
    }
    const seed = Math.floor(Math.random() * 1e9);
    const { costs, counts } = R.simulateLandedCost({ baseCost: base, n: N_SCENARIOS, seed });
    const s = R.summarize(costs, base);
    const fixed = R.hedgedUnitCost(base, s, LOADING);
    const regimes = R.REGIMES.map((r) => `<li><b>${counts[r.key].toLocaleString('es-MX')}</b> ${r.label}</li>`).join('');
    out.innerHTML = `${histogramSvg(costs, base, fixed)}
      <ul class="mc-regimes">${regimes}</ul>
      <div class="mc-stats">
        <div><b>${pct(s.shareAbove)}</b><span>de los escenarios tu costo habría subido</span></div>
        <div><b>${money(s.p95)}</b><span>costo por pieza en el peor 5%</span></div>
        <div class="hl"><b>${money(fixed)}</b><span>tu costo fijo con blindaje, pase lo que pase</span></div>
        <div><b>${L.formatMXN((s.p95 - fixed) * qty, { decimals: 0 })}</b><span>lo que te ahorras en ${qty.toLocaleString('es-MX')} pzas si sale el peor 5%</span></div>
      </div>`;
  }

  function startFeed() {
    const list = document.getElementById('agent-feed');
    if (!list) return;
    let i = 0;
    const push = () => {
      const [who, msg] = AGENT_EVENTS[i % AGENT_EVENTS.length];
      const time = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      const li = document.createElement('li');
      const head = document.createElement('b');
      head.textContent = `${time} · ${who}`;
      const body = document.createElement('span');
      body.textContent = msg;
      li.append(head, body);
      list.prepend(li);
      while (list.children.length > MAX_FEED) list.lastElementChild.remove();
      i += 1;
    };
    for (let k = 0; k < 3; k++) push();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(push, FEED_INTERVAL_MS);
  }

  const run = document.getElementById('mc-run');
  if (run) run.addEventListener('click', runSimulation);
  runSimulation();
  startFeed();
})(typeof globalThis !== 'undefined' ? globalThis : this);
