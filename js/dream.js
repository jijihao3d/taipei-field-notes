/* ============================================================
 * dream.js ── 夢中夢（從各層的神秘行星進來的獨立頁）
 *   placePlanet(i)   章節頁：把神秘行星放到第 i 層的位置（沒有就藏起來）
 *   fillDream(i)     夢中夢頁：從第 i 層進來（「醒來」會回到這一層）
 *   dreamIn / dreamBg   進場動畫、夢的背景淡入淡出
 * 預告期間描述與路線一律是假字＋模糊。
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;
  const CHERO_TOP = 74;            // 章節頁內容區（.chero）在畫面上的起點，用來換算行星座標

  T.placePlanet = (i) => {
    const btn = $('#mplanet'), p = T.night.planets[i];
    btn.hidden = !(p && T.night.nights.includes(i));
    if (btn.hidden) return;
    if (!btn.firstChild) btn.innerHTML = T.mysteryPlanet();
    btn.style.left = (p.x - 40) + 'px';
    btn.style.top = (p.y - CHERO_TOP - 40) + 'px';
    btn.dataset.layer = i;
  };

  T.fillDream = (from) => {
    const d = T.days[from - 1];
    $('#wake').textContent = `↑ 醒來・回到${d.layer}`;
    const r = T.random(777);
    $('#dmood').textContent = T.fakeText(r, 26);
    $('#nights').innerHTML = T.night.nights.map((n) => {
      const day = T.days[n - 1];
      return `
        <button type="button" class="night">
          <span class="mono n-date">${day.date.slice(0, 5)}<br>夜</span>
          <span><span class="serif n-name">${day.name}之下</span>
            <span class="blur n-route" aria-hidden="true">${T.fakeText(r, 4)} → ${T.fakeText(r, 3)} → ${T.fakeText(r, 4)}</span></span>
          <span class="stamp n-stamp" aria-hidden="true">12/25 解鎖</span>
        </button>`;
    }).join('');
    $$('#nights .night').forEach((b) => b.addEventListener('click', () => T.toast(T.night.lockedMessage, b)));
  };

  T.dreamBg = (show, duration) => {
    const bg = $('#dreambg');
    if (show) bg.hidden = false;
    const a = bg.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }],
      { duration: T.ms(duration), easing: 'ease-in-out', fill: 'forwards' });
    return a.finished.then(() => { if (!show) bg.hidden = true; a.cancel(); bg.style.opacity = show ? 1 : 0; });
  };

  T.dreamIn = () => {
    T.fadeIn($$('#dreamv [data-din]'), 0, 200);
    // 標題從模糊中浮出
    $('.dtitle').animate([{ opacity: 0, filter: 'blur(12px)', transform: 'scale(1.2)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      { duration: T.ms(900), delay: T.ms(300), easing: T.EASE_OUT, fill: 'backwards' });
    $$('#nights .n-stamp').forEach((s, k) => s.animate(
      [{ opacity: 0, transform: 'scale(2.4) rotate(-20deg)' }, { opacity: 1, transform: 'rotate(-8deg)' }],
      { duration: T.ms(300), delay: T.ms(900 + k * 140), easing: 'cubic-bezier(.5,0,.75,0)', fill: 'backwards' }));
  };

  /* 點神秘行星：行星放大吞掉畫面，再淡入夢 */
  T.planetSwallow = () => {
    if (T.reduced) return Promise.resolve();
    return $('#mplanet').animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(14)', opacity: 0 }],
      { duration: 700, easing: 'cubic-bezier(.6,0,.4,1)' }).finished;
  };
})(window.TFN);
