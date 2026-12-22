/* ============================================================
 * chapter.js ── 章節頁：填入內容、進場動畫、背景變色
 *   fillChapter(i)   把第 i 天（1–4）的內容放進章節頁
 *                    已公開的天（js/itinerary.js 有資料）顯示真的時間軸；其他天顯示模糊假卡
 *   chapterIn(dir)   章節內容進場（dir：0 從下、1 從右、-1 從左）
 *   moveBackground   背景放大＋換色相（0 = 回到首頁的樣子）
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  T.esc = esc;

  /* 展開後的資訊：地址、營業、交通、地圖、官網、不去了 */
  T.infoHtml = (it, id) => {
    const rows = (it.info || []).map(([k, v]) => `<div class="ir"><span class="mono ik">${esc(k)}</span><span>${esc(v)}</span></div>`).join('');
    const skip = id ? `<button type="button" class="skipbtn" data-skip="${id}">${T.isSkipped(id) ? '恢復' : '不去了'}</button>` : '';
    const links = [
      it.map ? `<a class="paper lnk" href="${T.mapLink(it.map)}" target="_blank" rel="noopener">地圖 ↗</a>` : '',
      it.url ? `<a class="paper lnk" href="${esc(it.url)}" target="_blank" rel="noopener">官網 ↗</a>` : '',
      skip,
    ].join('');
    return rows + (links ? `<div class="lnks">${links}</div>` : '');
  };

  /* 真的時間軸：時間、名稱、一句話。固定時間的那一站用橘色條標出來，點名稱展開地址、交通、地圖與「不去了」 */
  function timelineHtml(i) {
    const day = T.itinerary[i];
    const stops = day.timeline.map((it, k) => {
      const id = `d${i}-t${k}`;
      const picked = it.explore ? T.pickedIn(i, it.explore) : [];
      const count = it.explore ? day.explore.find((g) => g.id === it.explore).items.length : 0;
      const skipped = T.isSkipped(id);
      return `
        <article class="stop s-${it.s}${T.isDone(id) ? ' done' : ''}${skipped ? ' skipped' : ''}" data-id="${id}">
          <button type="button" class="chk" aria-label="標記去過：${esc(it.name)}" aria-pressed="${T.isDone(id)}"></button>
          <div class="sbody">
            <div class="mono stime">${esc(it.t)}</div>
            <button type="button" class="sname more" aria-expanded="false">${esc(it.name)}<span class="tw" aria-hidden="true">＋</span></button>
            ${it.note ? `<div class="snote">${esc(it.note)}</div>` : ''}
            <div class="sinfo" hidden>${T.infoHtml(it, id)}</div>
            ${it.explore ? `<a class="exlink" href="#explore-${i}-${it.explore}">${picked.length
              ? picked.map((p) => esc(p.name)).join('、') : `候選 ${count}`} →</a>` : ''}
          </div>
        </article>`;
    }).join('');

    const m = day.meals;
    const meals = m ? `
      <div class="meals" data-cin>
        <div class="mh serif">${esc(m.title)}</div>
        ${m.options.map((o, k) => `
          <article class="stop meal" data-id="d${i}-m${k}">
            <div class="sbody">
              <div class="mono stime">${esc(o.tag)}</div>
              <button type="button" class="sname more" aria-expanded="false">${esc(o.name)}<span class="tw" aria-hidden="true">＋</span></button>
              <div class="sinfo" hidden>${T.infoHtml(o)}</div>
            </div>
          </article>`).join('')}
      </div>` : '';

    return `<div class="smoke tl">${stops}</div>${meals}`;
  }

  /* 旅途中的今天：過去的站變淡、正在進行的貼「現在」、下一站貼「下一站」或「該出發了」 */
  T.markNow = (i) => {
    const w = T.whereNow(i);
    const stops = $$('#real .tl .stop');
    $$('#real .nextTag, #real .nowTag').forEach((e) => e.remove());
    const allDone = !!(w && w.next < 0 && w.cur >= 0 && T.isDone(`d${i}-t${w.cur}`));
    const showCur = !!w && w.cur >= 0 && !allDone;
    stops.forEach((el, k) => {
      const past = !!w && k < (showCur ? w.cur : (w.next >= 0 ? w.next : stops.length));
      el.classList.toggle('past', past);
      el.classList.toggle('cur', showCur && k === w.cur);
      el.classList.toggle('next', !!w && k === w.next);
      el.classList.toggle('overdue', !!w && k === w.next && w.overdue);
    });
    if (showCur && stops[w.cur]) {
      stops[w.cur].querySelector('.stime').insertAdjacentHTML('beforeend', '<span class="nowTag">現在</span>');
    }
    if (w && w.next >= 0 && stops[w.next]) {
      const label = w.overdue ? '該走了' : '下一站';
      stops[w.next].querySelector('.stime').insertAdjacentHTML('beforeend', `<span class="paper nextTag${w.overdue ? ' overdue' : ''}">${label}</span>`);
    }
    return w ? `${showCur ? w.cur : -1},${w.next},${w.overdue ? 1 : 0}` : '';
  };

  /* 不受 transform / scale 影響的元素在捲動容器內的位置 */
  const offsetIn = (el, box) => {
    let y = 0;
    for (let e = el; e && e !== box; e = e.offsetParent) y += e.offsetTop;
    return y;
  };

  /* 捲到現在這一站（自動進章節時還沒開始就不捲，以免把標題與行星捲走；手動點「今天」才 fallback 到 .next） */
  T.scrollToNow = (allowNext = false) => {
    const stop = $('#real .stop.cur') || $('#real .stop.next.overdue') || (allowNext ? $('#real .stop.next') : null);
    if (!stop) return false;
    const sc = $('#cscroll');
    sc.scrollTop = Math.max(0, offsetIn(stop, sc) - 12);
    return true;
  };

  /* 捲到接這組探索的那一站，閃一下（從探索頁回來時用） */
  T.focusStop = (groupId) => {
    const link = $(`#real .exlink[href$="-${groupId}"]`);
    const stop = link && link.closest('.stop');
    if (!stop) return;
    const sc = $('#cscroll');
    sc.scrollTop = Math.max(0, offsetIn(stop, sc) - sc.clientHeight / 3);
    stop.classList.remove('flash'); void stop.offsetWidth; stop.classList.add('flash');
  };

  /* 時間軸上的點擊：展開資訊、打勾、不去了（打勾與跳過互斥） */
  T.bindStops = (root, day) => {
    root.querySelectorAll('.more').forEach((b) => b.addEventListener('click', () => {
      const info = b.parentNode.querySelector('.sinfo');
      const open = info.hidden;
      info.hidden = !open;
      b.setAttribute('aria-expanded', open);
      b.querySelector('.tw').textContent = open ? '－' : '＋';
    }));
    root.querySelectorAll('.chk').forEach((b) => b.addEventListener('click', () => {
      const card = b.closest('.stop'), id = card.dataset.id;
      const on = T.toggleDone(id);
      card.classList.toggle('done', on);
      b.setAttribute('aria-pressed', on);
      if (on && T.isSkipped(id)) {
        T.toggleSkip(id);
        card.classList.remove('skipped');
        const sb = card.querySelector('.skipbtn');
        if (sb) sb.textContent = '不去了';
      }
      if (day) T.markNow(day);
      if (T.refreshLive) T.refreshLive();
    }));
    root.querySelectorAll('.skipbtn').forEach((b) => b.addEventListener('click', () => {
      const card = b.closest('.stop'), id = b.dataset.skip;
      const sk = T.toggleSkip(id);
      card.classList.toggle('skipped', sk);
      b.textContent = sk ? '恢復' : '不去了';
      if (sk && T.isDone(id)) {
        T.toggleDone(id);
        card.classList.remove('done');
        const cb = card.querySelector('.chk');
        if (cb) cb.setAttribute('aria-pressed', false);
      }
      if (day) T.markNow(day);
      if (T.refreshLive) T.refreshLive();
    }));
  };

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
    T.showCoord($('#ccoord'), d.date, { instant: true, at: T.itinerary[i]?.tags[0].at });
    $('#cnum').textContent = d.n;
    $('#clayer').textContent = d.layer;

    // 標題拆成一個字一個 <span>，進場時才能一個字一個字浮出來
    const title = $('#ctitle');
    title.innerHTML = [...d.name].map((c) => `<span>${esc(c)}</span>`).join('');
    title.setAttribute('aria-label', `${d.layer}・${d.name}`);
    $('#cmood').textContent = d.mood;

    const open = !!T.itinerary[i];
    $('#chap').classList.toggle('open', open);
    $('#real').hidden = !open;
    $('#cards').hidden = open;
    if (open) {
      $('#real').innerHTML = timelineHtml(i);
      T.bindStops($('#real'), i);
      T.markNow(i);
    }

    $('#cards').innerHTML = open ? '' : fakeItems(i).map((it) => `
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

    $('#prev').textContent = i > 1 ? `← ${T.days[i - 2].layer}` : '← 首頁';
    $('#next').textContent = i < T.days.length ? `${T.days[i].layer} →` : '首頁 →';
    $('#cscroll').scrollTop = 0;
  };

  T.chapterIn = (dir = 0) => {
    T.scrollToNow();                                 // 旅途中的今天：直接捲到現在這一站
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

    // 已公開：時間軸一站一站浮上來
    $$('#real .stop').forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
      { duration: T.ms(420), delay: T.ms(500 + Math.min(k, 8) * 60), easing: T.EASE_OUT, fill: 'backwards' }));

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
