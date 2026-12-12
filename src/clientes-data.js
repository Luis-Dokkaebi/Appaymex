/*
 * Pay Mex — contenido de "Ver como cliente": perfiles de cliente, diagnóstico
 * del importador/exportador, modelo de negocio y los 33 agentes orquestadores.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PayMexClientes = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const deepFreeze = (obj) => {
    Object.values(obj).forEach((v) => {
      if (v && typeof v === 'object') deepFreeze(v);
    });
    return Object.freeze(obj);
  };

  const PROFILES = [
    {
      id: 'toneladas',
      tab: 'Importa toneladas',
      who: 'El importador/exportador que mueve toneladas',
      line: 'Contenedores completos de textil, acero o electrónicos, con pagos a 30, 60 o 90 días.',
      wants: [
        'Recibir (o pagar) exactamente lo pactado en pesos, sin importar el tipo de cambio.',
        'Cobertura sin mesa de dinero ni derivados complejos.',
        'Mover millones con seguridad: sin hackeos ni fondos secuestrados.',
      ],
    },
    {
      id: 'shopify',
      tab: 'Tienda en Shopify',
      who: 'La tienda en Shopify que le vende a sus seguidores',
      line: 'Creadores con miles o millones de seguidores en TikTok, Instagram y Facebook que venden por preventa en su tienda Shopify.',
      wants: [
        'Cobrar la preventa en pesos hoy y pagarle a la fábrica después sin que el yuan se coma la utilidad.',
        'Inventario a crédito pa\' no quedarse sin piezas cuando un video se hace viral.',
        'Saber qué se va a vender antes que la competencia.',
      ],
      pains: [
        'Cobra hoy en pesos, pero le paga a la fábrica en yuanes semanas después.',
        'Un video viral le vacía el inventario y no tiene liquidez pa\' resurtir.',
        'Si el envío llega después del 24, le llueven devoluciones y malas reseñas.',
      ],
      solution: [
        'Seguro cambiario en cada pedido: precio fijo en pesos desde el día de la preventa.',
        'Pay Mex Credit pa\' resurtir inventario en horas, no en semanas.',
        'Radar de tendencias en los 32 estados y aéreo exprés pa\' llegar antes del 24.',
      ],
      example: { productId: 'playera', qty: 1000 },
    },
    {
      id: 'regalos',
      tab: 'Regalos de Navidad',
      who: 'El mexicano promedio que quiere regalos pa\' Navidad',
      line: 'Quiere regalos bonitos, buenos y baratos pa\' la familia, el intercambio y los compadres, sin endeudarse ni que lo estafen.',
      wants: [
        'Saber cuánto va a pagar en pesos, sin sorpresas de último momento.',
        'Que los regalos lleguen antes del 24.',
        'Pagar en partes sin intereses abusivos.',
      ],
      pains: [
        'Los precios cambian de un día pa\'l otro cuando sube el dólar.',
        'Miedo a pagar en una tienda en línea y que nunca llegue nada.',
        'Pagar todo de contado en diciembre deja la quincena en ceros.',
      ],
      solution: [
        'Precio congelado en pesos al pagar con Pay Mex Bank: el seguro cubre el tipo de cambio.',
        'Compra protegida: si no llega antes del 24, te regresamos tu dinero (demo).',
        'Pagos en quincenas con Pay Mex Credit.',
      ],
      basket: [
        { productId: 'sudadera', qty: 1 },
        { productId: 'taza', qty: 2 },
        { productId: 'audifonos', qty: 1 },
      ],
    },
  ];

  const PAINS = [
    {
      title: 'El desfase temporal (30, 60 o 90 días)',
      body: 'El empresario cierra una operación hoy a un tipo de cambio (ej. $19.60 MXN/USD), pero el flujo real de dinero tarda hasta tres meses en liquidarse.',
    },
    {
      title: 'Erosión directa del margen (riesgo FX)',
      body: 'Si el dólar cae a $17.00 MXN en esa ventana, una cuenta por cobrar de $1,000,000 USD pasa de $19.6M MXN a $17.0M MXN: una pérdida seca de $2.6M MXN.',
    },
    {
      title: 'Falta de cobertura accesible',
      body: 'Los importadores y exportadores medianos no operan derivados complejos ni tienen mesas de dinero; asumen la pérdida cambiaria como costo operativo.',
    },
    {
      title: 'Riesgo de infraestructura y ciberseguridad',
      body: 'Al mover altos volúmenes de liquidez (especialmente vía rieles digitales/cripto), los ataques de día cero (zero-day) y el secuestro de fondos son una amenaza existencial.',
    },
  ];

  const MODEL = {
    title: 'Pay Mex como "SURA + Medallion"',
    lead: 'Transformamos un problema de tesorería en un producto de seguro paramétrico autofinanciado: la tarjeta de reversa del UNO.',
    client: 'Para el cliente (importador/exportador): compra una póliza opcional dentro del flujo de Pay Mex, pagando una prima, que le garantiza recibir el 100% del valor pactado en pesos o dólares a los 30, 60 o 90 días, sin importar cuánto se mueva el tipo de cambio.',
    payMex: 'Para Pay Mex (el motor actuarial): en lugar de absorber la pérdida, un fondo cuantitativo interno toma posiciones contrarias (coberturas dinámicas, shorts sobre el subyacente o posiciones inversas en FX/commodities) basadas en predicción estocástica. Si el tipo de cambio cae y el cliente pierde en el mercado spot, la posición corta del fondo gana ese diferencial pa\' pagarle al cliente, y además Pay Mex cobra la prima.',
  };

  const ASR = [
    { name: 'Semántico', body: 'Traduce lenguaje natural (contratos, facturas, noticias geopolíticas, cláusulas aduaneras) a tensores matemáticos y restricciones formales.' },
    { name: 'Recursivo', body: 'Antes de ejecutar una política, simula su propia decisión en un árbol de escenarios futuros (t+1, t+2 … t+90) y evalúa cómo su acción altera el riesgo global del portafolio.' },
    { name: 'Autoevolutivo', body: 'Si la desviación entre su pronóstico y la realidad supera un umbral (ε), reescribe los pesos de su función de pérdida y manda la nueva política a un sandbox de validación antes de promoverla a producción.' },
  ];

  const agent = (n, name, body) => ({ n, name, body });

  const CLUSTERS = [
    {
      name: 'Clúster I · Ingesta semántica y detección de exposición',
      agents: [
        agent(1, 'Orquestador Maestro', 'Coordina el grafo de estado de cada operación comercial y asigna presupuestos de riesgo a los demás agentes.'),
        agent(2, 'Extractor Documental Semántico', 'Lee facturas comerciales, Bills of Lading y pedimentos pa\' extraer montos exactos, divisas y fechas reales de liquidación.'),
        agent(3, 'Detector de Ventana Temporal', 'Calcula la distribución de probabilidad del retraso real de pago: si un cliente dice "30 días", estadísticamente paga en 44.'),
        agent(4, 'Clasificador de Subyacente', 'Identifica qué mercancía se mueve (textiles, acero, petróleo, electrónicos) y la vincula con futuros de commodities correlacionados.'),
        agent(5, 'Perfilador de Contraparte', 'Evalúa el historial crediticio y operativo del comprador/vendedor pa\' ajustar el riesgo de impago, separado del riesgo cambiario.'),
        agent(6, 'Validador Fiscal y Contable', 'Traduce la operación al marco del SAT pa\' que la prima y la indemnización sean deducibles y auditables.'),
      ],
    },
    {
      name: 'Clúster II · Modelado estocástico y volatilidad FX',
      agents: [
        agent(7, 'Modelador de Cadenas de Markov Ocultas (HMM)', 'Detecta cambios de régimen en USD/MXN y USD/CNH: baja volatilidad vs. pánico financiero.'),
        agent(8, 'Simulador de Monte Carlo', 'Corre 100,000 trayectorias a 30, 60 y 90 días con movimiento browniano geométrico con saltos (Merton Jump-Diffusion).'),
        agent(9, 'Analizador de Valores Extremos (EVT)', 'Calcula las colas pesadas (cisnes negros) pa\' que Pay Mex no quiebre si el peso se mueve 15% en una semana.'),
        agent(10, 'Monitor Geopolítico y Caos', 'Procesa noticias macro, tasas de Banxico/Fed y aranceles con exponentes de Lyapunov pa\' anticipar rupturas de tendencia.'),
        agent(11, 'Agente de Cointegración', 'Busca pares de activos con equilibrio de largo plazo pa\' diseñar coberturas baratas.'),
        agent(12, 'Volatilidad Implícita vs. Realizada', 'Detecta cuándo el mercado de opciones sobrevalora o subvalora el riesgo frente a los modelos internos.'),
        agent(13, 'Optimizador de Superficies de Volatilidad', 'Construye la curva de riesgo exacta pa\' pólizas de 15, 30, 45, 60 y 90 días.'),
        agent(14, 'Auditor de Sesgo del Modelo', 'Compara las predicciones de los agentes 7–13 contra el mercado real y fuerza la mutación de sus parámetros si cae la precisión.'),
      ],
    },
    {
      name: 'Clúster III · Actuarial y fijación de primas',
      agents: [
        agent(15, 'Actuario Principal', 'Calcula la prima pura de riesgo que se le cobra al importador/exportador pa\' que el seguro sea rentable.'),
        agent(16, 'Estructurador de Vehículos de Riesgo (SPV)', 'Separa el capital operativo de Pay Mex del fondo de reserva que absorbe la volatilidad, blindando a la empresa matriz.'),
        agent(17, 'Asignador de Capital Basado en Riesgo', 'Define cuánto colateral se bloquea en reserva por cada millón de dólares asegurado (solvencia estilo Solvencia II / SURA).'),
        agent(18, 'Motor de Pricing Dinámico', 'Ajusta el precio de la póliza en tiempo real en la pantalla del cliente según la liquidez del momento.'),
        agent(19, 'Gestor de Reaseguro', 'Decide qué parte del riesgo se queda en el fondo propio y qué parte se transfiere a aseguradoras o fondos institucionales.'),
        agent(20, 'Liquidador Paramétrico', 'Paga automáticamente al cliente al vencer el plazo si el tipo de cambio cerró del lado perdedor del umbral pactado.'),
      ],
    },
    {
      name: 'Clúster IV · Ejecución de coberturas y hedge fund interno',
      agents: [
        agent(21, 'Estratega de Cobertura Cruzada', 'Decide si conviene cubrir con divisas (FX) o con short/long en el commodity que vende el cliente.'),
        agent(22, 'Ejecutor de Futuros y Forwards', 'Coloca órdenes sintéticas o contratos adelantados en mercados electrónicos pa\' fijar el tipo de cambio futuro.'),
        agent(23, 'Operador de ETFs Inversos y Opciones', 'Toma posiciones inversas apalancadas cuando las cadenas de Markov confirman con alta probabilidad una caída de la divisa.'),
        agent(24, 'Enrutador de Liquidez Multirriel', 'Mueve fondos entre SPEI, cuentas en dólares y stablecoins pa\' minimizar spreads y comisiones.'),
        agent(25, 'Gestor de Slippage', 'Divide órdenes grandes en micro-órdenes algorítmicas pa\' no mover el precio en contra de Pay Mex.'),
        agent(26, 'Balanceador de Tesorería (Netting)', 'Cruza internamente operaciones opuestas: el importador que necesita dólares en 60 días con el exportador que los recibe en 60 días.'),
        agent(27, 'Controlador de Apalancamiento', 'Corta automáticamente cualquier posición si la pérdida latente toca el stop-loss matemático.'),
      ],
    },
    {
      name: 'Clúster V · Ciberseguridad ofensiva, gobernanza y evolución',
      agents: [
        agent(28, 'Red Team Autónomo', 'Ataca continuamente los contratos inteligentes, APIs y servidores espejo de Pay Mex buscando zero-days antes que un atacante.'),
        agent(29, 'Blue Team y Parcheo Recursivo', 'Aísla procesos anómalos, sella respaldos criptográficos y despliega parches en caliente ante cualquier intrusión.'),
        agent(30, 'Guardián de Llaves y Custodia', 'Administra multifirma (MPC) y retiros con retraso temporal pa\' evitar vaciados de fondos.'),
        agent(31, 'Simulador de Estrés Sistémico', 'Somete el ecosistema a catástrofes: caída de liquidez del 60%, congelamiento bancario, ciberataque simultáneo.'),
        agent(32, 'Proponente de Políticas en Sandbox', 'Toma lo aprendido por los 31 agentes anteriores, redacta nuevas reglas matemáticas y las prueba en entornos aislados.'),
        agent(33, 'Gobernanza y Auditoría Humana', 'Presenta resumen ejecutivo, métricas de solvencia y propuestas de política pa\' aprobación humana: ningún cambio estructural pasa a producción sin ella.'),
      ],
    },
  ];

  /** Ejemplo de la tarjeta del UNO: exportador, $1M USD a 60 días. */
  const UNO_DEFAULTS = { side: 'exporta', amountUSD: 1000000, spotToday: 19.6, spotSettle: 17, premiumPct: 0.015, days: 60 };

  return deepFreeze({ PROFILES, PAINS, MODEL, ASR, CLUSTERS, UNO_DEFAULTS });
});
