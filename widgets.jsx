/* Interaktivni moduli za članke. Dizajn: zenica (teget, akva, bela). React 18 UMD, bez drugih biblioteka. */
const { useState, useEffect, useMemo, useRef } = React;
const fmt = (x, d = 2) => x.toFixed(d).replace(".", ",").replace(/^-/, "−");
const sgn = (x, d = 2) => (x > 0 ? "+" : "") + fmt(x, d);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const INDEXES = [1.5, 1.6, 1.67, 1.74];

/* ---------- zajednički delovi ---------- */
function Slider({ id, label, value, min, max, step = 1, onChange, out, hint }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="w-ctl">
      <div className="w-ctl-h"><label htmlFor={id}>{label}</label><output htmlFor={id} className="w-num">{out}</output></div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} style={{ "--pct": pct + "%" }} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <div className="w-shint">{hint}</div>}
    </div>
  );
}
function Toggle({ id, label, sub, on, onChange }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={on} className={"w-tog" + (on ? " on" : "")} onClick={() => onChange(!on)}>
      <span><b>{label}</b><small>{sub}</small></span>
      <span className="w-sw" aria-hidden="true"><em>{on ? "Da" : "Ne"}</em><span className="w-tog-box"><span /></span></span>
    </button>
  );
}
function Head({ kick, title, sub, id }) {
  return (<div className="w-head">{kick && <p className="w-kick">{kick}</p>}<h2 id={id}>{title}</h2>{sub && <p className="w-sub">{sub}</p>}</div>);
}
function Note({ children }) { return <aside className="w-warn" role="note">{children}</aside>; }
const DISC = "Ovo je okvirna preporuka. Ne zamenjuje pregled ni merenje kod optičara.";

/* ---------- 1. Decision Engine ---------- */
const CORR = ["Bez dioptrije", "Slaba", "Srednja", "Jaka"];
const CORR_HINT = ["ravno staklo", "do oko ±2,00", "oko ±2,00 do ±5,00", "iznad oko ±5,00"];
const SCEN = ["Posao za ekranom", "Napolju na suncu", "Vožnja", "Svašta pomalo"];
function decide({ hours, corr, scen, astig, glare }) {
  let index;
  if (corr === 0) index = "Ravno staklo. Plastika otporna na udarce samo za sport ili decu.";
  else if (corr === 1) index = "Obično staklo (1.50). Tanje ti ne treba.";
  else if (corr === 2) index = astig ? "1.67, jer ti staklo za astigmatizam dodaje debljinu. 1.60 samo uz mali okvir." : "1.60, a 1.67 ako uzmeš veći okvir.";
  else index = astig ? "Najtanje staklo (1.74) i mali okvir." : "Vrlo tanko staklo (1.67 ili 1.74) i mali okvir.";
  if (corr >= 1 && astig && corr < 3) index += " Traži ravnije staklo.";
  let setup, coating, trap, blue;
  if (scen === 0) {
    setup = "Jedan par za rad: providno staklo, sloj protiv odsjaja i sloj protiv otisaka." + (hours >= 6 ? " Uz to pauze od 20 sekundi na svakih 20 minuta i monitor čiji je vrh u visini očiju." : "");
    coating = "Sloj protiv odsjaja i sloj protiv otisaka.";
    trap = hours >= 6 ? "Plaćaš filter za plavu svetlost, a pauze i pregled preskačeš." : "Paket „za ekran“ koji ti ne treba uz ovoliko sati.";
  } else if (scen === 1) {
    setup = "Naočare za sunce sa oznakom UV400: stepen 3 za jako sunce, stepen 2 za oblačan dan." + (corr > 0 ? " Uzmi sunčane naočare sa svojom jačinom, a ne obične sa tamnim staklom." : "");
    coating = "Oznaka UV400 i sloj protiv odsjaja sa unutrašnje strane.";
    trap = "Tamno staklo bez oznake UV400. Zenica se širi, pa uđe više štetnih zraka nego bez naočara.";
  } else if (scen === 2) {
    setup = "Dva para: providan sa slojem protiv odsjaja za noć i sunčani (stepen 2–3) za dan. Polarizovano staklo, koje gasi odsjaj, probaj u svom autu.";
    coating = "Noću je najvažniji sloj protiv odsjaja. Dodaj i sloj protiv otisaka.";
    trap = "Staklo koje tamni na suncu slabo potamni iza vetrobrana, a stepen 4 nije za vožnju.";
  } else {
    setup = "Dva para: providan za rad i sunčani sa UV400.";
    coating = "Sloj protiv odsjaja na radnom paru, UV400 na sunčanom.";
    trap = "Jedan par za sve ne odgovara nijednoj situaciji dobro.";
  }
  if (corr === 3) trap = "Veliki okvir uz jako staklo daje debelu ivicu, kao dno flaše. " + trap;
  if (astig && corr > 0) trap += " Loše postavljeno staklo kvari više nego što bilo koji sloj popravi.";
  if (glare) coating += " Zbog odsjaja je prvi izbor sloj protiv odsjaja. Probaj pre nego što platiš više.";
  if (hours < 4) blue = { v: "ne treba", t: "Uz ovoliko sati filter za plavu svetlost ti ne treba." };
  else if (hours < 9) blue = { v: "nije potreban", t: "Ako ga ipak uzmeš, ne plaćaj više nego za dobar sloj protiv odsjaja. Nema dokaza da pomaže." };
  else blue = { v: "prvo pregled", t: "Ako te oči peku ili boli glava, treba ti provera vida i pauze, a ne filter." };
  const nots = [];
  if (scen === 0 && hours < 4) nots.push("Paket „za ekran“ uz manje od 4 sata dnevno.");
  if (corr === 0) nots.push("Stakla sa jačinom koju nemaš.");
  if (corr === 1) nots.push("Staklo 1.74: plaćaš tankoću koja ti ne treba.");
  if (scen === 1) nots.push("Stepen 4: nije za grad ni za vožnju.");
  if (scen === 2) nots.push("Staklo koje tamni na suncu umesto sunčanih naočara u autu.");
  if (scen === 3) nots.push("Jedan par za sve, bez kompromisa.");
  return { index, setup, coating, trap, blue, notFor: nots.slice(0, 2), exam: hours >= 10 };
}
function Engine() {
  const [s, setS] = useState({ hours: 8, corr: 1, scen: 0, astig: false, glare: false });
  const set = (k) => (v) => setS((o) => ({ ...o, [k]: v }));
  const r = useMemo(() => decide(s), [s]);
  return (
    <section className="w-box" aria-labelledby="h-engine">
      <Head id="h-engine" title="Šta ti zapravo treba" sub="Pomeri klizače i dobićeš preporuku." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="s-hours" label="Sati dnevno pred ekranom" min={0} max={14} value={s.hours} onChange={set("hours")} out={s.hours + " h"} hint="Radni dan, ne vikend." />
          <Slider id="s-corr" label="Jačina stakla" min={0} max={3} value={s.corr} onChange={set("corr")} out={CORR[s.corr]} hint={CORR_HINT[s.corr]} />
          <Slider id="s-scen" label="Gde ih najviše nosiš" min={0} max={3} value={s.scen} onChange={set("scen")} out={SCEN[s.scen]} hint="Biraj situaciju u kojoj ih nosiš najviše." />
          <div className="w-togs">
            <Toggle id="t-astig" label="Astigmatizam" sub="na receptu piše CYL (oko nije sasvim okruglo)" on={s.astig} onChange={set("astig")} />
            <Toggle id="t-glare" label="Smeta ti odsjaj" sub="zasenjuju te svetla i farovi" on={s.glare} onChange={set("glare")} />
          </div>
        </div>
        <div className="w-out" aria-live="polite">
          <div className="w-out-top"><span className="w-kick">Preporuka</span><span className="w-pill">Plava svetlost: {r.blue.v}</span></div>
          <div key={JSON.stringify(s)} className="w-fade">
            <p className="w-main">{r.setup}</p>
            <dl>
              <div><dt>Koliko tanko staklo</dt><dd>{r.index}</dd></div>
              <div><dt>Šta uzeti</dt><dd>{r.coating}</dd></div>
              <div className="w-bad"><dt>Na šta paziti</dt><dd>{r.trap}</dd></div>
            </dl>
            {r.exam && <p className="w-exam"><b>Prvo pregled.</b> Uz 10 i više sati pred ekranom, tegobe se ne rešavaju izborom stakla.</p>}
          </div>
          <p className="w-fine">{DISC}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. PD, prizma, debljina ---------- */
function LensCalc() {
  const [pd, setPd] = useState(62), [lw, setLw] = useState(52), [br, setBr] = useState(18), [pw, setPw] = useState(-4);
  const dec = (lw + br - pd) / 2, adec = Math.abs(dec), prism = (adec / 10) * Math.abs(pw);
  const h = lw / 2 + adec, minus = pw < 0, base = minus ? 1.5 : 1.0;
  const vals = INDEXES.map((n) => base + (h * h * Math.abs(pw)) / (2000 * (n - 1)));
  const vmax = Math.max(...vals, 8);
  const sc = 2.2, W = (2 * lw + br) * sc, ox = (360 - W) / 2;
  const cx1 = ox + (lw / 2) * sc, cx2 = ox + (lw + br + lw / 2) * sc, mid = ox + W / 2;
  const p1 = mid - (pd / 2) * sc, p2 = mid + (pd / 2) * sc;
  const hi = prism > 1;
  return (
    <section className="w-box" aria-labelledby="h-calc">
      <Head id="h-calc" title="Debljina stakla za tvoj okvir" sub="Unesi mere okvira (oznaka tipa 52□18-140) i razmak svojih zenica. Računamo da je sredina stakla u sredini okvira." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="c-pd" label="Razmak zenica (PD)" min={54} max={74} value={pd} onChange={setPd} out={pd + " mm"} />
          <Slider id="c-lw" label="Širina stakla" min={44} max={60} value={lw} onChange={setLw} out={lw + " mm"} />
          <Slider id="c-br" label="Most" min={14} max={24} value={br} onChange={setBr} out={br + " mm"} />
          <Slider id="c-pw" label="Jačina stakla" min={-10} max={8} step={0.25} value={pw} onChange={setPw} out={sgn(pw) + " D"} />
        </div>
        <div className="w-out">
          <svg viewBox="0 0 360 120" role="img" aria-label={`Centri stakala i zenice. Pomak ${fmt(adec, 1)} milimetara po oku.`} className="w-svg">
            <rect x={ox} y="18" width={lw * sc} height="76" fill="none" stroke="#fff" strokeWidth="1.5" />
            <rect x={ox + (lw + br) * sc} y="18" width={lw * sc} height="76" fill="none" stroke="#fff" strokeWidth="1.5" />
            <line x1={ox + lw * sc} y1="46" x2={ox + (lw + br) * sc} y2="46" stroke="#fff" strokeWidth="1.5" />
            {[cx1, cx2].map((x, i) => (<g key={i} stroke="#fff" strokeWidth="1"><line x1={x - 6} y1="56" x2={x + 6} y2="56" /><line x1={x} y1="50" x2={x} y2="62" /></g>))}
            {[p1, p2].map((x, i) => (<circle key={i} cx={x} cy="56" r="5" fill="#85CED1" />))}
            <text x="6" y="112" fontSize="11" fill="#fff">+ centar stakla</text>
            <circle cx="120" cy="108" r="4" fill="#85CED1" />
            <text x="130" y="112" fontSize="11" fill="#85CED1">tvoja zenica</text>
          </svg>
          <dl className="w-two">
            <div><dt>Pomak po oku</dt><dd className="w-big">{fmt(adec, 1)} mm</dd></div>
            <div className={hi ? "w-bad" : ""}><dt>Podnošljivo?</dt><dd className="w-big">{hi ? "Ne baš" : prism > 0.5 ? "Uglavnom" : "Da"}</dd></div>
          </dl>
          <p className="w-fine">{hi ? "Pomak je dovoljno velik da ga oko oseti. Traži od optičara da staklo postavi tačno ispred tvoje zenice." : prism > 0.5 ? "Primetno, ali obično podnošljivo ako optičar staklo postavi ispred tvoje zenice." : "Malo. I dalje neka optičar staklo postavi ispred tvoje zenice, a ne prema okviru."}</p>
          <p className="w-kick" style={{ marginTop: 14 }}>{minus ? "Debljina ivice" : "Debljina sredine"} za svaki broj stakla (otprilike)</p>
          <div className="w-bars">
            {INDEXES.map((n, i) => (
              <div className="w-bar-row" key={n}><span className="w-num">{n.toFixed(2)}</span><span className="w-bar"><span style={{ width: (vals[i] / vmax) * 100 + "%" }} /></span><span className="w-num">{fmt(vals[i], 1)} mm</span></div>
            ))}
          </div>
          <p className="w-fine">Približan račun. Stvarna debljina zavisi od proizvođača i oblika stakla.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 3. X-ray ---------- */
const LAYERS = [
  { id: "optika", t: "Staklo i slojevi", pct: 55, d: "Koliko je staklo tanko, kako je oblikovano, da li stoji tačno ispred zenice, sloj protiv odsjaja i zaštita od sunca. Ovo vidiš svake sekunde dok ih nosiš." },
  { id: "balans", t: "Težina i oslanjanje", pct: 30, d: "Most, nalegači, težina stakla i raspodela na nos i uši. Od toga zavisi da li ih zaboravljaš na licu ili ih deset puta dnevno namešataš." },
  { id: "okvir", t: "Okvir i marka", pct: 15, d: "Materijal, boja, logo. Menja kako izgledaš, a ne kako vidiš." },
];
function Xray() {
  const [sel, setSel] = useState("optika");
  const o = (id) => (sel === id ? 1 : 0.2);
  const cur = LAYERS.find((l) => l.id === sel);
  return (
    <section className="w-box" aria-labelledby="h-xray">
      <Head id="h-xray" title="Gde je prava razlika među naočarima" sub="Procenti su naša procena uticaja na svakodnevno nošenje, a ne merenje." />
      <div className="w-grid">
        <div className="w-in">
          <svg viewBox="0 0 360 190" role="img" aria-label="Dijagram naočara sa tri sloja: optika i premazi, balans i težina, okvir i brend" className="w-xray">
            <g style={{ opacity: o("okvir"), transition: "opacity .35s" }}>
              <rect x="22" y="46" width="132" height="92" rx="26" fill="none" stroke="#001960" strokeWidth={sel === "okvir" ? 8 : 5} />
              <rect x="206" y="46" width="132" height="92" rx="26" fill="none" stroke="#001960" strokeWidth={sel === "okvir" ? 8 : 5} />
              <path d="M154 78 Q180 62 206 78" fill="none" stroke="#001960" strokeWidth="5" />
              <path d="M22 70 L4 62 M338 70 L356 62" stroke="#001960" strokeWidth="5" strokeLinecap="round" />
              <text x="180" y="180" textAnchor="middle" fontSize="11" fill="#001960">logo · materijal · boja</text>
            </g>
            <g style={{ opacity: o("optika"), transition: "opacity .35s" }}>
              {[88, 272].map((x) => (<g key={x}><ellipse cx={x} cy="92" rx="52" ry="34" fill="#85CED1" fillOpacity=".5" stroke="#001960" strokeWidth="1.5" /><ellipse cx={x} cy="92" rx="40" ry="25" fill="none" stroke="#001960" strokeWidth="1" strokeDasharray="3 3" /><ellipse cx={x} cy="92" rx="26" ry="15" fill="none" stroke="#001960" strokeWidth="1" strokeDasharray="1 4" /></g>))}
              <text x="88" y="36" textAnchor="middle" fontSize="11" fill="#001960">tankoća · odsjaj · UV</text>
              <text x="272" y="36" textAnchor="middle" fontSize="11" fill="#001960">staklo ispred zenice</text>
            </g>
            <g style={{ opacity: o("balans"), transition: "opacity .35s" }}>
              <circle cx="166" cy="104" r="5" fill="none" stroke="#001960" strokeWidth="2" /><circle cx="194" cy="104" r="5" fill="none" stroke="#001960" strokeWidth="2" />
              <path d="M180 112 L180 150" stroke="#001960" strokeWidth="2" strokeDasharray="3 3" /><path d="M10 66 L10 120" stroke="#001960" strokeWidth="2" strokeDasharray="3 3" /><path d="M350 66 L350 120" stroke="#001960" strokeWidth="2" strokeDasharray="3 3" />
              <text x="180" y="164" textAnchor="middle" fontSize="11" fill="#001960">nos · težina · most</text>
            </g>
          </svg>
          <div className="w-layers" role="group" aria-label="Sloj dijagrama">
            {LAYERS.map((l) => (<button key={l.id} type="button" className={"w-layer" + (sel === l.id ? " on" : "")} aria-pressed={sel === l.id} onClick={() => setSel(l.id)}><span>{l.t}</span><span className="w-num">{l.pct}%</span></button>))}
          </div>
        </div>
        <div className="w-out">
          <div className="w-huge w-num" aria-live="polite">{cur.pct}<small>%</small></div>
          <h3 className="w-h3">{cur.t}</h3>
          <p>{cur.d}</p>
          <div className="w-meter" aria-hidden="true">{LAYERS.map((l) => (<span key={l.id} className={sel === l.id ? "on" : ""} style={{ flexGrow: l.pct }} />))}</div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 5. Anti-guide flip kartice ---------- */
const ANTI = [
  { s: "Slabo staklo i posao za ekranom", front: "Imaš slabu jačinu (do oko ±1,50) i radiš za računarom.", back: "Ne treba ti najtanje staklo (1.74) ni doplata za filter plave svetlosti.", fix: "Uzmi obično staklo (1.50), dobar sloj protiv odsjaja i sloj protiv otisaka. Ostatak para uloži u pregled i bolji monitor." },
  { s: "Vožnja noću i kroz tunele", front: "Voziš uglavnom uveče ili kroz tunele.", back: "Stakla koja tamne na suncu i tamna stakla ti tu ne pomažu, a ni polarizovana.", fix: "Providna stakla sa dobrim slojem protiv odsjaja za noć, a sunčane (stepen 2–3) samo za dan." },
  { s: "Sunčane za grad", front: "Uzimaš sunčane naočare za svakodnevno nošenje po gradu.", back: "Ne treba ti stepen 4, a ni dizajnerska cena zbog stakla.", fix: "UV400, stepen 2–3 i okvir koji ti dobro stoji. Polarizovano staklo (gasi odsjaj) samo ako dugo voziš ili si uz vodu." },
];
function Anti({ items }) {
  const list = items || ANTI;
  const [open, setOpen] = useState(null);
  return (
    <section className="w-box light" aria-labelledby="h-anti">
      <Head kick="Ne kupuj bez razloga" id="h-anti" title="Kad ti skuplja opcija ne treba" sub="Situacije u kojima te prodavac gura ka onome što ti ne treba. Dodirni karticu." />
      <div className="w-anti">
        {list.map((a, i) => (
          <button key={a.s} type="button" className={"w-flip" + (open === i ? " open" : "")} aria-pressed={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span className="w-face front"><span className="w-kick">Situacija {i + 1}</span><b>{a.s}</b><span>{a.front}</span><span className="w-link">Šta ti ne treba ↻</span></span>
            <span className="w-face back"><span className="w-kick">Umesto toga</span><b>{a.back}</b><span>{a.fix}</span></span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- 7. FAQ akordion ---------- */
function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="w-faq-wrap" aria-labelledby="h-faq">
      <h2 id="h-faq" className="w-h2">Česta pitanja</h2>
      <div className="w-faq">
        {items.map((f, i) => (
          <div key={f.q} className={"w-faq-i" + (open === i ? " open" : "")}>
            <h3><button type="button" id={"fq" + i} aria-expanded={open === i} aria-controls={"fa" + i} onClick={() => setOpen(open === i ? -1 : i)}><span>{f.q}</span><span className="w-pm" aria-hidden="true" /></button></h3>
            <div className="w-faq-a" id={"fa" + i} role="region" aria-labelledby={"fq" + i}><div><p>{f.a}</p></div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 9. Širina okvira (esej o licu) ---------- */
function FaceWidth() {
  const [fw, setFw] = useState(138), [br, setBr] = useState(18);
  const lw = (fw - 14 - br) / 2;
  const size = lw < 48 ? "mali" : lw <= 52 ? "srednji" : lw <= 56 ? "veliki" : "vrlo veliki";
  const near = Math.round(lw);
  return (
    <section className="w-box" aria-labelledby="h-fw">
      <Head id="h-fw" title="Širina okvira prema licu" sub="Lenjirom pred ogledalom izmeri širinu lica na slepoočnicama. Okvir treba da bude otprilike te širine." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="f-w" label="Širina lica na slepoočnicama" min={120} max={150} value={fw} onChange={setFw} out={fw + " mm"} />
          <Slider id="f-b" label="Širina mosta" min={14} max={24} value={br} onChange={setBr} out={br + " mm"} hint="Nizak nos traži uži most i nalegače koji se podešavaju." />
        </div>
        <div className="w-out">
          <p className="w-kick">Oznaka okvira koju tražiš</p>
          <div className="w-huge w-num">{near}<small>□{br}</small></div>
          <dl>
            <div><dt>Širina stakla</dt><dd className="w-num">≈ {fmt(lw, 1)} mm · {size} okvir</dd></div>
            <div><dt>Ukupna širina prednjeg dela</dt><dd className="w-num">≈ {fw} mm (± 4 mm)</dd></div>
            <div className="w-bad"><dt>Na šta paziti</dt><dd>Okvir koji je širi od lica izgleda kao tuđ, a uži stiska slepoočnice.</dd></div>
          </dl>
          <p className="w-fine">Prednji deo ≈ 2 × staklo + most + oko 14 mm za završetke. Račun je približan. Okvir uvek probaj na licu.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 10. Čitač recepta ---------- */
function Rx() {
  const [r, setR] = useState({ osph: -2.25, ocyl: -0.75, oax: 90, ssph: -2.0, scyl: -0.5, sax: 80, add: 0, pd: 63 });
  const set = (k) => (v) => setR((o) => ({ ...o, [k]: v }));
  const eye = (sph, cyl, ax, name) => {
    const t = [];
    if (sph < 0) t.push("kratkovidost: daleko je mutno, blizu je oštro"); else if (sph > 0) t.push("dalekovidost: oči se napinju, najviše pri čitanju"); else t.push("nema kratkovidosti ni dalekovidosti");
    if (cyl !== 0) t.push("astigmatizam (oko nije sasvim okruglo), dodatak od " + fmt(Math.abs(cyl)) + " D u smeru " + ax + "°"); else t.push("bez astigmatizma");
    return { name, text: t.join("; "), se: sph + cyl / 2 };
  };
  const od = eye(r.osph, r.ocyl, r.oax, "OD (desno oko)"), os = eye(r.ssph, r.scyl, r.sax, "OS (levo oko)");
  const worst = Math.max(Math.abs(od.se), Math.abs(os.se));
  const idx = worst < 2 ? "1.50" : worst < 4 ? "1.60" : worst < 6 ? "1.67" : "1.74";
  const diff = Math.abs(od.se - os.se);
  const hasCyl = r.ocyl !== 0 || r.scyl !== 0;
  return (
    <section className="w-box" aria-labelledby="h-rx">
      <Head id="h-rx" title="Pročitaj svoj recept" sub="Unesi brojeve sa recepta. Brojevi koji su unapred upisani su izmišljeni." />
      <div className="w-grid">
        <div className="w-in">
          <p className="w-kick">OD, desno oko</p>
          <Slider id="r-os" label="SPH (jačina stakla)" min={-10} max={8} step={0.25} value={r.osph} onChange={set("osph")} out={sgn(r.osph) + " D"} />
          <Slider id="r-oc" label="CYL (za oko koje nije okruglo)" min={-4} max={0} step={0.25} value={r.ocyl} onChange={set("ocyl")} out={r.ocyl === 0 ? "—" : sgn(r.ocyl) + " D"} />
          <Slider id="r-oa" label="AX (smer)" min={0} max={180} step={5} value={r.oax} onChange={set("oax")} out={r.oax + "°"} />
          <p className="w-kick" style={{ marginTop: 6 }}>OS, levo oko</p>
          <Slider id="r-ss" label="SPH (jačina stakla)" min={-10} max={8} step={0.25} value={r.ssph} onChange={set("ssph")} out={sgn(r.ssph) + " D"} />
          <Slider id="r-sc" label="CYL (za oko koje nije okruglo)" min={-4} max={0} step={0.25} value={r.scyl} onChange={set("scyl")} out={r.scyl === 0 ? "—" : sgn(r.scyl) + " D"} />
          <Slider id="r-sa" label="AX (smer)" min={0} max={180} step={5} value={r.sax} onChange={set("sax")} out={r.sax + "°"} />
          <Slider id="r-add" label="ADD (dodatak za čitanje)" min={0} max={3.5} step={0.25} value={r.add} onChange={set("add")} out={r.add === 0 ? "—" : sgn(r.add) + " D"} />
          <Slider id="r-pd" label="PD (razmak zenica)" min={54} max={74} value={r.pd} onChange={set("pd")} out={r.pd + " mm"} />
        </div>
        <div className="w-out" aria-live="polite">
          <dl>
            {[od, os].map((e) => (<div key={e.name}><dt>{e.name}</dt><dd>{e.text}</dd></div>))}
            <div><dt>ADD</dt><dd>{r.add === 0 ? "Nema dodatka za čitanje: obična stakla." : "Dodatak od " + sgn(r.add) + " D znači da ti treba staklo za daljinu i čitanje u jednom (progresivna stakla). Optičar mora da ti izmeri i visinu."}</dd></div>
            <div><dt>Koliko tanko staklo (jače oko do {fmt(worst, 2)} D)</dt><dd className="w-num">{idx}{hasCyl ? ", uz ravnije staklo" : ""}</dd></div>
            {diff >= 1 && <div className="w-bad"><dt>Razlika između očiju</dt><dd>Oko {fmt(diff, 2)} D. Pitaj optičara koliko traje privikavanje.</dd></div>}
          </dl>
          <p className="w-fine">Minus i plus ne znače „lošije“ ili „bolje“. Proveri i do kada recept važi. {DISC}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 11. Rutina za ekran ---------- */
function Screen() {
  const [hours, setHours] = useState(8);
  const [chk, setChk] = useState({ h: false, d: false, g: false, l: false, b: false });
  const [t, setT] = useState(null);
  useEffect(() => {
    if (t === null) return;
    if (t <= 0) { setT(null); return; }
    const id = setTimeout(() => setT(t - 1), 1000);
    return () => clearTimeout(id);
  }, [t]);
  const items = [["h", "Gornja ivica ekrana je u visini očiju ili malo niže"], ["d", "Ekran je na dužini ruke, oko 50–70 cm"], ["g", "Na ekranu nema odsjaja prozora ili lampe"], ["l", "Svetlo u sobi i ekran su slične jačine"], ["b", "Svesno trepneš kad primetiš da dugo ne treptaš"]];
  const score = Object.values(chk).filter(Boolean).length;
  const pauses = Math.round(hours * 3);
  return (
    <section className="w-box" aria-labelledby="h-scr">
      <Head id="h-scr" title="Rutina za ekran" sub="Pauze i postavka radnog mesta. Ovo nije lek, ako te oči i dalje bole idi na pregled." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="x-h" label="Sati pred ekranom" min={0} max={14} value={hours} onChange={setHours} out={hours + " h"} />
          <div className="w-checks" role="group" aria-label="Postavka radnog mesta">
            {items.map(([k, l]) => (<label key={k} className={chk[k] ? "on" : ""}><input type="checkbox" checked={chk[k]} onChange={() => setChk((c) => ({ ...c, [k]: !c[k] }))} /><span>{l}</span></label>))}
          </div>
        </div>
        <div className="w-out" aria-live="polite">
          <p className="w-kick">Tvoj plan za danas</p>
          <div className="w-huge w-num">{pauses}<small> pauza</small></div>
          <p>Pravilo 20-20-20: na svakih 20 minuta pogledaj bar 20 sekundi nešto što je daleko (oko 6 metara). To je oko {pauses} kratkih pauza za {hours} h rada.</p>
          <button type="button" className="w-btn light" onClick={() => setT(t === null ? 20 : null)}>{t === null ? "Pokreni pauzu od 20 s" : "Prekini"}</button>
          <div className="w-timer w-num" role="timer" aria-live="off">{t === null ? "Gledaj u daljinu" : t + " s"}</div>
          <dl><div><dt>Postavka radnog mesta</dt><dd className="w-num">{score} / 5 · {score >= 4 ? "dobro" : score >= 2 ? "može bolje" : "počni od visine ekrana"}</dd></div>
            {hours >= 10 && <div className="w-bad"><dt>Pregled</dt><dd>Ako radiš 10 i više sati za ekranom i imaš tegobe, prvo proveri vid.</dd></div>}</dl>
          <p className="w-fine">{DISC}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 12. Materijal okvira ---------- */
const MATS = [
  { n: "Acetat", s: { lak: 2, pod: 4, ale: 4, cena: 3, boje: 5 }, t: "Plastika koja se seče iz ploča i polira. Ima najviše boja i šara, može da se podesi toplotom, ali je teža od metala." },
  { n: "Metal", s: { lak: 4, pod: 5, ale: 2, cena: 4, boje: 3 }, t: "Tanak je i ima nalegače koji se podešavaju. Nikl u metalu može da nadraži osetljivu kožu." },
  { n: "Titan", s: { lak: 5, pod: 3, ale: 5, cena: 1, boje: 3 }, t: "Najlakši je i retko izaziva alergiju, ali je skup i teže se popravlja." },
  { n: "Lagana plastika", s: { lak: 5, pod: 2, ale: 4, cena: 5, boje: 3 }, t: "Savitljiva je i laka, dobra za sport i decu. Teže se podešava." },
];
const PR = [["lak", "Lakoća"], ["pod", "Podesivost"], ["ale", "Osetljiva koža"], ["cena", "Niža cena"], ["boje", "Boje i šare"]];
function Material() {
  const [w, setW] = useState({ lak: 3, pod: 3, ale: 1, cena: 3, boje: 3 });
  const ranked = useMemo(() => MATS.map((m) => ({ ...m, sc: PR.reduce((a, [k]) => a + m.s[k] * w[k], 0) })).sort((a, b) => b.sc - a.sc), [w]);
  const top = ranked[0].sc;
  return (
    <section className="w-box" aria-labelledby="h-mat">
      <Head id="h-mat" title="Koji materijal okvira ti odgovara" sub="Pomeri koliko ti je šta važno. Ocene su naša procena." />
      <div className="w-grid">
        <div className="w-in">
          {PR.map(([k, l]) => (<Slider key={k} id={"m-" + k} label={l} min={0} max={5} value={w[k]} onChange={(v) => setW((o) => ({ ...o, [k]: v }))} out={w[k] + " / 5"} />))}
        </div>
        <div className="w-out" aria-live="polite">
          {ranked.map((m, i) => (
            <div key={m.n} className={"w-rank" + (i === 0 ? " first" : "")}>
              <div className="w-rank-h"><b>{i + 1}. {m.n}</b></div>
              <div className="w-bar light"><span style={{ width: (m.sc / (top || 1)) * 100 + "%" }} /></div>
              {i === 0 && <p>{m.t}</p>}
            </div>
          ))}
          <p className="w-fine">Ako si alergičan na metal, pitaj optičara od čega su nalegači i šarke, a ne samo okvir.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 13. Kategorija stakla i UV ---------- */
const CAT = [
  { c: 0, tr: "80–100%", u: "Skoro providno: bezbojna stakla ili vrlo blaga nijansa u zatvorenom.", d: "Noć i zatvoren prostor." },
  { c: 1, tr: "43–80%", u: "Blaga nijansa za oblačno vreme i modu.", d: "Nije dovoljno za jako sunce." },
  { c: 2, tr: "18–43%", u: "Umereno sunce, grad tokom većeg dela dana.", d: "Dobar izbor za proleće i promenljivo vreme." },
  { c: 3, tr: "8–18%", u: "Jako sunce, more, leto.", d: "Uobičajena tamnoća sunčanih naočara." },
  { c: 4, tr: "3–8%", u: "Planina, glečer, izuzetno jako sunce.", d: "Nije za vožnju." },
];
function Tint() {
  const [c, setC] = useState(3), [uv, setUv] = useState(true);
  const k = CAT[c];
  const pupil = 14 + (c * 5) + (uv ? 0 : 0);
  return (
    <section className="w-box" aria-labelledby="h-tint">
      <Head id="h-tint" title="Tamnoća stakla i UV400" sub="Tamnoća i UV zaštita su dve različite stvari. Pomeri stepen i uključi ili isključi UV400." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="u-c" label="Tamnoća stakla (stepen 0–4)" min={0} max={4} value={c} onChange={setC} out={"stepen " + c} hint={"Propušta " + k.tr + " vidljive svetlosti"} />
          <Toggle id="u-uv" label="Staklo ima UV400" sub="zaustavlja štetne UV zrake" on={uv} onChange={setUv} />
          <svg viewBox="0 0 220 124" role="img" aria-label="Zenica ispod stakla: što je staklo tamnije, zenica je šira" className="w-svg" style={{ marginTop: 14 }}>
            <ellipse cx="110" cy="55" rx="100" ry="46" fill="#fff" stroke="#001960" strokeWidth="2" />
            <circle cx="110" cy="55" r="34" fill="#85CED1" stroke="#001960" strokeWidth="2" />
            <circle cx="110" cy="55" r={pupil} fill="#001960" style={{ transition: "r .35s" }} />
            <text x="110" y="118" textAnchor="middle" fontSize="11" fill="#001960">zenica se širi kad je tamnije</text>
          </svg>
        </div>
        <div className="w-out" aria-live="polite">
          <div className="w-huge w-num">{k.tr.split("–")[0]}<small>–{k.tr.split("–")[1]}</small></div>
          <p className="w-kick">Propušta vidljive svetlosti · stepen {c}</p>
          <dl>
            <div><dt>Kada</dt><dd>{k.u}</dd></div>
            <div><dt>Napomena</dt><dd>{k.d}</dd></div>
            <div className={uv ? "" : "w-bad"}><dt>UV zaštita</dt><dd>{uv ? "Štetni UV zraci su zaustavljeni, bez obzira na to koliko je staklo tamno." : c >= 2 ? "Staklo je tamno, a UV zraci prolaze. Zenica je šira, pa u oko ulazi više UV zraka nego bez naočara. Ne kupuj." : "Staklo bez UV400 ne štiti, čak ni kad je blago nijansirano."}</dd></div>
          </dl>
          <p className="w-fine">Stepeni prema evropskom standardu. Proveri oznaku na naočarama i pitaj za izveštaj proizvođača.</p>
        </div>
      </div>
    </section>
  );
}


/* ---------- animacija vrednosti (poštuje prefers-reduced-motion) ---------- */
function useTween(target) {
  const [v, setV] = useState(target);
  const ref = useRef(target);
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { ref.current = target; setV(target); return; }
    const from = ref.current, t0 = performance.now();
    let raf;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
      const x = from + (target - from) * e;
      ref.current = x; setV(x);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

/* ---------- 14. Bočni presek stakla ---------- */
const sag = (h, D, n) => (h * h * Math.abs(D)) / (2000 * (n - 1));
function thick(D, n, h) {
  if (D < 0) return { edge: 1.5 + sag(h, D, n), center: 1.5 };
  if (D > 0) return { edge: 1.0, center: 1.0 + sag(h, D, n) };
  return { edge: 1.5, center: 1.5 };
}
function LensSection() {
  const [D, setD] = useState(-4), [n, setN] = useState(1.6);
  const H = 25;
  const sel = thick(D, n, H), ref = thick(D, 1.5, H);
  const tSel = D < 0 ? sel.edge : sel.center, tRef = D < 0 ? ref.edge : ref.center;
  const pct = D === 0 ? 0 : Math.round(((tRef - tSel) / tRef) * 100);
  const se = useTween(sel.edge), sc = useTween(sel.center), re = useTween(ref.edge), rc = useTween(ref.center);
  const k = 14, xf = 70;
  const path = (te, tc) => { const xe = xf + te * k, xc = xf + tc * k; return `M${xf},20 L${xe},20 Q${2 * xc - xe},100 ${xe},180 L${xf},180 Z`; };
  const refPath = (te, tc) => { const xe = xf + te * k, xc = xf + tc * k; return `M${xf},20 L${xe},20 Q${2 * xc - xe},100 ${xe},180 L${xf},180`; };
  return (
    <section className="w-box" aria-labelledby="h-ls">
      <Head id="h-ls" title="Bočni presek stakla" sub="Staklo prečnika 50 mm u okviru. Debljina je okvirna." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="l-d" label="Dioptrija" min={-6} max={4} step={0.5} value={D} onChange={setD} out={D === 0 ? "0,00 D" : sgn(D) + " D"} hint={D < 0 ? "Minus: debela ivica" : D > 0 ? "Plus: debela sredina" : "Ravno staklo"} />
          <div>
            <p className="w-kick" style={{ marginBottom: 8 }}>Koliko je staklo tanko (broj na staklu)</p>
            <div className="w-seg four" role="group" aria-label="Broj na staklu">
              {INDEXES.map((x) => (<button key={x} type="button" className={n === x ? "on" : ""} aria-pressed={n === x} onClick={() => setN(x)}>{x.toFixed(2)}</button>))}
            </div>
          </div>
          <svg viewBox="0 0 300 216" role="img" aria-label={`Presek stakla ${sgn(D)} dioptrije, indeks ${n.toFixed(2)}: ${tSel.toFixed(1).replace(".", ",")} milimetara`} className="w-svg">
            <rect x="52" y="6" width="150" height="14" fill="#001960" /><rect x="52" y="180" width="150" height="14" fill="#001960" />
            <path d={path(se, sc)} fill="#85CED1" fillOpacity=".75" stroke="#001960" strokeWidth="2" />
            <path d={refPath(re, rc)} fill="none" stroke="#001960" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="70" y="212" fontSize="11" fill="#001960" textAnchor="middle">napolju</text>
            <text x="190" y="212" fontSize="11" fill="#001960" textAnchor="middle">ka oku</text>
            <text x="212" y="108" fontSize="11" fill="#001960">{D < 0 ? "ivica" : D > 0 ? "sredina" : ""}</text>
          </svg>
        </div>
        <div className="w-out" aria-live="polite">
          <p className="w-kick">Tanjenje u odnosu na 1.50</p>
          <div className="w-huge w-num">{pct > 0 ? "−" + pct : "0"}<small>%</small></div>
          <dl className="w-two">
            <div><dt>{D < 0 ? "Ivica" : D > 0 ? "Sredina" : "Debljina"}, {n.toFixed(2)}</dt><dd className="w-big w-num">{fmt(tSel, 1)} mm</dd></div>
            <div><dt>Isto, 1.50</dt><dd className="w-big w-num">{fmt(tRef, 1)} mm</dd></div>
          </dl>
          <p>{D === 0 ? "Ravno staklo je svuda iste debljine." : n === 1.5 ? "Izaberi tanje staklo da vidiš razliku." : `Tanje staklo skida oko ${fmt(tRef - tSel, 1)} mm.`}</p>
          <p className="w-fine">Formula: h² × |D| / (2000 × (n − 1)) + najmanja debljina (1,5 mm kod minusa, 1,0 mm kod plusa). {DISC}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 15. Oko kroz staklo ---------- */
function EyeLens() {
  const [D, setD] = useState(-4);
  const M = clamp(1 / (1 - 0.014 * D), 0.8, 1.2);
  const m = useTween(M);
  const dEye = (M - 1) * 100, shift = Math.abs(1 - M) * 22;
  const lenses = [[135, 105], [225, 105]];
  const Face = () => (
    <g>
      <ellipse cx="180" cy="110" rx="84" ry="112" fill="#fff" stroke="#001960" strokeWidth="3" />
      <path d="M100 82 Q135 66 168 80 M192 80 Q225 66 260 82" fill="none" stroke="#001960" strokeWidth="3" strokeLinecap="round" />
      {lenses.map(([x, y]) => (<g key={x}><path d={`M${x - 24} ${y} Q${x} ${y - 16} ${x + 24} ${y} Q${x} ${y + 14} ${x - 24} ${y}Z`} fill="#fff" stroke="#001960" strokeWidth="2" /><circle cx={x} cy={y} r="8" fill="#001960" /><circle cx={x} cy={y} r="3" fill="#85CED1" /></g>))}
      <path d="M180 100 L174 140 Q180 144 186 140" fill="none" stroke="#001960" strokeWidth="2" />
      <path d="M160 178 Q180 190 200 178" fill="none" stroke="#001960" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
  return (
    <section className="w-box" aria-labelledby="h-el">
      <Head id="h-el" title="Oko kroz staklo" sub="Pomeri korekciju i prati veličinu očiju i obris lica unutar stakla." />
      <div className="w-grid">
        <div className="w-in">
          <Slider id="e-d" label="Dioptrija" min={-6} max={4} step={0.5} value={D} onChange={setD} out={D === 0 ? "0,00 D" : sgn(D) + " D"} hint="Staklo je oko 14 mm ispred oka." />
          <svg viewBox="0 0 360 230" role="img" aria-label={`Lice sa naočarima ${sgn(D)} dioptrije: oči ${Math.abs(dEye).toFixed(0)} posto ${dEye < 0 ? "manje" : dEye > 0 ? "veće" : "iste veličine"}`} className="w-svg">
            <defs>{lenses.map(([x, y], i) => (<clipPath id={"lc" + i} key={i}><circle cx={x} cy={y} r="50" /></clipPath>))}</defs>
            <Face />
            {lenses.map(([x, y], i) => (
              <g key={i} clipPath={`url(#lc${i})`}>
                <circle cx={x} cy={y} r="50" fill="#fff" />
                <circle cx={x} cy={y} r="50" fill="#85CED1" fillOpacity=".22" />
                <g transform={`translate(${x} ${y}) scale(${m}) translate(${-x} ${-y})`}><Face /></g>
              </g>
            ))}
            {lenses.map(([x, y], i) => (<circle key={i} cx={x} cy={y} r="50" fill="none" stroke="#001960" strokeWidth="5" />))}
            <path d="M185 100 Q180 94 175 100" fill="none" stroke="#001960" strokeWidth="5" />
          </svg>
        </div>
        <div className="w-out" aria-live="polite">
          <p className="w-kick">Oči kroz staklo</p>
          <div className="w-huge w-num">{Math.abs(dEye) < 0.5 ? "0" : (dEye > 0 ? "+" : "−") + Math.abs(dEye).toFixed(0)}<small>%</small></div>
          <p>{D < 0 ? "Oči izgledaju manje." : D > 0 ? "Oči izgledaju veće." : "Oči su prave veličine."}</p>
          <dl className="w-two">
            <div><dt>Obris lica</dt><dd className="w-big w-num">{D === 0 ? "0" : (D < 0 ? "ka sredini " : "ka rubu ") + fmt(shift, 1)} {D === 0 ? "mm" : "mm"}</dd></div>
            <div><dt>Faktor</dt><dd className="w-big w-num">× {fmt(M, 2)}</dd></div>
          </dl>
          <p className="w-fine">Faktor = 1 / (1 − 0,014 × D), pri razmaku stakla od oka od 14 mm. Shema je približna, ne uzima u obzir oblik stakla i okvira.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 16. Kad ima smisla, kad nema ---------- */
function Fit() {
  const [D, setD] = useState(-4);
  const edge = (dia, n) => 1.5 + sag(dia / 2, D, n);
  const rows = (dia) => [edge(dia, 1.5), edge(dia, 1.67)];
  const [a1, a2] = rows(44), [b1, b2] = rows(56);
  const c = edge(48, 1.5);
  return (
    <section className="w-box" aria-labelledby="h-fit">
      <Head id="h-fit" title="Isto staklo, dva okvira" sub="Debljina ivice za minus staklo. Izaberi jačinu." />
      <div className="w-seg three" role="group" aria-label="Dioptrija">
        {[-2, -4, -6].map((x) => (<button key={x} type="button" className={D === x ? "on" : ""} aria-pressed={D === x} onClick={() => setD(x)}>{sgn(x)}</button>))}
      </div>
      <div className="w-fit">
        <div className="w-fitc">
          <p className="w-tag yes">Kad ima smisla</p>
          <svg viewBox="0 0 140 70" className="w-ico" aria-hidden="true"><g fill="none" stroke="#001960" strokeWidth="2.5"><circle cx="38" cy="38" r="24" /><circle cx="102" cy="38" r="24" /><path d="M62 36 Q70 30 78 36" /><path d="M14 34 L4 30 M126 34 L136 30" strokeLinecap="round" /></g></svg>
          <h3 className="w-h3">Mali okrugli, tanak metalni okvir</h3>
          <p className="w-num"><b>Ø 44 mm:</b> ivica {fmt(a1, 1)} mm (1.50), {fmt(a2, 1)} mm (1.67)</p>
          <ul>
            <li>Rub je tanak, pa se ivica stakla vidi i razlika od {fmt(a1 - a2, 1)} mm se primeti.</li>
          </ul>
        </div>
        <div className="w-fitc">
          <p className="w-tag no">Kad nema smisla</p>
          <svg viewBox="0 0 140 70" className="w-ico" aria-hidden="true"><g fill="none" stroke="#001960" strokeWidth="7" strokeLinejoin="round"><rect x="8" y="12" width="52" height="46" rx="12" /><rect x="80" y="12" width="52" height="46" rx="12" /><path d="M60 28 L80 28" /></g></svg>
          <h3 className="w-h3">Veliki, debeo okvir od acetata</h3>
          <p className="w-num"><b>Ø 56 mm:</b> ivica {fmt(b1, 1)} mm (1.50), {fmt(b2, 1)} mm (1.67)</p>
          <ul>
            <li>Debeo plastičan okvir prekriva ivicu stakla, pa se razlika tanjeg stakla slabo vidi.</li>
            <li>Isto staklo u manjem okviru (Ø 48) ima ivicu od oko {fmt(c, 1)} mm.</li>
          </ul>
        </div>
      </div>
      <p className="w-fine">Računato po formuli h² × |D| / (2000 × (n − 1)) + 1,5 mm. {DISC}</p>
    </section>
  );
}

/* ---------- 17. Najava arhive i lista ---------- */
function Bridge({ sub }) {
  const [em, setEm] = useState(""), [state, setState] = useState("idle");
  const submit = (e) => { e.preventDefault(); setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.trim()) ? "ok" : "err"); };
  return (
    <section className="w-box" aria-labelledby="h-br">
      <Head kick="Journal Bridge" id="h-br" title="Arhiva testova pre prodavnice" sub={sub || "Prvo gradimo arhivu testova naočara. Prodavnica dolazi posle."} />
      <form className="w-wl" onSubmit={submit} noValidate>
        <div className="w-wl-row">
          <label htmlFor="br-email" className="w-sr">Email adresa</label>
          <input id="br-email" type="email" inputMode="email" autoComplete="email" placeholder="tvoja@adresa.rs" value={em} aria-invalid={state === "err"} onChange={(e) => { setEm(e.target.value); if (state !== "idle") setState("idle"); }} />
          <button type="submit" className="w-btn">Obavesti me</button>
        </div>
        <p className="w-msg" role="status">{state === "err" && "Upiši ispravnu adresu, na primer ime@primer.rs."}{state === "ok" && "Adresa je ispravna. U ovom prototipu se ne čuva."}</p>
      </form>
    </section>
  );
}

/* ---------- 15. Tačke kontakta (tap) ---------- */
const HOT = [
  { id: "koren", t: "Koren nosa", short: "Koren nosa", x: 212, y: 100, px: 268, py: 76,
    d: "Most je preširok ili preuzak za tvoj nos. Preširok spusti ram niže, a preuzak pritiska nos.",
    a: "Proveri drugi broj na ramu (18 u 52-18-145). Kod plastičnog okvira most se ne podešava, pa meru biraš pre kupovine." },
  { id: "staklo", t: "Težina stakala", short: "Težina stakala", x: 214, y: 124, px: 268, py: 118,
    d: "Teško staklo vuče ram napred, pa on klizi.",
    a: "Uzmi manje i tanje staklo i manji ram." },
  { id: "vrh", t: "Vrh nosa", short: "Vrh nosa", x: 224, y: 154, px: 268, py: 160,
    d: "Ram je skliznuo na meki deo nosa. Nalegači su preuski ili pod pogrešnim uglom.",
    a: "Optičar ih podesi za nekoliko minuta. Ako su izlizani, zameni ih." },
  { id: "uho", t: "Iza uha", short: "Iza uha", x: 100, y: 144, px: 32, py: 132,
    d: "Krak je prekratak ili se krivina savija na pogrešnom mestu. Tada žulja, a ram ipak klizi.",
    a: "Optičar zagreje krak i savije ga baš iza uha." },
];
function Hotspots() {
  const [on, setOn] = useState("koren");
  const h = HOT.find((x) => x.id === on);
  return (
    <section className="w-box" aria-labelledby="h-hot">
      <Head kick="Dodirni tačku" id="h-hot" title="Gde ti ram popušta" />
      <div className="w-hot">
        <svg viewBox="0 0 300 220" role="img" aria-label="Profil glave sa naočarama i četiri tačke kontakta" className="w-hot-svg">
          <path d="M120 24 C182 14 216 56 213 104 L227 136 Q231 142 223 146 L217 149 Q221 157 215 163 Q217 175 208 184 C202 212 172 220 132 220 C82 220 62 190 64 140 C64 74 82 34 120 24 Z" fill="var(--white)" stroke="var(--navy)" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="100" cy="138" rx="9" ry="16" fill="none" stroke="var(--navy)" strokeWidth="2.5" />
          <circle cx="190" cy="102" r="3.5" fill="var(--navy)" />
          <ellipse cx="214" cy="124" rx="7" ry="28" fill="var(--aqua)" stroke="var(--navy)" strokeWidth="3" />
          <path d="M208 100 L102 108 Q92 110 92 124 L92 146" fill="none" stroke="var(--navy)" strokeWidth="4" strokeLinecap="round" />
          <path d="M214 102 Q222 108 218 116" fill="none" stroke="var(--navy)" strokeWidth="4" strokeLinecap="round" />
          {HOT.map((p) => (
            <g key={p.id}>
              <line x1={p.x} y1={p.y} x2={p.px} y2={p.py} stroke="var(--navy)" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={p.x} cy={p.y} r="4" fill="var(--navy)" />
            </g>
          ))}
          {HOT.map((p) => (
            <g key={p.id + "b"} className={"w-pin" + (on === p.id ? " on" : "")} onClick={() => setOn(p.id)}>
              <circle cx={p.px} cy={p.py} r="22" fill="transparent" />
              <circle className="ring" cx={p.px} cy={p.py} r="15" />
              <circle cx={p.px} cy={p.py} r="9" className="dot" />
            </g>
          ))}
        </svg>
        <div className="w-seg two" role="group" aria-label="Tačka kontakta">
          {HOT.map((p) => (<button key={p.id} type="button" className={on === p.id ? "on" : ""} aria-pressed={on === p.id} onClick={() => setOn(p.id)}>{p.short}</button>))}
        </div>
      </div>
      <div className="w-out" aria-live="polite">
        <p className="w-kick">{h.t}</p>
        <dl>
          <div><dt>Šta se dešava</dt><dd>{h.d}</dd></div>
          <div><dt>Šta da uradiš</dt><dd>{h.a}</dd></div>
        </dl>
      </div>
    </section>
  );
}

/* ---------- 16. Pad od 0 do 10 mm (scroll + dugmad) ---------- */
const FALL = [
  { mm: 0, t: "0 mm: ram je na mestu", p: "Zenica je tačno u optičkom centru stakla. Pogled ide pravo, slika je čista i ne moraš ništa da popravljaš." },
  { mm: 4, t: "4 mm: prvi pomak", p: "Pogled ne prolazi više kroz centar. Slika se blago izobliči, a prst sam krene ka mostu. Tako počinje navika da guraš ram." },
  { mm: 10, t: "10 mm: gledaš preko ruba", p: "Zenica je pri samoj ivici stakla. Zabacuješ glavu i naboraš nos da bi video jasno. To nije dioptrija, to je ram koji je pao." },
];
function Fall() {
  const [mm, setMm] = useState(0);
  const [step, setStep] = useState(0);
  const sec = useRef(null), stepEls = useRef([]);
  const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const calc = () => {
      raf = 0;
      const el = sec.current; if (!el) return;
      const r = el.getBoundingClientRect(), vh = window.innerHeight || 700;
      const total = r.height - vh * 0.55;
      const p = clamp((vh * 0.35 - r.top) / total, 0, 1);
      setMm(p * 10); setStep(p < 0.3 ? 0 : p < 0.7 ? 1 : 2);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on); calc();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, [reduce]);
  const go = (i) => {
    if (reduce) { setStep(i); setMm(FALL[i].mm); return; }
    const el = stepEls.current[i]; if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const shown = reduce ? mm : mm;
  const d = shown * 3.2, L = 30;
  const prism = (shown / 10) * 3;
  const over = 90 + d - L > 90;
  return (
    <section className="w-fall" ref={sec} aria-labelledby="h-fall">
      <div className="w-fall-stage">
        <Head kick="Skroluj ili dodirni korak" id="h-fall" title="Pad od 0 do 10 mm" />
        <svg viewBox="0 0 320 190" role="img" aria-label={"Šema: ram je pao " + shown.toFixed(0) + " milimetara"} className="w-fall-svg">
          <text x="75" y="14" textAnchor="middle" className="w-sv-t">Spreda</text>
          <text x="245" y="14" textAnchor="middle" className="w-sv-t">Sa strane</text>
          <line x1="160" y1="22" x2="160" y2="180" stroke="var(--navy)" strokeWidth="1" strokeDasharray="2 4" />
          <ellipse cx="75" cy="70" rx="26" ry="13" fill="var(--white)" stroke="var(--navy)" strokeWidth="2" />
          <circle cx="75" cy="70" r="6" fill="var(--navy)" />
          <circle cx="75" cy={70 + d} r={L} fill="var(--aqua)" fillOpacity=".45" stroke="var(--navy)" strokeWidth="4" />
          <path d={`M${75 - 6} ${70 + d} H${75 + 6} M75 ${64 + d} V${76 + d}`} stroke="var(--navy)" strokeWidth="1.5" />
          <line x1="75" y1="70" x2="75" y2={70 + d} stroke="var(--navy)" strokeWidth="1.5" strokeDasharray="3 3" opacity={shown > 0.3 ? 1 : 0} />
          <circle cx="198" cy="90" r="9" fill="var(--white)" stroke="var(--navy)" strokeWidth="2" />
          <circle cx="202" cy="90" r="3" fill="var(--navy)" />
          <line x1="207" y1="90" x2="300" y2="90" stroke="var(--navy)" strokeWidth="2" strokeDasharray={over ? "4 4" : "0"} />
          <rect x="256" y={90 + d - L} width="9" height={2 * L} fill="var(--aqua)" fillOpacity=".6" stroke="var(--navy)" strokeWidth="3" />
          <circle cx="260.5" cy={90 + d} r="3.5" fill="var(--navy)" />
          {over && <text x="296" y="84" textAnchor="end" className="w-sv-t">preko ruba</text>}
        </svg>
        <dl className="w-fall-nums">
          <div><dt>Pad</dt><dd className="w-num">{shown.toFixed(1).replace(".", ",")} mm</dd></div>
          <div><dt>Gledaš kroz</dt><dd className="w-num">{over ? "ivicu, preko ruba" : shown < 1 ? "sredinu" : shown < 6 ? "blizu sredine" : "ivicu"}</dd></div>
        </dl>
        <div className="w-seg three" role="group" aria-label="Korak">
          {FALL.map((f, i) => (<button key={i} type="button" className={step === i ? "on" : ""} aria-pressed={step === i} onClick={() => go(i)}>Korak {i + 1}</button>))}
        </div>
      </div>
      <ol className="w-fall-steps">
        {FALL.map((f, i) => (
          <li key={i} ref={(el) => (stepEls.current[i] = el)} className={step === i ? "on" : ""}>
            <h3 className="w-h3">{f.t}</h3><p>{f.p}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- 17. Duel kartice ---------- */
const DUELS = [
  { q: "Metalni ili plastični okvir?", o: [
    { t: "Metalni", s: "Nalegači za nos se pomeraju.", r: "Možeš fino da podesiš naleganje. Nalegače treba povremeno proveriti i menjati.", p: "metalni okvir, jer ti treba prostor za podešavanje" },
    { t: "Plastični", s: "Most je deo rama i ne podešava se.", r: "Meru mosta moraš da pogodiš pre kupovine. Optičar može samo da zagreje i blago prilagodi.", p: "plastični okvir, uz tačnu meru mosta" } ] },
  { q: "Širi ili uži most?", o: [
    { t: "Širi most", s: "Oko 20 mm i više.", r: "Ram sedi niže na nosu. Dobar je za širi i niži nos, a kod uskog nosa klizi.", p: "širi most samo ako ti je nos širok i nizak" },
    { t: "Uži most", s: "Oko 16 do 18 mm.", r: "Ram sedi više i čvršće. Kod šireg nosa pritiska i ostavlja crvene tragove.", p: "uži most, uz proveru da ne pritiska" } ] },
  { q: "Lakši ram ili teža stakla?", o: [
    { t: "Lakši ram", s: "Tanak metal ili lagan acetat.", r: "Manje težine na nosu. Ram ne pomaže ako su stakla velika i teška.", p: "lak ram, uz manja stakla" },
    { t: "Teža stakla", s: "Veća jačina, veće staklo.", r: "Težište ide napred i ram naginje. Pomaže manje staklo i tanji materijal.", p: "teža stakla, pa pazi na veličinu i tankoću stakla" } ] },
];
function Duel() {
  const [pick, setPick] = useState([null, null, null]);
  const n = pick.filter((x) => x !== null).length;
  const set = (i, j) => setPick((p) => p.map((v, k) => (k === i ? (v === j ? null : j) : v)));
  return (
    <section className="w-box" aria-labelledby="h-duel">
      <Head kick="Dodirni ono što ti je bliže" id="h-duel" title="Tvoj profil" />
      {DUELS.map((d, i) => (
        <div key={i} className="w-duel">
          <p className="w-h3">{d.q}</p>
          <div className="w-duel-row" role="group" aria-label={d.q}>
            {d.o.map((o, j) => (
              <button key={j} type="button" className={"w-dc" + (pick[i] === j ? " on" : "")} aria-pressed={pick[i] === j} onClick={() => set(i, j)}>
                <b>{o.t}</b>
              </button>
            ))}
          </div>
          
        </div>
      ))}
      <div className="w-out" aria-live="polite">
        <p className="w-kick">Izabrano {n} od 3</p>
        {n > 0 && (
          <ul className="w-prof">
            {DUELS.map((d, i) => pick[i] !== null && <li key={i}>{d.o[pick[i]].p.charAt(0).toUpperCase() + d.o[pick[i]].p.slice(1)}.</li>)}
          </ul>
        )}
        {n > 0 && <button type="button" className="w-btn ghost" onClick={() => setPick([null, null, null])}>Poništi izbor</button>}
      </div>
    </section>
  );
}

/* ---------- 18. Lamborghini: delovi okvira, kviz, provera ---------- */
const LPIN = [[270, 18, 240, 56], [150, 18, 150, 72], [30, 18, 30, 62], [80, 152, 80, 120]];
function Pins({ items }) {
  const [on, setOn] = useState(0);
  const it = items[on];
  return (
    <section className="w-box" aria-labelledby="h-pins">
      <h2 id="h-pins" className="w-sr">Delovi okvira</h2>
      <div className="w-hot">
        <svg viewBox="0 -10 300 180" role="img" aria-label="Okvir spreda sa četiri označena dela" className="w-hot-svg">
          <rect x="30" y="50" width="100" height="70" rx="16" fill="var(--white)" stroke="var(--navy)" strokeWidth="6" />
          <rect x="170" y="50" width="100" height="70" rx="16" fill="var(--white)" stroke="var(--navy)" strokeWidth="6" />
          <path d="M130 66 H170 M130 80 H170" stroke="var(--navy)" strokeWidth="4" />
          <path d="M140 60 H160 V92 L150 100 L140 92 Z" fill="var(--aqua)" stroke="var(--navy)" strokeWidth="3" />
          <path d="M30 62 L6 54 M270 62 L294 54" stroke="var(--navy)" strokeWidth="6" strokeLinecap="round" />
          {items.map((p, i) => (<g key={"l" + i}><line x1={LPIN[i][0]} y1={LPIN[i][1]} x2={LPIN[i][2]} y2={LPIN[i][3]} stroke="var(--navy)" strokeWidth="1.5" strokeDasharray="3 3" /><circle cx={LPIN[i][2]} cy={LPIN[i][3]} r="4" fill="var(--navy)" /></g>))}
          {items.map((p, i) => (
            <g key={"p" + i} className={"w-pin" + (on === i ? " on" : "")} onClick={() => setOn(i)}>
              <circle cx={LPIN[i][0]} cy={LPIN[i][1]} r="22" fill="transparent" />
              <circle className="ring" cx={LPIN[i][0]} cy={LPIN[i][1]} r="15" />
              <circle cx={LPIN[i][0]} cy={LPIN[i][1]} r="9" className="dot" />
            </g>
          ))}
        </svg>
        <div className="w-seg two" role="group" aria-label="Deo okvira">
          {items.map((p, i) => (<button key={i} type="button" className={on === i ? "on" : ""} aria-pressed={on === i} onClick={() => setOn(i)}>{p.t}</button>))}
        </div>
      </div>
      <div className="w-out" aria-live="polite">
        <p className="w-kick">{it.t}</p>
        <p className="w-main">{it.d}</p>
      </div>
    </section>
  );
}

function Quiz({ qs, res }) {
  const [a, setA] = useState(qs.map(() => null));
  const n = a.filter((x) => x !== null).length;
  const score = a.reduce((s, x, i) => s + (x === null ? 0 : qs[i].o[x].w), 0);
  const r = score >= qs.length - 0.5 ? res[0] : score >= 1 ? res[1] : res[2];
  return (
    <section className="w-box" aria-labelledby="h-quiz">
      <h2 id="h-quiz" className="w-sr">Da li ti stoje</h2>
      {qs.map((q, i) => (
        <div key={i} className="w-duel">
          <p className="w-h3">{q.q}</p>
          <div className="w-duel-row" role="group" aria-label={q.q}>
            {q.o.map((o, j) => (<button key={j} type="button" className={"w-dc" + (a[i] === j ? " on" : "")} aria-pressed={a[i] === j} onClick={() => setA((x) => x.map((v, k) => (k === i ? (v === j ? null : j) : v)))}><b>{o.t}</b></button>))}
          </div>
        </div>
      ))}
      <div className="w-out" aria-live="polite">
        {n < qs.length ? <p className="w-kick">Odgovoreno {n} od {qs.length}</p> : (<><p className="w-kick">Tvoj odgovor</p><p className="w-main">{r.t}</p><p>{r.d}</p></>)}
        {n > 0 && <button type="button" className="w-btn ghost" onClick={() => setA(qs.map(() => null))}>Poništi</button>}
      </div>
    </section>
  );
}

function Check({ items }) {
  const [c, setC] = useState(items.map(() => false));
  const n = c.filter(Boolean).length;
  return (
    <section className="w-box" aria-labelledby="h-chk">
      <h2 id="h-chk" className="w-sr">Provera pre kupovine</h2>
      <div className="w-checks">
        {items.map((l, i) => (<label key={i} className={c[i] ? "on" : ""}><input type="checkbox" checked={c[i]} onChange={() => setC((x) => x.map((v, k) => (k === i ? !v : v)))} /><span>{l}</span></label>))}
      </div>
      <div className="w-out" aria-live="polite">
        <p className="w-kick">Provereno</p>
        <div className="w-huge w-num">{n}<small>/{items.length}</small></div>
        <p>{n === items.length ? "Možeš da kupiš." : "Prođi sve pre nego što platiš."}</p>
      </div>
    </section>
  );
}

/* ---------- registar i montiranje ---------- */
const REG = { pins: Pins, quiz: Quiz, check: Check, hot: Hotspots, fall: Fall, duel: Duel, lenssec: LensSection, eyelens: EyeLens, fit: Fit, bridge: Bridge,  engine: Engine, calc: LensCalc, xray: Xray, anti: Anti, faq: Faq, facewidth: FaceWidth, rx: Rx, screen: Screen, material: Material, tint: Tint };
let roots = [];
window.mountWidgets = function (scope) {
  (scope || document).querySelectorAll("[data-w]").forEach((el) => {
    const C = REG[el.dataset.w]; if (!C) return;
    let p = {}; try { p = JSON.parse(el.dataset.p || "{}"); } catch (e) {}
    const r = ReactDOM.createRoot(el); r.render(React.createElement(C, p)); roots.push(r);
  });
};
window.unmountWidgets = function () { roots.forEach((r) => { try { r.unmount(); } catch (e) {} }); roots = []; };
