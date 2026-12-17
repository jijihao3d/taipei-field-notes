/* ============================================================
 * coords.js ── 右上的遙測座標
 *
 * 首頁：依台北時間，每 cycleSec 秒從 D01 → D04 換一層（兩支手機會同步），
 *       換的時候被遮住的位數會亂跳一下再遮回去，列表裡對應的那一列日期會亮起。
 * 章節頁：固定顯示該層。
 * 已公開的層會解碼成真的位置（js/itinerary.js 的 tags.at）；還沒公開的層只顯示到「台北」，其他位數遮住。
 * ============================================================ */

(function (T) {
  const DIGITS = '0123456789';
  let timer = null;

  /* 把 █ 換成隨機數字（解碼中的樣子） */
  const scramble = (s) => s.replace(/█/g, () => DIGITS[Math.floor(Math.random() * 10)]);

  /* 畫出三行：標籤、緯度、經度 */
  function paint(el, label, lat, lng) {
    const mask = (t) => t.replace(/█/g, '<i class="m"></i>');   // 遮住的位數畫成半透明小方塊
    el.innerHTML = `${label ? `<span class="c-label">${label}</span>` : ''}<span>${mask(lat)}</span><span>${mask(lng)}</span>`;
  }

  /* 換字動畫：約 0.5 秒亂跳，最後停回 █ */
  /* 十進位度數 → 「N 25°03′09″」 */
  const dms = (v, pos, neg, w) => {
    const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60);
    const [mm, ss] = s === 60 ? [m + 1, 0] : [m, s];
    return `${v >= 0 ? pos : neg} ${String(d).padStart(w, '0')}°${String(mm).padStart(2, '0')}′${String(ss).padStart(2, '0')}″`;
  };

  /* opts.at = [緯度, 經度]：已公開的層，解碼成真的位置；沒有就用遮住的預設值 */
  T.showCoord = (el, label, opts = {}) => {
    const at = opts.at;
    const lat = at ? dms(at[0], 'N', 'S', 2) : T.coords.lat;
    const lng = at ? dms(at[1], 'E', 'W', 3) : T.coords.lng;
    // 度數不動，只讓分、秒亂跳
    const scrambleAll = at ? (t) => t.replace(/°.*$/, (m) => m.replace(/\d/g, () => DIGITS[Math.floor(Math.random() * 10)])) : scramble;
    clearInterval(timer);
    if (opts.dream) { paint(el, label, 'N ??°??′??″', 'E ???°??′??″'); return; }   // 夢裡沒有座標
    if (T.reduced || opts.instant) { paint(el, label, lat, lng); return; }
    let n = 0;
    timer = setInterval(() => {
      n++;
      if (n > 6) { clearInterval(timer); paint(el, label, lat, lng); return; }
      paint(el, label, scrambleAll(lat), scrambleAll(lng));
    }, 80);
  };

  /* 首頁現在輪到第幾層（0–3），用台北時間算 */
  T.coordSlot = () => {
    const sec = Math.floor((Date.now() + 8 * 3600000) / 1000);
    return Math.floor(sec / T.coords.cycleSec) % T.days.length;
  };

  T.coordLabel = () => '';   // 首頁不顯示標籤：輪到哪一層，看列表裡亮起的那一列
})(window.TFN);
