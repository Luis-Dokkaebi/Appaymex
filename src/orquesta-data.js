/*
 * Pay Mex — contenido de "Orquestar agentes": arquitectura de orquestación
 * semántica recursiva, clústeres especializados, flujo end-to-end y blindaje.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PayMexOrquestaData = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const deepFreeze = (obj) => {
    Object.values(obj).forEach((v) => {
      if (v && typeof v === 'object') deepFreeze(v);
    });
    return Object.freeze(obj);
  };

  const TITLE = 'Orquestar agentes para calcular el riesgo del tipo de cambio México–China 2026, 11 de diciembre';

  /** Fecha de cálculo: 11 de diciembre de 2026 (mes 11 = diciembre). */
  const START = { year: 2026, month: 11, day: 11 };

  const ARCHITECTURE = [
    {
      name: 'Meta-Orquestador Actuarial (el cerebro central)',
      body: 'Consolida las señales de todos los clústeres, ajusta las primas en tiempo real, autoriza la emisión de pólizas y reequilibra las reservas de Solvencia II.',
    },
    {
      name: 'Bucle de autoevolución (Recursive Self-Improvement)',
      body: 'Si el tipo de cambio real se desvía del cono de Monte Carlo proyectado, el sistema ejecuta un post-mortem matemático automático, muta las funciones de pérdida (loss functions) de los agentes y despliega un subagente temporal dedicado exclusivamente a esa nueva variable (por ejemplo, un nuevo arancel al acero o textil).',
    },
  ];

  const CLUSTERS = [
    {
      key: 'A',
      name: 'Clúster geopolítico y de comercio exterior',
      role: 'Vigilancia macro-estratégica: monitorea eventos no lineales que rompen los modelos estadísticos tradicionales.',
      agents: [
        { name: 'Agente de Fricción Arancelaria y T-MEC', body: 'Escanea en tiempo real comunicados de la Secretaría de Economía (México), USTR (EE. UU.) y MOFCOM (China) sobre aranceles compensatorios, reglas de origen y restricciones a importaciones asiáticas.' },
        { name: 'Agente de Chokepoints y Logística Marítima', body: 'Rastrea congestión en Ningbo, Shenzhen, Manzanillo y Lázaro Cárdenas y tarifas de contenedores. Si el tránsito sube de 30 a 55 días, alerta recursivamente al motor actuarial pa\' extender la ventana de riesgo de las pólizas activas.' },
        { name: 'Agente de Sentimiento Diplomático y Nearshoring', body: 'Procesa noticias y discursos oficiales con NLP profundo pa\' detectar tensiones bilaterales que puedan provocar salidas repentinas de capital en pesos mexicanos.' },
      ],
    },
    {
      key: 'B',
      name: 'Clúster de análisis fundamental',
      role: 'Equilibrio económico y flujos: evalúa el valor intrínseco de las divisas y la salud de las cadenas de suministro.',
      agents: [
        { name: 'Agente de Diferencial de Tasas (Carry Trade Monitor)', body: 'Vigila decisiones y minutas de Banxico, la Fed y el Banco Popular de China (PBoC). Calcula el costo exacto de cubrir el peso a futuro (forward points).' },
        { name: 'Agente de Balanza Comercial y Flujos de Divisas', body: 'Analiza el déficit comercial de México con China, remesas, IED y reservas internacionales pa\' medir la presión estructural sobre el USD/MXN.' },
        { name: 'Agente de Salud del Importador (Underwriting Fundamental)', body: 'Evalúa estados financieros, historial aduanal (pedimentos) y márgenes (EBITDA) de las empresas clientes pa\' asignar un score de riesgo y evitar fraudes o sobreaseguramiento.' },
      ],
    },
    {
      key: 'C',
      name: 'Clúster de análisis técnico y microestructura de mercado',
      role: 'Ejecución en milisegundos: lee la acción del precio, la liquidez y el posicionamiento institucional.',
      agents: [
        { name: 'Agente de Detección de Regímenes y Liquidez (Order Book)', body: 'Analiza la profundidad del interbancario, futuros del peso en el CME y liquidez en stablecoins (USDT/USDC/CNHT), detectando muros de compra/venta y flash crashes.' },
        { name: 'Agente de Volatilidad Multitemporal', body: 'Opera sobre superficies de volatilidad implícita y modelos GARCH, identificando divergencias entre la volatilidad histórica y la esperada en opciones de divisas.' },
        { name: 'Agente de Ejecución Sintética (Hedging Router)', body: 'Divide las coberturas en Forwards NDF, opciones CME y pools de liquidez digital pa\' minimizar el slippage y neutralizar la exposición Delta-Gamma.' },
      ],
    },
  ];

  const FLOW = [
    { phase: '1. Cotización y suscripción', client: 'Sube su factura proforma de China (ej. $100,000 USD a pagar en 60 días).', agents: 'Agentes fundamental y geopolítico evalúan riesgo país y tránsito; el motor actuarial calcula la prima exacta en segundos.', dashboard: 'Cono de Monte Carlo (60 días) con el precio asegurado (strike) y el límite máximo.' },
    { phase: '2. Emisión y cobertura', client: 'Paga la prima de la póliza en pesos (MXN) vía SPEI.', agents: 'El Hedging Router toma la prima y abre de inmediato una cobertura equivalente (forward, opción o sintético) pa\' aislar el riesgo.', dashboard: 'Gráfico de calce ALM (Delta-Gamma) confirmando cobertura al 100% del pasivo.' },
    { phase: '3. Vigilancia activa', client: 'La mercancía viaja en buque hacia Manzanillo mientras el mercado fluctúa.', agents: 'Agentes geopolítico y técnico vigilan 24/7. Si estalla una crisis arancelaria, mutan el régimen y refuerzan la cobertura.', dashboard: 'Mapa de calor de regímenes de Markov y alerta de CVaR (cola extrema).' },
    { phase: '4. Liquidación / siniestro', client: 'Llega el día 60; el importador liquida el saldo en dólares o yuanes.', agents: 'Un oráculo descentralizado verifica el tipo de cambio FIX de Banxico. Si el peso cayó más allá del deducible, Pay Mex transfiere automáticamente la diferencia.', dashboard: 'Triángulo de desarrollo (Chain-Ladder) cerrando el siniestro y liberando reserva.' },
    { phase: '5. Autoevolución', client: 'Operación concluida con margen comercial intacto.', agents: 'El Meta-Orquestador compara la proyección inicial contra la realidad del día 60 y actualiza los pesos matemáticos de todos los agentes.', dashboard: 'Matriz de correlación dinámica recalibrada pa\' futuras pólizas.' },
  ];

  const SHIELDS = [
    { name: 'Gobernanza de límites (circuit breakers)', body: 'Ningún agente autoevolutivo puede modificar parámetros que comprometan el margen de solvencia regulatorio; si la volatilidad supera el percentil 99.5, se activa un freno automático de suscripción hasta recalibrar reservas.' },
    { name: 'Consenso multi-agente (Byzantine Fault Tolerance)', body: 'Pa\' ejecutar una cobertura millonaria o pagar un siniestro paramétrico masivo se requiere firma criptográfica conjunta del Agente Técnico, el Oráculo de Banxico y el Agente de Tesorería.' },
  ];

  /** Parámetros ilustrativos por divisa de pago. */
  const PAIRS = {
    CNY: { label: 'Yuan (CNY)', symbol: '¥', amount: 700000, vol: 11 },
    USD: { label: 'Dólar (USD)', symbol: 'US$', amount: 100000, vol: 12 },
  };

  const DEFAULTS = { currency: 'CNY', days: 60, carry: 5, deductible: 2, loading: 0.25, breakerPct: 0.25, scenarios: 3000, seed: 20261211 };

  return deepFreeze({ TITLE, START, ARCHITECTURE, CLUSTERS, FLOW, SHIELDS, PAIRS, DEFAULTS });
});
