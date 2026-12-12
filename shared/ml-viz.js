(function(){
"use strict";
const LANG = window.PMP_LANG || new URLSearchParams(location.search).get("lang") || "uk";
const tr = (u, e, p) => LANG === "en" ? e : LANG === "pl" ? p : u;
const LOC = tr("uk-UA", "en-GB", "pl-PL");
const M = D.mc, S = M.summary, nf = new Intl.NumberFormat(LOC);
if (D.specNames) M.spec.forEach(s => { s.name = D.specNames[s.name] || s.name; });
const fmt = v => nf.format(Math.round(v));
const k = v => Math.abs(v) >= 1000 ? (v/1000).toLocaleString(LOC,{maximumFractionDigits: Math.abs(v)>=10000?0:1}) + tr(" тис.", "k", " tys.") : fmt(v);
const UF = {h: v => fmt(v) + tr(" год", " h", " godz."), zl: v => fmt(v) + " " + tr("зл","zł","zł"), pct: v => pct(v), n: v => k(v), mln: v => fmt(v) + tr(" млн зл", "m zł", " mln zł")};
const pct = (v, d=1) => (v*100).toLocaleString(LOC,{maximumFractionDigits:d, minimumFractionDigits:d}) + tr(" %", "%", "%");
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const tip = document.getElementById("mlTip");
function showTip(e, html){ tip.innerHTML = html; tip.style.opacity = 1; const x = Math.min(e.clientX + 14, innerWidth - 270); tip.style.left = x + "px"; tip.style.top = (e.clientY + 14) + "px"; }
function hideTip(){ tip.style.opacity = 0; }
const _cv = document.createElement("canvas").getContext("2d");
const tw = (t, px=12) => { _cv.font = `${px}px Inter, sans-serif`; return _cv.measureText(t).width; };
const LM = (labels, w, px=12, cap=.5) => Math.min(Math.max(...labels.map(t => tw(t, px))) + 14, w*cap);
const fit = (t, max, px=12) => { if (tw(t,px) <= max) return t; while (t.length > 3 && tw(t+"…",px) > max) t = t.slice(0,-1); return t + "…"; };
const W = el => Math.max(280, document.getElementById(el).clientWidth);
const tagE = `<span class="badge est">${tr("оцінка","estimate","szacunek")}</span>`, tagF = `<span class="badge fact">${tr("факт","fact","fakt")}</span>`, tagA = `<span class="badge disp">${tr("припущення","assumption","założenie")}</span>`;
const HM = tr(" год/міс.", " h/month", " godz./mies.");
const LAW = D.law;

document.getElementById("m-runs").textContent = fmt(M.meta.n_runs);
document.getElementById("cap-h").textContent = LAW.hours_cap.toLocaleString(LOC,{maximumFractionDigits:1}) + HM;
document.getElementById("cap-q").textContent = (LAW.ft/4).toLocaleString(LOC,{maximumFractionDigits:1}) + HM;

/* ---------- live numbers in text: data-q="path" data-u="unit"; data-r = share in the all-runs reaction bar ---------- */
const RA = D.react.find(x => x.key === "all");
document.querySelectorAll("[data-r]").forEach(el => { el.textContent = pct(RA[el.dataset.r], 0); });
document.querySelectorAll("[data-q]").forEach(el => {
  const v = el.dataset.q.split(".").reduce((o, k) => o == null ? o : o[k], M);
  el.textContent = v == null ? "—" : UF[el.dataset.u](v);
});

/* ---------- 00 tiles ---------- */
const tiles = [
  [S.n_exposed, tr("лікарів зачепить хоча б одна межа (годин або грошей)", "doctors hit by at least one limit (hours or pay)", "lekarzy obejmie co najmniej jeden limit (godzin lub pieniędzy)"), k],
  [S.net_loss_share_2028, tr("годин NFZ зникне у 2028 після того, як заклади частково знайдуть заміну", "of NFZ hours lost in 2028 after providers partly find replacements", "godzin NFZ zniknie w 2028 po częściowym znalezieniu zastępstw"), v => pct(v)],
  [S.net_loss_fte_2028, tr("повних етатів лікарів дорівнює ця втрата у 2028", "full-time doctor posts equal this loss in 2028", "pełnych etatów lekarskich to równowartość tej straty w 2028"), k],
  [S.react_exit_prof, tr("лікарів, імовірно, підуть із професії раніше (переважно 65+)", "doctors likely to leave the profession early (mostly 65+)", "lekarzy prawdopodobnie odejdzie z zawodu wcześniej (głównie 65+)"), k],
];
document.getElementById("tiles").innerHTML = tiles.map(([q, lab, f]) =>
  `<div class="ml-tile"><div class="big">${f(q.p50)}</div><div class="rng">90 %: ${f(q.p5)} – ${f(q.p95)}</div><div class="lab">${lab} ${tagE}</div></div>`).join("");

/* ---------- 01 law timeline ---------- */
(function(){
  document.getElementById("law-tl").innerHTML = '<ol class="ml-steps">' + LAW.timeline.map(e =>
    `<li class="${e.est ? "est" : ""}"><span class="d">${e.date}</span><b>${e.short}</b><span class="t">${e.t}</span></li>`).join("") + "</ol>";
})();

/* ---------- 02 hours histogram ---------- */
(function(){
  const hd = D.hist, w = W("hist-h"), h = 220, m = {l:40, r:10, t:10, b:30};
  const svg = d3.select("#hist-h").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([hd.edges[0], hd.edges[hd.edges.length-1]]).range([m.l, w-m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(hd.counts)]).nice().range([h-m.b, m.t]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(6));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => k(v)));
  hd.counts.forEach((c, i) => {
    const x0 = x(hd.edges[i]) + 1, x1 = x(hd.edges[i+1]) - 1;
    svg.append("rect").attr("x", x0).attr("width", Math.max(1, x1-x0)).attr("y", y(c)).attr("height", y(0)-y(c)).attr("rx", 2)
      .attr("fill", hd.edges[i] >= LAW.hours_cap ? cssv("--s2") : cssv("--s1"))
      .on("mousemove", e => showTip(e, `${fmt(hd.edges[i])}–${fmt(hd.edges[i+1])}${HM}<br>${fmt(c)} ${tr("лікарів (синтетично)","doctors (synthetic)","lekarzy (syntetycznie)")}`)).on("mouseleave", hideTip);
  });
  svg.append("line").attr("x1", x(LAW.hours_cap)).attr("x2", x(LAW.hours_cap)).attr("y1", m.t).attr("y2", h-m.b).attr("stroke", cssv("--ink")).attr("stroke-dasharray","3 3");
  svg.append("text").attr("x", x(LAW.hours_cap)+4).attr("y", m.t+12).attr("font-size", 11).text(`${tr("2 етати","2 FTE","2 etaty")} = ${fmt(LAW.hours_cap)} ${tr("год","h","godz.")}`);
  svg.append("text").attr("x", w-m.r).attr("y", h-4).attr("text-anchor","end").attr("font-size",10).attr("fill",cssv("--ink3")).text(tr("год/міс. · СИМУЛЬОВАНО", "h/month · SIMULATED", "godz./mies. · SYMULACJA"));
})();

/* ---------- 02 calibration: model / data ratio ---------- */
(function(){
  const c = D.calib, w = W("calib"), rowH = 34, m = {l: LM(c.map(r=>r.name), w, 12, .45), r: 70}, h = c.length*rowH + 34;
  const svg = d3.select("#calib").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0.4, 1.6]).range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-24})`).call(d3.axisBottom(x).tickValues([.5,.75,1,1.25,1.5]).tickFormat(v => "×" + v.toLocaleString(LOC)));
  svg.append("line").attr("x1", x(1)).attr("x2", x(1)).attr("y1", 4).attr("y2", h-24).attr("stroke", cssv("--ink-3")).attr("stroke-dasharray","3 3");
  c.forEach((r, i) => {
    const y = 16 + i*rowH, ratio = Math.max(.4, Math.min(1.6, r.model / r.target)), good = Math.abs(r.model/r.target - 1) < .1;
    svg.append("text").attr("x", m.l-10).attr("y", y+4).attr("text-anchor","end").attr("font-size", 12).text(fit(r.name, m.l-14));
    svg.append("line").attr("x1", x(1)).attr("x2", x(ratio)).attr("y1", y).attr("y2", y).attr("stroke", cssv("--neutral")).attr("stroke-width", 3);
    svg.append("circle").attr("cx", x(ratio)).attr("cy", y).attr("r", 6).attr("fill", good ? cssv("--c-teal") : cssv("--warn")).attr("stroke", cssv("--surface")).attr("stroke-width", 2);
    svg.append("text").attr("x", w-m.r+8).attr("y", y+4).attr("font-size", 11).attr("font-family","Roboto Mono, monospace").attr("fill", cssv("--ink-3")).text(UF[r.unit](r.model));
    svg.append("rect").attr("x",0).attr("y",y-rowH/2).attr("width",w).attr("height",rowH).attr("fill","transparent")
      .on("mousemove", e => showTip(e, `<b>${r.name}</b><br>${tr("дані","data","dane")}: ${UF[r.unit](r.target)}<br>${tr("модель","model","model")}: ${UF[r.unit](r.model)}<br>${r.src}`)).on("mouseleave", hideTip);
  });
})();

/* ---------- 03 unit grid ---------- */
(function(){
  const cls = [["both",tr("обидві межі","both limits","oba limity"),cssv("--s8")],["hours",tr("лише години","hours only","tylko godziny"),cssv("--s2")],["pay",tr("лише гроші","pay only","tylko pieniądze"),cssv("--s1")],["quarter",tr("лише правило ¼ етату","¼-FTE rule only","tylko zasada ¼ etatu"),cssv("--s4")],["none",tr("не зачеплені","not affected","nieobjęci"),cssv("--neutral")]];
  const seg = document.getElementById("seg-pop");
  const draw = key => {
    const g = D.grid[key], unit = 500;
    const counts = cls.map(([id]) => Math.round(g[id]/unit));
    const total = counts.reduce((a,b)=>a+b,0), w = W("grid"), cols = w < 500 ? 20 : 40, sz = Math.floor((w - 2) / cols), rows = Math.ceil(total/cols);
    const el = d3.select("#grid"); el.selectAll("*").remove();
    const svg = el.append("svg").attr("width", cols*sz).attr("height", rows*sz).attr("role","img").attr("aria-label",tr("Сітка: один квадрат 500 лікарів","Grid: one square is 500 doctors","Siatka: jeden kwadrat to 500 lekarzy"));
    let i = 0;
    cls.forEach(([id, lab, col], ci) => { for (let j = 0; j < counts[ci]; j++, i++) {
      svg.append("rect").attr("x", (i%cols)*sz+1).attr("y", Math.floor(i/cols)*sz+1).attr("width", sz-2).attr("height", sz-2).attr("rx", 2).attr("fill", col)
        .on("mousemove", e => showTip(e, `${lab}: ${k(g[id])} ${tr("лікарів","doctors","lekarzy")}`)).on("mouseleave", hideTip);
    }});
    document.getElementById("grid-leg").innerHTML = cls.map(([id, lab, col]) => `<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${col};margin-right:5px"></span>${lab}: <b>${k(g[id])}</b></span>`).join("");
    document.getElementById("grid-cap").innerHTML = tr(`Медіана прогонів, варіант «${D.popLabels[key]}». Правило ¼ етату показане лише для тих, кого не зачепили інші межі. ${tagE}`, `Median of runs, variant "${D.popLabels[key]}". The ¼-FTE rule is shown only for those not hit by other limits. ${tagE}`, `Mediana przebiegów, wariant „${D.popLabels[key]}”. Zasada ¼ etatu jest pokazana tylko dla tych, których nie objęły inne limity. ${tagE}`);
  };
  ["low","mid","high"].forEach(key => { const b = document.createElement("button"); b.textContent = D.popLabels[key]; b.setAttribute("aria-pressed", key==="mid"); b.onclick = () => { seg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x===b)); draw(key); }; seg.appendChild(b); });
  draw("mid");
  const v = M.validation.persons_over_100k;
  document.getElementById("val-100k").innerHTML = tr(`Скільки лікарів отримують з NFZ понад 100 тис. зл на місяць? Модель: <b>${k(v.model.p50)}</b> (90 %: ${k(v.model.p5)}–${k(v.model.p95)}). Оцінки, яких модель не використовувала: голова AOTMiT — 2,8–5,6 тис., президент НІЛ — 200–250 осіб. Модель ближча до оцінки AOTMiT; оцінка НІЛ, ймовірно, рахує одну установу, а не суму договорів. Але оцінка AOTMiT походить з того самого масиву, з якого взято калібрувальну частку договорів понад 100 тис., тож це не повністю незалежна перевірка. ${tagE}`, `How many doctors get more than 100,000 zł a month from the NFZ? Model: <b>${k(v.model.p50)}</b> (90%: ${k(v.model.p5)}–${k(v.model.p95)}). Estimates the model did not use: head of AOTMiT — 2.8–5.6k, NIL president — 200–250 people. The model is closer to the AOTMiT estimate; the NIL figure probably counts one facility rather than the sum of contracts. But the AOTMiT estimate comes from the same dataset as the calibration share of contracts above 100k, so this is not a fully independent check. ${tagE}`, `Ilu lekarzy dostaje z NFZ ponad 100 tys. zł miesięcznie? Model: <b>${k(v.model.p50)}</b> (90%: ${k(v.model.p5)}–${k(v.model.p95)}). Szacunki, których model nie używał: prezes AOTMiT — 2,8–5,6 tys., prezes NIL — 200–250 osób. Model jest bliżej szacunku AOTMiT; liczba NIL prawdopodobnie dotyczy jednej placówki, a nie sumy umów. Ale szacunek AOTMiT pochodzi z tego samego zbioru co kalibracyjny udział umów powyżej 100 tys., więc to nie jest w pełni niezależne sprawdzenie. ${tagE}`);
})();

/* ---------- 04 reactions ---------- */
(function(){
  const R = D.react, labs = [["absorb",tr("прийняти, скоротити лише надлишок","accept, cut only the excess","zaakceptować, skrócić tylko nadwyżkę"),cssv("--s1")],["realloc",tr("частину годин — у приватне","move some hours to private","część godzin do prywatnego"),cssv("--s2")],["exit_nfz",tr("частково вийти з NFZ","partly leave the NFZ","częściowo wyjść z NFZ"),cssv("--s3")],["exit_prof",tr("піти з професії","leave the profession","odejść z zawodu"),cssv("--s8")]];
  const w = W("react"), rowH = 50, m = {l: 0, r: 10}, h = R.length*rowH + 44;
  const svg = d3.select("#react").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0,1]).range([m.l, w-m.r]);
  R.forEach((r, i) => {
    let acc = 0; const y = 22 + i*rowH;
    svg.append("text").attr("x", 0).attr("y", y-6).attr("font-size", 12).attr("fill", cssv("--ink")).text(r.label);
    labs.forEach(([id, lab, col]) => { const v = r[id], x0 = x(acc), x1 = x(acc+v); acc += v;
      svg.append("rect").attr("x", x0+1).attr("width", Math.max(0, x1-x0-2)).attr("y", y).attr("height", 24).attr("rx", 3).attr("fill", col)
        .on("mousemove", e => showTip(e, `${r.label}<br>${lab}: ${pct(v,0)}`)).on("mouseleave", hideTip);
      if (x1-x0 > 34) svg.append("text").attr("x", (x0+x1)/2).attr("y", y+16).attr("text-anchor","middle").attr("font-size",11).attr("fill","#fff").attr("pointer-events","none").text(pct(v,0));
    });
  });
  const lg = svg.append("g").attr("transform", `translate(0,${h-18})`); let lx = 0;
  labs.forEach(([id, lab, col]) => { const g = lg.append("g").attr("transform", `translate(${lx},0)`); g.append("rect").attr("width",10).attr("height",10).attr("rx",2).attr("fill",col); const t = g.append("text").attr("x",14).attr("y",9).attr("font-size",11).text(lab); lx += 24 + lab.length*5.6; if (lx > w-120) { lx = 0; } });
  if (w < 700) svg.attr("height", h+30), lg.selectAll("g").each(function(d,i){ d3.select(this).attr("transform", `translate(${(i%2)*(w/2)},${Math.floor(i/2)*16})`); });
})();

/* ---------- 05 specialties ---------- */
const SP = M.spec.filter(s => s.n > 300);
(function(){
  const w = W("spec-sc"), h = Math.min(460, w*0.72), m = {l:44, r:16, t:16, b:40};
  const svg = d3.select("#spec-sc").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, d3.max(SP, s => s.exposed.p50)*1.12]).range([m.l, w-m.r]);
  const y = d3.scaleLinear().domain([0, 1]).range([h-m.b, m.t]);
  const r = d3.scaleSqrt().domain([0, d3.max(SP, s => s.n)]).range([3, w < 500 ? 16 : 24]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => pct(v,0)));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
  svg.append("text").attr("x", w-m.r).attr("y", h-6).attr("text-anchor","end").attr("font-size",11).text(tr("частка лікарів, яких зачепить закон →","share of doctors hit by the law →","udział lekarzy objętych ustawą →"));
  svg.append("text").attr("x", m.l+4).attr("y", m.t+4).attr("font-size",11).text(tr("↑ легкість піти в приватне","↑ ease of moving to private","↑ łatwość przejścia do prywatnego"));
  const top = new Set(SP.slice().sort((a,b)=>b.exposed.p50 - a.exposed.p50).slice(0,6).map(s=>s.name));
  SP.slice().sort((a,b)=>b.n-a.n).forEach(s => {
    svg.append("circle").attr("cx", x(s.exposed.p50)).attr("cy", y(s.priv)).attr("r", r(s.n)).attr("fill", s.shortage ? cssv("--s2") : cssv("--s1")).attr("fill-opacity", .78).attr("stroke", cssv("--surface")).attr("stroke-width", 2)
      .on("mousemove", e => showTip(e, `<b>${s.name}</b><br>${tr("лікарів","doctors","lekarzy")}: ${k(s.n)}<br>${tr("зачеплено","affected","objętych")}: ${pct(s.exposed.p50,0)} (${pct(s.exposed.p5,0)}–${pct(s.exposed.p95,0)})<br>${tr("через години","via hours","przez godziny")}: ${pct(s.hours,0)} · ${tr("через гроші","via pay","przez pieniądze")}: ${pct(s.pay,0)}<br>${tr("втрата годин 2028","hours lost 2028","utrata godzin 2028")}: ${pct(s.loss.p50)}`)).on("mouseleave", hideTip);
    if (top.has(s.name) && w > 420) { const right = x(s.exposed.p50) > w*.7; svg.append("text").attr("x", x(s.exposed.p50) + (right ? -1 : 1)*(r(s.n)+4)).attr("y", y(s.priv)+4).attr("text-anchor", right ? "end" : "start").attr("font-size", 11).attr("fill", cssv("--ink")).text(s.name.split(" ")[0]); }
  });
  const lg = svg.append("g").attr("transform", `translate(${m.l+8},${h-m.b-36})`);
  [[tr("дефіцитні спеціальності","shortage specialties","specjalności deficytowe"), cssv("--s2")], [tr("інші","other","inne"), cssv("--s1")]].forEach(([t,c],i) => { lg.append("circle").attr("cx",5).attr("cy",i*16).attr("r",5).attr("fill",c); lg.append("text").attr("x",14).attr("y",i*16+4).attr("font-size",11).text(t); });
})();
(function(){
  const rows = SP.slice().sort((a,b)=>b.loss.p50-a.loss.p50), w = W("spec-bars"), rowH = 24, m = {l: LM(rows.map(r=>r.name+" *"), W("spec-bars"), 12, .5), r: 56}, h = rows.length*rowH + 30;
  const svg = d3.select("#spec-bars").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, d3.max(rows, r => r.loss.p95)]).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => pct(v,0)));
  rows.forEach((s, i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 12).text(fit(s.name + (s.exempt ? " *" : ""), m.l-10));
    svg.append("line").attr("x1", x(s.loss.p5)).attr("x2", x(s.loss.p95)).attr("y1", y+8).attr("y2", y+8).attr("stroke", cssv("--q2")).attr("stroke-width", 6).attr("stroke-linecap","round");
    svg.append("circle").attr("cx", x(s.loss.p50)).attr("cy", y+8).attr("r", 5).attr("fill", cssv("--q6")).attr("stroke", cssv("--surface")).attr("stroke-width", 2)
      .on("mousemove", e => showTip(e, `<b>${s.name}</b><br>${tr("медіана","median","mediana")} ${pct(s.loss.p50)}<br>90%: ${pct(s.loss.p5)}–${pct(s.loss.p95)}`)).on("mouseleave", hideTip);
    svg.append("text").attr("x", x(s.loss.p95)+8).attr("y", y+12).attr("font-size", 11).attr("fill", cssv("--ink3")).text(pct(s.loss.p50));
  });
  d3.select("#spec-bars").append("div").attr("class","ml-cap").html(tr("* звільнені від правила ¼ етату, але не від лімітів годин і грошей. Спеціальність призначена за першим званням; у CRL лікар може мати кілька. ", "* exempt from the ¼-FTE rule but not from the hours and pay limits. Specialty is assigned by the first title; in the CRL a doctor may have several. ", "* zwolnione z zasady ¼ etatu, ale nie z limitów godzin i pieniędzy. Specjalność przypisano według pierwszego tytułu; w CRL lekarz może mieć kilka. ") + tagA);
})();

/* ---------- 06 map ---------- */
(function(){
  if (!D.geo) return;
  const byName = Object.fromEntries(M.voiv.map(v => [v.name, v]));
  const MET = [
    ["loss", tr("Втрата годин NFZ, 2028","NFZ hours lost, 2028","Utrata godzin NFZ, 2028"), v => v.loss.p50, v => pct(v,1)],
    ["dens", tr("Мешканців на лікаря","Residents per doctor","Mieszkańców na lekarza"), v => v.pop_per_doc, v => fmt(v)],
    ["fte", tr("Втрачені етати на 100 тис. мешканців","FTEs lost per 100k residents","Utracone etaty na 100 tys. mieszkańców"), v => v.loss.p50 * v.docs / v.pop * 1e5, v => v.toLocaleString(LOC,{maximumFractionDigits:1})],
  ];
  const CAP = {
    loss: tr("Частка лікарських годин NFZ, що зникає у 2028 після заміни, медіана прогонів. Градієнт частково закладений припущенням «дефіцит лікарів → більше годин» (див. нижче).", "Share of doctors' NFZ hours lost in 2028 after replacement, median of runs. The gradient is partly built in by the assumption \"doctor shortage → more hours\" (see below).", "Udział godzin lekarskich NFZ traconych w 2028 po zastępstwach, mediana przebiegów. Gradient jest częściowo wbudowany założeniem „niedobór lekarzy → więcej godzin” (zob. niżej)."),
    dens: tr("Дані, а не модель: населення GUS 2025 на одного практикуючого лікаря CRL (воєводство — за місцем прописки лікаря).", "Data, not model: GUS 2025 population per practising doctor in the CRL (voivodeship = the doctor's registered residence).", "Dane, nie model: ludność GUS 2025 na jednego lekarza wykonującego zawód w CRL (województwo wg miejsca zameldowania lekarza)."),
    fte: tr("Що відчує пацієнт: втрата годин, помножена на кількість лікарів на мешканця. Там, де лікарів і так мало, ту саму частку втрати розподілено на менше лікарів, тож цей показник майже однаковий по всій країні; шкала тут від нуля, щоб не роздувати різницю в кілька відсотків. Рахуємо, ніби кожен лікар дає однакову кількість годин NFZ.", "What a patient feels: the share of hours lost times doctors per resident. Where doctors are already scarce, the same share is spread over fewer doctors, so this measure is almost the same across the country; the scale starts at zero here so as not to inflate a difference of a few percent. We assume every doctor provides the same NFZ hours.", "Co odczuje pacjent: udział utraconych godzin razy liczba lekarzy na mieszkańca. Tam, gdzie lekarzy i tak jest mało, ten sam udział rozkłada się na mniej lekarzy, więc ten wskaźnik jest prawie taki sam w całym kraju; skala zaczyna się tu od zera, by nie wyolbrzymiać różnicy kilku procent. Zakładamy, że każdy lekarz daje tyle samo godzin NFZ."),
  };
  const seg = document.getElementById("seg-map"), host = d3.select("#map");
  const draw = key => {
    const [, lab, val, f] = MET.find(m => m[0] === key);
    host.selectAll("*").remove();
    const w = W("map"), h = Math.round(w * (w < 500 ? 0.95 : 0.78));
    const proj = d3.geoIdentity().reflectY(true).fitExtent([[4, 4], [w - 4, h - 4]], D.geo);
    const path = d3.geoPath(proj);
    const vals = M.voiv.map(val), col = d3.scaleQuantize().domain(key === "fte" ? [0, d3.max(vals)] : d3.extent(vals)).range(["--q2","--q3","--q4","--q5","--q6","--q7"].map(cssv));
    const svg = host.append("svg").attr("width", w).attr("height", h).attr("role", "img").attr("aria-label", lab);
    D.geo.features.forEach(ft => { const v = byName[ft.properties.name]; if (!v) return;
      svg.append("path").attr("d", path(ft)).attr("fill", col(val(v))).attr("stroke", cssv("--surface") || "#fff").attr("stroke-width", 1.5)
        .on("mousemove", e => showTip(e, `<b>${v.name}</b><br>${MET[0][1]}: ${pct(v.loss.p50)} (90%: ${pct(v.loss.p5)}–${pct(v.loss.p95)})<br>${MET[1][1]}: ${fmt(v.pop_per_doc)}<br>${MET[2][1]}: ${MET[2][3](MET[2][2](v))}`)).on("mouseleave", hideTip);
    });
    D.geo.features.forEach(ft => { const v = byName[ft.properties.name]; if (!v) return; const [cx, cy] = path.centroid(ft);
      const t = svg.append("text").attr("x", cx).attr("y", cy).attr("text-anchor","middle").attr("font-size", w < 500 ? 10 : 12).attr("font-weight", 600).attr("pointer-events","none");
      if (w >= 500) t.append("tspan").attr("x", cx).attr("dy", "-0.2em").attr("font-weight", 400).attr("font-size", 10.5).text(v.name);
      t.append("tspan").attr("x", cx).attr("dy", w >= 500 ? "1.2em" : "0.35em").text(f(val(v)));
      t.style("fill", col.range().indexOf(col(val(v))) >= 4 ? "#fff" : cssv("--ink"));
    });
    const [lo, hi] = d3.extent(vals), th = col.thresholds();
    document.getElementById("map-leg").innerHTML = `<span>${lab}</span>` + col.range().map((c, i) => `<span class="sw" style="background:${c}"></span>`).join("") + `<span class="rng">${f(lo)} – ${f(hi)}</span>`;
    document.getElementById("map-cap").innerHTML = CAP[key] + " " + (key === "dens" ? tagF : tagE);
  };
  MET.forEach(([key, lab]) => { const b = document.createElement("button"); b.textContent = lab; b.setAttribute("aria-pressed", key === "loss"); b.onclick = () => { seg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(key); }; seg.appendChild(b); });
  draw("loss");
})();

/* ---------- 06 regions ---------- */
const VV = M.voiv.slice().sort((a,b)=>b.loss.p50-a.loss.p50);
function dotRange(el, rows, val, lab, fmtv, col){
  const w = W(el), rowH = 22, m = {l: LM(rows.map(lab), W(el)), r: 46}, h = rows.length*rowH + 28;
  const svg = d3.select("#"+el).append("svg").attr("width", w).attr("height", h);
  const mx = d3.max(rows, r => (val(r).p95 ?? val(r)));
  const x = d3.scaleLinear().domain([0, mx]).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(4).tickFormat(fmtv));
  rows.forEach((r, i) => { const y = 6 + i*rowH, v = val(r);
    svg.append("text").attr("x", m.l-8).attr("y", y+11).attr("text-anchor","end").attr("font-size", 12).text(lab(r));
    if (v.p5 !== undefined) svg.append("line").attr("x1", x(v.p5)).attr("x2", x(v.p95)).attr("y1", y+7).attr("y2", y+7).attr("stroke", cssv("--q2")).attr("stroke-width", 6).attr("stroke-linecap","round");
    const c = v.p50 ?? v;
    if (v.p5 === undefined) svg.append("rect").attr("x", m.l).attr("y", y+1).attr("width", x(c)-m.l).attr("height", 12).attr("rx", 3).attr("fill", col);
    else svg.append("circle").attr("cx", x(c)).attr("cy", y+7).attr("r", 5).attr("fill", col).attr("stroke", cssv("--surface")).attr("stroke-width", 2);
    svg.append("text").attr("x", x(v.p95 ?? c)+6).attr("y", y+11).attr("font-size", 11).attr("fill", cssv("--ink3")).text(fmtv(c));
    svg.append("rect").attr("x",0).attr("y",y-2).attr("width",w).attr("height",rowH).attr("fill","transparent")
      .on("mousemove", e => showTip(e, `<b>${lab(r)}</b><br>${fmtv(c)}${v.p5!==undefined?`<br>90 %: ${fmtv(v.p5)}–${fmtv(v.p95)}`:""}`)).on("mouseleave", hideTip);
  });
}
dotRange("voiv", VV, r => r.loss, r => r.name, v => pct(v), cssv("--q6"));
dotRange("voiv-dens", VV, r => r.pop_per_doc, r => r.name, v => fmt(v), cssv("--q4"));
(function(){
  const sp = M.spec.map((s,i)=>({s,i})).filter(o => o.s.n > 300), vv = M.voiv.map((v,j)=>({v,j}));
  const cw = 34, rh = 20, m = {l: LM(sp.map(o=>o.s.name), 900, 12, .5), t: 118}, w = m.l + vv.length*cw + 10, h = m.t + sp.length*rh + 10;
  const svg = d3.select("#heat").append("svg").attr("width", w).attr("height", h);
  const vals = sp.flatMap(o => vv.map(p => M.sv[o.i][p.j]));
  const col = d3.scaleQuantize().domain([0, d3.quantile(vals.slice().sort(d3.ascending), .97)]).range(["--q1","--q2","--q3","--q4","--q5","--q6","--q7"].map(cssv));
  vv.forEach((p, j) => svg.append("text").attr("transform", `translate(${m.l + j*cw + cw/2 + 4},${m.t-6}) rotate(-60)`).attr("font-size", 11).text(p.v.name));
  sp.forEach((o, i) => {
    svg.append("text").attr("x", m.l-8).attr("y", m.t + i*rh + 14).attr("text-anchor","end").attr("font-size", 12).text(o.s.name);
    vv.forEach((p, j) => { const v = M.sv[o.i][p.j];
      svg.append("rect").attr("x", m.l + j*cw + 1).attr("y", m.t + i*rh + 1).attr("width", cw-2).attr("height", rh-2).attr("rx", 2).attr("fill", col(v))
        .on("mousemove", e => showTip(e, `${o.s.name}<br>${p.v.name}: ${pct(v)}`)).on("mouseleave", hideTip); });
  });
  d3.select("#heat").append("div").attr("class","ml-cap").html(tr("Комірки з малою кількістю синтетичних лікарів шумні: дивіться на рядки й стовпці, а не на окремі клітинки. ", "Cells with few synthetic doctors are noisy: read rows and columns, not single cells. ", "Komórki z małą liczbą syntetycznych lekarzy są zaszumione: patrz na wiersze i kolumny, nie na pojedyncze komórki. ") + tagE);
})();

/* ---------- 07 money ---------- */
(function(){
  const items = [
    [tr("Лікарі: дохід з NFZ","Doctors: NFZ income","Lekarze: dochód z NFZ"), S.doctor_nfz_income_mln],
    [tr("Лікарі: новий дохід у приватному","Doctors: new private income","Lekarze: nowy dochód prywatny"), S.doctor_private_income_mln],
    [tr("Заклади: зміна витрат на лікарів (з заміною)","Providers: change in doctor costs (with replacement)","Placówki: zmiana kosztów lekarzy (z zastępstwami)"), S.provider_cost_mln_2028],
  ];
  const w = W("money"), rowH = 54, m = {l: LM(items.map(i=>i[0]), W("money"), 12, .45), r: 20}, h = items.length*rowH + 30;
  const svg = d3.select("#money").append("svg").attr("width", w).attr("height", h);
  const ext = d3.extent(items.flatMap(([,q]) => [q.p5, q.p95, 0]));
  const x = d3.scaleLinear().domain(ext).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => fmt(v)));
  svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h-22).attr("stroke", cssv("--ink3"));
  items.forEach(([lab, q], i) => { const y = 10 + i*rowH;
    svg.append("text").attr("x", 0).attr("y", y+14).attr("font-size", 12).text(lab);
    svg.append("rect").attr("x", Math.min(x(0), x(q.p50))).attr("width", Math.abs(x(q.p50)-x(0))).attr("y", y).attr("height", 20).attr("rx", 3).attr("fill", q.p50 < 0 ? cssv("--s8") : cssv("--s6"));
    svg.append("line").attr("x1", x(q.p5)).attr("x2", x(q.p95)).attr("y1", y+28).attr("y2", y+28).attr("stroke", cssv("--ink3")).attr("stroke-width", 1.5);
    svg.append("text").attr("x", 0).attr("y", y+32).attr("font-size", 11).attr("fill", cssv("--ink3")).text(`${UF.mln(q.p50)} (${fmt(q.p5)}…${fmt(q.p95)})`);
    svg.append("rect").attr("x",0).attr("y",y-4).attr("width",w).attr("height",rowH-6).attr("fill","transparent").on("mousemove", e => showTip(e, `${lab}<br>${tr("медіана","median","mediana")} ${UF.mln(q.p50)}${tr("/рік","/year","/rok")}<br>90%: ${fmt(q.p5)}…${fmt(q.p95)}`)).on("mouseleave", hideTip);
  });
  d3.select("#money").append("div").attr("class","ml-cap").html(tr(`Для масштабу: план NFZ на 2027 — понад 200 млрд зл. Від'ємне у закладів означає, що вони платять лікарям менше, навіть з урахуванням заміни. Але невиконані послуги не є «економією»: попит лишається і переходить у черги або в приватні кишені пацієнтів. ${tagE}`, `For scale: the NFZ plan for 2027 exceeds 200 bn zł. A negative value for providers means they pay doctors less, even with replacement. But services not delivered are not "savings": demand remains and moves into queues or patients' own pockets. ${tagE}`, `Dla skali: plan NFZ na 2027 to ponad 200 mld zł. Wartość ujemna u placówek oznacza, że płacą lekarzom mniej, nawet z uwzględnieniem zastępstw. Ale niewykonane świadczenia to nie „oszczędność”: popyt zostaje i przechodzi w kolejki lub do prywatnych kieszeni pacjentów. ${tagE}`));
})();

/* ---------- 08 sensitivity ---------- */
const PL = D.paramLabels;
(function(){
  const pr = Object.entries(M.sensitivity.net_loss_share_2028.prcc).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,9);
  const w = W("tornado"), rowH = 26, m = {l: LM(pr.map(([k])=>PL[k]||k), W("tornado"), 11.5, .55), r: 20}, h = pr.length*rowH + 30;
  const svg = d3.select("#tornado").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([-1,1]).range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5));
  svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h-22).attr("stroke", cssv("--rule"));
  pr.forEach(([key, v], i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 11.5).text(fit(PL[key] || key, m.l-10, 11.5));
    svg.append("rect").attr("x", Math.min(x(0), x(v))).attr("width", Math.abs(x(v)-x(0))).attr("y", y+2).attr("height", 14).attr("rx", 3).attr("fill", v < 0 ? cssv("--s1") : cssv("--s2"))
      .on("mousemove", e => showTip(e, `${PL[key]||key}: ${v.toFixed(2)}<br>${v<0?tr("більше значення → менше втрат","higher value → smaller loss","wyższa wartość → mniejsza strata"):tr("більше значення → більше втрат","higher value → bigger loss","wyższa wartość → większa strata")}`)).on("mouseleave", hideTip);
  });
})();
(function(){
  const so = M.sensitivity.net_loss_share_2028.sobol, rows = so.names.map((n,i)=>[n, so.S1[i], so.ST[i]]).sort((a,b)=>b[2]-a[2]).slice(0,8);
  const lab = Object.assign({}, PL, {population:tr("структура годин і договорів","hours–contracts structure","struktura godzin i umów"), behaviour_model:tr("поведінкова модель","behavioural model","model zachowań"), hours_scope_all:tr("чи рахувати приватні години","whether private hours count","czy liczyć godziny prywatne")});
  const w = W("sobol"), rowH = 26, m = {l: LM(rows.map(([n])=>lab[n]||n), W("sobol"), 11.5, .55), r: 30}, h = rows.length*rowH + 30;
  const svg = d3.select("#sobol").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, Math.max(.5, d3.max(rows, r => r[2]))]).range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(4).tickFormat(v => pct(v,0)));
  rows.forEach(([n, s1, st], i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 11.5).text(fit(lab[n] || n, m.l-10, 11.5));
    svg.append("rect").attr("x", m.l).attr("width", Math.max(0, x(st)-m.l)).attr("y", y+2).attr("height", 14).attr("rx", 3).attr("fill", cssv("--q2"));
    svg.append("rect").attr("x", m.l).attr("width", Math.max(0, x(Math.max(0,s1))-m.l)).attr("y", y+2).attr("height", 14).attr("rx", 3).attr("fill", cssv("--q6"))
      .on("mousemove", e => showTip(e, `${lab[n]||n}<br>${tr("перший порядок","first order","pierwszy rząd")}: ${pct(Math.max(0,s1),0)}<br>${tr("разом із взаємодіями","with interactions","z interakcjami")}: ${pct(st,0)}`)).on("mouseleave", hideTip);
  });
  document.getElementById("sobol-cap").innerHTML = tr(`Темне — внесок параметра самого по собі, світле — разом із взаємодіями. Обраховано на квадратичному емуляторі прогонів (R² = ${so.r2.toFixed(2)}), а не на самій моделі: повний Соболь вимагав би ~20 тис. прогонів. ${tagE}`, `Dark is the parameter's own contribution, light includes interactions. Computed on a quadratic emulator of the runs (R² = ${so.r2.toFixed(2)}), not on the model itself: a full Sobol analysis would need ~20k runs. ${tagE}`, `Ciemne — wkład samego parametru, jasne — razem z interakcjami. Policzone na kwadratowym emulatorze przebiegów (R² = ${so.r2.toFixed(2)}), a nie na samym modelu: pełny Sobol wymagałby ~20 tys. przebiegów. ${tagE}`);
})();
(function(){
  const groups = [["population",tr("Структура","Structure","Struktura"),D.popLabels],["behaviour_model",tr("Поведінка","Behaviour","Zachowanie"),D.behLabels],["hours_scope_all",tr("Приватні години в ліміті","Private hours in cap","Godziny prywatne w limicie"),{"True":tr("рахуються","counted","liczone"),"False":tr("не рахуються","not counted","nieliczone")}]];
  const rows = groups.flatMap(([g, gl, labs]) => Object.entries(M.by[g]).map(([lv, q]) => ({g: gl, lab: labs[lv] || lv, q: q.net_loss_share_2028})));
  const w = W("struct"), rowH = 24, m = {l: LM(rows.map(r=>`${r.g}: ${r.lab}`), W("struct"), 11.5, .6), r: 46}, h = rows.length*rowH + 30;
  const svg = d3.select("#struct").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, d3.max(rows, r => r.q.p95)]).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(4).tickFormat(v => pct(v,0)));
  rows.forEach((r, i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 11.5).text(fit(`${r.g}: ${r.lab}`, m.l-10, 11.5));
    svg.append("line").attr("x1", x(r.q.p5)).attr("x2", x(r.q.p95)).attr("y1", y+8).attr("y2", y+8).attr("stroke", cssv("--q2")).attr("stroke-width", 6).attr("stroke-linecap","round");
    svg.append("circle").attr("cx", x(r.q.p50)).attr("cy", y+8).attr("r", 5).attr("fill", cssv("--q6")).attr("stroke", cssv("--surface")).attr("stroke-width", 2);
    svg.append("text").attr("x", x(r.q.p95)+6).attr("y", y+12).attr("font-size", 11).attr("fill", cssv("--ink3")).text(pct(r.q.p50));
  });
})();
(function(){
  const c = Object.entries(M.convergence).map(([n,q]) => ({n:+n, ...q})), w = W("conv"), h = 200, m = {l:46, r:12, t:10, b:30};
  const svg = d3.select("#conv").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLog().domain([c[0].n, c[c.length-1].n]).range([m.l, w-m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(c, d => d.p95)*1.1]).range([h-m.b, m.t]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x).tickValues(c.map(d=>d.n)).tickFormat(d3.format("d")));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => pct(v,0)));
  svg.append("path").datum(c).attr("d", d3.area().x(d=>x(d.n)).y0(d=>y(d.p5)).y1(d=>y(d.p95))).attr("fill", cssv("--q1"));
  svg.append("path").datum(c).attr("d", d3.line().x(d=>x(d.n)).y(d=>y(d.p50))).attr("fill","none").attr("stroke", cssv("--q6")).attr("stroke-width", 2);
  c.forEach(d => svg.append("circle").attr("cx", x(d.n)).attr("cy", y(d.p50)).attr("r", 4).attr("fill", cssv("--q6")).on("mousemove", e => showTip(e, `${d.n} ${tr("прогонів","runs","przebiegów")}<br>${tr("медіана","median","mediana")} ${pct(d.p50)}<br>90%: ${pct(d.p5)}–${pct(d.p95)}`)).on("mouseleave", hideTip));
  svg.append("text").attr("x", w-m.r).attr("y", h-4).attr("text-anchor","end").attr("font-size",10).attr("fill",cssv("--ink3")).text(tr("прогонів, логарифмічна шкала","runs, log scale","przebiegi, skala logarytmiczna"));
})();

/* ---------- 09 fan + forecast ---------- */
(function(){
  const yrs = [2027, 2028, 2029, 2030].map(y => ({y, ...S["net_loss_share_"+y]}));
  const w = W("fan"), h = 230, m = {l:46, r:60, t:14, b:30};
  const svg = d3.select("#fan").append("svg").attr("width", w).attr("height", h);
  const x = d3.scalePoint().domain(yrs.map(d=>d.y)).range([m.l+20, w-m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(yrs, d=>d.p95)*1.1]).nice().range([h-m.b, m.t]);
  svg.append("g").attr("class","grid").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(w-m.l-m.r)).tickFormat("")).select(".domain").remove();
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => pct(v,0)));
  svg.append("path").datum(yrs).attr("d", d3.area().x(d=>x(d.y)).y0(d=>y(d.p5)).y1(d=>y(d.p95))).attr("fill", cssv("--q1"));
  svg.append("path").datum(yrs).attr("d", d3.area().x(d=>x(d.y)).y0(d=>y(d.p25)).y1(d=>y(d.p75))).attr("fill", cssv("--q2"));
  svg.append("path").datum(yrs).attr("d", d3.line().x(d=>x(d.y)).y(d=>y(d.p50))).attr("fill","none").attr("stroke", cssv("--q6")).attr("stroke-width", 2);
  yrs.forEach(d => { svg.append("circle").attr("cx", x(d.y)).attr("cy", y(d.p50)).attr("r", 5).attr("fill", cssv("--q6")).attr("stroke", cssv("--surface")).attr("stroke-width",2);
    svg.append("rect").attr("x", x(d.y)-25).attr("y", m.t).attr("width", 50).attr("height", h-m.t-m.b).attr("fill","transparent").on("mousemove", e => showTip(e, `<b>${d.y}</b><br>${tr("медіана","median","mediana")} ${pct(d.p50)}<br>50%: ${pct(d.p25)}–${pct(d.p75)}<br>90%: ${pct(d.p5)}–${pct(d.p95)}`)).on("mouseleave", hideTip); });
  const last = yrs[yrs.length-1]; svg.append("text").attr("x", x(last.y)+8).attr("y", y(last.p50)+4).attr("font-size", 11).text(pct(last.p50));
  d3.select("#fan").append("div").attr("class","ml-cap").html(tr("2027 — лише частина року (закон набирає чинності через місяць після публікації, а на зміну договорів є ще до 6 місяців). 2029–2030 — стрес-тест: ми не моделюємо нових випускників, міграцію і можливі зміни закону. ", "2027 is only part of the year (the law enters into force a month after publication, and contracts have up to 6 more months to change). 2029–2030 is a stress test: we do not model new graduates, migration or possible changes to the law. ", "2027 to tylko część roku (ustawa wchodzi w życie miesiąc po publikacji, a na zmianę umów jest jeszcze do 6 miesięcy). 2029–2030 to test warunków skrajnych: nie modelujemy nowych absolwentów, migracji ani możliwych zmian ustawy. ") + tagE);
  const F = D.forecast;
  document.getElementById("fc").innerHTML = `<thead><tr><th>#</th><th>${tr("Показник","Indicator","Wskaźnik")}</th><th class="n">${tr("Медіана","Median","Mediana")}</th><th class="n">90%</th><th>${tr("Як перевірити","How to check","Jak sprawdzić")}</th></tr></thead><tbody>${F.map((r,i)=>`<tr><td>${i+1}</td><td>${r.name}</td><td class="n">${UF[r.unit](r.q.p50)}</td><td class="n">${UF[r.unit](r.q.p5)} – ${UF[r.unit](r.q.p95)}</td><td>${r.check}</td></tr>`).join("")}</tbody>`;
})();

/* ---------- 10 nurses ---------- */
(function(){
  const N = D.nurses;
  const cw = N.cap_week.toLocaleString(LOC,{maximumFractionDigits:1});
  document.getElementById("nurses").innerHTML = tr(`
  <p>Закон стосується всіх медичних професій. Але межі оплати для медсестер, акушерок і рятувальників практично недосяжні: їхні погодинні ставки в NFZ, наскільки нам відомо, у кілька разів нижчі за стелю близько 237 зл на годину. ${tagA} Тому для них важить лише ліміт годин: ${cw} години на тиждень разом у всіх закладах. ${tagF}</p>
  <p><b>Медсестри й акушерки.</b> У 2024 році з пацієнтами працювали 219 881 медсестра і 28 828 акушерок (GUS). За опитуванням NIPiP (січень 2023), близько 37 % працюють у кількох місцях, а приблизно чверть — 50 годин на тиждень і більше. ${tagF} Скільки працює понад 77 годин, не публікує ніхто. Якщо продовжити відомий розподіл, виходить від ${pct(N.share_lo)} до ${pct(N.share_hi)}: приблизно від ${k(N.nurses[0])} до ${k(N.nurses[1])} медсестер і від ${fmt(N.midwives[0])} до ${fmt(N.midwives[1])} акушерок. Ширина діапазону — це наше незнання хвоста, а не точність. ${tagE}</p>
  <p>Ризик тут інший, ніж у лікарів: медсестри, які працюють «на дві лікарні», часто закривають нічні зміни. Навіть кілька тисяч людей можуть означати діри в графіках окремих відділень. ${tagA}</p>
  <p><b>Рятувальники медичні.</b> Публічних даних про їхні години ми не знайшли. Відомо лише, що в системі державного рятування поширена робота на кількох договорах. Тому оцінки немає — лише прапорець: цю групу треба виміряти першою, бо швидка допомога не має кому передати години. ${tagA}</p>
  <p><b>Фізіотерапевти.</b> Теж медична професія (62 087 працюють з пацієнтами, GUS 2024). Більшість послуг — амбулаторна реабілітація з низькими ставками; ліміт грошей недосяжний, ліміт годин зачепить одиниць. Окремо не моделюємо. ${tagA}</p>`, `
  <p>The law covers all medical professions. But the pay limits are practically out of reach for nurses, midwives and paramedics: as far as we know, their hourly NFZ rates are several times below the ceiling of about 237 zł an hour. ${tagA} So for them only the hours cap matters: ${cw} hours a week across all facilities. ${tagF}</p>
  <p><b>Nurses and midwives.</b> In 2024, 219,881 nurses and 28,828 midwives worked with patients (GUS). According to the NIPiP survey (January 2023), about 37% work in more than one place, and roughly a quarter work 50 hours a week or more. ${tagF} Nobody publishes how many work over 77 hours. Extending the known distribution gives ${pct(N.share_lo)} to ${pct(N.share_hi)}: roughly ${k(N.nurses[0])} to ${k(N.nurses[1])} nurses and ${fmt(N.midwives[0])} to ${fmt(N.midwives[1])} midwives. The width of the range reflects our ignorance of the tail, not precision. ${tagE}</p>
  <p>The risk here differs from doctors: nurses who work "for two hospitals" often cover night shifts. Even a few thousand people can mean gaps in the rotas of individual wards. ${tagA}</p>
  <p><b>Paramedics.</b> We found no public data on their hours. All that is known is that work on several contracts is common in the state emergency medical system. So there is no estimate — only a flag: this group should be measured first, because ambulance services have no one to hand hours to. ${tagA}</p>
  <p><b>Physiotherapists.</b> Also a medical profession (62,087 work with patients, GUS 2024). Most services are outpatient rehabilitation at low rates; the pay limit is out of reach and the hours cap will hit only a few. Not modelled separately. ${tagA}</p>`, `
  <p>Ustawa dotyczy wszystkich zawodów medycznych. Ale limity płac są dla pielęgniarek, położnych i ratowników praktycznie nieosiągalne: ich stawki godzinowe w NFZ są, o ile wiemy, kilkukrotnie niższe od pułapu około 237 zł za godzinę. ${tagA} Dlatego dla nich liczy się tylko limit godzin: ${cw} godziny tygodniowo łącznie we wszystkich placówkach. ${tagF}</p>
  <p><b>Pielęgniarki i położne.</b> W 2024 roku z pacjentami pracowało 219 881 pielęgniarek i 28 828 położnych (GUS). Według ankiety NIPiP (styczeń 2023) około 37% pracuje w kilku miejscach, a mniej więcej jedna czwarta — 50 godzin tygodniowo i więcej. ${tagF} Ile osób pracuje ponad 77 godzin, nikt nie publikuje. Przedłużenie znanego rozkładu daje od ${pct(N.share_lo)} do ${pct(N.share_hi)}: mniej więcej od ${k(N.nurses[0])} do ${k(N.nurses[1])} pielęgniarek i od ${fmt(N.midwives[0])} do ${fmt(N.midwives[1])} położnych. Szerokość przedziału to nasza niewiedza o ogonie, a nie precyzja. ${tagE}</p>
  <p>Ryzyko jest tu inne niż u lekarzy: pielęgniarki pracujące „na dwa szpitale” często obsadzają nocne zmiany. Nawet kilka tysięcy osób może oznaczać dziury w grafikach poszczególnych oddziałów. ${tagA}</p>
  <p><b>Ratownicy medyczni.</b> Nie znaleźliśmy publicznych danych o ich godzinach. Wiadomo tylko, że w systemie Państwowego Ratownictwa Medycznego praca na kilku umowach jest powszechna. Dlatego nie ma szacunku — jest tylko flaga: tę grupę trzeba zmierzyć w pierwszej kolejności, bo pogotowie nie ma komu przekazać godzin. ${tagA}</p>
  <p><b>Fizjoterapeuci.</b> To też zawód medyczny (62 087 pracuje z pacjentami, GUS 2024). Większość świadczeń to ambulatoryjna rehabilitacja o niskich stawkach; limit pieniędzy jest nieosiągalny, a limit godzin obejmie pojedyncze osoby. Nie modelujemy ich osobno. ${tagA}</p>`);
})();

/* ---------- 11 calculator ---------- */
(function(){
  const MW = LAW.mw, FT = LAW.ft, list = document.getElementById("contracts");
  let C = [{nfz:true, kind:"b2b", hosp:true, h:168, rate:180}, {nfz:true, kind:"b2b", hosp:true, h:120, rate:300}];
  function render(){
    list.innerHTML = C.map((c,i)=>`<div class="ml-contract"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">${tr("Договір","Contract","Umowa")} ${i+1}</b>${C.length>1?`<button class="ml-btn" data-del="${i}" aria-label="${tr("Видалити договір","Remove contract","Usuń umowę")} ${i+1}">${tr("прибрати","remove","usuń")}</button>`:""}</div>
      <div class="ml-row"><label>${tr("Години/міс.","Hours/month","Godziny/mies.")}<input type="number" min="0" max="400" value="${c.h}" data-i="${i}" data-k="h"></label>
      <label>${c.kind==="b2b"?tr("Ставка, зл/год","Rate, zł/h","Stawka, zł/godz."):tr("Оплата, зл/міс.","Pay, zł/month","Wynagrodzenie, zł/mies.")}<input type="number" min="0" max="${c.kind==="b2b"?2000:200000}" value="${c.rate}" data-i="${i}" data-k="rate"></label></div>
      <div class="ml-row" style="font-size:.84rem;color:var(--ink2)"><label><input type="checkbox" ${c.nfz?"checked":""} data-i="${i}" data-k="nfz"> NFZ</label><label><input type="checkbox" ${c.hosp?"checked":""} data-i="${i}" data-k="hosp"> ${tr("лікарня","hospital","szpital")}</label>
      <label>${tr("тип","type","typ")} <select data-i="${i}" data-k="kind"><option value="b2b" ${c.kind==="b2b"?"selected":""}>${tr("B2B / цивільний","B2B / civil-law","B2B / cywilnoprawna")}</option><option value="uop" ${c.kind==="uop"?"selected":""}>${tr("трудовий","employment","o pracę")}</option></select></label></div></div>`).join("");
  }
  function compute(){
    const allow = document.getElementById("c-allow").checked, scope = document.getElementById("c-scope").checked, priv = +document.getElementById("c-priv").value || 0;
    const H_nfz = C.filter(c=>c.nfz).reduce((a,c)=>a+ +c.h,0), H_all = C.reduce((a,c)=>a+ +c.h,0) + priv;
    const counted = scope ? H_all : H_nfz, exH = Math.max(0, counted - LAW.hours_cap);
    let pay = 0, allowed = 0, notes = [];
    C.filter(c=>c.nfz).forEach((c,i) => {
      const p = c.kind==="b2b" ? c.h*c.rate : +c.rate, frac = c.kind==="b2b" ? c.h/FT : 1;
      const cap = frac * (allow ? 12 : 8) * MW, a = Math.min(p, cap);
      pay += p; allowed += a;
      if (c.kind==="b2b" && c.rate > Math.min(LAW.hourly, (allow?12:8)*MW/FT)) notes.push(`${tr("договір","contract","umowa")} ${C.indexOf(c)+1}: ${tr("ставка вища за дозволену ефективну","rate above the allowed effective","stawka wyższa niż dozwolona efektywna")} ${fmt(Math.min(LAW.hourly,(allow?12:8)*MW/FT))} ${tr("зл/год","zł/h","zł/godz.")}`);
      if (c.hosp && c.h < FT/4) notes.push(`${tr("договір","contract","umowa")} ${C.indexOf(c)+1}: ${tr("менше ¼ етату в лікарні — без винятку такий договір заборонено","under ¼ FTE in a hospital — without an exemption such a contract is not allowed","poniżej ¼ etatu w szpitalu — bez wyłączenia taka umowa jest zakazana")}`);
    });
    allowed = Math.min(allowed, 16*MW);
    const exP = pay - allowed, hit = exH > 0 || exP > 1;
    const lostH = Math.min(exH, H_nfz);
    const out = document.getElementById("c-out");
    out.innerHTML = `<div class="ml-ttl">${tr("Чистий закон","Bare law","Czysta ustawa")} ${tagF}</div>
      <div class="ml-res"><span>${tr("Годин, що враховуються","Hours counted","Godziny liczone")}</span><span>${fmt(counted)} / ${fmt(LAW.hours_cap)}</span></div>
      <div class="ml-res"><span>${tr("Надлишок годин","Excess hours","Nadwyżka godzin")}</span><span>${fmt(exH)}${HM}</span></div>
      <div class="ml-res"><span>${tr("Дохід з NFZ зараз","NFZ income now","Dochód z NFZ teraz")}</span><span>${UF.zl(pay)}</span></div>
      <div class="ml-res"><span>${tr("Дозволено законом","Allowed by law","Dozwolone ustawą")}</span><span>${UF.zl(allowed)}</span></div>
      <div class="ml-res"><span>${tr("Втрата через межі оплати","Loss from pay limits","Strata przez limity płac")}</span><span>${UF.zl(exP)}${tr("/міс.","/month","/mies.")}</span></div>
      ${exH>0?`<div class="ml-res"><span>${tr("Плюс знятих годин NFZ","Plus NFZ hours removed","Plus zdjęte godziny NFZ")}</span><span>${fmt(lostH)}${HM}</span></div>`:""}
      ${notes.length?`<p class="ml-fine" style="margin-top:8px">${notes.join("<br>")}</p>`:""}
      <div class="ml-verdict">${hit ? tr("Закон вас зачіпає.","The law affects you.","Ustawa cię obejmuje.") : tr("Закон вас не зачіпає.","The law does not affect you.","Ustawa cię nie obejmuje.")}</div>
      <div class="ml-ttl" style="margin-top:14px">${tr("Що, ймовірно, далі","What likely happens next","Co prawdopodobnie dalej")} ${tagE}</div>
      <p style="font-size:.9rem">${hit ? scenarioText(exH, exP, pay) : tr("Ваш графік і оплата в межах лімітів. Опосередковано вас може зачепити те, що колеги скоротять години: у змодельованих сценаріях заклади перекладають частину навантаження на тих, хто лишився.", "Your schedule and pay are within the limits. You may be affected indirectly when colleagues cut hours: in the modelled scenarios providers shift part of the workload onto those who stay.", "Twój grafik i wynagrodzenie mieszczą się w limitach. Pośrednio może cię dotknąć to, że koledzy skrócą godziny: w modelowanych scenariuszach placówki przerzucają część pracy na tych, którzy zostają.")}</p>`;
  }
  function scenarioText(exH, exP, pay){
    const sev = (exP/Math.max(pay,1)) + exH/Math.max(1,LAW.hours_cap);
    const r = D.react.find(x=>x.key==="all");
    const L = pct(Math.min(1,exP/Math.max(pay,1)),0), a = pct(r.absorb,0), b = pct(r.realloc,0), c = pct(r.exit_nfz,0);
    return tr(`Ви втрачаєте приблизно ${L} доходу з NFZ${exH>0?` і мусите зняти ${fmt(exH)} год/міс.`:""}. Серед схожих синтетичних лікарів у моделі ${a} приймають скорочення, ${b} переносять частину годин у приватне, ${c} частково виходять з NFZ. ${sev > .4 ? "При такому обрізанні частка виходу з NFZ у моделі вища за середню." : ""} Якщо ваша спеціальність має сильний приватний ринок (офтальмологія, дерматологія, гінекологія), перенесення годин імовірніше.`,
      `You lose about ${L} of your NFZ income${exH>0?` and must drop ${fmt(exH)} h/month`:""}. Among similar synthetic doctors in the model, ${a} accept the cut, ${b} move some hours to private practice, ${c} partly leave the NFZ. ${sev > .4 ? "With a cut this deep, the model's share leaving the NFZ is above average." : ""} If your specialty has a strong private market (ophthalmology, dermatology, gynaecology), moving hours is more likely.`,
      `Tracisz około ${L} dochodu z NFZ${exH>0?` i musisz zdjąć ${fmt(exH)} godz./mies.`:""}. Wśród podobnych syntetycznych lekarzy w modelu ${a} akceptuje cięcie, ${b} przenosi część godzin do prywatnego, ${c} częściowo wychodzi z NFZ. ${sev > .4 ? "Przy tak głębokim cięciu udział wyjść z NFZ w modelu jest wyższy od średniej." : ""} Jeśli twoja specjalność ma silny rynek prywatny (okulistyka, dermatologia, ginekologia), przeniesienie godzin jest bardziej prawdopodobne.`);
  }
  list.addEventListener("input", e => { const t = e.target, i = +t.dataset.i, key = t.dataset.k; if (key===undefined) return;
    if (t.type==="checkbox") C[i][key] = t.checked; else if (key==="kind") { C[i].kind = t.value; C[i].rate = t.value==="b2b" ? 180 : 25000; render(); } else C[i][key] = +t.value; compute(); });
  list.addEventListener("click", e => { const d = e.target.dataset.del; if (d!==undefined){ C.splice(+d,1); render(); compute(); } });
  document.getElementById("add-c").onclick = () => { if (C.length < 6) { C.push({nfz:true, kind:"b2b", hosp:false, h:40, rate:200}); render(); compute(); } };
  ["c-allow","c-scope","c-priv"].forEach(id => document.getElementById(id).addEventListener("input", compute));
  render(); compute();
})();

/* ---------- 12 register, sources ---------- */
(function(){
  const imp = M.sensitivity.net_loss_share_2028.prcc;
  document.getElementById("reg-t").innerHTML = `<thead><tr><th>ID</th><th>${tr("Що припускаємо","What we assume","Co zakładamy")}</th><th class="n">${tr("Діапазон","Range","Zakres")}</th><th>${tr("Якість","Quality","Jakość")}</th><th class="n">${tr("Вага","Weight","Waga")}</th></tr></thead><tbody>` +
    D.registry.map(r => `<tr><td style="font-family:var(--mono);font-size:.78rem">${r.id}</td><td>${r.text}</td><td class="n">${r.range}</td><td>${r.grade}</td><td class="n">${r.key && imp[r.key]!==undefined ? (Math.abs(imp[r.key])>.4?tr("висока","high","wysoka"):Math.abs(imp[r.key])>.15?tr("середня","medium","średnia"):tr("низька","low","niska")) : "—"}</td></tr>`).join("") + "</tbody>";
  document.getElementById("reg-t").insertAdjacentHTML("afterend", `<p class="ml-fine" style="margin-top:8px">${tr("Якість: A — реєстр або текст закону, B — офіційна статистика чи аналіз агенції, C — опитування, D — непрямі дані або література з інших країн, E — наше експертне припущення.", "Quality: A — register or text of the law, B — official statistics or agency analysis, C — survey, D — indirect data or literature from other countries, E — our expert assumption.", "Jakość: A — rejestr lub tekst ustawy, B — oficjalna statystyka lub analiza agencji, C — ankieta, D — dane pośrednie lub literatura z innych krajów, E — nasze założenie eksperckie.")}</p>`);
  document.getElementById("src-l").innerHTML = D.sources.map(s => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${s.t}</a>` : s.t}</li>`).join("");
  document.getElementById("method").innerHTML = D.method;
  document.getElementById("foot").textContent = tr(`Модель: Python, ${fmt(M.meta.n_runs)} прогонів × ${fmt(M.meta.n_agents)} синтетичних лікарів (масштаб ×${M.meta.scale.toFixed(2)}), seed ${M.meta.seed}, код ${M.meta.git}, дані ${M.meta.data_hash}. Зафіксовано 12.12.2026.`, `Model: Python, ${fmt(M.meta.n_runs)} runs × ${fmt(M.meta.n_agents)} synthetic doctors (scale ×${M.meta.scale.toFixed(2)}), seed ${M.meta.seed}, code ${M.meta.git}, data ${M.meta.data_hash}. Frozen on 12.12.2026.`, `Model: Python, ${fmt(M.meta.n_runs)} przebiegów × ${fmt(M.meta.n_agents)} syntetycznych lekarzy (skala ×${M.meta.scale.toFixed(2)}), seed ${M.meta.seed}, kod ${M.meta.git}, dane ${M.meta.data_hash}. Zamrożono 12.12.2026.`);
})();
})();
