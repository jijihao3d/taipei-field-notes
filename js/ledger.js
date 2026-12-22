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
  let flushing = false, inflightIds = null, pendingOps = false;
  async function flush() {
    if (flushing) { pendingOps = true; return; }
    if ((!outbox.length && !ops.length) || !L.endpoint || !pass) return;
    flushing = true; pendingOps = false;
    try {
      if (outbox.length) {
        const batch = outbox.slice();
        inflightIds = new Set(batch.map((o) => o.id));
        const j = await post({ action: 'add', entries: batch });
        inflightIds = null;
        if (!j.ok) throw j;
      }
      while (ops.length) {
        const j = await post(ops[0]);
        if (!j.ok) throw j;
        ops.shift(); store.set('ops', ops);
      }
      flushing = false;
      await pull();
      if (pendingOps || ops.length || outbox.length) { pendingOps = false; await flush(); }
    } catch (e) {
      inflightIds = null;
      flushing = false;
      state = e && e.error === 'pass' ? 'pass' : e && e.error ? 'error' : offlineState();
      if (state === 'pass') paint(); else paintStatus();
    }
  }

  /* 修改、刪除：還沒上傳的新帳直接改手機裡的；若正在上傳途中則補排進 ops，避免舊版覆蓋 */
  function saveEdit(entry) {
    const k = outbox.findIndex((o) => o.id === entry.id);
    if (k >= 0) { outbox[k] = entry; store.set('outbox', outbox); }
    if (k < 0 || (inflightIds && inflightIds.has(entry.id))) {
      ops = ops.filter((o) => !(o.action === 'update' && o.entry.id === entry.id));
      ops.push({ action: 'update', entry }); store.set('ops', ops);
    }
    paintList(); flush();
  }
  function remove(id) {
    const inBox = outbox.some((o) => o.id === id);
    if (inBox) { outbox = outbox.filter((o) => o.id !== id); store.set('outbox', outbox); }
    if (!inBox || (inflightIds && inflightIds.has(id))) {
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
    idle: '', sync: '', ok: '', offline: '離線',
    error: '連線失敗', pass: '密語錯誤', nourl: '僅存本機',
    blocked: '',
  };
  function paintStatus() {
    const s = !L.endpoint ? 'nourl' : state;
    const el = $('#lstatus');
    if (!el) return;
    const n = outbox.length + ops.length;
    el.textContent = STATUS[s] + (n ? `${STATUS[s] ? '・' : ''}${n} 筆待上傳` : '');
    el.className = 'mono lstatus s-' + s;
    if (s === 'blocked' && L.site) {
      const a = document.createElement('a');
      a.href = L.site + '#ledger'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '正式網址 ↗';
      el.appendChild(a);
    }
  }

  function formHtml() {
    return `
      <form class="lform" id="lform" autocomplete="off">
        <div class="paper ledit" id="ledit" hidden><b id="leditname"></b><span><button type="button" id="ldelete">刪除</button><button type="button" id="lcancel">取消</button></span></div>
        <label class="lamount" for="lamt">
          <span class="lfield"><span class="mono">NT$</span>
            <input class="soft" id="lamt" type="text" inputmode="numeric" placeholder="0" aria-label="金額"></span></label>
        <div class="smoke lbox">
          <label class="litem"><span class="lk2 serif">項目</span><input id="litem" type="text" maxlength="60"></label>
          <div class="lline"><span class="serif">付</span><span class="chips" id="lpayer">${chips('payer', [me || M[0]], false)}</span></div>
          <div class="lline"><span class="serif">分</span><span class="chips" id="lsplit">${chips('split', DEF, true)}</span></div>
        </div>
        <p class="mono lper" id="lper"></p>
        <button type="submit" class="paper bob ladd" id="lsubmit">新增</button>
      </form>`;
  }

  function listHtml() {
    const list = all().sort((a, b) => (b.created || b.id).localeCompare(a.created || a.id));
    if (!list.length) return '<p class="lempty">還沒有帳</p>';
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
        <button type="button" class="lrow${e.pending ? ' pending' : ''}${e.id === editing ? ' editing' : ''}" data-edit="${esc(e.id)}" aria-label="修改 ${esc(e.item || '這一筆')}">
          <span class="lr1"><span class="serif">${esc(e.item || '未命名')}</span><span class="mono">${money(e.amount)}</span></span>
          <span class="lr2">${esc(face(e.payer))}付／${e.split.length === M.length ? '大家' : e.split.map(face).map(esc).join('')}${e.pending ? '・<b>待上傳</b>' : ''}</span>
        </button>`).join('')}</div>`).join('');
  }

  /* 結算頁：只能看，不能改（要改帳回「帳目」） */
  function settleHtml() {
    const list = all();
    const s = T.settle(list);
    const pend = list.filter((e) => e.pending).length;
    return `
      <div class="ltotal"><span class="mono">總計</span><span class="soft">${money(s.total)}</span></div>
      ${pend ? `<p class="mono lwarn">${pend} 筆待上傳</p>` : ''}
      ${s.moves.length ? s.moves.map((x) => `
        <div class="paper lmove"><span class="serif">${esc(x.from)}</span><span class="arrow">→</span><span class="serif">${esc(x.to)}</span><span class="soft">${money(x.v)}</span></div>`).join('')
        : '<p class="lempty">已結清</p>'}
      <button type="button" class="smoke mono lcopy" id="lcopy">複製</button>
      <div class="smoke lrows lsum">
        <div class="lhead mono"><span></span><span>付</span><span>分</span><span>差</span></div>
        ${M.map((m) => {
          const r = Math.round(s.paid[m] - s.owe[m]);
          return `<div class="lper4"><span class="serif">${esc(m)}</span><span class="mono">${money(s.paid[m])}</span>
            <span class="mono">${money(s.owe[m])}</span><span class="mono ${r >= 0 ? 'pos' : 'neg'}">${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r).toLocaleString('en-US')}</span></div>`;
        }).join('')}
      </div>`;
  }

  /* 複製成文字（貼到 LINE 群組用） */
  function settleText() {
    const s = T.settle(all());
    return [`台北藍星結算`, `總計 ${money(s.total)}`, '',
      ...(s.moves.length ? s.moves.map((x) => `${x.from} → ${x.to}　${money(x.v)}`) : ['已結清']), '',
      ...M.map((m) => `${m}：付 ${money(s.paid[m])}／分 ${money(s.owe[m])}`)].join('\n');
  }

  function gateHtml() {
    // 第一次：選你是誰＋通關密語
    return `
      <form class="smoke lgate" id="lgate">
        <h2 class="serif">你是誰？</h2>
        <div class="chips" id="lme">${chips('me', me ? [me] : [], false)}</div>
        ${L.endpoint ? `<label class="lpass"><span>通關密語</span><input id="lpass" type="text" value="${esc(pass)}" placeholder="${esc(L.passHint)}" autocomplete="off" autocapitalize="off"></label>` : ''}
        <button type="submit" class="paper ladd">確定</button>
      </form>`;
  }

  function paint() {
    const ready = me && (pass || !L.endpoint) && state !== 'pass';
    $('#lme-btn').textContent = me ? me : '你是誰？';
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
      if (!pick) { T.toast('選身分', $('#lme')); return; }
      me = pick.dataset.me; store.set('me', me);
      if ($('#lpass')) { pass = $('#lpass').value.trim(); store.set('pass', pass); }
      if (L.endpoint && !pass) { T.toast('填密語', $('#lpass')); return; }
      state = 'idle';
      paint(); pull().then(flush);
    });
  }

  let delTimer = 0, submitting = false;
  function parseAmt(raw) {
    const s = String(raw || '').replace(/,/g, '').trim();
    if (!s || s.startsWith('-')) return 0;
    if (s.includes('.')) {
      const n = Math.round(parseFloat(s));
      return Number.isFinite(n) && n > 0 ? Math.min(n, 9999999) : 0;
    }
    const digits = s.replace(/[^\d]/g, '').slice(0, 7);
    return digits ? Number(digits) : 0;
  }
  function resetDeleteBtn() {
    clearTimeout(delTimer);
    const b = $('#ldelete');
    if (b) { b.dataset.armed = ''; b.textContent = '刪除'; }
  }

  function perPerson() {
    const amt = parseAmt($('#lamt').value);
    const n = $$('#lsplit .chip.on').length;
    $('#lper').textContent = amt && n ? `每人 ${money(amt / n)}` : '';
  }

  function bindForm() {
    const amt = $('#lamt');
    amt.addEventListener('input', () => {
      const raw = amt.value.replace(/,/g, '').trim();
      if (raw.includes('.') && /^\d+\.\d{1,2}$/.test(raw)) {
        perPerson();
        return;
      }
      const n = parseAmt(raw);
      amt.value = n ? n.toLocaleString('en-US') : '';
      perPerson();
    });
    $$('#lpayer .chip').forEach((b) => b.addEventListener('click', () => toggleChip(b, true)));
    $$('#lsplit .chip').forEach((b) => b.addEventListener('click', () => { toggleChip(b, false); perPerson(); }));
    $('#lsplit [data-all]').addEventListener('click', () => { setChips(M); perPerson(); });
    $('#lcancel').addEventListener('click', cancelEdit);
    $('#ldelete').addEventListener('click', (ev) => {
      const b = ev.currentTarget;
      if (b.dataset.armed !== '1') {                 // 按兩次才刪，避免誤觸（不用跳出確認視窗）
        clearTimeout(delTimer);
        b.dataset.armed = '1'; b.textContent = '確定？';
        delTimer = setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = '刪除'; } }, 3000);
        return;
      }
      resetDeleteBtn();
      remove(editing);
    });
    $('#lform').addEventListener('submit', (e) => {
      e.preventDefault();
      if (submitting) return;
      const amount = parseAmt(amt.value);
      const split = $$('#lsplit .chip.on').map((c) => c.dataset.split);
      const payer = ($('#lpayer .chip.on') || {}).dataset?.payer;
      if (!amount) { T.toast('填金額', amt); return; }
      if (!split.length) { T.toast('選分攤人', $('#lsplit')); return; }
      submitting = true;
      setTimeout(() => { submitting = false; }, 400);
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
    resetDeleteBtn();
    editing = id;
    $('#lamt').value = Math.round(e.amount).toLocaleString('en-US');
    $('#litem').value = e.item;
    setPayer(e.payer); setChips(e.split); perPerson();
    $('#ledit').hidden = false;
    $('#leditname').textContent = e.item || '修改';
    $('#lsubmit').textContent = '儲存';
    $('#lsubmit').classList.add('save');
    $('#lscroll').scrollTo({ top: 0, behavior: T.reduced ? 'auto' : 'smooth' });
    paintList();
  }
  function cancelEdit() {
    resetDeleteBtn();
    editing = '';
    if (!$('#lform')) return;
    $('#ledit').hidden = true;
    $('#lsubmit').textContent = '新增';
    $('#lsubmit').classList.remove('save');
    resetForm();
    paintList();
  }

  /* 點一筆帳＝修改它（刪除在修改狀態的貼紙上） */
  function bindList() {
    $$('#llist [data-edit]').forEach((b) => b.addEventListener('click', () => startEdit(b.dataset.edit)));
  }

  function bindSettle() {
    $('#lcopy').addEventListener('click', async () => {
      const txt = settleText();
      try {
        await navigator.clipboard.writeText(txt);
        T.toast('已複製');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-9999px;left:0;font-size:16px;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
        ta.remove();
        T.toast(ok ? '已複製' : '請截圖');
      }
    });
  }

  /* 只綁一次的事件 */
  $$('#ltabs [data-ltab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.ltab; resetDeleteBtn(); editing = ''; paint(); T.ledgerIn(true); }));
  $('#lme-btn').addEventListener('click', () => { me = ''; paint(); });
  addEventListener('online', () => flush());

  T.fillLedger = () => {
    paint();
    pull().then(flush);
    clearInterval(timer);
    timer = setInterval(() => {
      if (document.hidden || $('#ledger').hidden) return;
      if (outbox.length || ops.length) flush();
      else pull();
    }, 30000);
  };

  T.ledgerIn = (bodyOnly) => {
    T.fadeIn(bodyOnly ? [$('#lbody')] : $$('#ledger [data-xin]'));
  };
})(window.TFN);
