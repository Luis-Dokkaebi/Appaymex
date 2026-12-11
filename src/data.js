/*
 * Pay Mex — catálogo demo, frases chilangas y contenido de marketing.
 * Montos ilustrativos en MXN por pieza (costo puesto en México).
 */
(function (root) {
  'use strict';

  const deepFreeze = (obj) => {
    Object.values(obj).forEach((v) => {
      if (v && typeof v === 'object') deepFreeze(v);
    });
    return Object.freeze(obj);
  };

  const PRODUCTS = [
    {
      id: 'playera',
      name: 'Playera 100% algodón 180 g',
      short: 'Playera 100% algodón 180 g',
      category: 'Playeras',
      tags: ['Todo', 'Navidad', 'Playeras'],
      art: 'tee',
      tone: 'sand',
      price: 58,
      sale: 149,
      trend: 38,
      weeks: 9,
      min: 100,
      origin: 'China',
      bulk: { minQty: 1000, pct: 10 },
      blurb: 'La base pa\' sublimar y personalizar. La más pedida pa\' regalos de grupo, posadas y uniformes de fin de año.',
      peak: '10–22 dic',
      states: 'Ciudad de México · Jalisco · Nuevo León',
      hashtags: ['#playeraspersonalizadas', '#sublimacion', '#playerasnavideñas'],
      specs: ['Tallas CH a XXG', '12 colores', 'Cuello redondo reforzado', 'Apta pa\' DTF y serigrafía'],
    },
    {
      id: 'sudadera',
      name: 'Sudadera navideña unisex',
      short: 'Sudadera navideña unisex',
      category: 'Navidad',
      tags: ['Todo', 'Navidad'],
      art: 'hoodie',
      tone: 'rose',
      price: 189,
      sale: 449,
      trend: 54,
      weeks: 6,
      min: 100,
      origin: 'Bangladesh',
      blurb: 'Tejido afelpado con diseños de temporada. Ticket alto y recompra pa\'l intercambio. Se vende solita.',
      peak: '1–20 dic',
      states: 'Nuevo León · Ciudad de México · Puebla',
      hashtags: ['#uglysweater', '#sudaderanavideña', '#intercambio'],
      specs: ['Algodón/poliéster 280 g', 'Tallas CH a XG', '6 diseños', 'Empaque individual'],
    },
    {
      id: 'taza',
      name: 'Taza cerámica navideña 350 ml',
      short: 'Taza navideña 350 ml',
      category: 'Hogar',
      tags: ['Todo', 'Navidad', 'Hogar'],
      art: 'mug',
      tone: 'rose',
      price: 39,
      sale: 119,
      trend: 33,
      weeks: 5,
      min: 200,
      origin: 'China',
      blurb: 'El detallito que nunca falla pa\'l intercambio de la oficina. Bonita, buena y baratísima.',
      peak: '5–20 dic',
      states: 'Puebla · Ciudad de México · Estado de México',
      hashtags: ['#tazasnavideñas', '#regalosoficina', '#detallitos'],
      specs: ['Cerámica esmaltada', 'Apta pa\' microondas', '4 diseños', 'Caja de regalo'],
    },
    {
      id: 'luces',
      name: 'Serie LED 10 m luz cálida',
      short: 'Serie LED 10 m luz cálida',
      category: 'Navidad',
      tags: ['Todo', 'Navidad', 'Hogar'],
      art: 'lights',
      tone: 'night',
      price: 46,
      sale: 129,
      trend: 61,
      weeks: 7,
      min: 100,
      origin: 'China',
      blurb: 'Pa\' que el depa, el puesto y el changarro brillen bien bonito. Rota rapidísimo en tianguis.',
      peak: '1–15 dic',
      states: 'Ciudad de México · Estado de México · Querétaro',
      hashtags: ['#lucesnavidad', '#decoracionnavideña', '#tianguis'],
      specs: ['100 LEDs', '8 modos', 'Conexión USB', 'Uso interior y exterior'],
    },
    {
      id: 'proyector',
      name: 'Mini proyector portátil 1080p',
      short: 'Mini proyector 1080p',
      category: 'Electrónica',
      tags: ['Todo', 'Electrónica'],
      art: 'projector',
      tone: 'sky',
      price: 612,
      sale: 1390,
      trend: 32,
      weeks: 8,
      min: 30,
      origin: 'China',
      blurb: 'Noche de pelis en la azotea. El regalo estrella del 24 con margen bien chido.',
      peak: '15–24 dic',
      states: 'Jalisco · Ciudad de México · Yucatán',
      hashtags: ['#cinecasero', '#regalotech', '#proyector'],
      specs: ['1080p nativo', 'Wi-Fi y Bluetooth', 'Bocina integrada', 'Hasta 120"'],
    },
    {
      id: 'audifonos',
      name: 'Audífonos inalámbricos con estuche',
      short: 'Audífonos inalámbricos',
      category: 'Electrónica',
      tags: ['Todo', 'Electrónica'],
      art: 'earbuds',
      tone: 'lilac',
      price: 142,
      sale: 399,
      trend: 27,
      weeks: 8,
      min: 100,
      origin: 'Vietnam',
      blurb: 'Regalo de intercambio en el rango de $300 a $500. Margen sano y poquito volumen de flete.',
      peak: '12–23 dic',
      states: 'Ciudad de México · Guanajuato · Sonora',
      hashtags: ['#audifonos', '#intercambio500', '#regalotech'],
      specs: ['Bluetooth 5.3', '24 h con estuche', 'Carga USB-C', 'Resistentes al sudor'],
    },
    {
      id: 'carrito',
      name: 'Carrito RC todoterreno',
      short: 'Carrito RC todoterreno',
      category: 'Juguetes',
      tags: ['Todo', 'Juguetes'],
      art: 'car',
      tone: 'mint',
      price: 165,
      sale: 449,
      trend: 41,
      weeks: 4,
      min: 50,
      origin: 'China',
      blurb: 'Pa\' que los Reyes lleguen con todo. Se pide desde Navidad y truena el 5 de enero.',
      peak: '20 dic – 5 ene',
      states: 'Estado de México · Ciudad de México · Veracruz',
      hashtags: ['#reyesmagos', '#juguetes', '#carritorc'],
      specs: ['Escala 1:18', 'Control 2.4 GHz', 'Batería recargable', 'Llantas todoterreno'],
    },
  ];

  const CATEGORIES = ['Todo', 'Navidad', 'Playeras', 'Electrónica', 'Hogar', 'Juguetes'];

  const PROMOS = [
    {
      kicker: 'Faltan {dias} días pa\'l 24 de diciembre',
      title: '−10% en playeras',
      sub: 'en pedidos desde 1,000 piezas',
      art: 'tee',
      action: { type: 'product', id: 'playera' },
    },
    {
      kicker: 'Pay Mex Bank',
      title: 'Haz lana con Pay Mex',
      sub: 'Tu varo trabaja mientras tú chambeas',
      art: 'coin',
      action: { type: 'tab', id: 'creditos' },
    },
    {
      kicker: 'Pay Mex Credit · Materiales',
      title: 'Construye tu casa',
      sub: 'y la de tus hijos y sus hijos',
      art: 'house',
      action: { type: 'tab', id: 'creditos' },
    },
    {
      kicker: 'China · Bangladesh · Vietnam',
      title: 'Bonito, bueno y baratísimo',
      sub: 'pa\' vender el 24 de diciembre de 2026',
      art: 'ship',
      action: { type: 'tab', id: 'tendencias' },
    },
    {
      kicker: 'Pay Mex × Shopify',
      title: 'Crea un imperio nacional',
      sub: 'Tu tienda en línea pa\' los 32 estados',
      art: 'store',
      action: { type: 'tab', id: 'creditos' },
    },
  ];

  const SLOGANS = [
    'Haz lana con Pay Mex.',
    'Tú vendes las playeras. Pay Mex se come el riesgo.',
    'Construye tu casa y la de tus hijos y sus hijos con Créditos de Pay Mex de materiales.',
    'Crea el negocio de tus sueños con el banco digital más grande de México, Pay Mex.',
    'Con Pay Mex consigues productos bonitos, buenos y baratísimos desde China, Bangladesh y Vietnam pa\' vender el 24 de diciembre de 2026 con un margen de utilidad neta bien alto.',
    'Crea un imperio nacional en Shopify con Pay Mex, Pay Mex Credit y Pay Mex Bank.',
  ];

  const TOASTS = [
    '¡Órale! Ya quedó en tu carrito',
    '¡Qué chido! Agregado, jefe',
    '¡Ándale! Eso se vende solito',
    '¡De pelos! Ya está en el carrito',
    '¡Sale y vale! Va pa\'l carrito',
  ];

  const STATS = [
    { value: '32', label: 'estados con radar de demanda' },
    { value: '33', label: 'agentes semánticos autoevolutivos' },
    { value: '3', label: 'países de abastecimiento: China, Bangladesh y Vietnam' },
    { value: '10,000', label: 'simulaciones Monte Carlo por cotización' },
  ];

  const PILLARS = [
    {
      name: 'Pay Mex Bank',
      line: 'Haz lana con Pay Mex',
      body: 'Cuenta digital sin comisiones chafas, tarjeta al instante y tu varo creciendo diario. Cobra con QR en el tianguis o en tu tienda en línea.',
    },
    {
      name: 'Pay Mex Credit',
      line: 'Construye tu casa y la de tus hijos y sus hijos',
      body: 'Créditos de materiales pa\' echar el colado, subir el segundo piso o levantar el local. Pagos fijos y sin letras chiquitas.',
    },
    {
      name: 'Pay Mex Import',
      line: 'Bonito, bueno y baratísimo',
      body: 'Fábricas verificadas en China, Bangladesh y Vietnam. Te decimos qué pedir, cuándo cerrar y con qué margen vender el 24 de diciembre de 2026.',
    },
    {
      name: 'Pay Mex × Shopify',
      line: 'Crea un imperio nacional',
      body: 'Sube tu catálogo a Shopify en un clic, cobra con Pay Mex y manda a los 32 estados. Del changarro al imperio, carnal.',
    },
  ];

  const CREDIT = {
    rateAnnualPct: 24,
    terms: [6, 12, 24, 36, 48],
    min: 10000,
    max: 500000,
    step: 5000,
  };

  root.PayMexData = deepFreeze({
    PRODUCTS,
    CATEGORIES,
    PROMOS,
    SLOGANS,
    TOASTS,
    STATS,
    PILLARS,
    CREDIT,
    TARGET_SALE_DATE: '2026-12-24',
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
