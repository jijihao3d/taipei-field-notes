/* ============================================================
 * countdown.js ── 倒數計算（一律用台北時間，不管看的人在哪個時區）
 *   daysLeft()          距離出發還有幾天（以日曆日計）
 *   secondsToMidnight() 距離台北午夜（數字換頁）還有幾秒
 *   display(days)       首頁要顯示的字：貼紙、大數字、單位
 * ============================================================ */

(function (T) {
  const DAY = 86400000;

  /* 現在時間。測試用：網址加 ?now=2026-12-25T17:30（台北時間）就能看旅途中／結束後的樣子 */
  const fake = (location.search.match(/[?&]now=([\d\-T:]+)/) || [])[1];
  const offset = fake ? Date.parse((fake.length === 10 ? fake + 'T00:00' : fake) + ':00+08:00') - Date.now() : 0;
  T.now = () => Date.now() + (isNaN(offset) ? 0 : offset);

  /* 把現在時間換成台北時間（之後一律用 getUTC* 讀取） */
  const taipeiNow = () => new Date(T.now() + 8 * 3600000);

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

  /* 旅途行程日：出發解鎖維持 12/25 00:00，但 12/26–12/29 凌晨 00:00–03:59 延續前一晚（宵夜與夢中夢不跳天） */
  const tripNow = () => {
    const n = taipeiNow();
    const startMs = Date.UTC(T.trip.year, T.trip.month - 1, T.trip.day);
    return n.getTime() >= startMs ? new Date(n.getTime() - 4 * 3600000) : n;
  };
  const tripDaysLeft = () => {
    const n = tripNow();
    const today = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
    const start = Date.UTC(T.trip.year, T.trip.month - 1, T.trip.day);
    return Math.round((start - today) / DAY);
  };

  /* 三個時期：before 出發前｜during 旅途中｜after 結束後 */
  T.phase = (days) => {
    const d = days === undefined ? tripDaysLeft() : (days > 0 ? days : tripDaysLeft());
    return d > 0 ? 'before' : d > -T.tripLength ? 'during' : 'after';
  };
  T.layerToday = (days) => 1 - (days === undefined ? tripDaysLeft() : (days > 0 ? days : tripDaysLeft()));     // 旅途中今天是第幾層

  /* 出發前：「出發倒數 8 天」
   * 旅途中：「下潛中 01 序之夢」
   * 結束後：「醒了 4 層」 */
  T.display = (days) => {
    const ph = T.phase(days);
    if (ph === 'before') return { tag: '出發倒數', num: String(days), unit: '天' };
    if (ph === 'during') { const i = T.layerToday(days); return { tag: '下潛中', num: String(i).padStart(2, '0'), unit: T.days[i - 1].name }; }
    return { tag: '醒了', num: String(T.tripLength), unit: '層' };
  };

  /* 旅途中：今天走到哪一站（時間＋打勾＋跳過一起算）
   *   cur      目前正在進行的最後一站（顯示「現在」）
   *   next     下一站（還沒完成且還沒跳過的第一站）
   *   overdue  過了預計時間 10 分鐘仍未打勾 → 貼紙換「該出發了」（逾時 30 分或離下一站剩 10 分自動推進；彈性站不觸發）
   *   leftSec  距離下一站還有幾秒（負值＝已逾時；無鐘點站點為 null）
   *   untimed  true＝無明確鐘點的尾站（如「晚餐後 23 喜劇」）
   * 時間寫「中午」算 12:00 */
  T.stopMin = (t) => { if (t === '中午') return 720; const m = String(t).match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  T.whereNow = (i = T.layerToday()) => {
    if (T.phase() !== 'during' || i !== T.layerToday() || !T.itinerary[i]) return null;
    const n = taipeiNow();
    const rolled = n.getUTCHours() < 4 && (n.getTime() >= Date.UTC(T.trip.year, T.trip.month - 1, T.trip.day) + DAY);
    const nowSec = (n.getUTCHours() + (rolled ? 24 : 0)) * 3600 + n.getUTCMinutes() * 60 + n.getUTCSeconds();
    const now = nowSec / 60;
    const stops = T.itinerary[i].timeline;

    let next = -1, lastTimedIdx = -1;
    stops.forEach((it, k) => { if (T.stopMin(it.t) !== null) lastTimedIdx = k; });
    for (let k = 0; k < stops.length; k++) {
      const it = stops[k], id = `d${i}-t${k}`;
      const m = T.stopMin(it.t);
      if (m === null || T.isSkipped(id)) continue;
      let nextTimedMin = null;
      for (let j = k + 1; j < stops.length; j++) {
        if (T.isSkipped(`d${i}-t${j}`)) continue;
        const jm = T.stopMin(stops[j].t);
        if (jm !== null) { nextTimedMin = jm; break; }
      }
      const grace = it.s === 'optional' ? m
        : (nextTimedMin !== null ? Math.min(m + 30, Math.max(m + 10, nextTimedMin - 10)) : m + 30);
      if (!T.isDone(id) && now < grace) { next = k; break; }
    }
    let untimed = false;
    if (next < 0) {
      for (let k = lastTimedIdx + 1; k < stops.length; k++) {
        const id = `d${i}-t${k}`;
        if (!T.isSkipped(id) && !T.isDone(id)) { next = k; untimed = true; break; }
      }
    }
    let cur = -1;
    const limit = next >= 0 ? next : stops.length;
    for (let k = 0; k < limit; k++) {
      const it = stops[k], id = `d${i}-t${k}`;
      if (T.isSkipped(id)) continue;
      const m = T.stopMin(it.t);
      if (m !== null && (m <= now || (T.isDone(id) && m - now <= 60))) cur = k;
      else if (m === null && T.isDone(id)) cur = k;
    }
    const nextMin = next >= 0 && !untimed ? T.stopMin(stops[next].t) : null;
    const overdue = next >= 0 && !untimed && nextMin !== null && now >= nextMin + 10;
    const leftSec = next >= 0 && !untimed && nextMin !== null ? Math.round(nextMin * 60 - nowSec) : null;
    return { cur, next, overdue, leftSec, untimed, stops };
  };

  /* 旅途中左上時鐘：統一倒數到「下一站」（無鐘點站點不顯示倒數秒數） */
  T.nextClock = () => {
    const w = T.whereNow();
    if (!w || w.next < 0 || w.leftSec === null) return null;
    const it = w.stops[w.next];
    return { name: it.short || it.name, left: w.leftSec, overdue: w.overdue };
  };

  /* 左上任務時鐘：到 12/25 00:00（台北）解鎖還剩多久，格式 T–天:時:分:秒；解鎖後變成 T+ */
  T.missionClock = () => {
    const unlock = Date.UTC(T.trip.year, T.trip.month - 1, T.trip.day) - 8 * 3600000;   // 台北 00:00
    let diff = Math.round((unlock - T.now()) / 1000);
    const sign = diff >= 0 ? '–' : '+';
    diff = Math.abs(diff);
    const p = (v) => String(v).padStart(2, '0');
    return `T${sign}${p(Math.floor(diff / 86400))}:${p(Math.floor(diff / 3600) % 24)}:${p(Math.floor(diff / 60) % 60)}:${p(diff % 60)}`;
  };

  T.lockedText = () => {
    const d = T.daysLeft();
    return d > 0 ? T.lockedMessage.replace('{days}', d) : T.lockedMessageAfter;
  };
})(window.TFN);
