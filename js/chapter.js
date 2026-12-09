/* ============================================================
 * chapter.js ── 章節頁：填入內容、進場動畫、背景變色
 *   fillChapter(i)   把第 i 天（1–4）的內容放進章節頁
 *   chapterIn(dir)   章節內容進場（dir：0 從下、1 從右、-1 從左）
 *   moveBackground   背景放大＋換色相（0 = 回到首頁的樣子）
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  /* 每一天的模糊假內容（seed 固定，所以每次看到的假字都一樣） */
  function fakeItems(i) {
    const day = T.days[i - 1];
    const r = T.random(1225 + i);
    return Array.from({ length: day.cards }, () => ({
      time:  T.fakeTime(r),
      title: T.fakeText(r, r.int(4, 8)),
      meta:  T.fakeText(r, r.int(3, 5)) + ' · ' + T.fakeText(r, r.int(2, 4)),
      extra: day.cards === 1 ? T.fakeText(r, 16) : '',   // 只有一張卡時多一行，版面才不會太空
    }));
  }

  T.fillChapter = (i) => {
    const d = T.days[i - 1];
    T.showCoord($('#ccoord'), `D${d.n} · ${d.date}`, { instant: true });
    $('#cnum').textContent = d.n;
    $('#clayer').textContent = d.layer;

    // 標題拆成一個字一個 <span>，進場時才能一個字一個字浮出來
    const title = $('#ctitle');
    title.innerHTML = [...d.name].map((c) => `<span>${esc(c)}</span>`).join('');
    title.setAttribute('aria-label', `${d.layer}・${d.name}`);
    $('#cmood').textContent = d.mood;

    $('#cards').innerHTML = fakeItems(i).map((it) => `
      <button type="button" class="card" aria-label="行程內容 12/25 解鎖">
        <span class="mono ctime blur" aria-hidden="true">${it.time}</span>
        <span aria-hidden="true">
          <span class="ct blur">${esc(it.title)}</span>
          <span class="cm blur">${esc(it.meta)}</span>
          ${it.extra ? `<span class="cc blur">${esc(it.extra)}</span>` : ''}
        </span>
        <span class="stamp" aria-hidden="true">12/25 解鎖</span>
      </button>`).join('');
    $$('#cards .card').forEach((c) => c.addEventListener('click', () => T.toast(T.lockedText(), c)));

    // 這一層的神秘行星（夢中夢入口）
    T.placePlanet(i);

    $('#prev').textContent = i > 1 ? `← ${T.days[i - 2].layer}` : '↑ 回到地面';
    $('#next').textContent = i < T.days.length ? `${T.days[i].layer} →` : '醒來 ↑';
    $('#cscroll').scrollTop = 0;
  };

  T.chapterIn = (dir = 0) => {
    T.fadeIn($$('#chap [data-cin]'), dir);

    // 大數字從上面掉下來
    $('#cnum').animate([{ opacity: 0, transform: 'translateY(-90px)' }, { opacity: 1, transform: 'none' }],
      { duration: T.ms(700), easing: T.EASE_BOUNCE, fill: 'backwards' });

    // 層名貼紙拍上去
    T.slap($('#clayer'), 260, 5);

    // 標題一個字一個字浮出來
    [...$('#ctitle').children].forEach((s, k) => s.animate(
      [{ opacity: 0, transform: 'translateY(30px) scale(.6)', filter: 'blur(8px)' },
       { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: T.ms(560), delay: T.ms(220 + k * 90), easing: T.EASE_BOUNCE, fill: 'backwards' }));

    // 「12/25 解鎖」印章一個一個蓋下去
    $$('#cards .stamp').forEach((s, k) => s.animate(
      [{ opacity: 0, transform: 'scale(2.4) rotate(-20deg)' }, { opacity: 1, transform: 'rotate(-9deg)' }],
      { duration: T.ms(300), delay: T.ms(760 + k * 140), easing: 'cubic-bezier(.5,0,.75,0)', fill: 'backwards' }));
  };

  /* 背景：章節越深，鏡頭往木星推得越近；每層換一個色調 */
  T.moveBackground = (i, duration) => {
    const bg = $('#bg');
    const transform = i ? `scale(1.32) translate(${12 - i * 2}px, ${18 + i * 4}px)` : 'none';
    const filter = i ? `hue-rotate(${T.days[i - 1].hue}deg) saturate(1.12) brightness(.82)` : 'none';
    const a = bg.animate([{ transform, filter }],
      { duration: T.ms(duration), easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
    a.onfinish = () => {
      bg.style.transform = transform === 'none' ? '' : transform;
      bg.style.filter = filter === 'none' ? '' : filter;
      a.cancel();
    };
  };

  /* 從首頁潛入時，剪紙條橫切過畫面 */
  T.diveStrip = (i) => {
    if (T.reduced) return Promise.resolve();
    $('#dl').textContent = T.days[i - 1].layer;
    return $('#dive').animate([
      { opacity: 0, transform: 'translateX(-110%) rotate(-4deg)' },
      { opacity: 1, transform: 'translateX(0) rotate(-3deg)', offset: .35 },
      { opacity: 1, transform: 'translateX(0) rotate(-3deg)', offset: .7 },
      { opacity: 0, transform: 'translateX(0) translateY(-40px) rotate(2deg) scale(1.1)' },
    ], { duration: 900, easing: 'ease-out' }).finished;
  };
})(window.TFN);
