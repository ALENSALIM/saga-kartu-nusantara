// Hand-drawn SVG emblems for every card — original silhouettes painted in
// code (no image files, no network). Each emblem is layered shapes over a
// hue-tinted sky with sun disc and strait waves, so a card reads at a glance
// even in a screenshot thumbnail.

const SHAPES = {
  bird: `<path d="M50 22 L58 38 L86 26 L64 48 L78 66 L56 56 L52 82 L46 82 L42 56 L20 66 L34 48 L12 26 L40 38 Z"/><circle cx="50" cy="34" r="6" fill="#fff3d6"/>`,
  deer: `<path d="M38 84 L42 56 L30 44 L24 24 L34 38 L40 20 L44 40 L54 40 L58 20 L62 38 L72 24 L66 44 L56 56 L60 84 L52 84 L50 64 L46 84 Z"/><circle cx="49" cy="48" r="3" fill="#fff3d6"/>`,
  turtle: `<ellipse cx="50" cy="58" rx="30" ry="20"/><circle cx="82" cy="52" r="8"/><path d="M28 72 L18 84 L34 82 Z M72 72 L82 84 L66 82 Z"/><path d="M35 48 L50 40 L65 48 L60 64 L40 64 Z" fill="#fff3d6" opacity=".55"/>`,
  fish: `<path d="M14 52 Q40 28 66 44 L86 30 L80 52 L86 74 L66 60 Q40 76 14 52 Z"/><circle cx="32" cy="48" r="4" fill="#fff3d6"/><path d="M44 40 Q52 52 44 64" stroke="#fff3d6" stroke-width="3" fill="none" opacity=".7"/>`,
  tiger: `<circle cx="50" cy="52" r="26"/><path d="M28 36 L22 18 L40 28 Z M72 36 L78 18 L60 28 Z"/><path d="M34 44 L44 48 M66 44 L56 48 M50 30 L50 40" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="52" r="3.5" fill="#fff3d6"/><circle cx="59" cy="52" r="3.5" fill="#fff3d6"/><path d="M44 66 Q50 70 56 66" stroke="#fff3d6" stroke-width="3" fill="none"/>`,
  ape: `<circle cx="50" cy="46" r="24"/><circle cx="26" cy="44" r="9"/><circle cx="74" cy="44" r="9"/><ellipse cx="50" cy="56" rx="14" ry="11" fill="#fff3d6" opacity=".8"/><circle cx="42" cy="44" r="3.5" fill="#2b1c10"/><circle cx="58" cy="44" r="3.5" fill="#2b1c10"/><path d="M30 78 Q50 66 70 78 L74 90 L26 90 Z"/>`,
  croc: `<path d="M8 62 L34 50 L58 44 L92 52 L92 60 L58 62 L36 70 L14 72 Z"/><path d="M30 50 L36 40 L42 50 L48 40 L54 48" fill="#fff3d6" opacity=".8"/><circle cx="66" cy="48" r="3.5" fill="#fff3d6"/><path d="M70 58 L74 64 L78 58 L82 64 L86 58" stroke="#fff3d6" stroke-width="2.5" fill="none"/>`,
  dragon: `<path d="M22 78 Q14 44 40 34 Q58 26 62 12 L74 22 L64 30 Q84 40 80 62 Q76 80 56 82 L60 68 Q44 70 40 56 Q36 72 22 78 Z"/><circle cx="66" cy="26" r="3.5" fill="#fff3d6"/><path d="M30 44 L18 34 L34 32 Z M44 30 L36 16 L52 24 Z" fill="#fff3d6" opacity=".75"/>`,
  rhino: `<path d="M16 74 L22 48 Q40 34 62 40 L84 30 L78 52 Q86 66 74 76 L62 76 L60 62 L40 62 L38 76 L24 76 Z"/><path d="M80 34 L92 14 L88 40 Z" fill="#fff3d6"/><circle cx="68" cy="48" r="3.5" fill="#fff3d6"/>`,
  elephant: `<path d="M24 78 L26 44 Q30 28 52 28 Q76 28 78 50 L76 78 L64 78 L62 60 L44 60 L42 78 Z"/><path d="M76 44 Q90 52 86 72 Q84 82 76 80 Q82 64 70 56 Z"/><ellipse cx="46" cy="46" rx="13" ry="16" fill="#fff3d6" opacity=".5"/><circle cx="66" cy="42" r="3.5" fill="#fff3d6"/>`,
  wave: `<path d="M10 70 Q26 40 50 44 Q78 48 74 30 Q90 44 84 66 Q78 84 52 82 Q24 80 10 70 Z"/><path d="M18 78 Q34 68 50 76 Q66 84 82 74" stroke="#fff3d6" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  lotus: `<path d="M50 24 Q62 44 50 62 Q38 44 50 24 Z"/><path d="M24 40 Q44 44 48 64 Q30 62 24 40 Z M76 40 Q56 44 52 64 Q70 62 76 40 Z"/><path d="M16 70 Q50 84 84 70 L78 80 Q50 90 22 80 Z" fill="#fff3d6" opacity=".7"/>`,
  wind: `<path d="M14 38 Q44 26 66 36 Q84 44 76 56 Q70 64 60 58" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M10 60 Q38 50 58 58 Q72 64 66 74" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/><path d="M22 80 Q44 72 62 78" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`,
  fog: `<path d="M14 40 Q34 30 52 38 Q72 30 86 40 L86 50 L14 50 Z" opacity=".85"/><path d="M20 58 Q40 50 58 56 Q74 50 82 58 L82 66 L20 66 Z" opacity=".6"/><path d="M28 74 Q46 68 62 72 L62 79 L28 79 Z" opacity=".4"/>`,
  arrows: `<path d="M28 14 L36 40 L30 40 L38 62 L32 62 L40 86 L24 86 L28 62 L22 62 L30 40 L24 40 Z"/><path d="M52 10 L60 36 L54 36 L62 58 L56 58 L64 84 L48 84 L52 58 L46 58 L54 36 L48 36 Z" opacity=".8"/><path d="M74 16 L82 40 L76 40 L84 60 L78 60 L85 84 L70 84 L74 60 L68 60 L76 40 L70 40 Z" opacity=".6"/>`,
  bolt: `<path d="M56 6 L26 54 L46 54 L38 92 L74 40 L52 40 Z"/>`,
  lantern: `<rect x="36" y="26" width="28" height="44" rx="12"/><rect x="42" y="16" width="16" height="8" rx="3"/><rect x="42" y="72" width="16" height="8" rx="3"/><circle cx="50" cy="48" r="10" fill="#fff3d6"/><path d="M50 84 L50 94 M42 94 L58 94" stroke-width="4" stroke-linecap="round"/>`,
  keris: `<path d="M50 8 Q60 24 50 38 Q62 52 50 66 L50 78 L44 78 L44 66 Q34 52 44 38 Q36 24 50 8 Z"/><rect x="34" y="78" width="32" height="6" rx="3"/><rect x="45" y="84" width="10" height="12" rx="3" fill="#fff3d6" opacity=".85"/>`,
};

/** Painted art panel for a card: sky gradient, sun, emblem, strait waves. */
export function cardArt(card) {
  const h = card.hue;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${h} 72% 62%)"/>
      <stop offset=".62" stop-color="hsl(${(h + 36) % 360} 68% 42%)"/>
      <stop offset="1" stop-color="hsl(${(h + 70) % 360} 64% 28%)"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#sky-${card.id})"/>
    <circle cx="78" cy="20" r="11" fill="#ffe9b8" opacity=".92"/>
    <circle cx="18" cy="16" r="2.2" fill="#ffffff" opacity=".8"/>
    <circle cx="30" cy="10" r="1.6" fill="#ffffff" opacity=".7"/>
    <g fill="hsl(${h} 55% 16%)" stroke="hsl(${h} 55% 16%)">${SHAPES[card.emblem] || SHAPES.wave}</g>
    <path d="M0 88 Q14 80 28 88 Q42 96 56 88 Q70 80 84 88 Q94 93 100 88 L100 100 L0 100 Z" fill="hsl(196 70% 24%)" opacity=".82"/>
    <path d="M0 93 Q16 86 32 93 Q48 100 64 93 Q80 86 100 93" stroke="#bfe9ff" stroke-width="2" fill="none" opacity=".65"/>
  </svg>`;
}

/** Card back: batik diamond over deep teal, gold trim. */
export function cardBack() {
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="100" height="140" fill="#123c40"/>
    <g fill="none" stroke="#d9a441" stroke-width="2" opacity=".85">
      <path d="M50 14 L86 70 L50 126 L14 70 Z"/>
      <path d="M50 34 L70 70 L50 106 L30 70 Z"/>
      <circle cx="50" cy="70" r="13"/>
    </g>
    <circle cx="50" cy="70" r="5" fill="#ffb703"/>
    <g fill="#2a7f76"><circle cx="50" cy="14" r="4"/><circle cx="86" cy="70" r="4"/><circle cx="50" cy="126" r="4"/><circle cx="14" cy="70" r="4"/></g>
  </svg>`;
}

/** Hero portrait: lighthouse keeper (player) vs wave-crowned king (enemy). */
export function heroArt(side) {
  if (side === 'player') {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="#0e4d5c"/>
      <path d="M62 8 L100 26 L62 38 Z" fill="#ffe9b8" opacity=".55"/>
      <path d="M42 92 L47 34 L61 34 L66 92 Z" fill="#f4ead5"/>
      <path d="M45 58 L63 58 L64 70 L44 70 Z M47 40 L61 40 L62 48 L46 48 Z" fill="#c1443c"/>
      <rect x="46" y="22" width="16" height="12" fill="#ffb703"/>
      <path d="M42 22 L66 22 L54 10 Z" fill="#7a2e2a"/>
      <path d="M0 92 Q16 84 32 92 Q48 100 64 92 Q80 84 100 92 L100 100 L0 100 Z" fill="#08303c"/>
      <circle cx="24" cy="30" r="9" fill="#f2c894"/><path d="M13 28 Q24 14 35 28 L35 32 L13 32 Z" fill="#8a5a2b"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#1d2b53"/>
    <circle cx="50" cy="46" r="24" fill="#7fb2c9"/>
    <path d="M28 34 L34 12 L46 28 L54 8 L62 28 L74 14 L72 36 Q50 26 28 34 Z" fill="#d9a441"/>
    <circle cx="41" cy="46" r="3.4" fill="#10233a"/><circle cx="59" cy="46" r="3.4" fill="#10233a"/>
    <path d="M38 62 Q50 54 62 62 Q56 72 50 68 Q44 72 38 62 Z" fill="#eaf6ff"/>
    <path d="M18 92 Q26 66 40 74 Q50 60 60 74 Q74 66 82 92 Z" fill="#14586e"/>
    <path d="M0 92 Q16 84 32 92 Q48 100 64 92 Q80 84 100 92 L100 100 L0 100 Z" fill="#0a1f3a"/>
  </svg>`;
}

/** Title-screen scene: strait at dusk, lighthouse, garuda, twin fleets. */
export function titleScene() {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1d2b53"/><stop offset=".45" stop-color="#7a3b5e"/>
        <stop offset=".72" stop-color="#e07a3f"/><stop offset="1" stop-color="#f2b04e"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#14606e"/><stop offset="1" stop-color="#06222e"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="500" fill="url(#dusk)"/>
    <circle cx="640" cy="468" r="86" fill="#ffd98a"/>
    <circle cx="640" cy="468" r="120" fill="#ffb703" opacity=".22"/>
    <g fill="#ffffff"><circle cx="140" cy="80" r="2.4"/><circle cx="320" cy="140" r="1.8"/><circle cx="980" cy="90" r="2.2"/><circle cx="1120" cy="170" r="1.7"/><circle cx="760" cy="60" r="1.9"/><circle cx="520" cy="110" r="1.6"/></g>
    <path d="M0 500 L240 392 L430 500 Z" fill="#243b4a"/>
    <path d="M850 500 L1080 378 L1280 500 Z" fill="#1b3040"/>
    <rect y="492" width="1280" height="228" fill="url(#sea)"/>
    <g stroke="#9fd8e8" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round">
      <path d="M80 560 Q140 546 200 560 Q260 574 320 560"/>
      <path d="M880 590 Q950 574 1020 590 Q1090 606 1160 590"/>
      <path d="M420 640 Q500 624 580 640 Q660 656 740 640"/>
      <path d="M180 672 Q240 660 300 672"/>
      <path d="M1020 668 Q1090 654 1160 668"/>
    </g>
    <path d="M596 492 L684 492 L700 540 L580 540 Z" fill="#ffd98a" opacity=".35"/>
    <g>
      <path d="M196 492 L212 356 L244 356 L260 492 Z" fill="#f4ead5"/>
      <path d="M204 420 L252 420 L255 448 L201 448 Z M209 378 L247 378 L249 396 L207 396 Z" fill="#c1443c"/>
      <rect x="210" y="330" width="36" height="26" fill="#ffb703"/>
      <path d="M202 330 L254 330 L228 304 Z" fill="#7a2e2a"/>
      <path d="M246 336 L520 396 L246 420 Z" fill="#ffe9b8" opacity=".30"/>
    </g>
    <g fill="#14202e">
      <path d="M640 150 L668 196 L760 158 L688 222 L724 276 L656 238 L646 322 L630 322 L620 238 L552 276 L588 222 L516 158 L608 196 Z"/>
      <circle cx="640" cy="196" r="17" fill="#f2b04e"/>
    </g>
    <g>
      <path d="M330 596 L470 596 L442 630 L360 630 Z" fill="#5a3a22"/>
      <rect x="396" y="520" width="7" height="78" fill="#3c2716"/>
      <path d="M403 524 L462 588 L403 588 Z" fill="#f4ead5"/>
      <path d="M396 532 L348 588 L396 588 Z" fill="#c1443c"/>
    </g>
    <g>
      <path d="M820 610 L950 610 L926 642 L846 642 Z" fill="#2c3e50"/>
      <rect x="880" y="536" width="7" height="76" fill="#1a2733"/>
      <path d="M887 540 L942 602 L887 602 Z" fill="#7fb2c9"/>
      <path d="M880 548 L838 602 L880 602 Z" fill="#1d2b53"/>
    </g>
  </svg>`;
}
