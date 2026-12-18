(function () {
  'use strict';
  function el(tag, cls, text) {
    const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e;
  }
  function ord(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  const rankText = (r) => (r ? ord(r) : '>50');
  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  const D = window.EXAMPLES, EXR = document.getElementById('exroot');
  const st = { i: 0 };
  function name(it, cls) { const e = el('span', cls, it[0]); if (it[1] !== it[0]) e.title = it[1]; return e; }
  function list(items, hits, side) {
    const ol = el('ol');
    items.forEach((it, j) => { const li = el('li', hits && hits[j] ? 'hit ' + side : null); li.appendChild(name(it)); ol.appendChild(li); });
    return ol;
  }
  function switches(opts, key) {
    const d = el('div', 'sw');
    opts.forEach(([v, lab]) => {
      const b = el('button', 'tab', lab); b.type = 'button';
      b.addEventListener('click', () => { st[key] = v; render(); track('example_open', { example: D[v].name }); });
      b.classList.toggle('on', st[key] === v); d.appendChild(b);
    });
    return d;
  }
  function render() {
    const e = D[st.i];
    EXR.innerHTML = '';
    const bar = el('div', 'exbar');
    bar.appendChild(switches(D.map((x, j) => [j, x.name]), 'i'));
    EXR.appendChild(bar);
    const b = el('div', 'ex');
    const h = el('div', 'hist');
    h.appendChild(el('div', 'lab', 'History'));
    h.appendChild(list(e.history));
    const nx = el('div', 'nexti'); nx.appendChild(el('span', 'lab', 'Next ')); nx.appendChild(name(e.target, 'b'));
    h.appendChild(nx);
    b.appendChild(h);
    [['pc', 'PAIR', e.pair, e.pair_hit], ['rq', 'RQ-VAE', e.rq, e.rq_hit]].forEach(([side, lab, items, hits]) => {
      const t = el('div', 'top'); t.appendChild(el('div', 'side ' + side, lab)); t.appendChild(list(items, hits, side)); b.appendChild(t);
    });
    b.appendChild(el('div', 'rk', 'Rank of the next item: PAIR ' + rankText(e.pair_rank) + ', RQ-VAE ' + rankText(e.rq_rank)));
    EXR.appendChild(b);
  }
  if (D) render();
  const CASE = {
    items: [
      ['rod_holder_board', 'Rod holder board', 'Rod holder board', [20, 63, 158, 255], [68, 164, 129, 255]],
      ['tackle_bag', 'Tackle bag', 'Tackle bag', [204, 24, 82, 135], [30, 83, 205, 135]],
      ['rod_holder', 'Rod holder', 'Rod holder', [20, 89, 227, 105], [191, 157, 87, 105]],
      ['kayak_seat', 'Kayak seat', 'Kayak seat', [20, 154, 65, 135], [181, 179, 247, 135]],
      ['paddle_leash', 'Paddle leash', 'Paddle leash', [20, 154, 216, 35], [181, 217, 174, 35]],
    ],
    kept: { pc: [5, 5, 5, 5], rq: [5, 0, 0, 0] },
    rank: { pc: 7, pcRR: 2, rq: 0 },
  };
  const CR = document.getElementById('caseroot');
  let step = 1;
  function renderCase() {
    CR.innerHTML = '';
    const bar = el('div', 'exbar');
    const sw = el('div', 'sw');
    sw.appendChild(el('span', 'lab', 'Number of the ID '));
    [1, 2, 3, 4].forEach((k) => {
      const b = el('button', 'tab', String(k)); b.type = 'button'; b.classList.toggle('on', k === step);
      b.addEventListener('click', () => { step = k; renderCase(); track('kayak_step', { step: k }); }); sw.appendChild(b);
    });
    bar.appendChild(sw); CR.appendChild(bar);
    const box = el('div', 'case');
    const t = el('table', 'sidt');
    t.innerHTML = '<thead><tr><th></th><th colspan="4" class="pc">PairCode</th><th class="gap"></th><th colspan="4" class="rq">RQ-VAE</th></tr>'
      + '<tr><th></th><th class="ck">c<sub>1</sub></th><th class="ck">c<sub>2</sub></th><th class="ck">c<sub>3</sub></th><th class="ck">c<sub>4</sub></th><th class="gap"></th><th class="ck">c<sub>1</sub></th><th class="ck">c<sub>2</sub></th><th class="ck">c<sub>3</sub></th><th class="ck">c<sub>4</sub></th></tr></thead>';
    const tb = el('tbody');
    const tgt = CASE.items[CASE.items.length - 1];
    CASE.items.forEach((it, r) => {
      const last = r === CASE.items.length - 1;
      const tr = el('tr', last ? 'next' : '');
      const nm = el('td', 'nm');
      const img = el('img'); img.src = 'assets/' + it[0] + '.png'; img.alt = ''; nm.appendChild(img);
      const sp = el('span', null, it[1] + (last ? ' (next)' : '')); nm.appendChild(sp);
      tr.appendChild(nm);
      [['pc', 3], ['rq', 4]].forEach(([side, col], si) => {
        if (si) tr.appendChild(el('td', 'gap'));
        let same = true;
        it[col].forEach((v, k) => {
          same = same && v === tgt[col][k];
          const cutAt = CASE.kept[side].indexOf(0);
          const never = last && cutAt >= 0 && k > cutAt;
          const pruned = last && k === cutAt && k < step;
          const on = k < step && same && !never;
          tr.appendChild(el('td', 'tk' + (on ? ' on ' + side : '') + (pruned ? ' cut' : '') + (k >= step || never ? ' later' : ''), String(v)));
        });
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb); box.appendChild(t);
    const kp = CASE.kept.pc[step - 1], kq = CASE.kept.rq[step - 1];
    const pre = (col) => tgt[col].slice(0, step).join('\u00b7');
    const cut = CASE.kept.rq.indexOf(0) + 1;
    const st1 = el('p', 'caseline');
    st1.innerHTML = 'After number ' + step + ': <b class="pcx">PairCode</b> still keeps the leash (' + pre(3) + ').&emsp;'
      + '<b class="rqx">RQ-VAE</b> ' + (kq ? 'still keeps it (' + pre(4) + ').'
        : (step === cut ? 'has dropped it (' + pre(4) + ').' : 'dropped it at number ' + cut + '.'));
    box.appendChild(st1);
    if (step === 4) box.appendChild(el('p', 'caseline', 'PairCode keeps the leash to the end, and PAIR ranks it '
      + ord(CASE.rank.pcRR) + ' after re-ranking (' + ord(CASE.rank.pc) + ' before). RQ-VAE does not recommend it in its top 50.'));
    CR.appendChild(box);
  }
  renderCase();
  const bib = document.getElementById('bib');
  bib.addEventListener('click', () => window.getSelection().selectAllChildren(bib));
  const cb = document.getElementById('copybib');
  cb.addEventListener('click', () => {
    track('bibtex_copy');
    const done = () => { cb.textContent = 'Copied'; setTimeout(() => { cb.textContent = 'Copy'; }, 1500); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(bib.textContent).then(done);
    else {
      window.getSelection().selectAllChildren(bib); document.execCommand('copy'); window.getSelection().removeAllRanges(); done();
    }
  });
})();
