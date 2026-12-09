/* ============================================================
 * countdown.js ── 倒數計算（一律用台北時間，不管看的人在哪個時區）
 *   daysLeft()          距離出發還有幾天（以日曆日計）
 *   secondsToMidnight() 距離台北午夜（數字換頁）還有幾秒
 *   display(days)       首頁要顯示的字：貼紙、大數字、單位
 * ============================================================ */

(function (T) {
  const DAY = 86400000;

  /* 把現在時間換成台北時間（之後一律用 getUTC* 讀取） */
  const taipeiNow = () => new Date(Date.now() + 8 * 3600000);

  T.daysLeft = () => {
    const n = taipeiNow();
    const today = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
    const start = Date.UTC(T.trip.year, T.trip.month - 1, T.trip.day);
    return Math.round((start - today) / DAY);
  };

  T.secondsToMidnight = () => {
    const n = taipeiNow();
    return 86400 - (n.getUTCHours() * 3600 + n.getUTCMinutes() * 60 + n.getUTCSeconds());
  };

  T.formatHMS = (sec) => {
    const p = (v) => String(v).padStart(2, '0');
    return `${p(Math.floor(sec / 3600))}:${p(Math.floor(sec / 60) % 60)}:${p(sec % 60)}`;
  };

  /* 出發前：「出發倒數 15 天」
   * 旅途中：「夢境中・第 2 層」
   * 結束後：「已經醒來 4 層」 */
  T.display = (days) => {
    if (days > 0) return { tag: '出發倒數', num: String(days), unit: '天' };
    if (days > -T.tripLength) return { tag: '夢境中・第', num: String(1 - days), unit: '層' };
    return { tag: '已經醒來', num: String(T.tripLength), unit: '層' };
  };

  T.lockedText = () => {
    const d = T.daysLeft();
    return d > 0 ? T.lockedMessage.replace('{days}', d) : T.lockedMessageAfter;
  };
})(window.TFN);
