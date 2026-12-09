/* ============================================================
 * coords.js ── 右上的遙測座標
 *
 * 首頁：依台北時間，每 cycleSec 秒從 D01 → D04 換一層（兩支手機會同步），
 *       換的時候被遮住的位數會亂跳一下再遮回去，列表裡對應的那一列日期會亮起。
 * 章節頁：固定顯示該層。
 * 預告期只顯示到「台北」這個精度，所以四層的明碼部分一樣，只有標籤和亂碼不同。
 * 正式版（12/25 後）改成顯示目前／下一站的真座標。
 * ============================================================ */

(function (T) {
  const DIGITS = '0123456789';
  let timer = null;

  /* 把 █ 換成隨機數字（解碼中的樣子） */
  const scramble = (s) => s.replace(/█/g, () => DIGITS[Math.floor(Math.random() * 10)]);

  /* 畫出三行：標籤、緯度、經度 */
  function paint(el, label, lat, lng) {
    const mask = (t) => t.replace(/█/g, '<i class="m"></i>');   // 遮住的位數畫成半透明小方塊
    el.innerHTML = `<span class="c-label">${label}</span><span>${mask(lat)}</span><span>${mask(lng)}</span>`;
  }

  /* 換字動畫：約 0.5 秒亂跳，最後停回 █ */
  T.showCoord = (el, label, opts = {}) => {
    const { lat, lng } = T.coords;
    clearInterval(timer);
    if (opts.dream) { paint(el, label, 'N ??°??′??″', 'E ???°??′??″'); return; }   // 夢裡沒有座標
    if (T.reduced || opts.instant) { paint(el, label, lat, lng); return; }
    let n = 0;
    timer = setInterval(() => {
      n++;
      if (n > 6) { clearInterval(timer); paint(el, label, lat, lng); return; }
      paint(el, label, scramble(lat), scramble(lng));
    }, 80);
  };

  /* 首頁現在輪到第幾層（0–3），用台北時間算 */
  T.coordSlot = () => {
    const sec = Math.floor((Date.now() + 8 * 3600000) / 1000);
    return Math.floor(sec / T.coords.cycleSec) % T.days.length;
  };

  T.coordLabel = (i) => `D${T.days[i].n} · ${T.days[i].name}`;
})(window.TFN);
