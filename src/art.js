/*
 * Pay Mex — ilustraciones SVG de producto, hechas a mano (sin imágenes externas).
 */
(function (root) {
  'use strict';

  const shadow = '<ellipse cx="100" cy="176" rx="62" ry="9" fill="#000" opacity=".12"/>';

  const ART = {
    tee: `${shadow}
      <path d="M62 40 L84 30 Q100 42 116 30 L138 40 L166 66 L148 86 L136 76 L136 166 L64 166 L64 76 L52 86 L34 66 Z"
        fill="#fbf8f2" stroke="#d9cdb8" stroke-width="3" stroke-linejoin="round"/>
      <path d="M84 30 Q100 50 116 30" fill="none" stroke="#d9cdb8" stroke-width="3"/>
      <path d="M64 156 H136" stroke="#e6dccb" stroke-width="3"/>`,

    hoodie: `${shadow}
      <path d="M70 46 Q100 8 130 46 L162 70 L150 106 L138 98 L138 166 L62 166 L62 98 L50 106 L38 70 Z"
        fill="#c4423f" stroke="#a33532" stroke-width="3" stroke-linejoin="round"/>
      <path d="M76 50 Q100 24 124 50 Q100 70 76 50 Z" fill="#a33532"/>
      <rect x="78" y="120" width="44" height="24" rx="6" fill="#a33532"/>
      <path d="M100 82 l10 18 h-6 l8 14 h-24 l8 -14 h-6 Z" fill="#fff"/>
      <circle cx="84" cy="96" r="2.5" fill="#fff"/><circle cx="118" cy="92" r="2.5" fill="#fff"/>
      <circle cx="122" cy="112" r="2" fill="#fff"/><circle cx="80" cy="114" r="2" fill="#fff"/>`,

    mug: `${shadow}
      <rect x="52" y="64" width="80" height="100" rx="10" fill="#fbf8f2" stroke="#e2d6c6" stroke-width="3"/>
      <path d="M132 86 q34 0 34 30 q0 30 -34 30" fill="none" stroke="#e2d6c6" stroke-width="10"/>
      <rect x="52" y="64" width="80" height="18" rx="6" fill="#c4423f"/>
      <path d="M92 96 l14 26 h-8 l12 20 h-36 l12 -20 h-8 Z" fill="#c4423f"/>
      <path d="M76 52 q6 -10 0 -20 M92 52 q6 -10 0 -20 M108 52 q6 -10 0 -20" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`,

    lights: `<path d="M10 70 Q55 110 100 70 T190 70" fill="none" stroke="#2c2a25" stroke-width="3"/>
      <path d="M10 120 Q55 160 100 120 T190 120" fill="none" stroke="#2c2a25" stroke-width="3"/>
      ${[20, 42, 64, 86, 108, 130, 152, 174].map((x, i) => {
        const y = 70 + Math.sin((x - 10) / 180 * Math.PI * 2) * -18 + 22;
        const y2 = y + 50;
        return `<circle cx="${x}" cy="${y}" r="9" fill="#ffd36b" class="bulb" style="animation-delay:${i * 0.15}s"/>
          <circle cx="${x}" cy="${y}" r="18" fill="#ffd36b" opacity=".18"/>
          <circle cx="${x}" cy="${y2}" r="9" fill="#ffc24a" class="bulb" style="animation-delay:${i * 0.15 + 0.4}s"/>
          <circle cx="${x}" cy="${y2}" r="18" fill="#ffc24a" opacity=".18"/>`;
      }).join('')}`,

    projector: `${shadow}
      <path d="M128 92 L184 66 L184 150 L128 124 Z" fill="#fff" opacity=".35"/>
      <rect x="28" y="80" width="108" height="64" rx="16" fill="#f7f9fb" stroke="#d3dbe4" stroke-width="3"/>
      <rect x="44" y="94" width="34" height="5" rx="2.5" fill="#c9d3de"/>
      <rect x="44" y="104" width="24" height="5" rx="2.5" fill="#c9d3de"/>
      <circle cx="50" cy="128" r="3.5" fill="#2fd39a"/>
      <circle cx="108" cy="112" r="21" fill="#1e2327"/>
      <circle cx="108" cy="112" r="13" fill="#3b5d86"/>
      <circle cx="104" cy="107" r="4" fill="#a9c6ea"/>`,

    earbuds: `${shadow}
      <rect x="50" y="96" width="100" height="70" rx="30" fill="#fff" stroke="#e6e1f0" stroke-width="3"/>
      <path d="M50 120 H150" stroke="#e6e1f0" stroke-width="3"/>
      <circle cx="100" cy="146" r="3" fill="#2fd39a"/>
      <path d="M68 40 q-14 0 -14 18 q0 16 14 18 v22 q0 6 6 6 q6 0 6 -6 V58 q0 -18 -12 -18 Z" fill="#fff" stroke="#e6e1f0" stroke-width="3"/>
      <path d="M132 40 q14 0 14 18 q0 16 -14 18 v22 q0 6 -6 6 q-6 0 -6 -6 V58 q0 -18 12 -18 Z" fill="#fff" stroke="#e6e1f0" stroke-width="3"/>`,

    car: `${shadow}
      <path d="M36 130 L48 96 Q54 84 70 84 H120 Q134 84 142 96 L164 130 Z" fill="#1f8a6a"/>
      <path d="M62 96 H96 V120 H54 Z M104 96 H128 L144 120 H104 Z" fill="#bfeee0"/>
      <rect x="30" y="126" width="140" height="18" rx="9" fill="#166b52"/>
      <circle cx="64" cy="152" r="18" fill="#1e2327"/><circle cx="64" cy="152" r="7" fill="#9aa"/>
      <circle cx="136" cy="152" r="18" fill="#1e2327"/><circle cx="136" cy="152" r="7" fill="#9aa"/>
      <path d="M100 84 V56" stroke="#1e2327" stroke-width="3"/><circle cx="100" cy="54" r="4" fill="#e04b4b"/>`,

    coin: `<circle cx="100" cy="100" r="58" fill="#ffd36b" stroke="#e7b443" stroke-width="6"/>
      <circle cx="100" cy="100" r="42" fill="none" stroke="#e7b443" stroke-width="3"/>
      <text x="100" y="120" text-anchor="middle" font-size="58" font-weight="800" fill="#9c6b12" font-family="system-ui">$</text>`,

    house: `<path d="M40 100 L100 50 L160 100" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="56" y="96" width="88" height="70" rx="4" fill="#f3e7d3"/>
      <rect x="88" y="124" width="26" height="42" rx="3" fill="#1f8a6a"/>
      <rect x="64" y="108" width="18" height="16" rx="2" fill="#8fd5bd"/>
      <rect x="120" y="108" width="18" height="16" rx="2" fill="#8fd5bd"/>
      <rect x="128" y="58" width="12" height="26" fill="#f3e7d3"/>
      <rect x="30" y="160" width="140" height="8" rx="4" fill="#d8c6a6"/>`,

    ship: `<path d="M30 120 H170 L150 158 H50 Z" fill="#fff"/>
      <rect x="54" y="88" width="28" height="30" fill="#e04b4b"/>
      <rect x="86" y="88" width="28" height="30" fill="#ffd36b"/>
      <rect x="118" y="88" width="28" height="30" fill="#8fd5bd"/>
      <rect x="70" y="58" width="28" height="30" fill="#8fd5bd"/>
      <rect x="102" y="58" width="28" height="30" fill="#e04b4b"/>
      <path d="M20 170 q20 -10 40 0 t40 0 t40 0 t40 0" stroke="#bfeee0" stroke-width="4" fill="none"/>`,

    store: `<rect x="40" y="70" width="120" height="96" rx="8" fill="#fff"/>
      <path d="M34 72 L46 44 H154 L166 72 Z" fill="#95bf47"/>
      <path d="M34 72 q11 14 22 0 q11 14 22 0 q11 14 22 0 q11 14 22 0 q11 14 22 0 q11 14 22 0" fill="#7aa536"/>
      <rect x="58" y="96" width="38" height="28" rx="4" fill="#bfeee0"/>
      <rect x="108" y="100" width="34" height="66" rx="4" fill="#1f8a6a"/>
      <circle cx="134" cy="134" r="3" fill="#ffd36b"/>`,
  };

  /**
   * @param {string} kind
   * @param {string} [cls]
   * @returns {string} markup SVG
   */
  function art(kind, cls) {
    const body = ART[kind] || ART.tee;
    return `<svg class="${cls || 'art'}" viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
  }

  root.PayMexArt = Object.freeze({ art });
})(typeof globalThis !== 'undefined' ? globalThis : this);
