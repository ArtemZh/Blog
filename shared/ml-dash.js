/* Стаття 46 · окремий дашборд: крос-фільтр по 2000 прогонах моделі. Дані — window.DD (build_dash.py). */
(function(){
"use strict";
const LANG = window.PMP_LANG || "uk";
const tr = (u, e, p) => LANG === "en" ? e : LANG === "pl" ? p : u;
const L3 = o => (o && (o[LANG] || o.uk)) || "";
const LOC = tr("uk-UA", "en-GB", "pl-PL");
const N = DD.n, root = document.getElementById("dashRoot"), tip = document.getElementById("mlTip");
const nf = new Intl.NumberFormat(LOC);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- formats ---------- */
const fx = (v, d) => v.toLocaleString(LOC, {maximumFractionDigits: d, minimumFractionDigits: d});
const pct = (v, d = 1) => fx(v * 100, d) + tr(" %", "%", "%");
const k = v => { const a = Math.abs(v); if (a >= 1000) return fx(v / 1000, a >= 10000 ? 0 : 1) + tr(" тис.", "k", " tys."); return nf.format(Math.round(v)); };
const sig2 = v => { if (!v) return "0"; const p = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 1); return nf.format(Math.round(v / p) * p); };
const mln = v => (v > 0 ? "+" : v < 0 ? "−" : "") + (Math.abs(v) >= 1000 ? fx(Math.abs(v) / 1000, 1) + tr(" млрд зл", "bn zł", " mld zł") : nf.format(Math.round(Math.abs(v))) + tr(" млн зл", "m zł", " mln zł"));
const mo = v => fx(v, 2) + tr(" міс.", " mo", " mies.");
const wk = v => fx(v, 1) + tr(" тиж.", " wk", " tyg.");
const fte = v => k(v) + tr(" етатів", " FTE", " etatów");
const UNIT = {pct, k, sig2, mln, mo, wk, fte};

/* ---------- labels ---------- */
const OL = {
  net_loss_share_2028: tr("Втрата годин лікарів у NFZ, 2028", "Doctors' NFZ hours lost, 2028", "Utrata godzin lekarzy w NFZ, 2028"),
  n_exposed: tr("Лікарів під хоча б однією межею", "Doctors under at least one cap", "Lekarze objęci co najmniej jednym limitem"),
  wait_added_months_2028: tr("Довша черга до кінця 2028", "Longer waiting time by end-2028", "Dłuższa kolejka do końca 2028"),
  provider_cost_mln_2028: tr("Витрати закладів на лікарів, 2028", "Provider spending on doctors, 2028", "Wydatki placówek na lekarzy, 2028"),
  net_loss_fte_2028: tr("Втрачено етатів, 2028", "FTEs lost, 2028", "Utracone etaty, 2028"),
  n_exposed_hours: tr("межа годин (320 год/міс.)", "hours cap (320 h/month)", "limit godzin (320 godz./mies.)"),
  n_exposed_pay: tr("межа оплати", "pay cap", "limit wynagrodzenia"),
  n_both: tr("обидві межі одразу", "both caps", "oba limity naraz"),
  n_pct: tr("оплата відсотком від процедури", "paid as % of procedure", "płatność procentem od procedury"),
  n_small_only: tr("лише правило ¼ етату", "only the ¼ FTE rule", "tylko zasada ¼ etatu"),
  n_exposed_nominal: tr("формально під межами", "formally under the caps", "formalnie objęci limitami"),
  n_avoid_allowance: tr("обходять через надбавки й посади", "avoid via allowances and posts", "obchodzą przez dodatki i stanowiska"),
  n_noncompliant_2028: tr("не виконують у 2028", "do not comply in 2028", "nie stosują się w 2028"),
  n_changing_2028: tr("реально змінюють роботу", "actually change how they work", "realnie zmieniają pracę"),
  react_absorb: tr("приймають зміну, працюють як є", "absorb the change", "przyjmują zmianę"),
  react_realloc: tr("переносять години в приватне", "move hours to private", "przenoszą godziny do prywatnego"),
  react_exit_nfz: tr("частково виходять із NFZ", "partly leave the NFZ", "częściowo wychodzą z NFZ"),
  react_exit_prof: tr("залишають професію", "leave the profession", "odchodzą z zawodu"),
  persons_over_100k_nfz: tr("отримують > 100 тис. зл/міс. з NFZ", "earn > 100k zł/month from the NFZ", "zarabiają > 100 tys. zł/mies. z NFZ"),
  persons_over_79k_nfz: tr("отримують > 79,2 тис. зл/міс. з NFZ", "earn > 79.2k zł/month from the NFZ", "zarabiają > 79,2 tys. zł/mies. z NFZ"),
  onco_delay_weeks: tr("Затримка лікування раку", "Cancer treatment delay", "Opóźnienie leczenia nowotworów"),
  onco_excess_deaths: tr("Додаткові смерті від раку (5 років)", "Extra cancer deaths (5 years)", "Dodatkowe zgony na nowotwory (5 lat)"),
  onco_extra_cost_mln: tr("Дорожче лікування раку", "Costlier cancer treatment", "Droższe leczenie nowotworów"),
  doctor_nfz_income_mln: tr("лікарі: дохід від NFZ", "doctors: NFZ income", "lekarze: przychód z NFZ"),
  doctor_private_income_mln: tr("лікарі: дохід у приватному", "doctors: private income", "lekarze: przychód prywatny"),
};
const OU = {net_loss_share_2027: "pct", net_loss_share_2028: "pct", net_loss_share_2029: "pct", net_loss_share_2030: "pct",
  net_loss_fte_2028: "fte", wait_added_months_2028: "mo", onco_delay_weeks: "wk", onco_excess_deaths: "sig2",
  onco_extra_cost_mln: "mln", doctor_nfz_income_mln: "mln", doctor_private_income_mln: "mln", provider_cost_mln_2028: "mln"};
const fmtOf = key => UNIT[OU[key] || "k"];
const CATL = {
  behaviour_model: tr("модель поведінки лікарів", "doctors' behaviour model", "model zachowań lekarzy"),
  population: tr("хвіст понаднормових годин", "tail of overtime hours", "ogon nadgodzin"),
  hours_scope_all: tr("чи входять приватні години в ліміт", "do private hours count toward the cap", "czy godziny prywatne liczą się do limitu"),
};
const POPL = {l: tr("тонкий", "thin", "cienki"), m: tr("середній", "medium", "średni"), h: tr("товстий", "heavy", "gruby")};
const SCOPEL = {"1": tr("так", "yes", "tak"), "0": tr("ні", "no", "nie")};
const TERL = [tr("низько", "low", "nisko"), tr("середньо", "mid", "średnio"), tr("високо", "high", "wysoko")];
const SENS_OUT = {net_loss_share_2028: tr("години", "hours", "godziny"), n_exposed: tr("зачеплені", "affected", "objęci"),
  net_loss_fte_2028: tr("етати", "FTE", "etaty"), onco_excess_deaths: tr("онкологія", "cancer", "onkologia")};
const pname = key => DD.priors[key] ? L3(DD.priors[key].s) : (CATL[key] || key);

/* ---------- derived arrays ---------- */
const O = DD.o;
["absorb", "realloc", "exit_nfz", "exit_prof"].forEach(r => { O["share_" + r] = O["react_" + r].map((v, i) => v / O.n_exposed[i]); OU["share_" + r] = "pct"; OL["share_" + r] = OL["react_" + r]; });
const TER = {};
DD.filters.forEach(key => { const p = DD.priors[key]; TER[key] = Int8Array.from(DD.p[key], v => Math.max(0, Math.min(2, Math.floor((v - p.lo) / (p.hi - p.lo) * 3)))); });
const ALL = d3.range(N);

/* ---------- state ---------- */
const ST = {beh: new Set(), pop: new Set(), scope: new Set(), ter: {}, calib: false, view: "eff", pinSpec: null, pinVoiv: null, mapm: "docs", sens: "net_loss_share_2028", reg: "loss"};
DD.filters.forEach(key => ST.ter[key] = new Set());
let SEL = ALL;
function select(){
  const out = [];
  for (let i = 0; i < N; i++){
    if (ST.beh.size && !ST.beh.has(DD.cat.beh[i])) continue;
    if (ST.pop.size && !ST.pop.has(DD.cat.pop[i])) continue;
    if (ST.scope.size && !ST.scope.has(DD.cat.scope[i])) continue;
    if (ST.calib && DD.calib[i] > 0.05) continue;
    let ok = true;
    for (const key of DD.filters){ const s = ST.ter[key]; if (s.size && !s.has(TER[key][i])){ ok = false; break; } }
    if (ok) out.push(i);
  }
  SEL = out;
}
const nFilters = () => ST.beh.size + ST.pop.size + ST.scope.size + (ST.calib ? 1 : 0) + DD.filters.reduce((a, key) => a + ST.ter[key].size, 0);

/* ---------- statistics ---------- */
function stat(arr){
  const n = arr.length; if (!n) return {n: 0, lvl: "bad"};
  const s = Float64Array.from(arr).sort(), q = p => d3.quantileSorted(s, p);
  const lvl = n >= 200 ? "ok" : n >= 50 ? "few" : "bad";
  return {n, lvl, mid: q(.5), lo: lvl === "ok" ? q(.05) : lvl === "few" ? q(.25) : null, hi: lvl === "ok" ? q(.95) : lvl === "few" ? q(.75) : null, q25: q(.25), q75: q(.75), q5: q(.05), q95: q(.95)};
}
const pick = (arr, idx) => idx.map(i => arr[i]);
const S = (key, idx = SEL) => stat(pick(O[key], idx));
const memo = {}; const SA = key => memo[key] || (memo[key] = stat(O[key]));
const ivTxt = (st, f) => st.lo == null ? "—" : `${f(st.lo)} … ${f(st.hi)}`;
const ivName = st => st.lvl === "ok" ? tr("5–95 % прогонів", "5–95% of runs", "5–95% przebiegów") : st.lvl === "few" ? tr("25–75 % прогонів (мало прогонів)", "25–75% of runs (few runs)", "25–75% przebiegów (mało przebiegów)") : tr("інтервалу немає: замало прогонів", "no interval: too few runs", "brak przedziału: za mało przebiegów");

/* ---------- tooltip ---------- */
function showTip(e, html){ tip.innerHTML = html; tip.style.opacity = 1; tip.style.left = Math.min(e.clientX + 14, innerWidth - 280) + "px"; const th = tip.offsetHeight || 80; tip.style.top = (e.clientY + 14 + th > innerHeight - 8 ? Math.max(8, e.clientY - th - 10) : e.clientY + 14) + "px"; }
const hideTip = () => { tip.style.opacity = 0; };
const _cv = document.createElement("canvas").getContext("2d");
const tw = (t, px = 12) => { _cv.font = `${px}px Inter, sans-serif`; return _cv.measureText(t).width; };
const fit = (t, max, px = 12) => { if (tw(t, px) <= max) return t; while (t.length > 3 && tw(t + "…", px) > max) t = t.slice(0, -1); return t + "…"; };

/* ---------- shell: one screen (header · filters | tiles · view bar · 6 panels) ---------- */
const badge = {F: `<span class="badge fact">${tr("факт", "fact", "fakt")}</span>`, E: `<span class="badge est">${tr("оцінка", "estimate", "szacunek")}</span>`, A: `<span class="badge disp">${tr("припущення", "assumption", "założenie")}</span>`};
const VIEWS = [["eff", tr("Наслідки", "Effects", "Skutki")], ["reg", tr("Спеціальності й регіони", "Specialties and regions", "Specjalności i regiony")]];
const art = root.dataset.article;
root.innerHTML = `
<header class="dh-top">
  <a class="dh-back" href="${art}">← ${tr("Стаття", "Article", "Artykuł")}</a>
  <h1>${tr("Що покаже модель за інших припущень", "What the model shows under other assumptions", "Co pokaże model przy innych założeniach")}</h1>
  <span class="dh-subt">${nf.format(N)} ${tr("прогонів", "runs", "przebiegów")} × ${nf.format(DD.agents)} ${tr("синтетичних лікарів", "synthetic doctors", "syntetycznych lekarzy")} · ${tr("дані від", "data as of", "dane z")} ${esc(DD.date.split("-").reverse().join("."))}</span>
  <span class="dh-legend">${badge.F}${badge.E}${badge.A}</span>
  <button type="button" class="ml-btn dh-help" id="dhHelp">${tr("Як читати · методика", "How to read · method", "Jak czytać · metoda")}</button>
</header>
<aside class="dh-side" id="dhSide" aria-label="${tr("Фільтри", "Filters", "Filtry")}"></aside>
<div class="dh-tiles" id="dhTiles"></div>
<div class="dh-vbar">
  <div class="ml-seg dh-views" role="tablist">${VIEWS.map(([id, t]) => `<button type="button" role="tab" data-view="${id}">${t}</button>`).join("")}</div>
  <div class="dh-key"><span><i class="sq s"></i>${tr("вибрані прогони", "selected runs", "wybrane przebiegi")}</span><span><i class="sq a"></i>${tr("усі прогони", "all runs", "wszystkie")}</span><span><i class="dot"></i>${tr("медіана й інтервал", "median and interval", "mediana i przedział")}</span><span><i class="dia"></i>${tr("медіана всіх", "median of all", "mediana wszystkich")}</span></div>
  <div class="dh-warn">${tr("Частка прогонів ≠ ймовірність", "Share of runs ≠ probability", "Udział przebiegów ≠ prawdopodobieństwo")}</div>
</div>
<section class="dh-panels" id="pane"></section>
<dialog class="dh-modal" id="dhModal"><div class="dh-mhead"><b>${tr("Як читати · методика", "How to read · method", "Jak czytać · metoda")}</b><button type="button" class="ml-btn" id="dhClose">${tr("Закрити", "Close", "Zamknij")} ✕</button></div><div class="dh-mbody" id="dhMbody"></div></dialog>`;
const side = document.getElementById("dhSide"), pane = document.getElementById("pane"), modal = document.getElementById("dhModal");
const FIT = () => innerWidth >= 1200 && innerHeight >= 700;

/* ---------- sidebar ---------- */
const PRESETS = [
  {id: "all", t: tr("Усі прогони", "All runs", "Wszystkie"), f: {}},
  {id: "slowB", t: tr("Повільна заміна + приватне", "Slow replacement + private", "Wolne zastępstwa + prywatne"), f: {beh: ["B"], ter: {replacement_2028: [0]}}},
  {id: "strict", t: tr("Жорсткий контроль", "Strict enforcement", "Ścisła kontrola"), f: {ter: {noncompliance_2028: [0], allowance_uptake: [0]}}},
  {id: "exit", t: tr("Масовий вихід із NFZ", "Mass exit from the NFZ", "Masowe wyjście z NFZ"), f: {beh: ["C"], ter: {exitnfz_drop: [2]}}},
  {id: "opt", t: tr("Оптимістичний", "Optimistic", "Optymistyczny"), f: {ter: {replacement_2028: [2], react_sev_half: [2]}}},
];
function applyPreset(p){
  ST.preset = p.id; ST.beh = new Set(p.f.beh || []); ST.pop = new Set(); ST.scope = new Set(); ST.calib = false;
  DD.filters.forEach(key => ST.ter[key] = new Set((p.f.ter || {})[key] || []));
  update();
}
function seg(group, items, extra = ""){
  return `<div class="ml-seg dh-seg" data-group="${group}" ${extra}>${items.map(([v, t, ti]) => `<button type="button" data-v="${v}" aria-pressed="false"${ti ? ` title="${esc(ti)}"` : ""}>${t}</button>`).join("")}</div>`;
}
function affects(key){
  return Object.keys(SENS_OUT).filter(y => { const s = DD.sens[y]; const j = s.names.indexOf(key); return j >= 0 && s.S1[j] >= 0.03; }).map(y => SENS_OUT[y]);
}
function paramRow(key){
  const p = DD.priors[key], th = [0, 1, 2].map(t => p.lo + (p.hi - p.lo) * t / 3), rng = t => `${fx(th[t], 2)}–${fx(t < 2 ? th[t + 1] : p.hi, 2)}`;
  const aff = affects(key);
  const tipTxt = `${esc(L3(p.l))}<br>${tr("Діапазон", "Range", "Zakres")}: ${fx(p.lo, 2)}–${fx(p.hi, 2)} · ${tr("клас", "grade", "klasa")} ${p.g}<br>${aff.length ? tr("Помітно впливає на: ", "Noticeably affects: ", "Wyraźnie wpływa na: ") + aff.join(", ") : tr("На головні результати майже не впливає", "Barely affects the main results", "Prawie nie wpływa na główne wyniki")}`;
  return `<div class="dh-f dh-p" id="f-${key}"><div class="dh-fl" data-tip="${tipTxt}">${esc(pname(key))}</div>
    <div class="ml-seg dh-seg dh-ter" data-group="ter" data-key="${key}">${[0, 1, 2].map(t => `<button type="button" data-v="${t}" aria-pressed="false" title="${rng(t)}"><i class="fill"></i><span>${TERL[t]}</span></button>`).join("")}</div></div>`;
}
function buildSide(){
  const main = DD.filters.slice(0, 7), onco = DD.filters.slice(7);
  side.innerHTML = `
  <div class="dh-count" id="dhCount"></div>
  <div class="dh-block"><div class="dh-h">${tr("Готові сценарії", "Ready scenarios", "Gotowe scenariusze")}</div>
    <div class="dh-presets">${PRESETS.map(p => `<button type="button" class="ml-btn" data-preset="${p.id}">${p.t}</button>`).join("")}</div></div>
  <div class="dh-block"><div class="dh-h">${tr("Сценарії моделі", "Model scenarios", "Scenariusze modelu")}</div>
    <div class="dh-f dh-row" id="f-behaviour_model"><div class="dh-fl" data-tip="${esc(CATL.behaviour_model)}<br>${["A", "B", "C"].map(x => `${x}: ${esc(L3(DD.beh[x]))}`).join("<br>")}">${tr("Поведінка", "Behaviour", "Zachowanie")}</div>${seg("beh", ["A", "B", "C"].map(x => [x, x, L3(DD.beh[x])]))}</div>
    <div class="dh-f dh-row" id="f-population"><div class="dh-fl" data-tip="${esc(CATL.population)}: ${tr("скільки лікарів працює дуже багато годин; це не «мало чи багато лікарів»", "how many doctors work very long hours; not “few or many doctors”", "ilu lekarzy pracuje bardzo dużo godzin; to nie „mało czy dużo lekarzy”")}">${tr("Хвіст годин", "Hours tail", "Ogon godzin")}</div>${seg("pop", ["l", "m", "h"].map(x => [x, POPL[x]]))}</div>
    <div class="dh-f dh-row" id="f-hours_scope_all"><div class="dh-fl" data-tip="${esc(CATL.hours_scope_all)}: ${tr("юридична невизначеність, 50/50", "legal uncertainty, 50/50", "niepewność prawna, 50/50")}">${tr("Приватне в ліміті", "Private in cap", "Prywatne w limicie")}</div>${seg("scope", [["1", SCOPEL["1"]], ["0", SCOPEL["0"]]])}</div>
  </div>
  <div class="dh-block"><div class="dh-h">${tr("Припущення", "Assumptions", "Założenia")} ${badge.A}</div><div class="dh-params">${main.map(paramRow).join("")}</div></div>
  <div class="dh-block dh-onco-g${innerHeight >= 900 ? " open" : ""}" id="oncoG"><button type="button" class="dh-h dh-tog" id="oncoTog">${tr("Для онкології", "For cancer care", "Dla onkologii")} (${onco.length})</button><div class="dh-params">${onco.map(paramRow).join("")}</div></div>
  <div class="dh-block"><label class="dh-chk"><input type="checkbox" id="fCalib"> <span>${tr("Лише добре відкалібровані", "Only well-calibrated", "Tylko dobrze skalibrowane")} <em id="calNote"></em></span></label></div>`;
  side.addEventListener("click", e => {
    if (e.target.closest("#oncoTog")){ document.getElementById("oncoG").classList.toggle("open"); return; }
    if (e.target.closest("#fReset")){ applyPreset(PRESETS[0]); return; }
    const pb = e.target.closest("[data-preset]"); if (pb){ applyPreset(PRESETS.find(p => p.id === pb.dataset.preset)); return; }
    const b = e.target.closest(".dh-seg button"); if (!b) return;
    ST.preset = null;
    const g = b.parentElement.dataset.group, set = g === "ter" ? ST.ter[b.parentElement.dataset.key] : ST[g], val = g === "ter" ? +b.dataset.v : b.dataset.v;
    set.has(val) ? set.delete(val) : set.add(val);
    update();
  });
  document.getElementById("fCalib").addEventListener("change", e => { ST.preset = null; ST.calib = e.target.checked; update(); });
  side.addEventListener("mousemove", e => { const i = e.target.closest("[data-tip]"); if (i) showTip(e, i.dataset.tip); });
  side.addEventListener("mouseout", e => { if (e.target.closest("[data-tip]")) hideTip(); });
}
function syncSide(){
  side.querySelectorAll(".dh-seg").forEach(s => {
    const g = s.dataset.group, set = g === "ter" ? ST.ter[s.dataset.key] : ST[g];
    s.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", set.has(g === "ter" ? +b.dataset.v : b.dataset.v)));
  });
  side.querySelectorAll("[data-preset]").forEach(b => b.setAttribute("aria-pressed", b.dataset.preset === (ST.preset || (nFilters() ? "" : "all"))));
  document.getElementById("fCalib").checked = ST.calib;
  const n = SEL.length, lvl = n >= 200 ? "ok" : n >= 50 ? "few" : "bad";
  const msg = {ok: tr("інтервал 5–95 %", "5–95% interval", "przedział 5–95%"), few: tr("мало: лише 25–75 %", "few: only 25–75%", "mało: tylko 25–75%"), bad: tr("замало — зніміть фільтр", "too few — remove a filter", "za mało — usuń filtr")}[lvl];
  document.getElementById("dhCount").innerHTML = `<div class="dh-cn"><b>${nf.format(n)}</b> ${tr("з", "of", "z")} ${nf.format(N)} ${tr("прогонів", "runs", "przebiegów")}${nFilters() ? `<button type="button" class="dh-link" id="fReset">${tr("скинути", "reset", "wyczyść")}</button>` : ""}</div>
    <div class="dh-cbar"><i style="width:${n / N * 100}%"></i></div><div class="dh-cs ${lvl}"><span aria-hidden="true">${{ok: "●", few: "◐", bad: "○"}[lvl]}</span> ${msg}</div>`;
  // tercile buttons: fill = share of that tercile's runs that pass the other filters
  DD.filters.forEach(key => {
    const save = ST.ter[key]; ST.ter[key] = new Set(); select(); ST.ter[key] = save;
    const cnt = [0, 0, 0]; SEL.forEach(i => cnt[TER[key][i]]++);
    const tot = [0, 0, 0]; TER[key].forEach(t => tot[t]++);
    side.querySelectorAll(`.dh-ter[data-key="${key}"] .fill`).forEach((f, t) => f.style.width = (tot[t] ? cnt[t] / tot[t] * 100 : 0) + "%");
  });
  select();
  const bad = SEL.filter(i => DD.calib[i] > .05).length;
  document.getElementById("calNote").textContent = ST.calib ? "" : `(${tr("відкине", "drops", "odrzuci")} ${SEL.length ? pct(bad / SEL.length, 0) : "0%"})`;
}

/* ---------- chart primitives (sizes come from the panel body) ---------- */
const box = el => ({w: Math.max(200, el.clientWidth), h: Math.max(90, el.clientHeight)});
function axisStyle(g){ g.attr("class", "ax"); g.select(".domain").remove(); }
const panel = (id, ttl, sub, kind = "", cls = "") => `<div class="dp ${cls}"><div class="dp-h"><span class="dp-t">${ttl}</span>${kind ? badge[kind] : ""}</div>${sub ? `<div class="dp-s" title="${esc(sub.replace(/<[^>]+>/g, ""))}">${sub}</div>` : ""}<div class="dp-b" id="${id}"></div></div>`;

function tile(key, label){
  const f = fmtOf(key), st = S(key), a = SA(key), filt = SEL.length < N, d = st.n ? st.mid - a.mid : 0;
  const delta = filt && st.n ? `${tr("усі", "all", "wszystkie")}: ${f(a.mid)} · ${d >= 0 ? "+" : "−"}${OU[key] === "pct" ? fx(Math.abs(d) * 100, 1) + tr(" п. п.", " pp", " pp") : f(Math.abs(d)).replace(/^[+−]/, "")}` : `${tr("медіана всіх прогонів", "median of all runs", "mediana wszystkich przebiegów")}`;
  return `<div class="dh-tile ${st.lvl}"><div class="tl"><div class="lab" title="${esc(label)}">${label}</div><div class="big">${st.n ? (st.lvl === "bad" ? "≈ " : "") + f(st.mid) : "—"}</div>
    <div class="rng">${ivTxt(st, f)}</div><div class="dlt">${delta}</div></div><svg class="dh-th" data-key="${key}" aria-hidden="true"></svg></div>`;
}
function drawTiles(){
  const el = document.getElementById("dhTiles");
  el.innerHTML = tile("net_loss_share_2028", OL.net_loss_share_2028) + tile("n_exposed", OL.n_exposed) + tile("wait_added_months_2028", OL.wait_added_months_2028) + tile("provider_cost_mln_2028", OL.provider_cost_mln_2028);
  el.querySelectorAll(".dh-th").forEach(svg => histInto(d3.select(svg), svg.dataset.key, svg.clientWidth || 120, svg.clientHeight || 60, false));
}
function histInto(svg, key, w, h, axis){
  const f = fmtOf(key), vals = O[key], ext = d3.extent(vals);
  const bins = d3.bin().domain(ext).thresholds(axis ? 28 : 20);
  const ba = bins(vals), bs = bins(pick(vals, SEL));
  const ya = ba.map(b => b.length / N), ys = bs.map(b => SEL.length ? b.length / SEL.length : 0);
  const mb = axis ? 18 : 0;
  const x = d3.scaleLinear().domain(ext).range([2, w - 2]), y = d3.scaleLinear().domain([0, d3.max(ya.concat(ys)) || 1]).range([h - mb, 2]);
  svg.attr("width", w).attr("height", h).selectAll("*").remove();
  svg.append("g").selectAll("rect").data(ba).join("rect").attr("x", b => x(b.x0) + 1).attr("width", b => Math.max(1, x(b.x1) - x(b.x0) - 2))
    .attr("y", (b, i) => y(ya[i])).attr("height", (b, i) => y(0) - y(ya[i])).attr("fill", "var(--neutral)").attr("rx", 1);
  svg.append("g").selectAll("rect").data(bs).join("rect").attr("x", b => x(b.x0) + 2).attr("width", b => Math.max(1, x(b.x1) - x(b.x0) - 4))
    .attr("y", (b, i) => y(ys[i])).attr("height", (b, i) => y(0) - y(ys[i])).attr("fill", "var(--s1)").attr("rx", 1);
  if (SEL.length){ const m = d3.median(pick(vals, SEL)); svg.append("line").attr("x1", x(m)).attr("x2", x(m)).attr("y1", 0).attr("y2", h - mb).attr("stroke", "var(--ink)").attr("stroke-width", 2); }
  if (axis) svg.append("g").attr("transform", `translate(0,${h - mb})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(w / 80))).tickFormat(f).tickSizeOuter(0)).call(axisStyle);
  svg.append("g").selectAll("rect").data(ba).join("rect").attr("x", b => x(b.x0)).attr("width", b => Math.max(2, x(b.x1) - x(b.x0))).attr("y", 0).attr("height", h - mb).attr("fill", "transparent")
    .on("mousemove", (e, b) => { const i = ba.indexOf(b); showTip(e, `${f(b.x0)} … ${f(b.x1)}<br>${tr("вибрані прогони", "selected runs", "wybrane przebiegi")}: ${pct(ys[i], 0)}<br>${tr("усі прогони", "all runs", "wszystkie przebiegi")}: ${pct(ya[i], 0)}`); }).on("mouseout", hideTip);
}
/* dot + whisker rows; row height fits the box (20–28 px) */
function dotRows(el, rows, f, opts = {}){
  el.innerHTML = ""; const {w, h} = box(el), n = rows.length, rh = Math.max(17, Math.min(28, (h - 22) / n)), px = rh < 22 ? 11 : 12;
  const labW = Math.min(Math.max(...rows.map(r => tw(r.label, px))) + 14, w * (opts.cap || .45));
  const H = n * rh + 22, x0 = labW, x1 = w - 10;
  const vals = rows.flatMap(r => [r.lo, r.hi, r.mid, r.all].filter(v => v != null));
  let dom = d3.extent(vals.concat(opts.zero ? [0] : [])); if (dom[0] === dom[1]) dom = [dom[0] - 1, dom[1] + 1];
  const x = d3.scaleLinear().domain(dom).range([x0, x1]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", H);
  svg.append("g").attr("transform", `translate(0,${H - 20})`).call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((x1 - x0) / 80))).tickFormat(f).tickSize(-(H - 20))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  if (opts.zero && dom[0] < 0) svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", H - 20).attr("stroke", "var(--ink-3)");
  const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (r, i) => `translate(0,${i * rh + rh / 2})`);
  g.filter(r => r.pin).append("rect").attr("x", 0).attr("y", -rh / 2 + 1).attr("width", w).attr("height", rh - 2).attr("rx", 4).attr("fill", "var(--c-blue-s)");
  g.append("text").attr("x", x0 - 8).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", px).attr("font-weight", r => r.pin ? 700 : null).text(r => fit(r.label, labW - 12, px));
  g.filter(r => r.lo != null).append("line").attr("x1", r => x(r.lo)).attr("x2", r => x(r.hi)).attr("stroke", "var(--s1)").attr("stroke-width", 2).attr("stroke-linecap", "round").attr("opacity", r => r.pale ? .55 : 1);
  g.filter(r => r.all != null).append("path").attr("d", d3.symbol(d3.symbolDiamond, 40)()).attr("transform", r => `translate(${x(r.all)},0)`).attr("fill", "var(--ink-3)");
  g.filter(r => r.mid != null).append("circle").attr("cx", r => x(r.mid)).attr("r", 4.5).attr("fill", r => r.bad ? "var(--neutral)" : "var(--s1)").attr("stroke", "var(--ground)").attr("stroke-width", 2);
  g.append("rect").attr("x", 0).attr("y", -rh / 2).attr("width", w).attr("height", rh).attr("fill", "transparent").style("cursor", opts.onClick ? "pointer" : null)
    .on("click", (e, r) => { if (opts.onClick){ hideTip(); opts.onClick(r); } })
    .on("mousemove", (e, r) => showTip(e, `<b>${esc(r.tipLabel || r.label)}</b><br>${tr("медіана вибраних", "median of selected", "mediana wybranych")}: ${r.mid != null ? f(r.mid) : "—"}<br>${r.lo != null ? `${ivName(r.st)}: ${f(r.lo)} … ${f(r.hi)}<br>` : ""}${r.all != null ? `◆ ${tr("усі прогони", "all runs", "wszystkie przebiegi")}: ${f(r.all)}` : ""}${r.extra ? "<br>" + r.extra : ""}${opts.onClick ? `<br><i>${tr("клік — закріпити картку", "click — pin a card", "klik — przypnij kartę")}</i>` : ""}`)).on("mouseout", hideTip);
}
const rowOf = (key, label, extra = {}) => { const st = S(key), a = SA(key); return Object.assign({label: label || OL[key], tipLabel: OL[key], st, mid: st.n ? st.mid : null, lo: st.lo, hi: st.hi, all: a.mid, bad: st.lvl === "bad"}, extra); };
const sub2 = (id, cap, flex, kind = "") => `<div class="dp-sub" style="flex:${flex}">${cap ? `<div class="dp-c">${cap} ${kind ? badge[kind] : ""}</div>` : ""}<div class="c" id="${id}"></div></div>`;

/* ---------- short labels for panel rows (full ones in tooltips) ---------- */
const SH = {
  n_exposed: tr("усі зачеплені", "all affected", "wszyscy objęci"), n_exposed_hours: tr("межа годин", "hours cap", "limit godzin"), n_exposed_pay: tr("межа оплати", "pay cap", "limit płacy"),
  n_both: tr("обидві межі", "both caps", "oba limity"), n_pct: tr("% від процедури", "% of procedure", "% od procedury"), n_small_only: tr("лише ¼ етату", "only ¼ FTE", "tylko ¼ etatu"),
  n_exposed_nominal: tr("формально", "formally", "formalnie"), n_avoid_allowance: tr("обходять надбавками", "avoid via allowances", "obchodzą dodatkami"),
  n_noncompliant_2028: tr("не виконують", "do not comply", "nie stosują się"), n_changing_2028: tr("реально змінюють", "actually change", "realnie zmieniają"),
  share_absorb: tr("працюють як є", "absorb", "przyjmują"), share_realloc: tr("у приватне", "to private", "do prywatnego"), share_exit_nfz: tr("частково з NFZ", "partly leave NFZ", "częściowo z NFZ"), share_exit_prof: tr("з професії", "leave profession", "z zawodu"),
  doctor_nfz_income_mln: tr("лікарі: NFZ", "doctors: NFZ", "lekarze: NFZ"), doctor_private_income_mln: tr("лікарі: приватне", "doctors: private", "lekarze: prywatnie"), provider_cost_mln_2028: tr("заклади", "providers", "placówki"),
  persons_over_79k_nfz: tr("> 79,2 тис. зл/міс.", "> 79.2k zł/mo", "> 79,2 tys. zł/mies."), persons_over_100k_nfz: tr("> 100 тис. зл/міс.", "> 100k zł/mo", "> 100 tys. zł/mies."),
};
const rowS = (key, extra) => rowOf(key, SH[key], extra);

/* ---------- view: effects ---------- */
function viewEff(){
  pane.className = "dh-panels eff";
  pane.innerHTML =
    panel("pFan", tr("Втрата годин NFZ за роками", "NFZ hours lost by year", "Utrata godzin NFZ według lat"), tr("Сині смуги — вибрані прогони; пунктир — 5–95 % усіх", "Blue bands: selected runs; dashed: 5–95% of all", "Niebieskie pasma: wybrane; przerywana: 5–95% wszystkich"), "E") +
    panel("pCaps", tr("Кого зачепить і якою межею", "Who is affected, by which cap", "Kogo obejmie i jakim limitem"), tr("Лікарів; одна людина буває під кількома межами", "Doctors; one person can fall under several caps", "Lekarze; jedna osoba może podlegać kilku limitom"), "E") +
    panel("pReal", tr("Від формального до реального", "From formal to real", "Od formalnego do realnego"), tr("Хто обійде закон і як відреагують зачеплені у 2028", "Who avoids the law and how the affected react in 2028", "Kto obejdzie ustawę i jak zareagują objęci w 2028"), "A") +
    panel("pWait", tr("Пацієнти: черга й онкологія", "Patients: waiting and cancer care", "Pacjenci: kolejka i onkologia"), `${tr("Довша черга до кінця 2028; зараз у середньому 4,2 міс. (WHC)", "Longer wait by end-2028; now 4.2 months on average (WHC)", "Dłuższa kolejka do końca 2028; dziś średnio 4,2 mies. (WHC)")}`, "E") +
    panel("pMoney", tr("Гроші: три гаманці окремо", "Money: three wallets, separately", "Pieniądze: trzy portfele osobno"), tr("Зміна за рік; не додавайте — гроші переходять між гаманцями", "Change per year; do not add up — money moves between wallets", "Zmiana rocznie; nie sumujcie — pieniądze przechodzą między portfelami"), "E") +
    panel("pSob", tr("Що найбільше рухає результат", "What moves the result most", "Co najbardziej zmienia wynik"), tr("Індекс Соболя: властивість моделі, не причина. Клік — до фільтра", "Sobol index: a model property, not a cause. Click — go to filter", "Indeks Sobola: właściwość modelu, nie przyczyna. Klik — do filtra"));
  document.getElementById("pReal").innerHTML = sub2("cReal", "", 4) + sub2("cReact", tr("Реакції зачеплених (частка)", "Reactions of the affected (share)", "Reakcje objętych (udział)"), 4);
  document.getElementById("pWait").innerHTML = sub2("cWait", "", 3) + `<div class="dp-onco"><div class="dp-c">${tr("Онкологія — лише діапазон (5 припущень)", "Cancer care — range only (5 assumptions)", "Onkologia — tylko zakres (5 założeń)")} ${badge.A} <button type="button" class="dh-link" data-open="onco">${tr("на чому стоїть", "what it rests on", "na czym to stoi")}</button></div><div class="dh-onco" id="cOnco"></div></div>`;
  document.getElementById("pMoney").innerHTML = sub2("cWallet", "", 3) + sub2("cRich", tr("Дуже високі доходи з NFZ, лікарів", "Very high NFZ income, doctors", "Bardzo wysokie dochody z NFZ, lekarze"), 2.6);
  document.getElementById("pSob").innerHTML = `<div class="ml-controls dp-ctl">${seg("sens", Object.keys(SENS_OUT).map(y => [y, SENS_OUT[y]]))}</div><div class="c" id="cSob"></div>`;
  drawFan(document.getElementById("pFan"));
  dotRows(document.getElementById("pCaps"), ["n_exposed", "n_exposed_hours", "n_exposed_pay", "n_both", "n_pct", "n_small_only"].map(k_ => rowS(k_)), k, {zero: true});
  dotRows(document.getElementById("cReal"), ["n_exposed_nominal", "n_avoid_allowance", "n_noncompliant_2028", "n_changing_2028"].map(k_ => rowS(k_, {pale: k_ !== "n_exposed_nominal"})), k, {zero: true});
  dotRows(document.getElementById("cReact"), ["absorb", "realloc", "exit_nfz", "exit_prof"].map(r => rowS("share_" + r, {extra: tr("Опитування НІЛ (XI 2025, n=631): скоротити години 45 %, у приватне 38 %, піти з публічного 22 % — інші запитання, лише орієнтир", "NIL survey (XI 2025, n=631): cut hours 45%, to private 38%, leave public 22% — different questions, a reference only", "Ankieta NIL (XI 2025, n=631): skrócić godziny 45%, do prywatnego 38%, odejść z publicznego 22% — inne pytania, tylko punkt odniesienia")})), v => pct(v, 0), {zero: true});
  document.getElementById("cOnco").innerHTML = ["onco_delay_weeks", "onco_excess_deaths", "onco_extra_cost_mln"].map(key => { const st = S(key), f = fmtOf(key); return `<div title="${esc(OL[key])}"><div class="lab">${OL[key]}</div><div class="v">${st.lo != null ? `${f(st.lo)} … ${f(st.hi)}` : "—"}</div></div>`; }).join("");
  const cw = document.getElementById("cWait"), bw = box(cw);
  histInto(d3.select(cw).html("").append("svg"), "wait_added_months_2028", bw.w, bw.h, true);
  dotRows(document.getElementById("cWallet"), ["doctor_nfz_income_mln", "doctor_private_income_mln", "provider_cost_mln_2028"].map(k_ => rowS(k_)), mln, {zero: true});
  dotRows(document.getElementById("cRich"), ["persons_over_79k_nfz", "persons_over_100k_nfz"].map(k_ => rowS(k_, {extra: tr("Для порівняння: AOTMiT 2,8–5,6 тис. осіб > 100 тис. зл, НІЛ 200–250, петиція ≥ 674", "For comparison: AOTMiT 2.8–5.6k people > 100k zł, NIL 200–250, petition ≥ 674", "Dla porównania: AOTMiT 2,8–5,6 tys. osób > 100 tys. zł, NIL 200–250, petycja ≥ 674")})), k, {zero: true});
  const sg = pane.querySelector('[data-group="sens"]');
  sg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ST.sens));
  sg.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ST.sens = b.dataset.v; sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawSobol(document.getElementById("cSob")); });
  drawSobol(document.getElementById("cSob"));
}
function drawFan(el){
  const {w, h} = box(el), m = {l: 44, r: 12, t: 8, b: 22};
  const yrs = [2027, 2028, 2029, 2030], keys = yrs.map(y => "net_loss_share_" + y);
  const sel = keys.map(key => S(key)), all = keys.map(key => SA(key));
  const top = d3.max(all.map(a => a.q95).concat(sel.map(s => s.q95 || 0)));
  const x = d3.scalePoint().domain(yrs).range([m.l + 16, w - m.r - 16]), y = d3.scaleLinear().domain([0, top * 1.05]).range([h - m.b, m.t]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(v => pct(v, 0)).tickSize(-(w - m.l - m.r))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  svg.append("g").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickSize(0)).call(axisStyle);
  const area = (lo, hi) => d3.area().x((d, i) => x(yrs[i])).y0(d => y(d[lo])).y1(d => y(d[hi])).curve(d3.curveMonotoneX);
  const line = acc => d3.line().x((d, i) => x(yrs[i])).y(acc).curve(d3.curveMonotoneX);
  ["q5", "q95"].forEach(q => svg.append("path").attr("d", line(d => y(d[q]))(all)).attr("fill", "none").attr("stroke", "var(--ink-3)").attr("stroke-dasharray", "4 4"));
  svg.append("path").attr("d", line(d => y(d.mid))(all)).attr("fill", "none").attr("stroke", "var(--ink-3)").attr("stroke-width", 1.5);
  if (sel[0].n){
    if (sel[0].lvl === "ok") svg.append("path").attr("d", area("q5", "q95")(sel)).attr("fill", "var(--q2)").attr("opacity", .7);
    if (sel[0].lvl !== "bad") svg.append("path").attr("d", area("q25", "q75")(sel)).attr("fill", "var(--q3)").attr("opacity", .8);
    svg.append("path").attr("d", line(d => y(d.mid))(sel)).attr("fill", "none").attr("stroke", sel[0].lvl === "bad" ? "var(--ink-3)" : "var(--s1)").attr("stroke-width", 2);
    svg.append("g").selectAll("circle").data(sel).join("circle").attr("cx", (d, i) => x(yrs[i])).attr("cy", d => y(d.mid)).attr("r", 4.5).attr("fill", "var(--s1)").attr("stroke", "var(--ground)").attr("stroke-width", 2);
  }
  const cross = svg.append("line").attr("y1", m.t).attr("y2", h - m.b).attr("stroke", "var(--rule-2)").attr("opacity", 0);
  svg.append("rect").attr("x", m.l).attr("y", 0).attr("width", w - m.l - m.r).attr("height", h - m.b).attr("fill", "transparent")
    .on("mousemove", e => { const px = d3.pointer(e)[0]; const i = d3.minIndex(yrs, yy => Math.abs(x(yy) - px)); cross.attr("x1", x(yrs[i])).attr("x2", x(yrs[i])).attr("opacity", 1);
      const s = sel[i], a = all[i]; showTip(e, `<b>${yrs[i]}</b><br>${tr("вибрані", "selected", "wybrane")}: ${s.n ? pct(s.mid) : "—"}${s.lo != null ? ` (${pct(s.lo)} … ${pct(s.hi)})` : ""}<br>${tr("усі прогони", "all runs", "wszystkie")}: ${pct(a.mid)} (${pct(a.q5)} … ${pct(a.q95)})`); })
    .on("mouseout", () => { cross.attr("opacity", 0); hideTip(); });
}
const isFilter = nm => DD.filters.includes(nm) || nm in CATL;
function drawSobol(el){
  const s = DD.sens[ST.sens], {w, h} = box(el);
  const nRows = Math.max(4, Math.min(10, Math.floor((h - 20) / 22)));
  const rows = s.names.map((nm, j) => ({nm, s1: Math.max(0, s.S1[j]), st: Math.max(0, s.ST[j])})).sort((a, b) => b.st - a.st).slice(0, nRows);
  const rh = Math.min(26, (h - 20) / rows.length), px = rh < 22 ? 11 : 12;
  const labW = Math.min(Math.max(...rows.map(r => tw(pname(r.nm), px))) + 26, w * .5), H = rows.length * rh + 20;
  const x = d3.scaleLinear().domain([0, Math.max(.3, d3.max(rows, r => r.st))]).range([labW, w - 10]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", H);
  svg.append("g").attr("transform", `translate(0,${H - 20})`).call(d3.axisBottom(x).ticks(4).tickFormat(v => fx(v, 1)).tickSize(-(H - 20))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (r, i) => `translate(0,${i * rh})`).style("cursor", r => isFilter(r.nm) ? "pointer" : "default");
  g.append("text").attr("x", labW - 8).attr("y", rh / 2).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", px).text(r => fit(pname(r.nm), labW - 26, px) + (isFilter(r.nm) ? " ↗" : ""));
  g.append("rect").attr("x", labW).attr("y", 3).attr("height", rh - 7).attr("width", r => x(r.st) - labW).attr("fill", "none").attr("stroke", "var(--s1)").attr("rx", 3);
  g.append("rect").attr("x", labW).attr("y", 3).attr("height", rh - 7).attr("width", r => Math.max(0, x(r.s1) - labW)).attr("fill", "var(--s1)").attr("rx", 3);
  g.append("rect").attr("x", 0).attr("width", w).attr("height", rh).attr("fill", "transparent")
    .on("mousemove", (e, r) => showTip(e, `<b>${esc(pname(r.nm))}</b><br>${tr("саме по собі", "alone", "samo")}: ${fx(r.s1, 2)} · ${tr("з взаємодіями", "with interactions", "z interakcjami")}: ${fx(r.st, 2)}<br>R² ${tr("сурогату", "of surrogate", "modelu zastępczego")} = ${fx(s.r2, 2)}${isFilter(r.nm) ? "<br>" + tr("клік — до фільтра", "click — go to filter", "klik — do filtra") : ""}`)).on("mouseout", hideTip)
    .on("click", (e, r) => flashFilter(r.nm));
}
function flashFilter(nm){
  const el = document.getElementById("f-" + nm); if (!el) return;
  if (DD.filters.slice(7).includes(nm)) document.getElementById("oncoG").classList.add("open");
  const r = el.getBoundingClientRect(), sr = side.getBoundingClientRect();
  if (r.top < sr.top || r.bottom > sr.bottom) side.scrollTop += r.top - sr.top - sr.height / 2;
  el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}

/* ---------- view: specialties and regions ---------- */
function card(title, rows, notes, kind){
  return `<div class="dh-card" data-card="${kind}" role="status"><div class="dh-card-h"><b>${esc(title)}</b><button type="button" class="dh-x" data-unpin="${kind}" aria-label="${tr("Закрити", "Close", "Zamknij")}">✕</button></div>
    <dl>${rows.filter(Boolean).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>${notes.map(n => `<p>${n}</p>`).join("")}</div>`;
}
function colStats(mat, j, scale){ const s = stat(SEL.map(i => mat[i][j] / scale)); const a = stat(mat.map(r => r[j] / scale)); return {s, a}; }
function viewReg(){
  pane.className = "dh-panels reg";
  pane.innerHTML = panel("pSpec", tr("Втрата годин NFZ за спеціальностями, 2028", "NFZ hours lost by specialty, 2028", "Utrata godzin NFZ według specjalności, 2028"), tr("◧ клік — мапа лікарів за даними МОЗ; * виняток із ¼ етату; ▲ дефіцит", "◧ click — map of doctors from MZ data; * exempt from ¼ FTE; ▲ shortage", "◧ klik — mapa lekarzy wg danych MZ; * wyłączenie z ¼ etatu; ▲ niedobór"), "E") +
    `<div class="dp dp-voiv"><div class="dp-h"><span class="dp-t">${tr("Воєводства", "Voivodeships", "Województwa")}</span>${badge.A}<span class="dp-sp"></span>${seg("reg", [["loss", tr("втрата годин", "hours lost", "utrata godzin")], ["wait", tr("довша черга", "longer wait", "dłuższa kolejka")]])}</div>
     <div class="dp-s">${tr("Різниці дає одне припущення й шум; інтервали перекриваються, тому список за абеткою, без рейтингу", "Differences come from one assumption and noise; intervals overlap, so the list is alphabetical, no ranking", "Różnice daje jedno założenie i szum; przedziały się nakładają, więc lista alfabetyczna, bez rankingu")}</div>
     <div class="dp-two"><div class="dp-col"><div class="dh-mh" id="mapHead"></div><div class="c" id="cMap"></div></div><div class="dp-col"><div class="c" id="cVoiv"></div><div id="vCard"></div></div></div></div>`;
  const sp = DD.spec.map((s, j) => { const {s: st, a} = colStats(DD.bd.spec, j, 1e4); const fl = (s.exempt ? " *" : "") + (s.shortage ? " ▲" : "") + ((DD.fact || {})[j] ? " ◧" : "");
    return {j, label: L3(s.n) + fl, tipLabel: L3(s.n), st, a, mid: st.n ? st.mid : null, lo: st.lo, hi: st.hi, all: a.mid, bad: st.lvl === "bad", pin: ST.pinSpec === j, extra: `${tr("лікарів", "doctors", "lekarzy")}: ${k(s.docs)}`}; });
  sp.sort((a, b) => (b.mid ?? b.all) - (a.mid ?? a.all));
  const pS = document.getElementById("pSpec");
  pS.innerHTML = `<div class="c" id="cSpec"></div><div id="sCard"></div>`;
  const pr = sp.find(r => r.pin), sc = document.getElementById("sCard");
  if (pr){ const s = DD.spec[pr.j], f = v => pct(v, 1);
    sc.innerHTML = card(L3(s.n), [
      [tr("медіана вибраних", "median of selected", "mediana wybranych"), `${pr.mid != null ? f(pr.mid) : "—"}${pr.lo != null ? ` <span>(${f(pr.lo)} … ${f(pr.hi)})</span>` : ""} · ◆ ${f(pr.a.mid)}`],
      [tr("лікарів у групі", "doctors in group", "lekarzy w grupie"), k(s.docs)],
    ], [[s.exempt ? tr("* виняток: мінімум ¼ етату не діє", "* exempt: the ¼ FTE minimum does not apply", "* wyłączenie: minimum ¼ etatu nie obowiązuje") : "", s.shortage ? tr("▲ дефіцитна спеціальність", "▲ shortage specialty", "▲ specjalność deficytowa") : "", tr("◆ — усі прогони. Різниця між групами — від авторських коефіцієнтів, не з даних.", "◆ all runs. Differences between groups come from author coefficients, not data.", "◆ wszystkie przebiegi. Różnice między grupami wynikają z autorskich współczynników, nie z danych.")].filter(Boolean).join(" · ")], "spec"); }
  dotRows(document.getElementById("cSpec"), sp, v => pct(v, 0), {zero: true, cap: .5, onClick: r => { ST.pinSpec = ST.pinSpec === r.j ? null : r.j; viewReg(); }});

  const segEl = pane.querySelector('[data-group="reg"]');
  segEl.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ST.reg));
  segEl.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ST.reg = b.dataset.v; segEl.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawRegion(); });
  drawRegion();
}
function drawRegion(){
  const wait = ST.reg === "wait", mat = wait ? DD.bd.vwait : DD.bd.voiv, sc = wait ? 1e3 : 1e4, f = wait ? mo : v => pct(v, 1);
  const vs = DD.voiv.map((v, j) => { const {s, a} = colStats(mat, j, sc); return {name: v.name, ppd: v.ppd, s, a}; });
  const pinV = name => { ST.pinVoiv = ST.pinVoiv === name ? null : name; drawRegion(); };
  const FA = ST.pinSpec != null ? (DD.fact || {})[ST.pinSpec] : null, mh = document.getElementById("mapHead");
  if (FA && !FA.pat) ST.mapm = "docs";
  const sname = ST.pinSpec != null ? L3(DD.spec[ST.pinSpec].n) : "";
  const per = FA && FA.kids ? tr("на 100 тис. дітей", "per 100k children", "na 100 tys. dzieci") : tr("на 100 тис. жителів", "per 100k residents", "na 100 tys. mieszkańców");
  const FV = FA ? Object.fromEntries(DD.voiv.map((v, j) => { const [d, pt, pp] = FA.r[j]; return [v.name, {d, pt, pp, d100: d / pp * 1e5, load: pt != null && d ? pt / d : null}]; })) : null;
  const srcTxt = FA ? (FA.lvl === "A" ? tr("бюлетень МОЗ 2026 × реєстр лікарів", "MZ bulletin 2026 × register of doctors", "biuletyn MZ 2026 × Centralny Rejestr Lekarzy") : tr("«Мапи потреб» МОЗ 2025 × реєстр лікарів", "MZ health needs maps 2025 × register of doctors", "Mapy potrzeb zdrowotnych MZ 2025 × CRL")) : "";
  if (FA) mh.innerHTML = `<div class="dp-c">${esc(sname)} ${badge.F}<button type="button" class="dh-link" data-unpin="spec">${tr("показати модель", "show the model", "pokaż model")}</button></div>
    ${seg("mapm", [["docs", tr("лікарів ", "doctors ", "lekarzy ") + per], ["load", tr("пацієнтів на лікаря", "patients per doctor", "pacjentów na lekarza")]])}
    <div class="dh-fs">${srcTxt}${FA.pat ? tr("; пацієнти NFZ 2025 за діагнозами", "; NFZ patients 2025 by diagnosis", "; pacjenci NFZ 2025 wg rozpoznań") : ""}${FA.weak ? tr(" · діагнози й спеціальність збігаються неточно", " · diagnoses and specialty match loosely", " · rozpoznania i specjalność pasują luźno") : ""}</div>`;
  else mh.innerHTML = ST.pinSpec != null
    ? `<div class="dp-c">${esc(sname)}: ${tr("регіональних даних немає — мапа показує модель", "no regional data — the map shows the model", "brak danych regionalnych — mapa pokazuje model")} ${badge.A}</div>`
    : `<div class="dp-c">${tr("Мапа: модель", "Map: model", "Mapa: model")} ${badge.A}<span class="dh-fs">${tr("Клік по спеціальності ліворуч — її лікарі за даними МОЗ", "Click a specialty on the left — its doctors from MZ data", "Klik w specjalność po lewej — jej lekarze wg danych MZ")}</span></div>`;
  const ms = mh.querySelector('[data-group="mapm"]');
  if (ms){ ms.querySelectorAll("button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.v === ST.mapm); if (b.dataset.v === "load" && !FA.pat){ b.disabled = true; b.title = tr("Немає даних про пацієнтів для цього напрямку", "No patient data for this field", "Brak danych o pacjentach dla tej dziedziny"); } });
    ms.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || b.disabled) return; ST.mapm = b.dataset.v; drawRegion(); }); }
  const fm = FA ? (ST.mapm === "load" ? v => nf.format(Math.round(v)) : v => fx(v, 1)) : f;
  const mval = v => FA ? (ST.mapm === "load" ? FV[v.name].load : FV[v.name].d100) : (v.s.n ? v.s.mid : v.a.mid);
  const vc = document.getElementById("vCard"), pv = vs.find(v => v.name === ST.pinVoiv);
  if (pv){ const j = DD.voiv.findIndex(v => v.name === pv.name), L = colStats(DD.bd.voiv, j, 1e4), W = colStats(DD.bd.vwait, j, 1e3), fl = v => pct(v, 1);
    const line = (st, a, ff) => `${st.n ? ff(st.mid) : "—"}${st.lo != null ? ` <span>(${ff(st.lo)} … ${ff(st.hi)})</span>` : ""} · ◆ ${ff(a.mid)}`;
    vc.innerHTML = card(pv.name, [
      [tr("втрата годин NFZ, 2028", "NFZ hours lost, 2028", "utrata godzin NFZ, 2028"), line(L.s, L.a, fl)],
      [tr("довша черга, 2028", "longer wait, 2028", "dłuższa kolejka, 2028"), line(W.s, W.a, mo)],
      [tr("жителів на лікаря", "residents per doctor", "mieszkańców na lekarza"), nf.format(pv.ppd)],
      FV ? [`${esc(sname)}: ${tr("лікарів", "doctors", "lekarzy")}`, `${nf.format(FV[pv.name].d)} <span>(${fx(FV[pv.name].d100, 1)} ${per})</span>`] : null,
      FV && FV[pv.name].load != null ? [tr("пацієнтів NFZ на лікаря", "NFZ patients per doctor", "pacjentów NFZ na lekarza"), nf.format(Math.round(FV[pv.name].load))] : null,
    ], [tr("Число — медіана вибраних прогонів, у дужках інтервал, ◆ — усі прогони. Регіональна різниця — припущення моделі.", "Number: median of selected runs, interval in brackets, ◆ all runs. Regional difference is a model assumption.", "Liczba: mediana wybranych przebiegów, w nawiasie przedział, ◆ wszystkie. Różnica regionalna to założenie modelu.")], "voiv");
  } else vc.innerHTML = "";
  const rows = vs.slice().sort((a, b) => a.name.localeCompare(b.name, "pl")).map(v => ({name: v.name, pin: v.name === ST.pinVoiv, label: v.name, st: v.s, mid: v.s.n ? v.s.mid : null, lo: v.s.lo, hi: v.s.hi, all: v.a.mid, bad: v.s.lvl === "bad", extra: `${tr("жителів на лікаря", "residents per doctor", "mieszkańców na lekarza")}: ${nf.format(v.ppd)}`}));
  dotRows(document.getElementById("cVoiv"), rows, f, {zero: true, cap: .5, onClick: r => pinV(r.name)});
  const el = document.getElementById("cMap"); el.innerHTML = ""; const {w, h} = box(el);
  const by = Object.fromEntries(vs.map(v => [v.name, v])), vals = vs.map(mval);
  const col = d3.scaleQuantize().domain(d3.extent(vals)).range(["--q1", "--q2", "--q3", "--q4", "--q5", "--q6"].map(c => `var(${c})`));
  const proj = d3.geoIdentity().reflectY(true).fitExtent([[4, 4], [w - 4, h - 30]], DD.geo), path = d3.geoPath(proj);
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").selectAll("path").data(DD.geo.features).join("path").attr("d", path)
    .attr("fill", ft => { const v = by[ft.properties.name]; return v ? col(mval(v)) : "var(--paper-2)"; })
    .attr("stroke", "var(--ground)").attr("stroke-width", 1.5).style("cursor", "pointer")
    .on("click", (e, ft) => { hideTip(); if (by[ft.properties.name]) pinV(ft.properties.name); })
    .on("mousemove", (e, ft) => { const v = by[ft.properties.name]; if (!v) return; const q = FV && FV[v.name];
      if (q) return showTip(e, `<b>${esc(v.name)}</b> · ${esc(sname)}<br>${tr("лікарів", "doctors", "lekarzy")}: ${nf.format(q.d)} (${fx(q.d100, 1)} ${per})${q.load != null ? `<br>${tr("пацієнтів NFZ", "NFZ patients", "pacjentów NFZ")}: ${nf.format(q.pt)} · ${nf.format(Math.round(q.load))} ${tr("на лікаря", "per doctor", "na lekarza")}` : ""}<br>${tr("модель", "model", "model")}: ${v.s.n ? f(v.s.mid) : "—"} · ${tr("клік — картка", "click — card", "klik — karta")}`);
      showTip(e, `<b>${esc(v.name)}</b><br>${tr("медіана вибраних", "median of selected", "mediana wybranych")}: ${v.s.n ? f(v.s.mid) : "—"}<br>${v.s.lo != null ? `${ivName(v.s)}: ${f(v.s.lo)} … ${f(v.s.hi)}<br>` : ""}${tr("жителів на лікаря", "residents per doctor", "mieszkańców na lekarza")}: ${nf.format(v.ppd)}`); }).on("mouseout", hideTip);
  const pf = DD.geo.features.find(ft => ft.properties.name === ST.pinVoiv);
  if (pf) svg.append("path").attr("d", path(pf)).attr("fill", "none").attr("stroke", "var(--ink)").attr("stroke-width", 2.5).attr("pointer-events", "none");
  const dom = col.domain(), lw = Math.min(w - 8, 280), sw = lw / 6;
  const lg = svg.append("g").attr("transform", `translate(4,${h - 24})`);
  col.range().forEach((c, i) => lg.append("rect").attr("x", i * sw).attr("width", sw - 2).attr("height", 8).attr("rx", 2).attr("fill", c));
  [[0, dom[0], "start"], [lw, dom[1], "end"]].forEach(([xx, v, a]) => lg.append("text").attr("x", xx).attr("y", 21).attr("font-size", 11).attr("text-anchor", a).text(fm(v)));
}

/* ---------- "how to read · method" dialog ---------- */
const CHAIN = ["onco_transmit", "private_switch", "onco_hr4", "onco_curative_share", "onco_curative_surv"];
function openModal(focus){
  const b = document.getElementById("dhMbody"), s = DD.sens[ST.sens];
  const order = Object.keys(DD.priors).map(key => ({key, s1: s.S1[s.names.indexOf(key)] || 0})).sort((a, b2) => b2.s1 - a.s1);
  const bad = DD.calib.filter(v => v > .05).length;
  b.innerHTML = `
  <section><h3>${tr("Як читати", "How to read", "Jak czytać")}</h3>
   <p>${tr(`Мікросимуляція польського закону про ліміти годин і оплати лікарів: ${nf.format(N)} прогонів по ${nf.format(DD.agents)} синтетичних лікарів. Кожен прогін — одна комбінація невідомих припущень. Фільтри відбирають прогони, графіки показують, що виходить саме в них.`, `A microsimulation of Poland's law capping doctors' hours and pay: ${nf.format(N)} runs of ${nf.format(DD.agents)} synthetic doctors. Each run is one combination of unknown assumptions. Filters pick runs; charts show what those runs produce.`, `Mikrosymulacja polskiej ustawy o limitach godzin i wynagrodzeń lekarzy: ${nf.format(N)} przebiegów po ${nf.format(DD.agents)} syntetycznych lekarzy. Każdy przebieg to jedna kombinacja nieznanych założeń. Filtry wybierają przebiegi, wykresy pokazują, co z nich wynika.`)}</p>
   <p>${tr("«Частка прогонів» — це частка комбінацій припущень, а не ймовірність: межі припущень задав автор, рівномірно. Вузький інтервал після фільтра означає, що ви зафіксували частину припущень, а не що модель стала певнішою.", "“Share of runs” is the share of assumption combinations, not a probability: the author set the ranges, uniformly. A narrower interval after filtering means you fixed some assumptions, not that the model became more certain.", "„Udział przebiegów” to udział kombinacji założeń, a nie prawdopodobieństwo: zakresy ustalił autor, równomiernie. Węższy przedział po filtrowaniu oznacza, że ustaliliście część założeń, a nie że model stał się pewniejszy.")}</p>
   <p>${tr("Інтервали: 200 і більше прогонів — 5–95 %; 50–199 — лише 25–75 %; менше 50 — без інтервалу. Регіональні різниці — припущення, не прогноз. Заливка кнопок «низько / середньо / високо» показує, яка частка прогонів цієї третини проходить решту фільтрів.", "Intervals: 200+ runs — 5–95%; 50–199 — only 25–75%; under 50 — none. Regional differences are an assumption, not a forecast. The fill of “low / mid / high” buttons shows the share of that third's runs passing the other filters.", "Przedziały: 200+ przebiegów — 5–95%; 50–199 — tylko 25–75%; poniżej 50 — brak. Różnice regionalne to założenie, nie prognoza. Wypełnienie przycisków „nisko / średnio / wysoko” pokazuje, jaka część przebiegów tej tercji przechodzi pozostałe filtry.")}</p></section>
  <section id="m-onco"><h3>${tr("Онкологія: ланцюжок припущень", "Cancer care: the chain of assumptions", "Onkologia: łańcuch założeń")}</h3>
   <ol class="dh-chain">${CHAIN.map(key => { const p = DD.priors[key]; return `<li>${esc(L3(p.l))} <span class="dh-r">${fx(p.lo, 2)}–${fx(p.hi, 2)}</span></li>`; }).join("")}</ol></section>
  <section><h3>${tr("Порівняння з даними", "Comparison with data", "Porównanie z danymi")}</h3>
   <p>${tr("Опитування НІЛ CAP, листопад 2025, n = 631: скоротити години — 45 %, у приватне — 38 %, піти з публічного сектора — 22 % (кілька відповідей, запитання інші). Голова AOTMiT: 2,8–5,6 тис. осіб із доходом понад 100 тис. зл; НІЛ — 200–250; петиція фонду «Można Lepiej!» — щонайменше 674. Середня черга зараз — 4,2 міс. (Barometr WHC, X–XI 2024).", "NIL CAP survey, November 2025, n = 631: cut hours — 45%, to private — 38%, leave the public sector — 22% (multiple answers, different questions). AOTMiT head: 2.8–5.6k people earning over 100k zł; NIL — 200–250; «Można Lepiej!» petition — at least 674. Average wait now — 4.2 months (WHC Barometer, X–XI 2024).", "Ankieta NIL CAP, listopad 2025, n = 631: skrócić godziny — 45%, do prywatnego — 38%, odejść z sektora publicznego — 22% (kilka odpowiedzi, inne pytania). Prezes AOTMiT: 2,8–5,6 tys. osób z dochodem ponad 100 tys. zł; NIL — 200–250; petycja „Można Lepiej!” — co najmniej 674. Średnia kolejka dziś — 4,2 mies. (Barometr WHC, X–XI 2024).")}</p></section>
  <section><h3>${tr("Чи досить прогонів", "Are there enough runs", "Czy wystarczy przebiegów")}</h3><div id="mConv" style="height:190px"></div>
   <p>${tr("Втрата годин 2028 за першими N прогонами: лінії вирівнялися. Це точність обчислення, а не знання.", "Hours lost 2028 over the first N runs: the lines flatten. Computational precision, not knowledge.", "Utrata godzin 2028 dla pierwszych N przebiegów: linie się wypłaszczają. Precyzja obliczeń, nie wiedza.")}</p></section>
  <section><h3>${tr("Калібрування", "Calibration", "Kalibracja")}</h3><p>${tr("Кожен прогін спершу підганяє синтетичних лікарів під дані Deloitte, AOTMiT і НІЛ. Гірше відкалібровані (похибка > 0,05)", "Each run first fits synthetic doctors to Deloitte, AOTMiT and NIL data. Worse calibrated (loss > 0.05)", "Każdy przebieg najpierw dopasowuje syntetycznych lekarzy do danych Deloitte, AOTMiT i NIL. Gorzej skalibrowane (błąd > 0,05)")}: <b>${pct(bad / N, 0)}</b> ${tr("усіх прогонів. Їх можна відкинути галочкою внизу панелі фільтрів.", "of all runs. Drop them with the checkbox at the bottom of the filters.", "wszystkich przebiegów. Można je odrzucić polem na dole panelu filtrów.")}</p></section>
  <section><h3>${tr("Реєстр 26 припущень", "Register of 26 assumptions", "Rejestr 26 założeń")}</h3>
   <table class="dh-tbl"><thead><tr><th>${tr("Параметр", "Parameter", "Parametr")}</th><th>${tr("Межі", "Range", "Zakres")}</th><th>${tr("Клас", "Grade", "Klasa")}</th><th>${tr("Вплив", "Influence", "Wpływ")}</th></tr></thead><tbody>${order.map(({key, s1}) => { const p = DD.priors[key];
    return `<tr><td>${esc(pname(key))}<div class="dh-fs">${esc(L3(p.l))}</div></td><td class="num">${fx(p.lo, 2)}–${fx(p.hi, 2)}</td><td class="num">${p.g}</td><td class="num">${fx(s1, 2)}</td></tr>`; }).join("")}</tbody></table>
   <p class="dh-fs">${tr("Класи: D — непряма оцінка з даних, E — експертне припущення автора. Вплив — індекс Соболя першого порядку для результату, вибраного на панелі «Що найбільше рухає результат».", "Grades: D — indirect estimate from data, E — author's expert assumption. Influence: first-order Sobol index for the result selected in the “What moves the result” panel.", "Klasy: D — pośredni szacunek z danych, E — założenie eksperckie autora. Wpływ: indeks Sobola pierwszego rzędu dla wyniku wybranego w panelu „Co najbardziej zmienia wynik”.")}</p></section>`;
  if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
  drawConv(document.getElementById("mConv"));
  if (focus) document.getElementById("m-" + focus)?.scrollIntoView({block: "start"}); else b.scrollTop = 0;
}
function drawConv(el){
  const {w, h} = box(el), m = {l: 46, r: 36, t: 10, b: 24};
  const pts = Object.entries(DD.conv).map(([n, q]) => ({n: +n, ...q})).sort((a, b) => a.n - b.n);
  const x = d3.scaleLog().domain([pts[0].n, pts[pts.length - 1].n]).range([m.l, w - m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(pts, d => d.p95) * 1.1]).range([h - m.b, m.t]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => pct(v, 0)).tickSize(-(w - m.l - m.r))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  svg.append("g").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues(pts.map(d => d.n)).tickFormat(d3.format("d")).tickSize(0)).call(axisStyle);
  [["p95", "var(--ink-3)", "p95"], ["p50", "var(--s1)", "p50"], ["p5", "var(--ink-3)", "p5"]].forEach(([q, c, t]) => {
    svg.append("path").attr("d", d3.line().x(d => x(d.n)).y(d => y(d[q]))(pts)).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2);
    const last = pts[pts.length - 1]; svg.append("text").attr("x", x(last.n) + 6).attr("y", y(last[q])).attr("dy", ".35em").attr("font-size", 11).text(t);
  });
}

/* ---------- wiring ---------- */
const VIEWF = {eff: viewEff, reg: viewReg};
function render(){
  document.body.classList.toggle("dh-fit", FIT());
  document.querySelectorAll(".dh-views button").forEach(b => { const on = b.dataset.view === ST.view; b.setAttribute("aria-pressed", on); b.setAttribute("aria-selected", on); });
  drawTiles(); VIEWF[ST.view]();
}
function update(){ select(); syncSide(); render(); }
document.querySelector(".dh-views").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ST.view = b.dataset.view; try { history.replaceState(null, "", "#" + ST.view); } catch (err) {} render(); });
document.getElementById("dhHelp").addEventListener("click", () => openModal());
document.getElementById("dhClose").addEventListener("click", () => modal.close ? modal.close() : modal.removeAttribute("open"));
modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
pane.addEventListener("click", e => { const o = e.target.closest("[data-open]"); if (o) openModal(o.dataset.open);
  const u = e.target.closest("[data-unpin]"); if (u){ if (u.dataset.unpin === "spec") ST.pinSpec = null; else ST.pinVoiv = null; viewReg(); } });
addEventListener("keydown", e => { if (e.key !== "Escape" || modal.open || ST.view !== "reg" || (ST.pinSpec == null && ST.pinVoiv == null)) return; ST.pinSpec = null; ST.pinVoiv = null; viewReg(); });
const h0 = location.hash.slice(1); ST.view = h0 === "reg" ? "reg" : "eff"; if (h0 === "trust") setTimeout(() => openModal(), 0);
document.body.classList.toggle("dh-fit", FIT());
buildSide(); update();
const lsw = document.querySelector(".langsw"); if (lsw) document.querySelector(".dh-top").insertBefore(lsw, document.getElementById("dhHelp"));
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(render, 150); });
window.DASH = {ST, sel: () => SEL, update, applyPreset, PRESETS, openModal};
})();
