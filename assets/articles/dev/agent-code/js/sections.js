/* Розділи статті без полотна. Рендери ідемпотентні — їх викликають знову
   при зміні мови. Розмітка в текстах (<b>, виноски) приходить лише з copy.js. */
(function () {
  const t = (k) => window.I18N.t(k);
  const has = (k) => t(k) !== k;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Картки з copy: .k — надрядок, .n/.ns — велике число з підписом, .t — заголовок, .b — текст. */
  const cards = (sel, p, ids, cls) => {
    $(sel).innerHTML = ids.map((id) => `<div class="card ${cls || 'card--soft'}">` +
      (has(`${p}.${id}.k`) ? `<span class="kicker">${esc(t(`${p}.${id}.k`))}</span>` : '') +
      (has(`${p}.${id}.n`) ? `<div class="stat"><b>${esc(t(`${p}.${id}.n`))}</b>` +
        (has(`${p}.${id}.ns`) ? `<span>${esc(t(`${p}.${id}.ns`))}</span>` : '') + '</div>' : '') +
      `<h3>${esc(t(`${p}.${id}.t`))}</h3><p>${t(`${p}.${id}.b`)}</p></div>`).join('');
  };

  /* Таблиця: heads — підписи колонок, rows — рядки з готових клітинок.
     На вузькому екрані заголовок ховається, тому клітинка з data-l несе свій підпис сама. */
  const table = (sel, heads, rows) => {
    $(sel).innerHTML = `<div class="tb__h">${heads.map((h) => `<span>${esc(h)}</span>`).join('')}</div>` +
      rows.map((cells) => `<div class="tb__r">${cells.join('')}</div>`).join('');
  };
  const cell = (label, html) => `<span data-l="${esc(label)}">${html}</span>`;

  /* Три колонки з copy: перша — жирна, решта — з підписами для вузького екрана. */
  const table3 = (sel, p, ids, keys) => {
    const heads = keys.map((k) => t(`${p}.h.${k}`));
    table(sel, heads, ids.map((id) => keys.map((k, i) =>
      (i === 0 ? `<b>${t(`${p}.${id}.${k}`)}</b>` : cell(heads[i], t(`${p}.${id}.${k}`))))));
  };

  /* Пари коду: обидва варіанти видно одночасно, поруч; якщо прикладів кілька — перемикач зверху. */
  const picked = {};
  function pairs(sel, ids) {
    const box = $(sel);
    const cur = picked[sel] && ids.includes(picked[sel]) ? picked[sel] : ids[0];
    picked[sel] = cur;
    const P = window.PAIRS[cur];
    box.innerHTML = '';
    if (ids.length > 1) {
      const bar = document.createElement('div');
      bar.className = 'toggles';
      ids.forEach((id) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = id === cur ? 'on' : '';
        b.textContent = t(`pair.${id}.name`);
        b.addEventListener('click', () => { picked[sel] = id; pairs(sel, ids); });
        bar.appendChild(b);
      });
      box.appendChild(bar);
    }
    const col = (kind) => `<div class="pair__col pair__col--${kind}"><span class="kicker">${esc(t('ui.' + kind))}</span>` +
      `<pre><code>${esc(P[kind])}</code></pre><p>${t(`pair.${cur}.${kind}`)}</p></div>`;
    const body = document.createElement('div');
    body.innerHTML = `<p class="pair__task"><span class="kicker">${esc(t('ui.task'))}</span> ${esc(t(`pair.${cur}.task`))}</p>` +
      `<div class="pair">${col('bad')}${col('good')}</div>`;
    box.appendChild(body);
  }

  /* 02 — помилки: назва, як виглядає, хто зафіксував + позначка сили доказу */
  function renderErrors() {
    table('#errTable', [t('err.h.what'), t('err.h.how'), t('err.h.src'), ''],
      window.ERRORS.map((e) => [`<b>${esc(t(`err.${e.id}.what`))}</b>`, cell(t('err.h.how'), t(`err.${e.id}.how`)),
        cell(t('err.h.src'), esc(t(`err.${e.id}.src`))),
        `<em class="tag${e.kind === 'research' ? '' : ' tag--ok'}">${esc(t('err.kind.' + e.kind))}</em>`]));
  }

  /* 09, 10 — чекліст із двох частин (номери наскрізні) і джерела з позначкою типу */
  function renderLists() {
    $('#checkList').innerHTML = window.CHECK.map((g) => `<h3 class="sub">${esc(t('chk.g.' + g.id))}</h3>` +
      `<ol class="check" start="${g.from}" style="counter-reset:c ${g.from - 1}">` +
      Array.from({ length: g.to - g.from + 1 }, (_, i) => `<li>${t('chk.' + (g.from + i))}</li>`).join('') + '</ol>').join('');
    $('#srcList').innerHTML = window.SOURCES.map((s) => `<li id="src-${s.id}">${esc(s.by)}. ` +
      `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> ` +
      `<em class="srcs__t">${esc(t('src.type.' + s.type))}</em>` +
      (s.note ? ` <span class="srcs__n">${esc(t('src.note.' + s.note))}</span>` : '') + '</li>').join('');
  }

  window.DevSections = {
    render() {
      cards('#speedList', 'speed', window.SPEED);
      cards('#counterList', 'counter', window.COUNTER);
      cards('#prList', 'pr', window.PRINCIPLES);
      cards('#absList', 'abs', window.ABSTR);
      cards('#testList', 'test', window.TESTS);
      cards('#ctxList', 'ctx', window.CTX);
      cards('#lessonList', 'les', window.LESSONS, 'case');
      cards('#revList', 'rev', window.REVIEW);
      table('#kindTable', ['who', 'what', 'how', 'gen'].map((k) => t('kind.h.' + k)),
        window.KINDS.map((id) => [`<b>${esc(t(`kind.${id}.who`))}</b>`, cell(t('kind.h.what'), esc(t(`kind.${id}.what`))),
          cell(t('kind.h.how'), esc(t(`kind.${id}.how`))), cell(t('kind.h.gen'), esc(t(`kind.${id}.gen`)))]));
      table3('#matrixTable', 'mx', window.MATRIX, ['err', 'code', 'proc']);
      table3('#patTable', 'pat', window.PATTERNS, ['sym', 'pat', 'not']);
      table3('#mechTable', 'mech', window.MECH, ['what', 'where', 'who']);
      renderErrors();
      pairs('#pairs2', ['over', 'scope']);
      pairs('#pairs3', ['boundary', 'core']);
      pairs('#pairs4', ['abstr']);
      pairs('#pairs5', ['test']);
      renderLists();
    },
  };
})();
