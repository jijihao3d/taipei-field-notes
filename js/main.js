/* ============================================================
 * main.js ── 啟動、螢幕縮放、換頁、事件
 *
 * 網址對應：
 *   (沒有 #)   首頁
 *   #day1–4    第 1–4 層章節
 *   #dream1–3  夢中夢（從第 1–3 層的神秘行星進去；數字＝從哪一層進來）
 * 換頁一律改網址的 #，瀏覽器的「上一頁」也能用。
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;
  const stage = $('#stage'), home = $('#home'), chap = $('#chap');


  /* ---------- 1. 首頁四天列表 ---------- */
  function buildDayList() {
    $('#dayList').innerHTML = T.days.map((d, k) => {
      const teaser = T.fakeText(T.random(2025 + k), 9 + (k * 3) % 5);
      return `
        <button type="button" class="drow" data-go="${k + 1}">
          <span class="mono dd">D${d.n}<br>${d.date}</span>
          <span class="dn">
            <span class="serif lname">${d.layer}・${d.name}</span>
            <span class="blur fk" aria-hidden="true">${teaser}</span>
            <span class="sr">行程內容 12/25 解鎖</span>
          </span>
          <span class="arr" aria-hidden="true">→</span>
        </button>`;
    }).join('');
  }


  /* ---------- 2. 縮放：手機以寬度為準，桌機以高度為準（整張海報剛好塞滿螢幕高度） ---------- */
  function fitStage() {
    const w = innerWidth, h = innerHeight;
    const scale = w <= 640 ? w / 390 : h / 844;
    const height = Math.round(h / scale);           // 舞台高度跟著螢幕比例走
    stage.style.height = height + 'px';
    stage.style.left = (w - 390 * scale) / 2 + 'px';
    stage.style.transform = `scale(${scale})`;
    stage.style.setProperty('--cfs', (height < 760 ? 136 : 176) + 'px');   // 矮螢幕把章節數字縮小
    fitNumber();
  }

  /* 大數字：在剩下的空間裡盡量大，但不超過 300px、不超出寬度 */
  function fitNumber() {
    const num = $('#num'), hero = $('.hero');
    const pad = parseFloat(getComputedStyle(hero).paddingBottom);
    // 其他東西：標題、剪紙條、數字上面的「出發倒數」貼紙
    const others = $('.ttl').offsetHeight + $('.strip').offsetHeight + 4 + 10 + pad + 8 + 34;
    let fs = Math.min(300, (hero.clientHeight - others) / 0.8);
    num.style.setProperty('--fs', fs + 'px');
    const maxWidth = 390 - 40 - 56;                 // 右邊留給「天」貼紙
    if (num.offsetWidth > maxWidth) fs *= maxWidth / num.offsetWidth;
    num.style.setProperty('--fs', Math.max(110, Math.floor(fs)) + 'px');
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

  /* 每秒更新左上任務時鐘；過了台北午夜就讓大數字翻頁 */
  let slot = -1;
  function tick() {
    $('#clockTime').textContent = T.missionClock();

    // 右上座標：首頁每幾秒換一層，對應的那一列日期亮起
    if (current === 0 && !document.hidden) {
      const s = T.reduced ? 0 : T.coordSlot();
      if (s !== slot) {
        slot = s;
        T.showCoord($('#coord'), T.coordLabel(s));
        $$('.drow').forEach((r, k) => r.classList.toggle('ping', k === s));
      }
    }

    const d = T.daysLeft();
    if (d === days) return;
    days = d;
    const num = $('#num');
    num.animate([{ transform: 'none' }, { transform: 'translateY(-30px) rotate(-6deg)', opacity: 0 }],
      { duration: T.ms(260), easing: 'ease-in' }).onfinish = () => {
      paintCountdown();
      num.animate([{ transform: 'translateY(40px) rotate(4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: T.ms(420), easing: T.EASE_BOUNCE });
    };
  }


  /* ---------- 4. 換頁 ---------- */
  // current：0 首頁、1–4 章節、11–13 夢中夢（10 + 從哪一層進來）
  let current = 0, busy = false, pending = false;
  const dream = $('#dreamv');
  const isDream = (p) => p > 10;

  const pageFromHash = () => {
    let m = location.hash.match(/^#day([1-4])$/);
    if (m) return +m[1];
    m = location.hash.match(/^#dream([1-4])$/);
    if (m && T.night.nights.includes(+m[1])) return 10 + +m[1];
    return 0;
  };
  function goTo(i) { location.hash = !i ? '' : isDream(i) ? `#dream${i - 10}` : `#day${i}`; }

  async function route() {
    const next = pageFromHash();
    if (next === current) return;
    if (busy) { pending = true; return; }          // 動畫中又點了，等這次播完再處理
    busy = true;
    const from = current;
    current = next;

    if (isDream(next)) {                            // 章節 → 夢中夢：行星放大吞掉畫面，夢淡入
      const out = from === 0 ? $$('#home [data-in]') : $$('#chap [data-cin]');
      await Promise.all([T.planetSwallow(), T.fadeOut(out)]);
      home.hidden = true; chap.hidden = true;
      T.fillDream(next - 10);
      await T.dreamBg(true, 700);
      dream.hidden = false;
      T.dreamIn();
    } else if (isDream(from)) {                     // 夢中夢 → 醒來回到某一層（或首頁）
      await T.fadeOut($$('#dreamv [data-din]'));
      dream.hidden = true;
      const bgDone = T.dreamBg(false, 900);
      T.moveBackground(next, 1);
      if (next === 0) { home.hidden = false; T.fadeIn([...$$('#home [data-in]'), ...$$('#home .drow')], 0, 300); slot = -1; }
      else { T.fillChapter(next); chap.hidden = false; T.chapterIn(0); }
      await bgDone;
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
      home.hidden = false;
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
    document.title = isDream(next) ? '夢中夢 — 聖誕假期 台北 藍星'
      : next ? `${d.layer}・${d.name} — 聖誕假期 台北 藍星` : '聖誕假期 台北 藍星 — 出發倒數';

    setTimeout(() => {
      busy = false;
      if (pending) { pending = false; route(); }
    }, T.ms(380));
  }


  /* ---------- 5. 事件 ---------- */
  function bindEvents() {
    addEventListener('resize', fitStage);
    addEventListener('hashchange', route);
    stage.addEventListener('scroll', () => { stage.scrollTop = 0; stage.scrollLeft = 0; });   // 防止畫面被推歪

    $$('.drow').forEach((b) => b.addEventListener('click', () => goTo(+b.dataset.go)));
    $('#back').addEventListener('click', () => goTo(0));
    $('#tabHome').addEventListener('click', () => goTo(0));
    $('#prev').addEventListener('click', () => goTo(current > 1 ? current - 1 : 0));
    $('#next').addEventListener('click', () => goTo(current < T.days.length ? current + 1 : 0));
    $$('[data-lock]').forEach((b) => b.addEventListener('click', () => T.toast(T.lockedText(), b)));
    $('#mplanet').addEventListener('click', () => goTo(10 + current));
    $('#wake').addEventListener('click', () => goTo(current - 10));

    // 鍵盤：Esc 回首頁，左右鍵換層
    addEventListener('keydown', (e) => {
      if (!current) return;
      if (isDream(current)) { if (e.key === 'Escape') goTo(current - 10); return; }
      if (e.key === 'Escape') goTo(0);
      if (e.key === 'ArrowRight') goTo(current < T.days.length ? current + 1 : 0);
      if (e.key === 'ArrowLeft') goTo(current - 1);
    });

    // 手機左右滑換層
    let sx = 0, sy = 0;
    chap.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    chap.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 60 || Math.abs(dy) > 50) return;
      if (dx < 0 && current < T.days.length) goTo(current + 1);
      if (dx > 0) goTo(current - 1);
    }, { passive: true });
  }


  /* ---------- 6. 啟動 ---------- */
  function start() {
    fitStage();
    stage.classList.add('ready');
    const page = pageFromHash();

    if (isDream(page)) {                            // 直接開 #dream2：跳過開場
      $('#intro').remove();
      current = page;
      home.hidden = true;
      T.fillDream(page - 10);
      T.dreamBg(true, 1);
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
    } else if (T.reduced) {
      $('#intro').remove();
    } else {
      T.playIntro(T.display(days), paintCountdown);
    }
  }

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
