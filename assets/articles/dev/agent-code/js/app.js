/* Збирає статтю «Швидко написати — ще не здати»: мова, схема «Шлях однієї зміни»
   на спільному рушії, сценарії, розділи, перевірка геометрії й даних. */
(function () {
  const I = window.I18N;
  const t = (k) => I.t(k);

  I.apply();
  document.title = t('ui.title');

  /* Схема зі сценаріями. Перемикачі + крок + полотно влазять у висоту вікна. */
  const box = document.getElementById('flowBox');
  const root = document.getElementById('map');
  const maxH = () => {
    const fit = root.querySelector('.fit');
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return innerHeight - pad - (box.offsetHeight - fit.offsetHeight) - 12;
  };
  const main = Diagram.create(root, window.FLOW, { expanded: [], maxH });
  const flows = Scenarios.mount(box, main, window.FLOW_FLOWS, {
    bands: [],
    onChange(on) {
      box.classList.toggle('is-run', on);
      main.fit();
      if (on) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    },
  });
  // Текст кроку міняє висоту панелі — перераховуємо масштаб схеми.
  if (window.ResizeObserver) new ResizeObserver(() => main.fit()).observe(box.querySelector('.steps'));

  DevSections.render();
  I.onChange(() => { main.render(); flows.refresh(); DevSections.render(); });

  // Стан з адреси — для знімків і посилань: ?flow=fit&step=3
  const q = new URLSearchParams(location.search);
  if (q.get('flow')) {
    const b = document.querySelector(`.wide [data-flow="${q.get('flow')}"]`);
    if (b) {
      const next = box.querySelector('[data-dir="1"]');
      b.click();
      for (let i = 1; i < Number(q.get('step') || 1); i++) next.click();
    }
  }

  /* ── перевірки ─────────────────────────────────────────────
     Рушій перевіряє накладання карток, кінці дротів і проміжні відрізки. Перший і останній
     відрізок він не дивиться, тому додаємо пробу точками вздовж кожного шляху. */
  function through() {
    const rects = JSON.parse(main.snapshot()), ids = Object.keys(rects), out = [];
    const near = (p, r) => p.x >= r.x - 1 && p.x <= r.x + r.w + 1 && p.y >= r.y - 1 && p.y <= r.y + r.h + 1;
    root.querySelectorAll('svg.wires path.wire').forEach((p) => {
      const len = p.getTotalLength();
      if (!(len > 8)) { out.push(p.id + ':len'); return; }
      const a = p.getPointAtLength(0), b = p.getPointAtLength(len);
      const own = ids.filter((id) => near(a, rects[id]) || near(b, rects[id]));
      if (own.length !== 2) out.push(p.id + ':ends=' + own.length);
      for (let i = 4; i < len - 4; i += 3) {
        const pt = p.getPointAtLength(i);
        const hit = ids.find((id) => { const r = rects[id];
          return !own.includes(id) && pt.x > r.x + 1 && pt.x < r.x + r.w - 1 && pt.y > r.y + 1 && pt.y < r.y + r.h - 1; });
        if (hit) { out.push(p.id + '→' + hit); break; }
      }
    });
    return out;
  }
  /* Дані: кожен вузол має текст і дріт, кожен дріт і крок сценарію — наявні вузли;
     кожна виноска веде на наявне джерело, кожне джерело має виноску. */
  function dataCheck() {
    const D = window.FLOW, bad = [];
    const nodes = D.bands.flatMap((b) => b.groups.flatMap((g) => g.nodes));
    const edges = new Set(D.edges.map((e) => e.id));
    if (new Set(nodes).size !== nodes.length) bad.push('duplicate node');
    if (edges.size !== D.edges.length) bad.push('duplicate edge');
    D.bands.forEach((b) => { if (t('band.' + b.id) === 'band.' + b.id) bad.push(`band ${b.id}: no label`);
      b.groups.forEach((g) => { if (g.label !== false && t('grp.' + g.id) === 'grp.' + g.id) bad.push(`group ${g.id}: no label`); }); });
    D.edges.forEach((e) => { [e.from, e.to].forEach((id) => { if (!nodes.includes(id)) bad.push(`edge ${e.id}: no node ${id}`); });
      if (t('api.' + e.api) === 'api.' + e.api) bad.push(`edge ${e.id}: no label`); });
    nodes.forEach((id) => {
      if (!D.edges.some((e) => e.from === id || e.to === id)) bad.push(`node ${id}: no wires`);
      ['t', 's', 'b'].forEach((k) => { if (t(`node.${id}.${k}`) === `node.${id}.${k}`) bad.push(`node ${id}: no copy .${k}`); });
    });
    window.FLOW_FLOWS.forEach((f) => {
      if (t(`flow.${f.id}.name`) === `flow.${f.id}.name`) bad.push(`flow ${f.id}: no name`);
      f.steps.forEach((s, i) => {
        s.nodes.forEach((id) => { if (!nodes.includes(id)) bad.push(`flow ${f.id}.${i + 1}: no node ${id}`); });
        s.edges.forEach((id) => { if (!edges.has(id)) bad.push(`flow ${f.id}.${i + 1}: no edge ${id}`);
          const e = D.edges.find((x) => x.id === id);
          if (e && !(s.nodes.includes(e.from) && s.nodes.includes(e.to))) bad.push(`flow ${f.id}.${i + 1}: edge ${id} leaves the step`); });
        if (t(`flow.${f.id}.${i + 1}`) === `flow.${f.id}.${i + 1}`) bad.push(`flow ${f.id}.${i + 1}: no copy`);
      });
    });
    // виноски й джерела
    const ids = new Set(window.SOURCES.map((s) => s.id)), used = new Set();
    Object.values(window.COPY.uk).forEach((v) => { for (const m of String(v).matchAll(/#src-([\w-]+)/g)) used.add(m[1]); });
    used.forEach((id) => { if (!ids.has(id)) bad.push(`footnote: no source ${id}`); });
    ids.forEach((id) => { if (!used.has(id)) bad.push(`source ${id}: no footnote`); });
    if (document.body.innerHTML.includes('Джерело 0')) bad.push('footnote number 0 on the page');
    // порожні тексти на сторінці
    document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach((el) => {
      const k = el.dataset.i18n || el.dataset.i18nHtml;
      if (t(k) === k) bad.push(`no copy: ${k}`);
    });
    return bad;
  }

  /* З консолі: DEV.check() — геометрія схеми й дані. Порожні масиви й roundtrip: true — усе гаразд.
     Запускати на широкому екрані: на вузькому полотно сховане, і довжини дротів не рахуються. */
  window.DEV = {
    main,
    check() {
      const before = main.snapshot();
      const r = main.check();
      r.through = through();
      const data = dataCheck();
      main.render();
      return { geometry: r, data, roundtrip: main.snapshot() === before };
    },
  };
})();
