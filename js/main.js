/* ============================================================
 * main.js ── 啟動、螢幕縮放、換頁、事件
 *
 * 網址對應：
 *   (沒有 #)   首頁
 *   #day1–4    第 1–4 層章節
 *   #dream1–3  夢中夢（從第 1–3 層的神秘行星進去；數字＝從哪一層進來）
 *   #explore-2       探索分頁，第 2 天的候選
 *   #explore-2-d2-a  同上，並捲到 d2-a 這一組（id 見 js/itinerary.js）
 *   #ledger          記帳
 * 換頁一律改網址的 #，瀏覽器的「上一頁」也能用。
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;
  const stage = $('#stage'), home = $('#home'), chap = $('#chap'), explore = $('#explore');


  /* ---------- 1. 首頁四天列表 ---------- */
  /* 旅途中今天那一列：「下一站 12:00 Amore 比薩」或「該走 13:30 植物園」 */
  const nextText = () => {
    const w = T.whereNow();
    if (!w || w.next < 0) return '';
    const it = w.stops[w.next];
    return `${w.overdue ? '該走' : '下一站'} ${it.t} ${it.short || it.name}`;
  };

  function buildDayList() {
    $('#dayList').innerHTML = T.days.map((d, k) => {
      const open = T.itinerary[k + 1];
      const nt = k + 1 === T.layerToday() ? nextText() : '';
      const teaser = open ? T.esc(nt || open.tags[0].w) : T.fakeText(T.random(2025 + k), 9 + (k * 3) % 5);   // 還沒公開的層才有模糊假字
      // 旅途中：過完的層蓋「醒來」、今天那一列亮起；結束後四層都醒來
      const ph = T.phase(), today = ph === 'during' ? T.layerToday() : ph === 'after' ? 99 : 0;
      const cls = k + 1 < today ? ' woke' : k + 1 === today ? ' today' : '';
      return `
        <button type="button" class="drow${cls}" data-go="${k + 1}">
          <span class="mono dd">${d.date}</span>
          <span class="dn">
            <span class="serif lname">${d.name}</span>
            ${open ? `<span class="fk" data-tags>${teaser}</span>` : `<span class="blur fk" aria-hidden="true">${teaser}</span><span class="sr">還沒公開</span>`}
          </span>
          <span class="arr" aria-hidden="true">→</span>
        </button>`;
    }).join('');
    $$('#dayList [data-tags]').forEach((el) => { el._final = el.textContent; });
  }


  /* ---------- 2. 縮放：手機以寬度為準，桌機以高度為準（整張海報剛好塞滿螢幕高度） ---------- */
  function fitStage() {
    const vv = window.visualViewport;
    const w = document.documentElement.clientWidth || innerWidth, h = vv ? vv.height : innerHeight;   // clientWidth：不被超出的內容撐寬；visualViewport：iOS 彈鍵盤時縮小
    const scale = w <= 640 ? w / 390 : h / 844;
    const height = Math.round(h / scale);           // 舞台高度跟著螢幕比例走
    stage.style.height = height + 'px';
    stage.style.left = (w - 390 * scale) / 2 + 'px';
    stage.style.top = vv && vv.offsetTop ? vv.offsetTop + 'px' : '';
    stage.style.transform = `scale(${scale})`;
    stage.classList.toggle('kbd', !!(vv && innerHeight - vv.height > 120));
    stage.style.setProperty('--cfs', (height < 760 ? 136 : 176) + 'px');   // 矮螢幕把章節數字縮小
    fitNumber();
  }

  /* 大數字：在剩下的空間裡盡量大，但不超過 300px、不超出寬度，
   * 而且上面的「出發倒數」貼紙不能壓到左上的任務時鐘。 */
  const topIn = (el) => { let y = 0; for (let e = el; e && e !== home; e = e.offsetParent) y += e.offsetTop; return y; };   // 不受動畫 transform 影響的位置
  function fitNumber(tight = false) {
    if (home.hidden) return;                         // 首頁沒顯示時量不到尺寸，等回到首頁再量
    const num = $('#num'), hero = $('.hero'), wrap = $('.numwrap');
    wrap.classList.toggle('tight', tight);           // tight：螢幕太矮時，貼紙改貼到數字右上，不佔上方空間
    const pad = parseFloat(getComputedStyle(hero).paddingBottom);
    // 其他東西：標題、剪紙條、數字上面的「出發倒數」貼紙
    const others = $('.ttl').offsetHeight + 4 + pad + 8 + (tight ? 0 : 34);
    let fs = Math.min(300, (hero.clientHeight - others) / 0.8);
    num.style.setProperty('--fs', fs + 'px');
    // 數字右邊要留給貼紙：「天」／層名貼紙；tight 時「出發倒數」也貼在右邊
    const right = Math.max(48, $('#unit').offsetWidth - 8, tight ? $('#tag').offsetWidth + 6 : 0);
    const maxWidth = 390 - 40 - right;
    if (num.offsetWidth > maxWidth) fs *= maxWidth / num.offsetWidth;
    fs = Math.max(tight ? 84 : 110, Math.floor(fs));
    num.style.setProperty('--fs', fs + 'px');

    // 實際量一次：貼紙頂端要在時鐘底下至少 8px；不夠就再縮（字型、手機瀏覽器列高度不同時會發生）
    const clock = $('#clock'), tag = $('#tag');
    const min = tight ? 84 : 110;                    // tight 排法時數字可以再小一點，換來不蓋到時鐘
    for (let k = 0; k < 5; k++) {
      const overlap = (topIn(clock) + clock.offsetHeight + 8) - Math.min(topIn(tag), topIn(num));
      if (overlap <= 0) return;
      if (fs <= min) break;
      fs = Math.max(min, Math.floor(fs - overlap / 0.8 - 2));
      num.style.setProperty('--fs', fs + 'px');
    }
    if (!tight) fitNumber(true);                     // 縮到最小還是會壓到 → 換成 tight 排法
  }

  /* ---------- 3. 倒數 ---------- */
  let days = T.daysLeft();

  function paintCountdown() {
    const s = T.display(days);
    $('#tag').textContent = s.tag;
    $('#num').textContent = s.num;
    $('#unit').textContent = s.unit;
    fitNumber();
  }

  /* 摘要解碼：字先亂跳，再從左到右一個個定下來（約 0.6 秒）。「・」不動 */
  const turn = [];                                   // 每一層輪到第幾組
  function decode(el, final) {
    if (!el || el._final === final) return;
    if (T.reduced) { el._final = final; el.textContent = final; return; }
    el._final = final;
    const pool = final.replace(/[・ ]/g, '');
    let n = 0;
    clearInterval(el._t);
    el._t = setInterval(() => {
      const fixed = Math.floor(n / 2);
      el.textContent = [...final].map((c, k) => (k < fixed || c === '・' || c === ' ' ? c : pool[Math.floor(Math.random() * pool.length)])).join('');
      if (++n > final.length * 2) { clearInterval(el._t); el.textContent = final; }
    }, 45);
  }

  /* 每秒更新左上任務時鐘；過了台北午夜就讓大數字翻頁 */
  let slot = -1, markKey = null;
  function tick() {
    // 左上時鐘：出發前倒數到 12/25；旅途中倒數到「下一站」（逾時則顯示 T+ 與「該出發了」）；結束後不顯示
    const ph = T.phase(), next = T.nextClock();
    const showClock = ph === 'before' || !!next;
    $('#clock').style.visibility = showClock ? '' : 'hidden';
    const ct = $('#clockTime');
    ct.classList.toggle('overdue', !!(next && next.overdue));
    ct.textContent = ph === 'before' ? T.missionClock()
      : next ? (next.overdue ? 'T+' : 'T–') + T.formatHMS(Math.abs(next.left)) : '';
    $('#clockName').textContent = next ? (next.overdue ? `該走・${next.name}` : next.name) : '';

    // 右上座標：首頁每幾秒換一層，對應的那一列日期亮起
    if (current === 0 && !document.hidden) {
      const s = T.reduced ? 0 : T.coordSlot();
      if (s !== slot) {
        slot = s;
        // 已公開的層：每輪到一次換下一組行程，座標和那一列的字一起解碼
        const open = T.itinerary[s + 1];
        const tag = open ? open.tags[(turn[s] = ((turn[s] ?? -1) + 1) % open.tags.length)] : null;
        T.showCoord($('#coord'), T.coordLabel(s), tag ? { at: tag.at } : {});
        $$('.drow').forEach((r, k) => r.classList.toggle('ping', k === s));
        const nt = s + 1 === T.layerToday() ? nextText() : '';   // 今天那一列固定顯示下一站
        if (tag) decode($$('.drow')[s].querySelector('[data-tags]'), nt || tag.w);
      }
      // 下一站換了（時間到了或打勾／跳過）就更新今天那一列
      const ti = T.layerToday(), row = T.phase() === 'during' && $$('.drow')[ti - 1];
      const el = row && row.querySelector('[data-tags]');
      const nt = nextText() || (T.itinerary[ti]?.tags[0]?.w || '');
      if (el && nt && el._final !== nt) decode(el, nt);
    }

    // 正在看今天那一層：狀態變了就重畫「現在／下一站／該出發了」
    if (current >= 1 && current <= 4 && current === T.layerToday()) {
      const w = T.whereNow(current), key = w ? `${w.cur},${w.next},${w.overdue ? 1 : 0}` : '';
      if (key !== markKey) markKey = T.markNow(current);
    } else markKey = null;

    const d = T.daysLeft();
    if (d === days) return;
    const phaseChanged = T.phase(d) !== T.phase(days);
    days = d;
    buildDayList(); slot = -1;                      // 換日：「醒來」章、今天那一列跟著更新
    if (current >= 1 && current <= 4) markKey = T.markNow(current);
    const num = $('#num');
    num.animate([{ transform: 'none' }, { transform: 'translateY(-30px) rotate(-6deg)', opacity: 0 }],
      { duration: T.ms(260), easing: 'ease-in' }).onfinish = () => {
      paintCountdown();
      if (phaseChanged) T.slap($('#tag'), 0, -4);   // 12/25 00:00、12/29 00:00：貼紙換字時拍一下
      num.animate([{ transform: 'translateY(40px) rotate(4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: T.ms(420), easing: T.EASE_BOUNCE });
    };
  }


  /* ---------- 4. 換頁 ---------- */
  // current：0 首頁、1–4 章節、11–14 夢中夢（10 + 從哪一層進來）、21–24 探索（20 + 第幾天）、30 記帳
  let current = 0, busy = false, pending = false, group = '', backTo = null;
  const dream = $('#dreamv');
  const isDream = (p) => p > 10 && p < 20;
  const isExplore = (p) => p > 20 && p < 30;
  const isLedger = (p) => p === 30;
  const isPanel = (p) => p > 20;                    // 分頁型的頁面（探索、記帳）：不動背景，直接換
  const panelOf = (p) => (isLedger(p) ? ledger : explore);

  const exploreDays = () => Object.keys(T.itinerary).map(Number).filter((d) => T.itinerary[d]?.explore?.length);
  const defaultExploreDay = () => {
    const eds = exploreDays();
    if (T.phase() === 'during' && eds.includes(T.layerToday())) return T.layerToday();
    return eds[0] || 1;
  };
  const pageFromHash = () => {
    if (location.hash === '#ledger') return 30;
    let m = location.hash.match(/^#explore(?:-([1-4]))?(?:-(d\d-[a-z]+))?$/);
    if (m) {
      const want = +m[1];
      return 20 + (exploreDays().includes(want) ? want : defaultExploreDay());
    }
    m = location.hash.match(/^#day([1-4])$/);
    if (m) return +m[1];
    m = location.hash.match(/^#dream([1-4])$/);
    if (m && T.night.nights.includes(+m[1])) return 10 + +m[1];
    return 0;
  };
  const groupFromHash = () => (location.hash.match(/-(d\d-[a-z]+)$/) || [])[1] || '';
  function goTo(i) {
    location.hash = !i ? '' : isLedger(i) ? '#ledger' : isExplore(i) ? `#explore-${i - 20}` : isDream(i) ? `#dream${i - 10}` : `#day${i}`;
  }

  /* 底部分頁：目前在哪一頁就亮哪一顆 */
  function markTab(p) {
    [['#tabHome', !isPanel(p)], ['#tabExplore', isExplore(p)], ['#tabLedger', isLedger(p)]].forEach(([id, on]) => {
      if (on) $(id).setAttribute('aria-current', 'page');
      else $(id).removeAttribute('aria-current');
      $(id).classList.toggle('paper', on);
    });
  }

  /* 離開目前的頁面（給探索分頁用） */
  async function leave(from) {
    if (isDream(from)) {
      await T.fadeOut($$('#dreamv [data-din]'));
      dream.hidden = true;
      T.moveBackground(0, 1);
      await T.risePlanets(false);
      await new Promise((r) => setTimeout(r, 60));
      await T.climbWorld(false);
    } else if (isPanel(from)) {
      const panel = panelOf(from);
      await T.fadeOut([...panel.querySelectorAll('[data-xin]')]);
      panel.hidden = true;
    } else {
      await T.fadeOut(from ? $$('#chap [data-cin]') : $$('#home [data-in]'));
      home.hidden = true; chap.hidden = true;
    }
  }

  async function route() {
    const next = pageFromHash(), nextGroup = groupFromHash();
    if (next === current && (!isExplore(next) || nextGroup === group)) return;   // 探索換到另一組時還要捲過去
    if (busy) { pending = true; return; }          // 動畫中又點了，等這次播完再處理
    busy = true;
    const from = current;
    current = next; group = nextGroup;
    markTab(next);
    stage.classList.toggle('on-ledger', isLedger(next));

    // 從章節頁跳去探索：記住是哪一天、哪一組，探索頁左上給一顆「回到那一天」
    if (isExplore(next) && from >= 1 && from <= 4) backTo = { day: from, group: nextGroup };
    else if (!isExplore(next)) backTo = backTo && next === backTo.day ? backTo : null;
    else if (!isExplore(from)) backTo = null;
    const xb = $('#xback');
    xb.hidden = !(isExplore(next) && backTo);
    if (backTo) xb.textContent = `← ${T.days[backTo.day - 1].name}`;

    if (isPanel(next)) {                            // 任何頁 → 探索／記帳：背景回到地面、內容浮上來
      if (!(isExplore(from) && isExplore(next))) {
        if (!isPanel(from)) T.moveBackground(0, 900);
        await leave(from);
      }
      if (isLedger(next)) { T.fillLedger(); ledger.hidden = false; T.ledgerIn(); }
      else { T.fillExplore(next - 20, nextGroup); explore.hidden = false; T.exploreIn(); }
    } else if (isPanel(from)) {                     // 探索／記帳 → 首頁或章節
      await leave(from);
      if (next === 0) { home.hidden = false; fitNumber(); T.fadeIn([...$$('#home [data-in]'), ...$$('#home .drow')], 0, 100); slot = -1; }
      else {
        T.moveBackground(next, 1100);
        T.fillChapter(next);
        await T.diveStrip(next);
        chap.hidden = false;
        T.chapterIn(0);
        if (backTo && backTo.day === next) { T.focusStop(backTo.group); backTo = null; }   // 回到剛才跳走的那一站
      }
    } else if (isDream(next)) {                            // 章節 → 夢中夢：內容淡出、馬路往上長、鏡頭沿路升上去、星球從下方升起
      const out = from === 0 ? $$('#home [data-in]') : [...$$('#chap [data-cin]'), $('#mplanet')];
      T.fillDream(next - 10);
      const fading = T.fadeOut(out).then(() => { home.hidden = true; chap.hidden = true; });
      await Promise.all([fading, T.climbWorld(true)]);
      dream.hidden = false;
      T.dreamIn();
      T.risePlanets(true);
    } else if (isDream(from)) {                     // 夢中夢 → 醒來回到某一層（或首頁）
      await T.fadeOut($$('#dreamv [data-din]'));
      dream.hidden = true;
      T.moveBackground(next, 1);
      await T.risePlanets(false);                  // 星球沉下去
      await new Promise((r) => setTimeout(r, 60));  // 等背景鏡頭到位，路的起點才量得準
      await T.climbWorld(false);                   // 沿原路往下，翻完內容才浮出
      if (next === 0) { home.hidden = false; fitNumber(); T.fadeIn([...$$('#home [data-in]'), ...$$('#home .drow')], 0, 150); slot = -1; }
      else { T.fillChapter(next); chap.hidden = false; T.chapterIn(0); }
    } else if (from === 0) {                        // 首頁 → 章節：背景推近、剪紙條、內容進場
      T.moveBackground(next, 1300);
      await T.fadeOut($$('#home [data-in]'));
      home.hidden = true;
      T.fillChapter(next);
      await T.diveStrip(next);
      chap.hidden = false;
      T.chapterIn(0);
    } else if (next === 0) {                        // 章節 → 首頁
      T.moveBackground(0, 1100);
      await T.fadeOut($$('#chap [data-cin]'));
      chap.hidden = true;
      home.hidden = false; fitNumber();
      T.fadeIn([...$$('#home [data-in]'), ...$$('#home .drow')], 0, 150);
      slot = -1;                                     // 回首頁時座標重新解碼一次
    } else {                                        // 章節 → 章節：左右滑
      const dir = next > from ? 1 : -1;
      T.moveBackground(next, 900);
      await T.fadeOut($$('#chap [data-cin]'), dir);
      T.fillChapter(next);
      T.chapterIn(dir);
    }

    const d = T.days[(isDream(next) ? next - 10 : next) - 1];
    document.title = isLedger(next) ? '記帳 — 聖誕假期 台北 藍星'
      : isExplore(next) ? '探索 — 聖誕假期 台北 藍星'
      : isDream(next) ? '夢中夢 — 聖誕假期 台北 藍星'
      : next ? `${d.layer}・${d.name} — 聖誕假期 台北 藍星` : '聖誕假期 台北 藍星 — 出發倒數';

    setTimeout(() => {
      busy = false;
      if (pending) { pending = false; route(); }
    }, T.ms(380));
  }


  /* ---------- 5. 事件 ---------- */
  function bindEvents() {
    addEventListener('resize', fitStage);
    if (window.visualViewport) visualViewport.addEventListener('resize', fitStage);     // 手機網址列收合
    if (document.fonts) document.fonts.addEventListener('loadingdone', () => fitNumber());      // 字型晚到時重新量
    addEventListener('hashchange', route);
    stage.addEventListener('scroll', () => { stage.scrollTop = 0; stage.scrollLeft = 0; });   // 防止畫面被推歪

    $('#dayList').addEventListener('click', (e) => {
      const b = e.target.closest('.drow');
      if (b) goTo(+b.dataset.go);
    });
    $('#back').addEventListener('click', () => goTo(0));
    // 「今天」：旅途中直接進今天那一層並捲到現在這一站；其他時候回首頁
    $('#tabHome').addEventListener('click', () => {
      const t = T.phase() === 'during' && T.itinerary[T.layerToday()] ? T.layerToday() : 0;
      if (t && current === t) { $('#cscroll').scrollTo({ top: 0 }); T.scrollToNow(true); return; }
      goTo(t);
    });
    $('#tabLedger').addEventListener('click', () => goTo(30));
    $('#xback').addEventListener('click', () => backTo && goTo(backTo.day));
    $('#tabExplore').addEventListener('click', () => {
      const eds = exploreDays();
      const d = current >= 1 && current <= 4 && eds.includes(current) ? current
              : isDream(current) && eds.includes(current - 10) ? current - 10 : 0;
      goTo(20 + (d || defaultExploreDay()));
    });
    $('#prev').addEventListener('click', () => goTo(current > 1 ? current - 1 : 0));
    $('#next').addEventListener('click', () => goTo(current < T.days.length ? current + 1 : 0));
    $$('[data-lock]').forEach((b) => b.addEventListener('click', () => T.toast(T.lockedText(), b)));
    $('#mplanet').addEventListener('click', () => {
      if (busy) return;
      const layer = +$('#mplanet').dataset.layer || current;
      if (layer >= 1 && layer <= 4) goTo(10 + layer);
    });
    $('#wake').addEventListener('click', () => {
      if (busy || !isDream(current)) return;
      goTo(current - 10);
    });

    // 鍵盤：Esc 回首頁，左右鍵換層
    addEventListener('keydown', (e) => {
      if (!current || isPanel(current)) return;
      if (isDream(current)) { if (e.key === 'Escape') goTo(current - 10); return; }
      if (e.key === 'Escape') goTo(0);
      if (e.key === 'ArrowRight') goTo(current < T.days.length ? current + 1 : 0);
      if (e.key === 'ArrowLeft') goTo(current - 1);
    });

    // 手機左右滑換層（避開 iOS 左邊緣返回手勢與斜向捲動）
    let sx = -1, sy = 0;
    chap.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || busy) { sx = -1; return; }
      const x = e.touches[0].clientX;
      sx = x < 28 ? -1 : x;
      sy = e.touches[0].clientY;
    }, { passive: true });
    chap.addEventListener('touchend', (e) => {
      if (sx < 0 || chap.hidden || current < 1 || current > 4 || busy) { sx = -1; return; }
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = -1;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      if (dx < 0 && current < T.days.length) goTo(current + 1);
      if (dx > 0) goTo(current - 1);
    }, { passive: true });
  }


  /* ---------- 6. 啟動 ---------- */
  // 開場一天只播一次（記在這支手機的瀏覽器裡）
  function seenToday() {
    const today = new Date(T.now() + 8 * 3600000).toISOString().slice(0, 10);
    try {
      if (localStorage.getItem('tfn-intro') === today) return true;
      localStorage.setItem('tfn-intro', today);
    } catch (e) { /* 存不了就照播 */ }
    return false;
  }

  function start() {
    fitStage();
    stage.classList.add('ready');
    const page = pageFromHash();

    markTab(page);
    stage.classList.toggle('on-ledger', isLedger(page));
    if (isPanel(page)) {                            // 直接開 #explore-2、#ledger：跳過開場
      $('#intro').remove();
      current = page; group = groupFromHash();
      home.hidden = true;
      if (isLedger(page)) { T.fillLedger(); ledger.hidden = false; T.ledgerIn(); }
      else { T.fillExplore(page - 20, group); explore.hidden = false; T.exploreIn(); }
    } else if (isDream(page)) {                     // 直接開 #dream2：跳過開場
      $('#intro').remove();
      current = page;
      home.hidden = true;
      T.fillDream(page - 10);
      T.climbWorld(true, 1);
      dream.hidden = false;
      T.dreamIn();
    } else if (page) {                              // 直接開 #day3 之類的連結：跳過開場
      $('#intro').remove();
      current = page;
      home.hidden = true;
      chap.hidden = false;
      T.fillChapter(page);
      T.moveBackground(page, 1);
      T.chapterIn(0);
    } else if (T.reduced || seenToday()) {          // 同一天第二次打開：不再播開場
      $('#intro').remove();
    } else {
      T.playIntro(T.display(days), paintCountdown);
    }
    [1200, 3600, 6000].forEach((t) => setTimeout(() => fitNumber(), t));   // 開場與字型都到齊後再保險量幾次
  }

  T.refreshLive = () => {
    markKey = null;
    tick();
    const ti = T.layerToday(), row = T.phase() === 'during' && $$('.drow')[ti - 1];
    const el = row && row.querySelector('[data-tags]');
    const nt = nextText() || (T.itinerary[ti]?.tags[0]?.w || '');
    if (el && nt) { el._final = nt; el.textContent = nt; }
  };

  T.drawScene($('#bg'));
  T.drawDream($('#dreambg'));
  $('#dreambg').hidden = true;
  buildDayList();
  bindEvents();
  paintCountdown();
  tick();
  setInterval(tick, 1000);

  // 等字體載完再量尺寸（最多等 1.5 秒）
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(start);
})(window.TFN);
