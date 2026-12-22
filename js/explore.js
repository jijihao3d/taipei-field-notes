/* ============================================================
 * explore.js ── 「探索」分頁
 *   fillExplore(day, groupId)   顯示第 day 天的探索候選；有 groupId 就捲到那一組
 *   exploreIn()                 進場動畫
 *
 * 每個候選點可以「加入」當天：加入的會出現在那一天時間軸的彈性時段上。
 * 加入只存在這支手機（見 js/itinerary.js 的 togglePick），不會影響旅伴。
 * ============================================================ */

(function (T) {
  const { $, $$, esc } = T;
  const openDays = () => Object.keys(T.itinerary).map(Number).filter((d) => T.itinerary[d]?.explore?.length);

  function dayTabs(day) {
    $('#xdays').innerHTML = openDays().map((d) => {
      const info = T.days[d - 1];
      return `<button type="button" role="tab" class="${d === day ? 'paper' : ''}" aria-selected="${d === day}" data-xday="${d}">${esc(info.name)}</button>`;
    }).join('');
    $$('#xdays [data-xday]').forEach((b) => b.addEventListener('click', () => {
      location.hash = `#explore-${b.dataset.xday}`;
    }));
  }

  /* 時間軸裡哪一站接到這組探索（顯示「接在 16:45 之後」之類） */
  const slotOf = (day, gid) => T.itinerary[day].timeline.find((t) => t.explore === gid);

  function groupHtml(day, g) {
    const slot = slotOf(day, g.id);
    return `
      <section class="smoke xgroup" id="xg-${g.id}">
        <div class="xgh">
          <h2 class="serif">${esc(g.title)}</h2>
          ${slot ? `<span class="mono xslot">${esc(slot.t)}</span>` : ''}
        </div>
        ${g.items.map((it, k) => {
          const id = `${g.id}-${k}`, on = T.isPicked(id);
          const q = it.map || `${it.name.replace(/（[^）]*）/g, '')} ${T.itinerary[day].area}`;
          return `
          <div class="xrow${on ? ' on' : ''}">
            <div class="xn">
              <span class="xname">${esc(it.name)}</span>
              <span class="xtype">${esc(it.type)}・<a href="${T.mapLink(q)}" target="_blank" rel="noopener">地圖 ↗</a></span>
            </div>
            <button type="button" class="xadd" data-pick="${id}" aria-pressed="${on}" aria-label="加入當天：${esc(it.name)}">${on ? '✓' : '＋'}</button>
          </div>`;
        }).join('')}
      </section>`;
  }

  T.fillExplore = (day, groupId) => {
    T.itinerary[day] && T.itinerary[day].explore && T.itinerary[day].explore.length || (day = openDays()[0]);
    dayTabs(day);
    $('#xlist').innerHTML = T.itinerary[day].explore.map((g) => groupHtml(day, g)).join('');

    $$('#xlist .xadd').forEach((b) => b.addEventListener('click', () => {
      const on = T.togglePick(b.dataset.pick);
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? '✓' : '＋';
      b.closest('.xrow').classList.toggle('on', on);
      if (on) T.slap(b, 0, -3);
    }));

    const scroller = $('#xscroll');
    scroller.scrollTop = 0;
    if (groupId) {
      const g = $(`#xg-${groupId}`);
      if (g) requestAnimationFrame(() => { scroller.scrollTop = g.offsetTop - 8; });
    }
  };

  T.exploreIn = () => {
    T.fadeIn($$('#explore [data-xin]'));
    $$('#xlist .xgroup').forEach((g, k) => g.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
      { duration: T.ms(460), delay: T.ms(180 + k * 80), easing: T.EASE_OUT, fill: 'backwards' }));
  };
})(window.TFN);
