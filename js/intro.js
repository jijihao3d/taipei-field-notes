/* ============================================================
 * intro.js ── 開場動畫（約 3 秒，點一下或按任意鍵略過）
 *
 * 時間軸（毫秒）
 *     0   打字：TAIPEI / FIELD NOTES、2026.12.25 — 12.28
 *  1000   星空亮起
 *  1100   木星從下方升起，黑幕淡出
 *  1350   土星滑進來
 *  1650   剪紙地面彈上來
 *  2050   大數字出現，從 99 倒數到今天的天數
 *  2150   「出發倒數」貼紙拍上、計程車開進畫面、上排儀表亮起
 *  2600   標題、副標、四天列表依序出現
 *  3100   底部分頁升起
 * 想調整節奏，改下面每一行的 delay / duration。
 * ============================================================ */

(function (T) {
  const { $, $$ } = T;

  T.playIntro = (finalState, onDone) => {
    const anims = [];
    let typer, counter, skipped = false;

    const play = (el, keyframes, opts) => {
      const a = el.animate(keyframes, Object.assign({ fill: 'backwards', easing: T.EASE_OUT }, opts));
      anims.push(a);
      return a;
    };

    /* 1. 打字 */
    const line1 = 'TAIPEI / FIELD NOTES', line2 = '2026.12.25 — 12.28';
    let k = 0;
    typer = setInterval(() => {
      k++;
      $('#i1').textContent = line1.slice(0, k);
      if (k > line1.length) $('#i2').textContent = line2.slice(0, k - line1.length);
      if (k > line1.length + line2.length) clearInterval(typer);
    }, 28);

    /* 2. 場景各層進場 */
    const intro = $('#intro');
    play(intro, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 1150, fill: 'forwards', easing: 'ease-in' })
      .onfinish = () => intro.remove();
    play($('#L-stars'),  [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 1000 });
    play($('#L-jup'),    [{ transform: 'translateY(380px)' }, { transform: 'none' }], { duration: 1100, delay: 1100 });
    play($('#L-sat'),    [{ transform: 'translate(150px,-60px)' }, { transform: 'none' }], { duration: 1000, delay: 1350 });
    play($('#L-ground'), [{ transform: 'translateY(420px)' }, { transform: 'none' }], { duration: 800, delay: 1650, easing: 'cubic-bezier(.2,1.25,.4,1)' });
    play($('#taxi'),     [{ transform: 'translate(0,-220px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 2150 });
    play($('#film'),     [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1100 });

    /* 3. 首頁的字與貼紙 */
    play($('#tag'), [{ opacity: 0, transform: 'scale(1.8) rotate(-14deg)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 2150, easing: T.EASE_BOUNCE });
    $$('#clock, #coord').forEach((e, n) => play(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 2250 + n * 80 }));
    play($('.numwrap'), [{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 2050, easing: T.EASE_BOUNCE });
    play($('#unit'),    [{ opacity: 0, transform: 'scale(2) rotate(30deg)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 2900, easing: T.EASE_BOUNCE });
    play($('.ttl'),     [{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 2600 });
    play($('.strip'),   [{ opacity: 0, transform: 'translateX(-80px) rotate(-3deg)' }, { opacity: 1, transform: 'rotate(-3deg)' }], { duration: 500, delay: 2750 });
    play($('.listwrap'),    [{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 2850 });
    $$('.drow').forEach((e, n) => play(e, [{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 3000 + n * 80 }));
    play($('#nav'), [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 500, delay: 3100 });

    /* 4. 大數字從 99 倒數到今天的天數 */
    const num = $('#num');
    if (/^\d+$/.test(finalState.num)) {
      const from = 99, to = +finalState.num, t0 = performance.now() + 2100, dur = 900;
      const step = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
        num.textContent = String(Math.round(from + (to - from) * e));
        if (p < 1 && !skipped) counter = requestAnimationFrame(step);
        else num.textContent = finalState.num;
      };
      counter = requestAnimationFrame(step);
    }

    /* 略過：所有動畫直接跳到結尾 */
    const skip = () => {
      if (skipped) return;
      skipped = true;
      clearInterval(typer);
      cancelAnimationFrame(counter);
      anims.forEach((a) => { try { a.finish(); } catch (e) { /* 已結束 */ } });
      const i = $('#intro'); if (i) i.remove();
      onDone && onDone();
    };
    $('#stage').addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, { once: true });
  };
})(window.TFN);
