(function () {
  'use strict';
  function el(tag, cls, text) {
    const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e;
  }
  function ord(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  const D = window.EXAMPLES, EXR = document.getElementById('exroot');
  const st = { i: 0 };
  const RR = { case: true };
  function pipeline(sec, redraw) {
    const rerank = RR[sec];
    const d = el('div', 'pipe');
    const tok = el('div', 'stage on');
    tok.innerHTML = '<span class="st">Tokenizer</span><span class="sv"><b class="pcx">PairCode</b> | <b class="rqx">RQ-VAE</b></span>';
    const gen = el('div', 'stage on');
    gen.innerHTML = '<span class="st">Generator</span><span class="sv">beam search</span>';
    const rr = el('button', 'stage rr' + (rerank ? ' on' : ' off')); rr.type = 'button';
    rr.innerHTML = '<span class="st">Re-ranker</span>';
    rr.setAttribute('aria-pressed', rerank);
    rr.title = rerank ? 'Click to switch the re-ranker off' : 'Click to switch the re-ranker on';
    rr.addEventListener('click', () => { RR[sec] = !RR[sec]; redraw(); track('rerank_toggle', { section: sec, rerank: RR[sec] ? 'on' : 'off' }); });
    [tok, el('span', 'arr', '\u2192'), gen, el('span', 'arr', '\u2192'), rr].forEach((x) => d.appendChild(x));
    d.appendChild(el('span', 'hint', 'Click the re-ranker to switch it ' + (rerank ? 'off.' : 'on.')));
    return d;
  }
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
    const nx = el('div', 'nexti'); nx.appendChild(el('span', 'lab', 'Target')); nx.appendChild(name(e.target, 'b'));
    h.appendChild(nx);
    b.appendChild(h);
    const P = [e.pair, e.pair_hit, e.pair_rank], Q = [e.rq, e.rq_hit, e.rq_rank];
    [['pc', 'PAIR', P[0], P[1]], ['rq', 'RQ-VAE', Q[0], Q[1]]].forEach(([side, lab, items, hits]) => {
      const t = el('div', 'top'); t.appendChild(el('div', 'side ' + side, lab)); t.appendChild(list(items, hits, side)); b.appendChild(t);
    });
    b.appendChild(el('div', 'rk', 'PAIR ranks the target ' + ord(P[2])
      + (Q[2] ? ', and RQ-VAE ranks it ' + ord(Q[2]) + '.' : ', and RQ-VAE does not rank it in its top 50.')));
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
    lists: {"pc_rr": {"items": ["kayak cart", "paddle leash", "paddle grips", "braid cutter", "a second paddle leash", "nylon snap hooks", "paddle holder clips", "kayak wall cradles"], "hit": [false, true, false, false, false, false, false, false], "rank": 2}, "pc_dec": {"items": ["paddle grips", "a second paddle leash", "kayak cart", "braid cutter", "paddle holder clips", "kayak wall cradles", "paddle leash", "bilge pump"], "hit": [false, false, false, false, false, false, true, false], "rank": 7}, "rq_rr": {"items": ["kayak cart", "tackle bag", "fly reel", "hook remover", "braided fishing line", "rod holder", "bait-feeder reel", "spinning reel"], "hit": [false, false, false, false, false, false, false, false], "rank": 0}, "rq_dec": {"items": ["tackle bag", "fly reel", "braided fishing line", "hook remover", "rod holder", "bait-feeder reel", "fishing line", "spinning reel"], "hit": [false, false, false, false, false, false, false, false], "rank": 0}},
  };
  const CR = document.getElementById('caseroot');
  let step = 1;
  function renderCase() {
    CR.innerHTML = '';
    const bar = el('div', 'exbar');
    const sw = el('div', 'sw');
    sw.appendChild(el('span', 'lab', 'Token '));
    [1, 2, 3, 4].forEach((k) => {
      const b = el('button', 'tab'); b.innerHTML = 'c<sub>' + k + '</sub>'; b.type = 'button'; b.classList.toggle('on', k === step);
      b.addEventListener('click', () => { step = k; renderCase(); track('kayak_step', { step: k }); }); sw.appendChild(b);
    });
    bar.appendChild(sw); CR.appendChild(bar);
    const box = el('div', 'case');
    const t = el('table', 'sidt');
    t.innerHTML = '<thead><tr><th></th><th colspan="4" class="pc">PairCode</th><th class="gap"></th><th colspan="4" class="rq">RQ-VAE</th></tr>'
      + '<tr><th></th><th class="ck">c<sub>1</sub></th><th class="ck">c<sub>2</sub></th><th class="ck">c<sub>3</sub></th><th class="ck" title="c4 only separates items that share c1-c3; it is the same for both tokenizers">c<sub>4</sub></th><th class="gap"></th><th class="ck">c<sub>1</sub></th><th class="ck">c<sub>2</sub></th><th class="ck">c<sub>3</sub></th><th class="ck" title="c4 only separates items that share c1-c3; it is the same for both tokenizers">c<sub>4</sub></th></tr></thead>';
    const tb = el('tbody');
    const tgt = CASE.items[CASE.items.length - 1];
    CASE.items.forEach((it, r) => {
      const last = r === CASE.items.length - 1;
      const tr = el('tr', last ? 'next' : '');
      const nm = el('td', 'nm');
      const img = el('img'); img.src = 'assets/' + it[0] + '.png'; img.alt = ''; nm.appendChild(img);
      const sp = el('span', null, it[1] + (last ? ' (target)' : '')); nm.appendChild(sp);
      tr.appendChild(nm);
      [['pc', 3], ['rq', 4]].forEach(([side, col], si) => {
        if (si) tr.appendChild(el('td', 'gap'));
        let same = true;
        it[col].forEach((v, k) => {
          same = same && v === tgt[col][k];
          const cutAt = CASE.kept[side].indexOf(0);
          const never = last && cutAt >= 0 && k > cutAt;
          const pruned = last && k === cutAt && k < step;
          const on = k < step && same && !never && !pruned;
          const td = el('td', 'tk' + (on ? ' on ' + side : '') + (pruned ? ' cut' : '') + (k >= step || never ? ' later' : ''), String(v));
          if (pruned) td.appendChild(el('span', 'x', '\u2715'));
          tr.appendChild(td);
        });
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb); box.appendChild(t);
    const kp = CASE.kept.pc[step - 1], kq = CASE.kept.rq[step - 1];
    const pre = (col) => '(' + tgt[col].slice(0, step).join(', ') + ')';
    const cut = CASE.kept.rq.indexOf(0) + 1;
    const st1 = el('p', 'caseline');
    st1.innerHTML = 'After c<sub>' + step + '</sub>, beam search keeps the prefix ' + pre(3) + ' with <b class="pcx">PairCode</b>'
      + (kq ? ' and ' + pre(4) + ' with <b class="rqx">RQ-VAE</b>.'
        : (step === cut ? ' and prunes ' + pre(4) + ' with <b class="rqx">RQ-VAE</b>.' : ', while the leash was pruned at c<sub>' + cut + '</sub> with <b class="rqx">RQ-VAE</b>.'));
    box.appendChild(st1);
    const rerank = RR.case;
    const pl = pipeline('case', renderCase); pl.classList.add('inbox'); box.appendChild(pl);
    const L = el('div', 'klists');
    [['pc', rerank ? 'PAIR' : 'PairCode', CASE.lists[rerank ? 'pc_rr' : 'pc_dec']], ['rq', 'RQ-VAE', CASE.lists[rerank ? 'rq_rr' : 'rq_dec']]].forEach(([side, lab, x]) => {
      const c = el('div', 'top');
      c.appendChild(el('div', 'side ' + side, 'Top 8 of ' + lab));
      const ol = el('ol'); x.items.forEach((n, j) => ol.appendChild(el('li', x.hit[j] ? 'hit ' + side : null, n))); c.appendChild(ol);
      c.appendChild(el('div', 'rk', x.rank ? 'The paddle leash is ' + ord(x.rank) + '.' : 'The paddle leash is not in the top 50.'));
      L.appendChild(c);
    });
    box.appendChild(L);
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
