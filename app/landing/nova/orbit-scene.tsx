/**
 * Original hero artwork: a cratered ringed planet in front of lime flame clouds,
 * small moons, two server "satellites" and slate cumulus along the bottom.
 * Inline SVG only. Filtered cloud groups are static; only small unfiltered groups
 * (stars, moons, satellites) are animated through CSS in orbit.css.
 * All positions are deterministic so SSR and the client render the same markup.
 */

const W = 1600;
const H = 800;

// Small seeded generator (mulberry32) so star positions are stable across renders.
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

const STARS = (() => {
  const rnd = seeded(20261207);
  return Array.from({ length: 60 }, (_, i) => ({
    x: round(rnd() * W),
    y: round(210 + rnd() * 260),
    r: round(0.7 + rnd() * 1.5),
    o: round(0.35 + rnd() * 0.55),
    twinkle: i % 2 === 0,
    delay: round(rnd() * 6),
    dur: round(3 + rnd() * 4),
  }));
})();

// Soft plumes rising from behind the planet: hand-drawn, asymmetric, no repeated shape.
const PLUMES: { d: string; grad: string; o: number }[] = [
  { d: "M650 590C610 480 700 410 640 330C600 270 640 225 585 165C690 230 770 300 745 395C728 465 800 520 860 590Z", grad: "orbit-plume-a", o: 0.55 },
  { d: "M790 590C765 490 860 435 885 355C905 305 880 262 935 210C965 300 1055 345 1025 435C1008 495 1065 545 1100 590Z", grad: "orbit-plume-b", o: 0.45 },
  { d: "M410 600C395 535 470 490 482 425C490 385 470 352 505 318C545 372 610 425 585 490C572 530 625 565 665 600Z", grad: "orbit-plume-b", o: 0.38 },
  { d: "M880 590C860 480 912 385 868 290C848 240 880 185 855 105C940 185 972 280 950 365C935 440 975 515 1000 590Z", grad: "orbit-plume-a", o: 0.42 },
  { d: "M1110 600C1098 540 1160 505 1170 450C1175 418 1158 395 1186 365C1225 412 1268 455 1252 510C1241 550 1280 572 1305 600Z", grad: "orbit-plume-a", o: 0.33 },
];

type Puff = [number, number, number];

// Cumulus rows across the full width: deterministic, varied radii.
function row(y: number, step: number, rMin: number, rMax: number, seed: number): Puff[] {
  const rnd = seeded(seed);
  const out: Puff[] = [];
  for (let x = -90; x < W + 140; x += step) {
    const r = rMin + rnd() * (rMax - rMin);
    out.push([round(x + (rnd() - 0.5) * step * 0.5), round(y + (rnd() - 0.5) * 46), round(r)]);
  }
  return out;
}
const CLOUD_BACK = row(655, 150, 105, 165, 11);
const CLOUD_MID = row(715, 165, 120, 175, 23);
const CLOUD_FRONT = row(800, 175, 130, 190, 37);

function Puffs({ puffs, fill, dx = 0, dy = 0 }: { puffs: Puff[]; fill: string; dx?: number; dy?: number }) {
  return (
    <g fill={fill}>
      {puffs.map(([cx, cy, r], i) => <circle key={i} cx={cx + dx} cy={cy + dy} r={r} />)}
    </g>
  );
}

const MOONS = [
  { x: 330, y: 430, r: 17, c1: "#3a4558", c2: "#161c27", cls: "orbit-moon-a" },
  { x: 1290, y: 400, r: 12, c1: "#46506a", c2: "#171d29", cls: "orbit-moon-b" },
  { x: 1185, y: 560, r: 7, c1: "#5a6682", c2: "#1d2432", cls: "orbit-moon-c" },
  { x: 250, y: 545, r: 6, c1: "#4d5870", c2: "#1a202c", cls: "orbit-moon-d" },
  { x: 1450, y: 505, r: 9, c1: "#3f4a60", c2: "#151b26", cls: "orbit-moon-e" },
];

function Satellite() {
  return (
    <g>
      <line x1="0" y1="-9" x2="0" y2="-19" stroke="#c6f35c" strokeWidth="1.4" />
      <circle cx="0" cy="-20" r="2" fill="#c6f35c" />
      <rect x="-46" y="-6" width="30" height="12" rx="1.5" fill="#2a3a66" stroke="#4d9bff" strokeWidth="1" />
      <rect x="16" y="-6" width="30" height="12" rx="1.5" fill="#2a3a66" stroke="#4d9bff" strokeWidth="1" />
      <path d="M-31 -6V6M-21 -6V6M21 -6V6M31 -6V6" stroke="#4d9bff" strokeWidth=".8" opacity=".7" />
      <rect x="-16" y="-10" width="32" height="20" rx="4" fill="#1b2231" stroke="#8b94a8" strokeWidth="1.2" />
      <rect x="-11" y="-4" width="14" height="2.4" rx="1" fill="#3a4558" />
      <rect x="-11" y="1" width="14" height="2.4" rx="1" fill="#3a4558" />
      <circle className="orbit-blink" cx="9" cy="0" r="2.6" fill="#c6f35c" />
    </g>
  );
}

export default function OrbitScene() {
  return (
    <svg
      className="orbit-scene"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="orbit-paint" x="-10%" y="-20%" width="120%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="3.2" />
        </filter>
        <filter id="orbit-soft" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="14" />
        </filter>
        <filter id="orbit-plume" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.005 0.009" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="13" />
        </filter>
        <linearGradient id="orbit-plume-a" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8fbf3a" stopOpacity=".5" />
          <stop offset="0.45" stopColor="#c6f35c" stopOpacity=".25" />
          <stop offset="1" stopColor="#c6f35c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="orbit-plume-b" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#c6f35c" stopOpacity=".4" />
          <stop offset="0.5" stopColor="#c6f35c" stopOpacity=".4" />
          <stop offset="1" stopColor="#8fbf3a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="orbit-planet" cx="0.38" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#1f2a3b" />
          <stop offset="0.55" stopColor="#121923" />
          <stop offset="1" stopColor="#0d1118" />
        </radialGradient>
        <radialGradient id="orbit-rim" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.9" stopColor="#c6f35c" stopOpacity="0" />
          <stop offset="1" stopColor="#c6f35c" stopOpacity=".55" />
        </radialGradient>
        <radialGradient id="orbit-glow" cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#c6f35c" stopOpacity=".22" />
          <stop offset="0.6" stopColor="#8fbf3a" stopOpacity=".08" />
          <stop offset="1" stopColor="#8fbf3a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="orbit-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10161f" stopOpacity="0" />
          <stop offset="1" stopColor="#06080b" stopOpacity="1" />
        </linearGradient>
        <clipPath id="orbit-planet-clip"><circle cx="0" cy="0" r="225" /></clipPath>
      </defs>

      {/* Stars: small circles, half of them twinkle (opacity only). */}
      <g className="orbit-stars">
        {STARS.map((s, i) => (
          <circle
            key={i}
            className={s.twinkle ? "orbit-star orbit-twinkle" : "orbit-star"}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fff"
            opacity={s.o}
            style={s.twinkle ? { animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` } : undefined}
          />
        ))}
      </g>

      {/* Faint wide halo behind the planet (gradient only, no filter). */}
      <ellipse cx="800" cy="520" rx="760" ry="300" fill="url(#orbit-glow)" />

      {/* Soft plumes behind the planet: static, painterly filter. */}
      <g filter="url(#orbit-plume)">
        {PLUMES.map((f, i) => <path key={i} d={f.d} fill={`url(#${f.grad})`} opacity={f.o} />)}
      </g>

      {/* Moons drift a few pixels (unfiltered groups). */}
      {MOONS.map((m, i) => (
        <g key={i} className={`orbit-moon ${m.cls}`}>
          <circle cx={m.x} cy={m.y} r={m.r} fill={m.c2} />
          <circle cx={m.x - m.r * 0.25} cy={m.y - m.r * 0.25} r={m.r * 0.78} fill={m.c1} opacity=".75" />
          <circle cx={m.x + m.r * 0.2} cy={m.y + m.r * 0.15} r={m.r * 0.22} fill="#0b0f16" opacity=".55" />
        </g>
      ))}

      {/* Planet with ring: back half behind, front half in front. */}
      <g transform="translate(800 560) scale(1.5)">
        <g transform="rotate(-14)">
          <path d="M-300 0A300 64 0 0 1 300 0" fill="none" stroke="#c6f35c" strokeOpacity=".55" strokeWidth="1.6" />
          <path d="M-316 0A316 70 0 0 1 316 0" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth=".7" />
          <path d="M-270 0A270 56 0 0 1 270 0" fill="none" stroke="#c6f35c" strokeOpacity=".3" strokeWidth=".7" />
        </g>
        <circle r="150" fill="url(#orbit-planet)" />
        <g clipPath="url(#orbit-planet-clip)" transform="scale(.6667)">
          <g transform="scale(1.5)">
            <ellipse cx="-50" cy="-40" rx="34" ry="22" fill="#0a0e14" opacity=".55" transform="rotate(-20 -50 -40)" />
            <ellipse cx="-47" cy="-45" rx="30" ry="17" fill="#222d3f" opacity=".5" transform="rotate(-20 -47 -45)" />
            <ellipse cx="60" cy="-70" rx="20" ry="12" fill="#0a0e14" opacity=".5" transform="rotate(10 60 -70)" />
            <ellipse cx="25" cy="30" rx="44" ry="26" fill="#0a0e14" opacity=".5" transform="rotate(-8 25 30)" />
            <ellipse cx="27" cy="25" rx="39" ry="21" fill="#202b3c" opacity=".45" transform="rotate(-8 27 25)" />
            <ellipse cx="-85" cy="55" rx="16" ry="10" fill="#0a0e14" opacity=".5" />
            <ellipse cx="90" cy="60" rx="24" ry="14" fill="#0a0e14" opacity=".45" transform="rotate(25 90 60)" />
            <ellipse cx="-10" cy="105" rx="30" ry="12" fill="#0a0e14" opacity=".5" />
            <circle cx="60" cy="50" r="170" fill="#04060a" opacity=".38" />
          </g>
        </g>
        <circle r="150" fill="url(#orbit-rim)" />
        <path d="M-132 -66A150 150 0 0 1 20 -148" fill="none" stroke="#c6f35c" strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" />
        <g transform="rotate(-14)">
          <path d="M-300 0A300 64 0 0 0 300 0" fill="none" stroke="#c6f35c" strokeOpacity=".9" strokeWidth="1.8" />
          <path d="M-316 0A316 70 0 0 0 316 0" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth=".7" />
          <path d="M-270 0A270 56 0 0 0 270 0" fill="none" stroke="#c6f35c" strokeOpacity=".5" strokeWidth=".7" />
        </g>
      </g>

      {/* Satellites: server nodes flying slowly across (unfiltered, CSS transform). */}
      <g className="orbit-sat orbit-sat-a"><g transform="translate(0 0) scale(.9)"><Satellite /></g></g>
      <g className="orbit-sat orbit-sat-b"><g transform="scale(.65)"><Satellite /></g></g>

      {/* Cumulus banks: static filtered groups, back to front, slate tops and near-black shadows. */}
      <g filter="url(#orbit-soft)" opacity=".9">
        <Puffs puffs={CLOUD_BACK} fill="#10161f" dy={16} />
        <Puffs puffs={CLOUD_BACK} fill="#3a4c66" dx={-6} dy={4} />
        <Puffs puffs={CLOUD_BACK} fill="#182130" dy={-8} />
        <Puffs puffs={CLOUD_BACK} fill="#212c3c" dx={-10} dy={-26} />
        <Puffs puffs={CLOUD_BACK} fill="#2b394d" dx={-14} dy={-44} />
      </g>
      <g filter="url(#orbit-paint)">
        <Puffs puffs={CLOUD_MID} fill="#10161f" dy={16} />
        <Puffs puffs={CLOUD_MID} fill="#3a4c66" dx={-4} dy={4} />
        <Puffs puffs={CLOUD_MID} fill="#182130" dy={-6} />
        <Puffs puffs={CLOUD_MID} fill="#212c3c" dx={-10} dy={-22} />
        <Puffs puffs={CLOUD_MID} fill="#2b394d" dx={-14} dy={-40} />
      </g>
      <g filter="url(#orbit-paint)">
        <Puffs puffs={CLOUD_FRONT} fill="#10161f" dy={14} />
        <Puffs puffs={CLOUD_FRONT} fill="#3a4c66" dy={2} />
        <Puffs puffs={CLOUD_FRONT} fill="#182130" dy={-6} />
        <Puffs puffs={CLOUD_FRONT} fill="#212c3c" dx={-10} dy={-24} />
        <Puffs puffs={CLOUD_FRONT} fill="#2b394d" dx={-14} dy={-40} />
      </g>

      <rect x="0" y={H - 120} width={W} height="120" fill="url(#orbit-floor)" />
    </svg>
  );
}
