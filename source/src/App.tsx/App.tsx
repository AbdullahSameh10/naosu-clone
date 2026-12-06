type NavItem = { label: string };
type Stat = { value: string; suffix?: string; star?: boolean; label: string };
type Chip = { label: string; caption: string; className: string };

const NAV: NavItem[] = [
  { label: "Repairs" },
  { label: "Process" },
  { label: "Gallery" },
  { label: "Journal" },
  { label: "Visit" }
];

const STATS: Stat[] = [
  { value: "3,400+", label: "Pieces mended" },
  { value: "12", suffix: "yrs", label: "Of practice" },
  { value: "4.9", suffix: "\u2605", star: true, label: "412 reviews" }
];

const CHIPS: Chip[] = [
  { label: "Urushi lacquer", caption: "Cured 30 days, food safe", className: "a" },
  { label: "24k gold powder", caption: "Hand-sifted, 1g at a time", className: "b" }
];

const WORDS: string[] = [
  "Ceramics",
  "Porcelain",
  "Stoneware",
  "Glass",
  "Lacquerware",
  "Heirlooms"
];

/* ---------------- bowl geometry ----------------
   Vessel surface projected with the camera tilted ~7 degrees above the rim plane.
   alpha: 90 = rim, 179 = bottom pole.  theta: 0 = front centre, negative = left.
   The wall is a mosaic of irregular flat plates, the way a cracked glaze actually breaks. */

const CX = 500;
const CY = 205;
const RAD = 430;
const RIM_RY = 54;
const SIN_T = RIM_RY / RAD;
const COS_T = Math.sqrt(1 - SIN_T * SIN_T);
const ALPHA_END = 179;

type Pt = [number, number];

function radiusAt(alpha: number): number {
  const u = Math.max(0, (alpha - 90) / (ALPHA_END - 90));
  return RAD * (1 - 0.04 * Math.pow(u, 1.4));
}

function bowlPt(alpha: number, theta: number): Pt {
  const a = (alpha * Math.PI) / 180;
  const t = (theta * Math.PI) / 180;
  const r = radiusAt(alpha);
  return [CX + r * Math.sin(a) * Math.sin(t), CY + r * (Math.sin(a) * Math.cos(t) * SIN_T - Math.cos(a) * COS_T)];
}

function fmt(p: Pt): string {
  return `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
}

function meridian(theta: number, a0: number, a1: number, steps = 24): string {
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    out.push(`${i === 0 ? "M" : "L"}${fmt(bowlPt(a, theta))}`);
  }
  return out.join(" ");
}

function ringArc(alpha: number, thetaA: number, thetaB: number, steps = 30): string {
  const out: string[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = thetaA + ((thetaB - thetaA) * i) / steps;
    out.push(`L${fmt(bowlPt(alpha, t))}`);
  }
  return out.join(" ");
}

function platePath(thetaA: number, thetaB: number, alphaEnd: number, alphaStart = 90): string {
  const steps = 14;
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = alphaStart + ((alphaEnd - alphaStart) * i) / steps;
    out.push(`${i === 0 ? "M" : "L"}${fmt(bowlPt(a, thetaA))}`);
  }
  for (let i = steps; i >= 0; i--) {
    const a = alphaStart + ((alphaEnd - alphaStart) * i) / steps;
    out.push(`L${fmt(bowlPt(a, thetaB))}`);
  }
  return out.join(" ") + " Z";
}

function surfPath(a0: number, t0: number, a1: number, t1: number, bow: number, steps = 24): string {
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = a0 + (a1 - a0) * u;
    const t = t0 + (t1 - t0) * u + bow * Math.sin(Math.PI * u);
    out.push(`${i === 0 ? "M" : "L"}${fmt(bowlPt(a, t))}`);
  }
  return out.join(" ");
}

function tone(l: number): string {
  const c = Math.max(0.015, Math.min(0.8, l));
  const r = Math.round(255 * c);
  const g = Math.round(255 * c * 0.88);
  const b = Math.round(255 * c * 0.77);
  return `rgb(${r},${g},${b})`;
}

function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function baseLight(theta: number): number {
  const lit = 0.062 + 0.15 * Math.exp(-Math.pow((theta + 58) / 44, 2));
  const fall = 1 - 0.55 * Math.max(0, (theta + 12) / 104);
  return lit * fall;
}

type P2 = [number, number];

/* convex clip of a polygon by the half plane n.p <= c */
function clipPoly(poly: P2[], nx: number, ny: number, c: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const dp = nx * p[0] + ny * p[1] - c;
    const dq = nx * q[0] + ny * q[1] - c;
    if (dp <= 0) out.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}

/* seed points scattered over the vessel surface, in (theta, alpha) space */
function buildSeeds(): P2[] {
  const seeds: P2[] = [];
  for (let r = 0; r < 5; r++) {
    const alpha = 94 + r * 18.4;
    for (let c = 0; c < 7; c++) {
      const base = -110 + (c + (r % 2) * 0.5) * (220 / 7);
      seeds.push([
        base + (noise(r * 13.3 + c * 5.7) - 0.5) * 21,
        alpha + (noise(r * 7.9 + c * 11.1) - 0.5) * 12
      ]);
    }
  }
  return seeds;
}

const SEEDS = buildSeeds();

type Cell = { d: string; fill: string; cx: number; cy: number; pale: boolean; gold: boolean; groove: number };

function buildCells(): Cell[] {
  const box: P2[] = [
    [-115, 88],
    [115, 88],
    [115, 174],
    [-115, 174]
  ];

  const cells: Cell[] = [];
  SEEDS.forEach((seed, i) => {
    let poly = box;
    SEEDS.forEach((other, j) => {
      if (i === j) return;
      const nx = 2 * (other[0] - seed[0]);
      const ny = 2 * (other[1] - seed[1]);
      const c = other[0] * other[0] + other[1] * other[1] - seed[0] * seed[0] - seed[1] * seed[1];
      poly = clipPoly(poly, nx, ny, c);
    });
    if (poly.length < 3) return;

    let st = 0;
    let sa = 0;
    const pts = poly.map((v) => {
      st += v[0];
      sa += v[1];
      return bowlPt(v[1], v[0]);
    });
    const thetaMid = st / poly.length;
    const alphaMid = sa / poly.length;
    if (thetaMid < -96 || thetaMid > 96) return;

    const l = baseLight(thetaMid) * (0.62 + noise(i * 3.7) * 0.82) * (1 - 0.14 * ((alphaMid - 90) / 82));
    const inBreak = thetaMid > -58 && thetaMid < -18 && alphaMid > 100 && alphaMid < 146;
    const pale = inBreak;
    const chip = thetaMid > -78 && thetaMid < -50 && alphaMid > 92 && alphaMid < 106;
    const gold = false;

    cells.push({
      d: "M" + pts.map(fmt).join(" L") + " Z",
      fill: pale ? "url(#paleFill)" : chip ? "url(#paleFill)" : tone(l),
      cx: (thetaMid + 96) / 192,
      cy: (alphaMid - 90) / 84,
      pale,
      gold,
      groove: 1.7 + noise(i * 8.1) * 1.3
    });
  });
  return cells;
}

const CELLS = buildCells();

const SHARDS: string[] = [
  platePath(-57, -39, 120, 98),
  platePath(-50, -33, 146, 118),
  platePath(-71, -59, 114, 94),
  platePath(-37, -20, 134, 108),
  platePath(-45, -30, 162, 148)
];

const SILHOUETTE =
  meridian(-90, 90, ALPHA_END) +
  ringArc(ALPHA_END, -90, 90) +
  meridian(90, ALPHA_END, 90).replace(/^M/, "L") +
  " C930,277 70,277 70,205 Z";

function Bowl(): JSX.Element {
  return (
    <svg viewBox="0 0 1000 680" role="img" aria-label="Kintsugi bowl with gold-filled seams">
      <defs>
        <radialGradient id="contact" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000000" stopOpacity="0.8" />
          <stop offset="0.46" stopColor="#000000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="interior" cx="0.32" cy="0.04" r="1">
          <stop offset="0" stopColor="#8d7b64" />
          <stop offset="0.16" stopColor="#5b4c3e" />
          <stop offset="0.44" stopColor="#2a231d" />
          <stop offset="1" stopColor="#080707" />
        </radialGradient>
        <linearGradient id="innerFar" x1="0.12" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#efdfc2" stopOpacity="0.92" />
          <stop offset="0.4" stopColor="#a89178" stopOpacity="0.4" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="innerNear" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.92" />
        </linearGradient>

        <linearGradient id="paleFill" x1="0.05" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#a99d88" />
          <stop offset="0.36" stopColor="#7f7666" />
          <stop offset="0.72" stopColor="#544e44" />
          <stop offset="1" stopColor="#332f2a" />
        </linearGradient>

        <linearGradient id="gold" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#f8dcab" />
          <stop offset="0.22" stopColor="#dfae6a" />
          <stop offset="0.5" stopColor="#bb8136" />
          <stop offset="0.72" stopColor="#e7bd82" />
          <stop offset="1" stopColor="#8a5a22" />
        </linearGradient>
        <linearGradient id="goldCell" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#e8bd7c" />
          <stop offset="0.35" stopColor="#c08a3c" />
          <stop offset="0.68" stopColor="#9c6a26" />
          <stop offset="1" stopColor="#6d451a" />
        </linearGradient>

        <linearGradient id="rimLip" x1="0.03" y1="0.1" x2="0.9" y2="0.92">
          <stop offset="0" stopColor="#f8ecd6" />
          <stop offset="0.1" stopColor="#cbb9a0" />
          <stop offset="0.26" stopColor="#776855" />
          <stop offset="0.46" stopColor="#312924" />
          <stop offset="0.72" stopColor="#1a1615" />
          <stop offset="1" stopColor="#0b0908" />
        </linearGradient>

        <linearGradient id="darkR" x1="0" y1="0" x2="1" y2="0.12">
          <stop offset="0.18" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.62" stopColor="#000000" stopOpacity="0.44" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="darkB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.42" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000000" stopOpacity="0.42" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.92" />
        </linearGradient>

        <filter id="soft" x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id="soft2" x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="soft3" x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" />
        </filter>

        <clipPath id="clipWall">
          <path d={SILHOUETTE} />
        </clipPath>
        <clipPath id="clipInner">
          <ellipse cx={CX} cy={CY} rx={RAD} ry={RIM_RY} />
        </clipPath>
      </defs>

      {/* ground contact */}
      <ellipse cx="500" cy="642" rx="318" ry="22" fill="url(#contact)" filter="url(#soft)" />
      <ellipse cx="500" cy="626" rx="132" ry="10" fill="#000000" opacity="0.5" filter="url(#soft)" />

      {/* interior cavity */}
      <ellipse cx={CX} cy={CY} rx={RAD} ry={RIM_RY} fill="url(#interior)" />
      <g clipPath="url(#clipInner)">
        <path d="M70,205 C70,168 262,146 500,146 C738,146 930,168 930,205 L930,238 C740,208 260,208 70,238 Z" fill="url(#innerFar)" />
        <path d="M70,240 C260,268 740,268 930,240 L930,300 L70,300 Z" fill="url(#innerNear)" />
        <ellipse cx="452" cy="248" rx="234" ry="26" fill="#000000" opacity="0.38" filter="url(#soft)" />
        <g stroke="#cdb9a0" strokeOpacity="0.13" strokeWidth="1" fill="none">
          <path d="M196,214 C258,224 312,232 372,238" />
          <path d="M268,186 C322,196 366,208 412,220" />
          <path d="M596,226 C650,232 700,234 752,232" />
          <path d="M640,178 C692,186 740,198 786,214" />
          <path d="M362,160 C396,172 416,186 428,204" />
          <path d="M508,152 C528,168 538,184 542,202" />
          <path d="M736,214 C752,226 762,238 766,250" />
        </g>
        <g stroke="#c08d45" strokeOpacity="0.3" strokeWidth="2" fill="none">
          <path d="M404,252 C444,232 476,210 500,186" />
          <path d="M392,196 C424,214 448,236 462,258" />
        </g>
      </g>

      {/* front wall: plates */}
      <path d={SILHOUETTE} fill={tone(0.07)} />
      <g clipPath="url(#clipWall)">
        {CELLS.map((cell) => (
          <path key={`c-${cell.d}`} d={cell.d} fill={cell.fill} />
        ))}
        {SHARDS.map((d) => (
          <path key={`shard-${d}`} d={d} fill="url(#paleFill)" />
        ))}
        <path d={surfPath(96, -54, 150, -24, 10)} fill="none" stroke="url(#goldCell)" strokeWidth="18" opacity="0.95" />
        <path d={surfPath(92, -72, 116, -62, 4)} fill="none" stroke="url(#goldCell)" strokeWidth="9" opacity="0.85" />
        <rect x="0" y="0" width="1000" height="680" fill="url(#darkR)" />
        <rect x="0" y="0" width="1000" height="680" fill="url(#darkB)" />
      </g>

      {/* plate joints: dark grooves everywhere, gold only along the repair */}
      <g clipPath="url(#clipWall)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#050403" strokeOpacity="0.4">
          {CELLS.map((cell) => (
            <path key={`jd-${cell.d}`} d={cell.d} strokeWidth={cell.groove} />
          ))}
        </g>
        <g stroke="url(#gold)" opacity="0.95">
          {SHARDS.map((d) => (
            <path key={`jgs-${d}`} d={d} strokeWidth="4" />
          ))}
        </g>
        <g stroke="#ffe9c2" strokeOpacity="0.34" strokeWidth="1.3">
          {SHARDS.map((d) => (
            <path key={`jhs-${d}`} d={d} strokeWidth="1" />
          ))}
        </g>
        <g stroke="#ffe9c2" strokeOpacity="0.3" strokeWidth="1.1">
          {CELLS.filter((cell) => cell.pale).map((cell) => (
            <path key={`jh-${cell.d}`} d={cell.d} />
          ))}
        </g>
        <g stroke="url(#gold)" opacity="0.8">
          <path d="M196,300 C240,330 268,368 282,412" strokeWidth="4.6" />
          <path d="M470,246 C500,286 516,330 518,382" strokeWidth="4" />
          <path d="M612,330 C650,362 676,398 688,438" strokeWidth="3.6" />
          <path d="M760,372 C800,392 838,398 868,392" strokeWidth="3.2" />
        </g>
      </g>

      {/* rim lip */}
      <ellipse cx={CX} cy={CY} rx={RAD} ry={RIM_RY} fill="none" stroke="url(#rimLip)" strokeWidth="12" />
      <path
        d="M146,176 C236,148 356,134 466,132"
        fill="none"
        stroke="#fff3dd"
        strokeOpacity="0.62"
        strokeWidth="6"
        strokeLinecap="round"
        filter="url(#soft3)"
      />
      <path
        d="M156,178 C244,152 358,139 464,137"
        fill="none"
        stroke="#fffaf1"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M552,134 C678,138 800,158 882,194"
        fill="none"
        stroke="#d8c6ab"
        strokeOpacity="0.2"
        strokeWidth="3"
        strokeLinecap="round"
        filter="url(#soft3)"
      />
      <path
        d="M104,232 C240,272 760,272 896,232"
        fill="none"
        stroke="#f0dcc0"
        strokeOpacity="0.12"
        strokeWidth="7"
        filter="url(#soft2)"
      />

      {/* shoulder sheen and bounce */}
      <g clipPath="url(#clipWall)">
        <ellipse cx="250" cy="330" rx="190" ry="150" fill="#f4e3c8" opacity="0.11" filter="url(#soft)" />
        <path
          d="M104,262 C118,342 158,408 228,458"
          fill="none"
          stroke="#f0dfc6"
          strokeOpacity="0.26"
          strokeWidth="22"
          strokeLinecap="round"
          filter="url(#soft)"
        />
        <ellipse cx="238" cy="278" rx="56" ry="24" fill="#fff8ec" opacity="0.16" filter="url(#soft)" />
        <ellipse cx="520" cy="576" rx="230" ry="42" fill="#c98f52" opacity="0.13" filter="url(#soft)" />
      </g>

      {/* glaze grain */}
      <g clipPath="url(#clipWall)" opacity="0.07">
        <rect x="0" y="0" width="1000" height="680" filter="url(#grain)" />
      </g>
      <g clipPath="url(#clipInner)" opacity="0.07">
        <rect x="0" y="0" width="1000" height="680" filter="url(#grain)" />
      </g>
    </svg>
  );
}

function TopBar(): JSX.Element {
  return (
    <header className="topbar">
      <div className="mark">
        <b>&#9670;</b> NAOSU
      </div>
      <nav className="nav">
        {NAV.map((item) => (
          <a key={item.label} href="#">
            {item.label}
          </a>
        ))}
      </nav>
      <a className="pill outline" href="#">
        Send us your break &rarr;
      </a>
    </header>
  );
}

function Left(): JSX.Element {
  return (
    <div className="left">
      <div className="eyebrow">
        <b>&#9670;</b> Kintsugi &amp; ceramic repair studio &middot; Est. 2014
      </div>
      <h1>
        <span className="l">Broken,</span>
        <span className="l">
          made <em>golden.</em>
        </span>
      </h1>
      <p className="lead">
        We mend cherished ceramics with urushi lacquer and real gold &mdash; so the story of the break becomes the most
        beautiful part of the piece.
      </p>
      <div className="ctas">
        <a className="pill gold" href="#">
          Send us your break &rarr;
        </a>
        <a className="pill ghost" href="#">
          Explore gallery &rarr;
        </a>
      </div>
      <div className="stats">
        {STATS.map((stat) => (
          <div className="stat" key={stat.label}>
            <b>
              {stat.value}
              {stat.suffix ? stat.star ? <s>{stat.suffix}</s> : <i>{stat.suffix}</i> : null}
            </b>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Right(): JSX.Element {
  return (
    <div className="right">
      <div className="bowl">
        <Bowl />
      </div>
      {CHIPS.map((chip) => (
        <div className={`chip ${chip.className}`} key={chip.label}>
          <em>
            <s />
            {chip.label}
          </em>
          <span>{chip.caption}</span>
        </div>
      ))}
    </div>
  );
}

function Marquee({ words }: { words: string[] }): JSX.Element {
  const loop = [...words, ...words];
  return (
    <div className="marq">
      <div className="track">
        {loop.map((word, index) => (
          <span key={`${word}-${index}`}>{word}</span>
        ))}
      </div>
    </div>
  );
}

export default function App(): JSX.Element {
  return (
    <div className="page">
      <div className="panel">
        <div className="sliver" />
        <TopBar />
        <div className="body">
          <Left />
          <Right />
        </div>
        <div className="scroll">
          Scroll to discover <i />
        </div>
        <Marquee words={WORDS} />
      </div>
    </div>
  );
}
