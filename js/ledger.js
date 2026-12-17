/* ============================================================
 * ledger.js ── 「記帳」分頁
 *
 * 帳目存在使用者的 Google 試算表（後端程式在 apps-script/Code.gs）。
 * 網頁這邊：
 *   ‧ 新增的帳先存在手機（待上傳），連得上就送出；沒訊號也能記
 *   ‧ 每 30 秒、以及打開記帳頁時，從試算表抓最新的帳
 *   ‧ 第一次要選「你是誰」、輸入旅伴之間的通關密語（只存在這支手機）
 *
 *   fillLedger()   畫出整頁        ledgerIn()   進場動畫
 *   settle(list)   結算：每個人付了多少、該分多少、誰該給誰多少
 * ============================================================ */

(function (T) {
  const { $, $$, esc } = T;
  const L = T.ledger;
  const M = L.members;

  /* ---------- 手機裡存的東西 ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('tfn-ledger-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('tfn-ledger-' + k, JSON.stringify(v)); } catch (e) { /* 無痕模式 */ } },
  };
  let me = store.get('me', '');
  let pass = store.get('pass', '');
  let outbox = store.get('outbox', []);      // 還沒上傳的新帳
  let ops = store.get('ops', []);            // 還沒上傳的修改／刪除：{ action: 'update', entry } 或 { action: 'delete', id }
  let editing = '';                          // 正在修改哪一筆（id）
  let entries = store.get('cache', []);      // 上一次從試算表抓到的帳（離線時也看得到）
  let tab = 'list', state = 'idle', timer = 0;

  // Claude 預覽頁在沙盒裡，連不到 Google；只有正式網址（GitHub Pages）能同步
  const sandboxed = () => !/github\.io$/.test(location.hostname) && location.protocol !== 'file:';
  const offlineState = () => (sandboxed() ? 'blocked' : 'offline');

  const money = (n) => 'NT$ ' + Math.round(n).toLocaleString('en-US');
  const taipeiDate = () => {
    const d = new Date(Date.now() + 8 * 3600e3);
    return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
  };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- 和試算表溝通 ---------- */
  async function pull() {
    if (!L.endpoint || !pass) return;
    state = 'sync'; paintStatus();
    try {
      const r = await fetch(`${L.endpoint}?key=${encodeURIComponent(pass)}&t=${Date.now()}`);
      const j = await r.json();
      if (!j.ok) { state = j.error === 'pass' ? 'pass' : 'error'; if (state === 'pass') paint(); else paintStatus(); return; }
      entries = j.entries;
      store.set('cache', entries);
      outbox = outbox.filter((o) => !entries.some((e) => e.id === o.id));   // 已經在試算表的就不算待上傳
      if (editing && !all().some((e) => e.id === editing)) cancelEdit();    // 別人剛好刪掉正在改的那筆
      store.set('outbox', outbox);
      state = 'ok';
    } catch (e) { state = offlineState(); }
    paintList();
  }

  async function post(body) {
    const r = await fetch(L.endpoint, {
      method: 'POST', body: JSON.stringify({ key: pass, ...body }),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // 用 text/plain 才不會被瀏覽器擋（CORS）
    });
    return r.json();
  }

  /* 把手機裡排隊的新增、修改、刪除依序送出 */
  let flushing = false;
  async function flush() {
    if (flushing || (!outbox.length && !ops.length) || !L.endpoint || !pass) return;
    flushing = true;
    try {
      if (outbox.length) {
        const j = await post({ action: 'add', entries: outbox });
        if (!j.ok) throw j;
      }
      while (ops.length) {
        const j = await post(ops[0]);
        if (!j.ok) throw j;
        ops.shift(); store.set('ops', ops);
      }
      flushing = false;
      await pull();
    } catch (e) {
      flushing = false;
      state = e && e.error === 'pass' ? 'pass' : e && e.error ? 'error' : offlineState();
      if (state === 'pass') paint(); else paintStatus();
    }
  }

  /* 修改、刪除：還沒上傳的新帳直接改手機裡的；已經在試算表的排進 ops */
  function saveEdit(entry) {
    const k = outbox.findIndex((o) => o.id === entry.id);
    if (k >= 0) { outbox[k] = entry; store.set('outbox', outbox); }
    else {
      ops = ops.filter((o) => !(o.action === 'update' && o.entry.id === entry.id));
      ops.push({ action: 'update', entry }); store.set('ops', ops);
    }
    paintList(); flush();
  }
  function remove(id) {
    if (outbox.some((o) => o.id === id)) { outbox = outbox.filter((o) => o.id !== id); store.set('outbox', outbox); }
    else {
      ops = ops.filter((o) => !(o.action === 'update' && o.entry.id === id));
      ops.push({ action: 'delete', id }); store.set('ops', ops);
    }
    if (editing === id) cancelEdit();
    paintList(); flush();
  }

  /* ---------- 結算 ---------- */
  T.settle = (list) => {
    const paid = Object.fromEntries(M.map((m) => [m, 0]));
    const owe = Object.fromEntries(M.map((m) => [m, 0]));
    let total = 0;
    list.forEach((e) => {
      const split = e.split.filter((s) => s in owe);
      if (!split.length || !(e.payer in paid)) return;
      total += e.amount;
      paid[e.payer] += e.amount;
      split.forEach((s) => { owe[s] += e.amount / split.length; });
    });
    // 淨額：正的人要收錢，負的人要給錢；用貪婪法配對，轉帳次數最少
    const net = M.map((m) => ({ m, v: paid[m] - owe[m] }));
    const give = net.filter((x) => x.v < -0.5).map((x) => ({ ...x, v: -x.v })).sort((a, b) => b.v - a.v);
    const get = net.filter((x) => x.v > 0.5).sort((a, b) => b.v - a.v);
    const moves = [];
    let i = 0, j = 0;
    while (i < give.length && j < get.length) {
      const v = Math.min(give[i].v, get[j].v);
      if (Math.round(v) > 0) moves.push({ from: give[i].m, to: get[j].m, v: Math.round(v) });
      give[i].v -= v; get[j].v -= v;
      if (give[i].v < 0.5) i++;
      if (get[j].v < 0.5) j++;
    }
    return { total, paid, owe, moves };
  };

  /* ---------- 畫面 ---------- */
  // 畫面上看到的帳＝試算表的帳，套上還沒送出的修改／刪除，再加上還沒送出的新帳
  const all = () => {
    let list = entries.map((e) => ({ ...e }));
    ops.forEach((o) => {
      if (o.action === 'delete') list = list.filter((e) => e.id !== o.id);
      else list = list.map((e) => (e.id === o.entry.id ? { ...o.entry, pending: true } : e));
    });
    return [...list, ...outbox.map((o) => ({ ...o, pending: true }))];
  };
  const face = (m) => m.slice(-1);     // 圓圈裡只放名字最後一個字
  const DEF = (L.defaultSplit || M).filter((m) => M.includes(m));

  function chips(name, selected, multi) {
    return M.map((m) => `<button type="button" class="soft chip${selected.includes(m) ? ' on' : ''}" data-${name}="${esc(m)}"
      aria-pressed="${selected.includes(m)}" aria-label="${esc(m)}">${esc(face(m))}</button>`).join('') +
      (multi ? `<button type="button" class="mono chipall" data-all>全選</button>` : '');
  }

  const STATUS = {
    idle: '', sync: '同步中…', ok: '已同步', offline: '沒有網路：先存在手機，連上會自動上傳',
    error: '連不到帳本，稍後再試', pass: '通關密語不對，請重新輸入', nourl: '帳本還沒接上：先存在這支手機',
    blocked: '這個預覽頁連不到帳本，帳只存在這支手機。',
  };
  function paintStatus() {
    const s = !L.endpoint ? 'nourl' : state;
    const el = $('#lstatus');
    if (!el) return;
    const n = outbox.length + ops.length;
    el.textContent = STATUS[s] + (n ? `・${n} 筆變動待上傳` : '');
    el.className = 'mono lstatus s-' + s;
    if (s === 'blocked' && L.site) {
      const a = document.createElement('a');
      a.href = L.site + '#ledger'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = ' 到正式網址記帳 ↗';
      el.appendChild(a);
    }
  }

  function formHtml() {
    return `
      <form class="lform" id="lform" autocomplete="off">
        <div class="paper ledit" id="ledit" hidden><span>修改中：<b id="leditname"></b></span><button type="button" id="lcancel">取消</button></div>
        <label class="lamount" for="lamt">
          <span class="lq serif">花了多少？<em>點這裡輸入金額</em></span>
          <span class="lfield"><span class="mono">NT$</span>
            <input class="soft" id="lamt" type="text" inputmode="numeric" placeholder="0" aria-label="金額"></span></label>
        <div class="smoke lbox">
          <label class="litem"><span class="lk2 serif">買了什麼</span><input id="litem" type="text" maxlength="60" placeholder="例：魚火巷晚餐"></label>
          <div class="lline"><span class="serif">誰付的</span><span class="chips" id="lpayer">${chips('payer', [me || M[0]], false)}</span></div>
          <div class="lline"><span class="serif">誰要分</span><span class="chips" id="lsplit">${chips('split', DEF, true)}</span></div>
        </div>
        <p class="mono lper" id="lper"></p>
        <button type="submit" class="paper bob ladd" id="lsubmit">新增</button>
      </form>`;
  }

  function listHtml() {
    const list = all().sort((a, b) => (b.created || b.id).localeCompare(a.created || a.id));
    if (!list.length) return '<p class="lempty">還沒有帳。第一筆通常是車票。</p>';
    // 依日期分組
    const days = [];
    list.forEach((e) => {
      let g = days.find((d) => d.date === e.date);
      if (!g) days.push(g = { date: e.date, items: [] });
      g.items.push(e);
    });
    return days.map((g) => `
      <div class="lday mono"><span>${esc(g.date)}</span><span>${money(g.items.reduce((s, e) => s + e.amount, 0))}</span></div>
      <div class="smoke lrows">${g.items.map((e) => `
        <div class="lrow${e.pending ? ' pending' : ''}${e.id === editing ? ' editing' : ''}" data-id="${esc(e.id)}">
          <div class="lr1"><span class="serif">${esc(e.item || '（沒寫項目）')}</span><span class="mono">${money(e.amount)}</span></div>
          <div class="lr2"><span>${esc(e.payer)} 付・${e.split.length === M.length ? '大家分' : e.split.map(esc).join('、') + ' 分'}${
            e.pending ? '・<b>待上傳</b>' : ''}${e.by && e.by !== e.payer ? `・${esc(e.by)} 記` : ''}</span>
            <span class="lacts"><button type="button" class="ledbtn" data-edit="${esc(e.id)}">修改</button><button type="button" class="ldel" data-del="${esc(e.id)}">刪除</button></span></div>
        </div>`).join('')}</div>`).join('');
  }

  /* 結算頁：只能看，不能改（要改帳回「帳目」） */
  function settleHtml() {
    const list = all();
    const s = T.settle(list);
    const pend = list.filter((e) => e.pending).length;
    const days = [];
    list.forEach((e) => { let d = days.find((x) => x.date === e.date); if (!d) days.push(d = { date: e.date, v: 0, n: 0 }); d.v += e.amount; d.n++; });
    days.sort((x, y) => x.date.localeCompare(y.date, 'en', { numeric: true }));
    const max = Math.max(1, ...days.map((d) => d.v));
    return `
      <div class="ltotal"><span class="mono">這趟總共・${list.length} 筆</span><span class="soft">${money(s.total)}</span></div>
      ${pend ? `<p class="mono lwarn">有 ${pend} 筆還沒上傳，數字可能還會變</p>` : ''}
      <h2 class="serif lsub">誰該給誰</h2>
      ${s.moves.length ? s.moves.map((x) => `
        <div class="paper lmove"><span class="serif">${esc(x.from)}</span><span class="arrow">→</span><span class="serif">${esc(x.to)}</span><span class="soft">${money(x.v)}</span></div>`).join('')
        : '<p class="lempty">目前不用互相轉帳。</p>'}
      <button type="button" class="smoke mono lcopy" id="lcopy">複製結算，貼到 LINE</button>

      <h2 class="serif lsub">每個人</h2>
      <div class="smoke lrows">
        <div class="lhead mono"><span></span><span>付了</span><span>該分</span><span>差額</span></div>
        ${M.map((m) => {
          const d = s.paid[m] - s.owe[m];
          return `<div class="lper4"><span class="serif">${esc(m)}</span><span class="mono">${money(s.paid[m])}</span>
            <span class="mono">${money(s.owe[m])}</span><span class="mono ${d >= 0 ? 'pos' : 'neg'}">${d >= 0 ? '+' : '−'}${Math.round(Math.abs(d)).toLocaleString('en-US')}</span></div>`;
        }).join('')}
      </div>

      ${days.length ? `<h2 class="serif lsub">每一天花了多少</h2>
      <div class="smoke lrows lbars">${days.map((d) => `
        <div class="lbar"><span class="mono">${esc(d.date)}</span><span class="track"><span style="width:${(d.v / max * 100).toFixed(1)}%"></span></span><span class="mono">${money(d.v)}</span></div>`).join('')}
      </div>` : ''}
      <p class="mono lnote">結算頁只能看，要改帳請回「帳目」。<br>差額正的是要收錢、負的是要給錢；四捨五入到元。</p>`;
  }

  /* 複製成文字（貼到 LINE 群組用） */
  function settleText() {
    const s = T.settle(all());
    return [`聖誕假期 台北 藍星｜結算`, `總共 ${money(s.total)}`, '',
      ...(s.moves.length ? s.moves.map((x) => `${x.from} → ${x.to}　${money(x.v)}`) : ['不用互相轉帳']), '',
      ...M.map((m) => `${m}：付 ${money(s.paid[m])}／分 ${money(s.owe[m])}`)].join('\n');
  }

  function gateHtml() {
    // 第一次：選你是誰＋通關密語
    return `
      <form class="smoke lgate" id="lgate">
        <h2 class="serif">登船手續</h2>
        <p>選你是誰，記帳時會預設是你付的。</p>
        <div class="chips" id="lme">${chips('me', me ? [me] : [], false)}</div>
        ${L.endpoint ? `<label class="lpass"><span>通關密語（${esc(L.passHint)}）</span><input id="lpass" type="text" value="${esc(pass)}" autocomplete="off" autocapitalize="off"></label>` : ''}
        <button type="submit" class="paper ladd">好了</button>
      </form>`;
  }

  function paint() {
    const ready = me && (pass || !L.endpoint) && state !== 'pass';
    $('#lme-btn').textContent = me ? `你是 ${me} ›` : '你是誰？';
    $$('#ltabs [data-ltab]').forEach((b) => {
      const on = b.dataset.ltab === tab;
      b.classList.toggle('paper', on); b.setAttribute('aria-selected', on);
    });
    const body = $('#lbody');
    if (!ready) { body.innerHTML = gateHtml(); bindGate(); paintStatus(); return; }
    body.innerHTML = tab === 'list' ? formHtml() + `<div id="llist">${listHtml()}</div>` : settleHtml();
    if (tab === 'list') bindForm(); else bindSettle();
    paintStatus();
  }

  /* 只重畫清單（新增時不要整頁重畫，打到一半的字才不會不見） */
  function paintList() {
    const l = $('#llist');
    if (l) { l.innerHTML = listHtml(); bindList(); }
    else if (tab === 'settle' && $('#lbody .ltotal')) { $('#lbody').innerHTML = settleHtml(); bindSettle(); }
    paintStatus();
  }

  /* ---------- 事件 ---------- */
  function toggleChip(b, single) {
    const box = b.parentNode;
    if (single) box.querySelectorAll('.chip').forEach((c) => { c.classList.remove('on'); c.setAttribute('aria-pressed', false); });
    const on = single ? true : !b.classList.contains('on');
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    if (on) T.slap(b, 0, 0);
  }

  function bindGate() {
    $$('#lme .chip').forEach((b) => b.addEventListener('click', () => toggleChip(b, true)));
    $('#lgate').addEventListener('submit', (e) => {
      e.preventDefault();
      const pick = $('#lme .chip.on');
      if (!pick) { T.toast('先選你是誰', $('#lme')); return; }
      me = pick.dataset.me; store.set('me', me);
      if ($('#lpass')) { pass = $('#lpass').value.trim(); store.set('pass', pass); }
      if (L.endpoint && !pass) { T.toast('還要通關密語', $('#lpass')); return; }
      state = 'idle';
      paint(); pull().then(flush);
    });
  }

  function perPerson() {
    const amt = Number($('#lamt').value.replace(/[^\d]/g, '')) || 0;
    const n = $$('#lsplit .chip.on').length;
    $('#lper').textContent = amt && n ? `每人 ${money(amt / n)}` : '';
  }

  function bindForm() {
    const amt = $('#lamt');
    amt.addEventListener('input', () => {
      const v = amt.value.replace(/[^\d]/g, '').slice(0, 7);
      amt.value = v ? Number(v).toLocaleString('en-US') : '';
      perPerson();
    });
    $$('#lpayer .chip').forEach((b) => b.addEventListener('click', () => toggleChip(b, true)));
    $$('#lsplit .chip').forEach((b) => b.addEventListener('click', () => { toggleChip(b, false); perPerson(); }));
    $('#lsplit [data-all]').addEventListener('click', () => { setChips(M); perPerson(); });
    $('#lcancel').addEventListener('click', cancelEdit);
    $('#lform').addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(amt.value.replace(/[^\d]/g, ''));
      const split = $$('#lsplit .chip.on').map((c) => c.dataset.split);
      const payer = ($('#lpayer .chip.on') || {}).dataset?.payer;
      if (!amount) { T.toast('金額還沒填', amt); return; }
      if (!split.length) { T.toast('至少要有一個人分', $('#lsplit')); return; }
      const item = $('#litem').value.trim();
      if (editing) {
        const old = all().find((x) => x.id === editing);
        const { pending, ...base } = old || {};
        saveEdit({ ...base, id: editing, item, amount, payer, split });
        cancelEdit();
      } else {
        outbox.push({ id: newId(), created: new Date().toISOString(), date: taipeiDate(), item, amount, payer, split, note: '', by: me });
        store.set('outbox', outbox);
        resetForm();
        paintList();
        flush();
      }
      T.slap($('.ladd'), 0, -2);
    });
    bindList();
  }

  function setPayer(p) { $$('#lpayer .chip').forEach((c) => { const on = c.dataset.payer === p; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); }
  function setChips(list) { $$('#lsplit .chip').forEach((c) => { const on = list.includes(c.dataset.split); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); }

  /* 下一筆回到預設：你付、預設的人分 */
  function resetForm() {
    $('#lamt').value = ''; $('#litem').value = '';
    setPayer(me || M[0]); setChips(DEF); perPerson();
  }

  /* 點「修改」：把那一筆放回上面的表單，按鈕變成「儲存修改」 */
  function startEdit(id) {
    const e = all().find((x) => x.id === id);
    if (!e) return;
    editing = id;
    $('#lamt').value = e.amount.toLocaleString('en-US');
    $('#litem').value = e.item;
    setPayer(e.payer); setChips(e.split); perPerson();
    $('#ledit').hidden = false;
    $('#leditname').textContent = e.item || '（沒寫項目）';
    $('#lsubmit').textContent = '儲存修改';
    $('#lsubmit').classList.add('save');
    $('#lscroll').scrollTo({ top: 0, behavior: T.reduced ? 'auto' : 'smooth' });
    paintList();
  }
  function cancelEdit() {
    editing = '';
    if (!$('#lform')) return;
    $('#ledit').hidden = true;
    $('#lsubmit').textContent = '新增';
    $('#lsubmit').classList.remove('save');
    resetForm();
    paintList();
  }

  function bindList() {
    $$('#llist [data-edit]').forEach((b) => b.addEventListener('click', () => startEdit(b.dataset.edit)));
    $$('#llist [data-del]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.armed !== '1') {                 // 按兩次才刪，避免誤觸（不用跳出確認視窗）
        b.dataset.armed = '1'; b.textContent = '再按一次刪除';
        setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = '刪除'; } }, 3000);
        return;
      }
      remove(b.dataset.del);
    }));
  }

  function bindSettle() {
    $('#lcopy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(settleText()); T.toast('已複製，貼到 LINE 就好'); }
      catch (e) { T.toast('這裡不能複製，請截圖'); }
    });
  }

  /* 只綁一次的事件 */
  $$('#ltabs [data-ltab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.ltab; editing = ''; paint(); T.ledgerIn(true); }));
  $('#lme-btn').addEventListener('click', () => { me = ''; paint(); });
  addEventListener('online', () => flush());

  T.fillLedger = () => {
    paint();
    pull().then(flush);
    clearInterval(timer);
    timer = setInterval(() => { if (!document.hidden && !$('#ledger').hidden) pull().then(paintList); }, 30000);
  };

  T.ledgerIn = (bodyOnly) => {
    T.fadeIn(bodyOnly ? [$('#lbody')] : $$('#ledger [data-xin]'));
  };
})(window.TFN);
