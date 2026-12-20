/* ============================================================
 * dream.js ── 夢中夢（從各層的神秘行星進來的獨立頁）
 *   placePlanet(i)   章節頁：把神秘行星放到第 i 層的位置（沒有就藏起來）
 *   fillDream(i)     夢中夢頁：從第 i 層進來（「醒來」會回到這一層）
 *   climbWorld / risePlanets   馬路往上、鏡頭跟著升上去，抵達後星球從下方升起；dreamIn 內容進場
 * 還沒排的晚上，描述與路線一律是假字＋模糊。
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;
  const CHERO_TOP = 74;            // 章節頁內容區（.chero）在畫面上的起點，用來換算行星座標

  T.placePlanet = (i) => {
    const btn = $('#mplanet'), p = T.night.planets[i];
    btn.getAnimations().forEach((a) => a.cancel());   // 清掉進夢時淡出留下的狀態
    btn.hidden = !(p && T.night.nights.includes(i));
    if (btn.hidden) return;
    if (!btn.firstChild) btn.innerHTML = T.mysteryPlanet();
    btn.style.left = (p.x - 40) + 'px';
    btn.style.top = (p.y - CHERO_TOP - 40) + 'px';
    btn.dataset.layer = i;
  };

  /* 夢中夢頁：每一晚一列。js/itinerary.js 有 night 的那一晚，點開看分站的小酒館；還沒排的維持模糊 */
  T.fillDream = (from) => {
    const d = T.days[from - 1];
    $('#wake').textContent = `↑ 醒來・回到${d.layer}`;
    const r = T.random(777);
    $('#dmood').textContent = T.fakeText(r, 26);
    $('#nights').innerHTML = T.night.nights.map((n) => {
      const day = T.days[n - 1], nt = T.itinerary[n]?.night;
      const list = nt ? nt.groups.map((g) => `
          <div class="mono ng">${T.esc(g.title)}</div>
          ${g.items.map((it) => `<div class="nb"><span class="nb-n">${T.esc(it.name)}</span>
            <span class="nb-t">${T.esc(it.type)}${it.map ? `・<a href="${T.mapLink(it.map)}" target="_blank" rel="noopener">地圖 ↗</a>` : ''}</span></div>`).join('')}`).join('') : '';
      return `
        <button type="button" class="night${nt ? ' open' : ''}" data-n="${n}" ${nt ? 'aria-expanded="false"' : ''}>
          <span class="mono n-date">${day.date.slice(0, 5)}<br>夜</span>
          <span><span class="serif n-name">${day.name}之下</span>
            ${nt ? `<span class="n-route">${T.esc(nt.route)}</span>`
                 : `<span class="blur n-route" aria-hidden="true">${T.fakeText(r, 4)} → ${T.fakeText(r, 3)} → ${T.fakeText(r, 4)}</span>`}</span>
          ${nt ? '<span class="n-tw" aria-hidden="true">＋</span>' : '<span class="stamp n-stamp" aria-hidden="true">未定</span>'}
        </button>
        ${nt ? `<div class="nlist" hidden>${list}</div>` : ''}`;
    }).join('');
    $$('#nights .night').forEach((b) => b.addEventListener('click', () => {
      const box = b.nextElementSibling;
      if (!b.classList.contains('open')) { T.toast('這一晚還沒排', b); return; }
      const show = box.hidden;
      $$('#nights .nlist').forEach((x) => { x.hidden = true; });          // 一次只展開一晚
      $$('#nights .night.open').forEach((x) => { x.setAttribute('aria-expanded', false); x.querySelector('.n-tw').textContent = '＋'; });
      box.hidden = !show;
      b.setAttribute('aria-expanded', show);
      b.querySelector('.n-tw').textContent = show ? '－' : '＋';
    }));
  };

  T.dreamBg = (show, duration) => {
    const bg = $('#dreambg');
    if (show) bg.hidden = false;
    const a = bg.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }],
      { duration: T.ms(duration), easing: 'ease-in-out', fill: 'forwards' });
    return a.finished.then(() => { if (!show) bg.hidden = true; a.cancel(); bg.style.opacity = show ? 1 : 0; });
  };

  /* ---------- 馬路往上延伸、鏡頭跟著往上（像《全面啟動》） ----------
   * 兩個世界上下疊著：夢在上、白天在下。#worlds 往下位移 100% ＝ 鏡頭往上走到夢。
   * 先從白天的馬路盡頭往上長出一條路（#climb），鏡頭沿著它升上去，路的另一端接到夢裡倒掛的馬路；
   * 抵達後星球從畫面下方浮上來（risePlanets）。
   *   climbWorld(true)   白天 → 夢        climbWorld(false)  夢 → 白天（原路往下）
   *   risePlanets(show)  夢裡的星球升起／沉下 */
  const SVGNS = 'http://www.w3.org/2000/svg';

  function roadGeometry() {
    const Hs = $('#stage').clientHeight, s = Math.max(1, Hs / 844);
    const toScreen = (x, y) => [195 + (x - 195) * s, Hs / 2 + (y - 422) * s];
    // 白天馬路的盡頭（場景座標 194,478），要算上章節頁的鏡頭放大
    const bg = $('#bg'), m = new DOMMatrix(getComputedStyle(bg).transform);
    const ox = 0.2 * 390, oy = 0.28 * Hs;
    const [x0, y0] = toScreen(194, 478);
    const q = m.transformPoint(new DOMPoint(x0 - ox, y0 - oy));
    const zoom = m.a || 1;
    const [x1, y1] = toScreen(194, 142);              // 夢裡倒掛馬路的盡頭
    return { Hs, from: { x: q.x + ox, y: q.y + oy, w: 12 * zoom }, to: { x: x1, y: y1 - Hs, w: 12 * s } };
  }

  /* 路是一條 S 形的曲線：從白天馬路的盡頭起，彎一下再接進夢裡倒掛馬路的盡頭。
   * 用「很粗的描邊」畫路（米白底＋灰面＋虛線中線），再用一支遮罩沿曲線逐步揭開，路就會一點一點延長。
   * 顏色：靠白天那端沿用目前背景的色調（章節頁背景有色相偏移），慢慢漸層成夢中夢的紫灰與粉紅。 */
  function buildRoad(toDream) {
    const old = $('#climb'); if (old) old.remove();
    const { from: a, to: b } = roadGeometry();
    const pad = 40, top = b.y - pad, h = a.y + pad - top;
    const Y = (y) => +(y - top).toFixed(1);
    const ay = Y(a.y) + 8, by = Y(b.y), L = ay - by, dx = 90;
    const fwd = `M${a.x.toFixed(1)},${ay} C${(a.x + dx).toFixed(1)},${(ay - L * .33).toFixed(1)} ${(b.x - dx).toFixed(1)},${(by + L * .33).toFixed(1)} ${b.x.toFixed(1)},${by}`;
    const back = `M${b.x.toFixed(1)},${by} C${(b.x - dx).toFixed(1)},${(by + L * .33).toFixed(1)} ${(a.x + dx).toFixed(1)},${(ay - L * .33).toFixed(1)} ${a.x.toFixed(1)},${ay}`;
    const wid = a.w + b.w;                              // 路寬（左右各半 → 兩者平均再乘 2）
    const road = (fill, edge, dash) => `
      <path d="${fwd}" stroke="${edge}" stroke-width="${wid + 6}" fill="none"/>
      <path d="${fwd}" stroke="${fill}" stroke-width="${wid}" fill="none"/>
      <path class="dash" d="${fwd}" stroke="${dash}" stroke-width="3" stroke-dasharray="14 16" fill="none"/>`;
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.id = 'climb'; svg.setAttribute('width', 390); svg.setAttribute('height', h);
    svg.style.top = top + 'px';
    svg.innerHTML = `
      <defs>
        <mask id="climbGrow" maskUnits="userSpaceOnUse" x="-300" y="0" width="1000" height="${h}">
          <path id="climbGrowPath" d="${toDream ? fwd : back}" pathLength="1" stroke="#fff" stroke-width="${wid + 20}" fill="none"
                stroke-dasharray="1 1" stroke-dashoffset="1"/>
        </mask>
        <linearGradient id="climbMix" gradientUnits="userSpaceOnUse" x1="0" y1="${ay}" x2="0" y2="${by}">
          <stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#000"/><stop offset=".85" stop-color="#fff"/>
        </linearGradient>
        <mask id="climbDreamMask" maskUnits="userSpaceOnUse" x="-300" y="0" width="1000" height="${h}">
          <rect x="-300" y="0" width="1000" height="${h}" fill="url(#climbMix)"/>
        </mask>
      </defs>
      <g mask="url(#climbGrow)">
        <g style="filter:${getComputedStyle($('#bg')).filter}">${road('#6F6A65', '#EDE4D2', '#E8B530')}</g>
        <g mask="url(#climbDreamMask)">${road('#3A3850', '#C9C2E0', '#F06BA8')}</g>
      </g>`;
    $('#worlds').appendChild(svg);
    return svg;
  }

  const rises = () => $$('#dreambg .d-rise');
  const setRises = (shown) => rises().forEach((g) => { g.style.opacity = shown ? 1 : 0; });

  T.climbWorld = async (toDream, duration = 2200) => {
    const worlds = $('#worlds'), bg = $('#dreambg');
    const state = toDream ? 'translateY(100%)' : '';
    bg.hidden = false; bg.style.opacity = 1;
    if (T.reduced || duration < 50) {                  // 減少動態、或直接開夢中夢頁：直接到位
      worlds.style.transform = state; setRises(toDream);
      if (!toDream) bg.hidden = true;
      return;
    }
    if (toDream) setRises(false);                      // 星球先藏起來，抵達後再升起
    const road = buildRoad(toDream);
    worlds.style.willChange = 'transform';
    if (!toDream) worlds.style.transform = 'translateY(100%)';
    // 路沿曲線一點一點長出來（白天→夢：從白天那頭；夢→白天：從夢那頭），鏡頭稍後跟著升／降，始終落在路的前緣之後
    const gp = $('#climbGrowPath');
    const grow = gp.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
      { duration: T.ms(1900), easing: 'cubic-bezier(.3,.1,.25,1)', fill: 'forwards' });
    await new Promise((r) => setTimeout(r, T.ms(500)));
    const cam = worlds.animate(
      [{ transform: toDream ? 'translateY(0)' : 'translateY(100%)' }, { transform: toDream ? 'translateY(100%)' : 'translateY(0)' }],
      { duration: T.ms(duration), easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' });
    await Promise.all([cam.finished, grow.finished]);
    worlds.style.transform = state;
    worlds.style.willChange = '';
    cam.cancel();
    // ③ 路收掉
    const fadeRoad = road.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.ms(500), fill: 'forwards' });
    fadeRoad.finished.then(() => road.remove());
    if (!toDream) bg.hidden = true;
  };

  T.risePlanets = (show) => {
    const els = rises();
    if (T.reduced) { setRises(show); return Promise.resolve(); }
    return Promise.all(els.map((g, k) => {
      const a = g.animate(
        show ? [{ opacity: 0, transform: 'translateY(620px)' }, { opacity: 1, transform: 'translateY(0)' }]
             : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(620px)' }],
        { duration: show ? 1400 : 700, delay: show ? k * 260 : 0, easing: show ? 'cubic-bezier(.2,.85,.25,1)' : 'ease-in', fill: 'both' });
      return a.finished.then(() => { g.style.opacity = show ? 1 : 0; a.cancel(); });
    }));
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

})(window.TFN);
