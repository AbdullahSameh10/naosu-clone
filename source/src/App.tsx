import { BOWL_IMAGE } from "./bowlAsset";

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

function TopBar(): JSX.Element {
  return (
    <header className="topbar">
      <div className="mark">
        <b>&#9670;</b> TSUGU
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
        <div className="bowl-pool" />
        <img src={BOWL_IMAGE} alt="Kintsugi bowl with gold-filled seams" />
        <div className="bowl-shadow" />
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
