/* ============================================================
 * scene.js ── 背景場景（S5.1 復古太空拼貼）
 *
 * 畫布是 390 × 844 的 SVG，由下往上分成幾層：
 *   L-stars   星空＋閃爍的星芒
 *   L-jup     木星（圖片 assets/jupiter.webp）
 *   L-sat     土星（向量）
 *   L-fx      流星
 *   L-ground  剪紙地面：草地、遠山、道路、計程車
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

  /* 木星：先算好的圖片，只做漂移動畫（即時濾鏡在手機上太吃效能） */
  function jupiter() {
    return `<g class="px1"><image href="assets/jupiter.webp" x="-195" y="-5" width="470" height="470"/></g>`;
  }

  /* 土星：球體＋四圈環。環分成「後半」和「前半」兩次畫，看起來才會繞過球體 */
  function saturn(id, cx, cy, r, rot = -18) {
    const ringColors = ['#5A3A22', '#C99A62', '#E9CFA0', '#8C6038'];
    const rx = r * 2.1, ry = r * .42;
    const rings = ringColors.map((c, i) =>
      `<ellipse cx="${cx}" cy="${cy}" rx="${(rx - i * r * .12).toFixed(1)}" ry="${(ry - i * r * .03).toFixed(1)}" fill="none" stroke="${c}" stroke-width="${(r * .1).toFixed(1)}"/>`).join('');
    return `
      <defs>
        <radialGradient id="body${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#F7D9A2"/><stop offset=".6" stop-color="#E7A65A"/><stop offset="1" stop-color="#B8682E"/></radialGradient>
        <clipPath id="front${id}"><rect x="${cx - rx - 20}" y="${cy}" width="${2 * rx + 40}" height="${ry + 20}"/></clipPath>
        <pattern id="bands${id}" width="${r}" height="${(r * .09).toFixed(1)}" patternUnits="userSpaceOnUse"><rect width="${r}" height="${(r * .045).toFixed(1)}" fill="#000" opacity=".07"/></pattern>
      </defs>
      <g class="px2"><g transform="rotate(${rot} ${cx} ${cy})"><g class="wob">
        <g opacity=".9">${rings}</g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#body${id})"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bands${id})"/>
        <g clip-path="url(#front${id})">${rings}</g>
      </g></g></g>`;
  }

  /* 流星 */
  function shootingStar(x, y, dx, dy, delay) {
    return `<g class="shoot" style="animation-delay:${delay}s"><line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="url(#shootGrad)" stroke-width="1.6" stroke-linecap="round"/></g>`;
  }

  /* 草地：底色＋雜訊紋理 */
  function grass(top) {
    return `
      <defs><filter id="grassNoise"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.35" numOctaves="3" seed="4"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .12  0 0 0 0 .16  0 0 0 0 .08  0 0 0 1.6 -0.55"/></filter></defs>
      <rect x="0" y="${top}" width="${W}" height="${H - top}" fill="#7E8F62"/>
      <rect x="0" y="${top}" width="${W}" height="${H - top}" filter="url(#grassNoise)"/>`;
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
  function cutGround(top, inner) {
    const r = T.random(7);
    const pts = [[0, top + r.range(-3, 3)]];
    for (let x = 0; x < W;) { x += r.range(14, 30); pts.push([Math.min(x, W), top + r.range(-4, 4)]); }
    const edge = pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
    return `
      <defs>
        <clipPath id="groundClip"><polygon points="${edge} ${W},${H} 0,${H}"/></clipPath>
        <filter id="groundShadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="-3" stdDeviation="3" flood-color="#000" flood-opacity=".55"/></filter>
      </defs>
      <g filter="url(#groundShadow)"><g clip-path="url(#groundClip)">${inner}</g></g>
      <polyline points="${edge}" fill="none" stroke="#F6EBD6" stroke-width="1.6" opacity=".9"/>`;
  }

  /* 黃色計程車 */
  function taxi(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="36" rx="34" ry="5" fill="#000" opacity=".45"/>
      <rect x="-28" y="6" width="56" height="30" rx="5" fill="#F2B630"/>
      <rect x="-22" y="-6" width="44" height="16" rx="5" fill="#E9A920"/>
      <rect x="-18" y="-3" width="36" height="10" rx="2" fill="#3A3A40"/>
      <rect x="-8" y="-12" width="16" height="6" rx="2" fill="#F6EBD6"/>
      <rect x="-26" y="14" width="8" height="6" rx="1" fill="#D22F25"/>
      <rect x="18" y="14" width="8" height="6" rx="1" fill="#D22F25"/>
      <rect x="-9" y="24" width="18" height="7" fill="#F6EBD6"/>
      <rect x="-28" y="31" width="56" height="4" fill="#C98E1A"/></g>`;
  }

  /* 組合整個場景 */
  T.drawScene = (container) => {
    const twinkles = [[300, 380, 6], [150, 40, 5], [60, 410, 4], [372, 300, 4]].map(([x, y, s]) => sparkle(x, y, s)).join('');
    container.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
        <defs><linearGradient id="shootGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF6E6" stop-opacity="0"/><stop offset="1" stop-color="#FFF6E6"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="#0C0A10"/>
        <g id="L-stars">${stars(1, 170, 0, 470)}${twinkles}</g>
        <g id="L-jup">${jupiter()}</g>
        <g id="L-sat">${saturn('S', 334, 178, 34)}</g>
        <g id="L-fx">
          <line x1="240" y1="318" x2="330" y2="300" stroke="#FFF6E6" stroke-width="1.5" opacity=".7"/>
          ${shootingStar(330, 120, 60, -12, 1)}${shootingStar(200, 60, 70, -14, 5.5)}
        </g>
        <g id="L-ground">
          ${cutGround(466, grass(470) + road())}
          <line class="dash" x1="194" y1="480" x2="186" y2="844" stroke="#E8B530" stroke-width="3" stroke-dasharray="14 16"/>
          <g id="taxi"><g class="bump">${taxi(178, 700, 0.9)}</g></g>
        </g>
      </svg>`;
  };
})(window.TFN);
