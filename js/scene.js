/* ============================================================
 * scene.js ── 背景場景（S5.1 復古太空拼貼）
 *
 * 畫布是 390 × 844 的 SVG，由下往上分成幾層：
 *   L-stars   星空＋閃爍的星芒
 *   L-jup     木星（條紋材質 assets/jupiter.webp，會自轉）
 *   L-sat     土星（向量，球面與行星環會轉）
 *   L-fx      流星
 *   L-ground  剪紙地面：草地、遠山、道路、小車
 * 另外：mysteryPlanet（章節頁的神秘行星）、drawDream（夢中夢的倒掛世界）
 * 每一層都有 id，開場動畫（intro.js）會分別讓它們飛進來。
 * ============================================================ */

(function (T) {
  const W = 390, H = 844;

  /* 星星：小圓點 */
  function stars(seed, count, y0, y1) {
    const r = T.random(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const size = r.pick([0.5, 0.6, 0.8, 1, 1.3, 1.8]);
      out += `<circle cx="${r.range(0, W).toFixed(1)}" cy="${r.range(y0, y1).toFixed(1)}" r="${size}" fill="#FFF6E6" opacity="${r.range(.4, 1).toFixed(2)}"/>`;
    }
    return out;
  }

  /* 四角星芒 */
  function sparkle(x, y, s) {
    const k = s * .18;
    return `<path class="tw" d="M${x} ${y - s}L${x + k} ${y - k}L${x + s} ${y}L${x + k} ${y + k}L${x} ${y + s}L${x - k} ${y + k}L${x - s} ${y}L${x - k} ${y - k}Z" fill="#FFF6E6"/>`;
  }

  /* 木星：條紋材質（assets/jupiter.webp）在圓形裡橫向捲動＝自轉。
   * 材質寬 920、可無縫接，所以放兩張接在一起，捲一張的寬度就回到原點。
   * 上面再疊一層球面陰影，看起來才是球不是平面。 */
  function jupiter(cx, cy, r) {
    const left = cx - r, top = cy - r, tile = r * 4;
    return `
      <defs>
        <clipPath id="jupClip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
        <radialGradient id="jupShade" cx="38%" cy="35%" r="70%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1A0A04" stop-opacity=".75"/></radialGradient>
        <linearGradient id="jupLimb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A0A04" stop-opacity=".35"/><stop offset=".18" stop-color="#1A0A04" stop-opacity="0"/><stop offset=".82" stop-color="#1A0A04" stop-opacity="0"/><stop offset="1" stop-color="#1A0A04" stop-opacity=".4"/></linearGradient>
      </defs>
      <g class="px1">
        <g clip-path="url(#jupClip)">
          <g class="spin-jup" style="--tile:-${tile}px">
            <image href="assets/jupiter.webp" x="${left}" y="${top}" width="${tile}" height="${2 * r}" preserveAspectRatio="none"/>
            <image href="assets/jupiter.webp" x="${left + tile}" y="${top}" width="${tile}" height="${2 * r}" preserveAspectRatio="none"/>
          </g>
          <rect x="${left}" y="${top}" width="${2 * r}" height="${2 * r}" fill="url(#jupLimb)"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#jupShade)"/>
        </g>
        <circle cx="${cx - 1.5}" cy="${cy}" r="${r}" fill="none" stroke="#FF6A4A" stroke-opacity=".35" stroke-width="1.5"/>
        <circle cx="${cx + 1.5}" cy="${cy}" r="${r}" fill="none" stroke="#5AD0FF" stroke-opacity=".3" stroke-width="1.5"/>
      </g>`;
  }

  /* 土星：球體＋四圈環。環分成「後半」和「前半」兩次畫，看起來才會繞過球體。
   * 自轉：球面的雲帶橫向捲動；環上疊一層明暗不均的碎紋，沿著環轉（內圈轉得比外圈快）。 */
  function saturn(id, cx, cy, r, rot = -18) {
    const ringColors = ['#5A3A22', '#C99A62', '#E9CFA0', '#8C6038'];
    const streakColors = ['#2E1C10', '#F4DDB0', '#FFF3D6', '#4A2E18'];
    const ringSpeed = [24, 19, 15, 11];                      // 秒／圈，外 → 內
    const dashes = ['3 .6 1.2 .4 6 .8 .9 .3 1.8 .6 3.4 .4 1 .6',   // 每組加總都是 20，
                    '1.4 .5 4 .9 .8 .4 2.6 .6 5 .5 1.8 .5',        // 才能整除 100，
                    '5 .4 1 .3 2.2 .7 .6 .3 3.8 .6 2.4 .5 1.6 .6', // 轉一圈接回去不會跳
                    '2 .6 .9 .4 4.4 .8 1.6 .5 3 .4 4.2 .5 .7'];
    const rx = r * 2.1, ry = r * .42;
    const ring = (i, extra) => `cx="${cx}" cy="${cy}" rx="${(rx - i * r * .12).toFixed(1)}" ry="${(ry - i * r * .03).toFixed(1)}" fill="none" stroke-width="${(r * .1).toFixed(1)}" ${extra}`;
    const rings = ringColors.map((c, i) =>
      `<ellipse ${ring(i, `stroke="${c}"`)}/>` +
      `<ellipse class="spin-ring" pathLength="100" ${ring(i, `stroke="${streakColors[i]}" stroke-opacity=".55" stroke-dasharray="${dashes[i]}" style="animation-duration:${ringSpeed[i]}s"`)}/>`).join('');

    // 球面雲帶：兩份一樣的內容接在一起，捲一份的寬度就無縫循環
    const rnd = T.random(34), w = r * 4;
    let belts = '';
    for (let row = -0.75; row <= 0.75; row += 0.25) {
      const y = cy + row * r, h = r * rnd.range(.05, .1), c = rnd.pick(['#C77A3A', '#F9E2B4', '#B0602A', '#F2C98A']);
      for (let x = 0; x < w;) {
        const len = rnd.range(r * .3, r * 1.1);
        const seg = (dx) => `<rect x="${(cx - r + x + dx).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${len.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}" fill="${c}" opacity="${rnd.range(.35, .7).toFixed(2)}"/>`;
        belts += seg(0) + seg(w);
        x += len + rnd.range(r * .2, r * .8);
      }
    }
    return `
      <defs>
        <radialGradient id="body${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#F7D9A2"/><stop offset=".6" stop-color="#E7A65A"/><stop offset="1" stop-color="#B8682E"/></radialGradient>
        <radialGradient id="shade${id}" cx="38%" cy="32%" r="75%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3A1A08" stop-opacity=".55"/></radialGradient>
        <clipPath id="ball${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
        <clipPath id="front${id}"><rect x="${cx - rx - 20}" y="${cy}" width="${2 * rx + 40}" height="${ry + 20}"/></clipPath>
      </defs>
      <g class="px2"><g transform="rotate(${rot} ${cx} ${cy})"><g class="wob">
        <g opacity=".9">${rings}</g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#body${id})"/>
        <g clip-path="url(#ball${id})"><g class="spin-sat" style="--tile:-${w}px">${belts}</g></g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#shade${id})"/>
        <g clip-path="url(#front${id})">${rings}</g>
      </g></g></g>`;
  }

  /* 流星 */
  function shootingStar(x, y, dx, dy, delay) {
    return `<g class="shoot" style="animation-delay:${delay}s"><line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="url(#shootGrad)" stroke-width="1.6" stroke-linecap="round"/></g>`;
  }

  /* 草地：底色＋雜訊紋理 */
  function grass(top, id = '', base = '#7E8F62') {
    return `
      <defs><filter id="grassNoise${id}"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.35" numOctaves="3" seed="4"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .12  0 0 0 0 .16  0 0 0 0 .08  0 0 0 1.6 -0.55"/></filter></defs>
      <rect x="0" y="${top}" width="${W}" height="${H - top}" fill="${base}"/>
      <rect x="0" y="${top}" width="${W}" height="${H - top}" filter="url(#grassNoise${id})"/>`;
  }

  /* 遠山與道路 */
  function road() {
    return `
      <polygon points="0,470 40,452 90,466 140,440 200,462 250,446 310,468 360,450 390,460 390,500 0,500" fill="#2F4A3A"/>
      <polygon points="182,478 206,478 340,844 30,844" fill="#6F6A65"/>
      <polyline points="182,478 30,844" stroke="#EDE4D2" stroke-width="3" fill="none"/>
      <polyline points="206,478 340,844" stroke="#EDE4D2" stroke-width="3" fill="none"/>`;
  }

  /* 剪紙地面：鋸齒上緣＋米白描邊＋投影。inner 是被剪下來的內容 */
  function cutGround(top, inner, id = '') {
    const r = T.random(7);
    const pts = [[0, top + r.range(-3, 3)]];
    for (let x = 0; x < W;) { x += r.range(14, 30); pts.push([Math.min(x, W), top + r.range(-4, 4)]); }
    const edge = pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
    return `
      <defs>
        <clipPath id="groundClip${id}"><polygon points="${edge} ${W},${H} 0,${H}"/></clipPath>
        <filter id="groundShadow${id}" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="-3" stdDeviation="3" flood-color="#000" flood-opacity=".55"/></filter>
      </defs>
      <g filter="url(#groundShadow${id})"><g clip-path="url(#groundClip${id})">${inner}</g></g>
      <polyline points="${edge}" fill="none" stroke="#F6EBD6" stroke-width="1.6" opacity=".9"/>`;
  }

  /* 深色小車（從後面看，兩顆暖黃車燈） */
  function car(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="30" rx="30" ry="5" fill="#000" opacity=".45"/>
      <rect x="-24" y="-2" width="48" height="30" rx="7" fill="#2A2A30"/>
      <rect x="-17" y="-12" width="34" height="14" rx="5" fill="#34343C"/>
      <rect x="-13" y="-9" width="26" height="8" rx="2" fill="#4A4F60" opacity=".9"/>
      <circle cx="-14" cy="12" r="11" fill="#FFE9A8" opacity=".22"/>
      <circle cx="14" cy="12" r="11" fill="#FFE9A8" opacity=".22"/>
      <circle cx="-14" cy="12" r="4" fill="#FFE9A8"/>
      <circle cx="14" cy="12" r="4" fill="#FFE9A8"/>
      <rect x="-24" y="22" width="48" height="4" rx="1" fill="#1C1C22"/></g>`;
  }

  /* 組合整個場景 */
  T.drawScene = (container) => {
    const twinkles = [[300, 380, 6], [150, 40, 5], [60, 410, 4], [372, 300, 4]].map(([x, y, s]) => sparkle(x, y, s)).join('');
    container.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
        <defs><linearGradient id="shootGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF6E6" stop-opacity="0"/><stop offset="1" stop-color="#FFF6E6"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="#0C0A10"/>
        <g id="L-stars">${stars(1, 170, 0, 470)}${twinkles}</g>
        <g id="L-jup">${jupiter(40, 230, 230)}</g>
        <g id="L-sat">${saturn('S', 334, 178, 34)}</g>
        <g id="L-fx">
          <line x1="240" y1="318" x2="330" y2="300" stroke="#FFF6E6" stroke-width="1.5" opacity=".7"/>
          ${shootingStar(330, 120, 60, -12, 1)}${shootingStar(200, 60, 70, -14, 5.5)}
        </g>
        <g id="L-ground">
          ${cutGround(466, grass(470) + road())}
          <line class="dash" x1="194" y1="480" x2="186" y2="844" stroke="#E8B530" stroke-width="3" stroke-dasharray="14 16"/>
          <g id="car"><g class="bump">${car(178, 700, 0.9)}</g></g>
        </g>
      </svg>`;
  };

  /* ---------- 神秘行星（章節頁角落的小行星，夢中夢的入口） ---------- */
  T.mysteryPlanet = (r = 15) => `
    <svg viewBox="-40 -40 80 80" width="80" height="80" aria-hidden="true">
      <defs>
        <radialGradient id="mpBody" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#4B3F9E"/><stop offset=".55" stop-color="#1C1F4A"/><stop offset="1" stop-color="#07061A"/></radialGradient>
        <radialGradient id="mpGlow" cx="50%" cy="50%" r="50%"><stop offset=".45" stop-color="#F06BA8" stop-opacity=".35"/><stop offset="1" stop-color="#F06BA8" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="mp-float">
        <circle class="mp-pulse" r="${r * 2.4}" fill="url(#mpGlow)"/>
        <ellipse class="mp-orbit" rx="${r * 1.9}" ry="${r * .5}" fill="none" stroke="#F06BA8" stroke-width="1.2" stroke-dasharray="3 2" transform="rotate(-24)" opacity=".9"/>
        <circle r="${r}" fill="url(#mpBody)"/>
        <circle class="mp-pulse" cx="${r * .35}" cy="${-r * .3}" r="1.6" fill="#F06BA8"/>
      </g>
    </svg>`;

  /* ---------- 夢中夢的背景：上一層的地面倒掛在天上，神秘行星變成巨大的主角 ---------- */
  T.drawDream = (container) => {
    const ground = grass(470, 'N', '#3E4A6A') + `
      <polygon points="0,470 40,452 90,466 140,440 200,462 250,446 310,468 360,450 390,460 390,500 0,500" fill="#1F2A44"/>
      <polygon points="182,478 206,478 340,844 30,844" fill="#3A3850"/>
      <polyline points="182,478 30,844" stroke="#C9C2E0" stroke-width="3" fill="none"/>
      <polyline points="206,478 340,844" stroke="#C9C2E0" stroke-width="3" fill="none"/>
      <line class="dash" x1="194" y1="480" x2="186" y2="844" stroke="#F06BA8" stroke-width="3" stroke-dasharray="14 16"/>`;
    const twinkles = [[40, 560, 5], [350, 600, 4], [90, 250, 3]].map(([x, y, s]) => sparkle(x, y, s)).join('');
    container.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1F5E"/><stop offset=".55" stop-color="#12123A"/><stop offset="1" stop-color="#07061A"/></linearGradient>
          <radialGradient id="dpBody" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#5B4FB8"/><stop offset=".55" stop-color="#1C1F4A"/><stop offset="1" stop-color="#05041A"/></radialGradient>
          <radialGradient id="dpGlow" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#F06BA8" stop-opacity=".28"/><stop offset="1" stop-color="#F06BA8" stop-opacity="0"/></radialGradient>
          <clipPath id="dpFront"><rect x="-100" y="330" width="600" height="200"/></clipPath>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#nightSky)"/>
        ${stars(9, 220, 0, H)}${twinkles}
        <g class="d-rise"><g opacity=".55"><circle cx="356" cy="214" r="13" fill="#E2A66E"/><rect x="343" y="208" width="26" height="3" fill="#B9693A"/><rect x="343" y="216" width="26" height="2" fill="#A9572F"/></g></g>
        <g transform="translate(0 616) scale(1 -1)">${cutGround(466, ground, 'N')}</g>
        <g class="d-rise"><g class="px2">
          <circle cx="196" cy="330" r="190" fill="url(#dpGlow)"/>
          <g transform="rotate(-20 196 330)" opacity=".85">
            <ellipse class="mp-orbit" cx="196" cy="330" rx="230" ry="46" fill="none" stroke="#F06BA8" stroke-width="2" stroke-dasharray="6 3 1 3"/>
            <ellipse cx="196" cy="330" rx="205" ry="40" fill="none" stroke="#5AD0FF" stroke-opacity=".5" stroke-width="1.2"/>
          </g>
          <circle cx="196" cy="330" r="118" fill="url(#dpBody)"/>
          <g opacity=".25"><ellipse cx="196" cy="300" rx="110" ry="6" fill="#8E7BEA"/><ellipse cx="190" cy="348" rx="112" ry="9" fill="#8E7BEA"/><ellipse cx="200" cy="392" rx="96" ry="5" fill="#8E7BEA"/></g>
          <g clip-path="url(#dpFront)"><g transform="rotate(-20 196 330)">
            <ellipse class="mp-orbit" cx="196" cy="330" rx="230" ry="46" fill="none" stroke="#F06BA8" stroke-width="2" stroke-dasharray="6 3 1 3"/>
          </g></g>
          <circle class="mp-pulse" cx="236" cy="290" r="3" fill="#F06BA8"/>
        </g></g>
      </svg>`;
  };
})(window.TFN);
