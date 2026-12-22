/* ============================================================
 * ui.js ── 共用小工具
 *   $ / $$     選取元素
 *   ms()       動畫時間（使用者關閉動態效果時變成 1ms）
 *   fadeOut    元素依序淡出
 *   fadeIn     元素依序浮入
 *   slap       貼紙「啪」一聲拍上去
 *   toast      跳出提示貼紙
 *   fakeText   產生假字（給模糊區用，不含真實行程）
 * ============================================================ */

(function (T) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  T.$  = (sel) => document.querySelector(sel);
  T.$$ = (sel) => [...document.querySelectorAll(sel)];

  T.reduced = reduced;
  T.ms = (v) => (reduced ? 1 : v);

  T.EASE_OUT    = 'cubic-bezier(.2,.8,.2,1)';
  T.EASE_BOUNCE = 'cubic-bezier(.3,1.5,.5,1)';

  /* 依序淡出（往上浮＋模糊）。dir = 1 / -1 時改成往左右滑走 */
  T.fadeOut = (els, dir = 0) => Promise.all(els.map((el, k) =>
    el.animate(
      [{ opacity: 1, transform: 'none', filter: 'blur(0)' },
       { opacity: 0, transform: `translate(${dir * -30}px, ${dir ? 0 : 16}px)`, filter: 'blur(6px)' }],
      { duration: T.ms(240), delay: T.ms(k * 30), easing: 'ease-in', fill: 'forwards' }
    ).finished));

  /* 依序浮入。會先清掉 fadeOut 留下的狀態 */
  T.fadeIn = (els, dir = 0, baseDelay = 0) => {
    els.forEach((el, k) => {
      el.getAnimations().forEach((a) => { if (a.playState === 'finished') a.cancel(); });
      el.animate(
        [{ opacity: 0, transform: dir ? `translateX(${dir * 40}px)` : 'translateY(26px) rotate(-1deg)' },
         { opacity: 1, transform: 'none' }],
        { duration: T.ms(520), delay: T.ms(baseDelay + k * 70), easing: T.EASE_OUT, fill: 'backwards' });
    });
  };

  T.slap = (el, delay = 0, rot = -4) => el.animate(
    [{ opacity: 0, transform: `scale(1.7) rotate(${rot * 3}deg)` },
     { opacity: 1, transform: `scale(1) rotate(${rot}deg)` }],
    { duration: T.ms(380), delay: T.ms(delay), easing: T.EASE_BOUNCE, fill: 'backwards' });

  T.shake = (el) => {
    if (reduced) return;
    el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' },
                { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 280 });
  };

  T.toast = (msg, source) => {
    const t = T.$('#toast');
    t.textContent = msg;
    t.getAnimations().forEach((a) => a.cancel());
    t.animate(
      reduced
        ? [{ opacity: 0, transform: 'translateX(-50%)' },
           { opacity: 1, transform: 'translateX(-50%)', offset: 0.08 },
           { opacity: 1, transform: 'translateX(-50%)', offset: 0.88 },
           { opacity: 0, transform: 'translateX(-50%)' }]
        : [{ opacity: 0, transform: 'translateX(-50%) scale(1.5) rotate(-8deg)' },
           { opacity: 1, transform: 'translateX(-50%) scale(1) rotate(-2deg)', offset: .25 },
           { opacity: 1, transform: 'translateX(-50%) rotate(-2deg)', offset: .85 },
           { opacity: 0, transform: 'translateX(-50%) translateY(8px) rotate(-2deg)' }],
      { duration: 1900, easing: 'ease-out' });
    if (source) T.shake(source);
  };

  /* 可重複的亂數：同一個 seed 每次都產生一樣的結果，畫面才不會每次重整都變 */
  T.random = (seed) => {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.range = (lo, hi) => lo + next() * (hi - lo);
    next.int   = (lo, hi) => Math.floor(lo + next() * (hi - lo + 1));
    next.pick  = (arr) => arr[Math.floor(next() * arr.length)];
    return next;
  };

  /* 假字：從常用字隨機挑，模糊後看起來像真的內容 */
  const POOL = '的一是在不了有和人這中大為上個我以要他時來用們生到作地於出就分對成會可主發年動同工也能下過子說產種面而方後多定行學法所民得經十三之進著等部度家電力裡如水化高自二理起小物現實加量都兩體制機當使點從業本去把性好應開它合還因由其些然前外天四日那事平形相全表間樣與關各重新線內數正心反你明看原又麼利比或但質氣第向道此變條只沒結解問意建月無系很情者最立代想已通並提直題程展五果料象員位入常文總次品式活設及管特件長求老頭基資邊流級少圖統接知較將組見計別手角期根論運指幾九強放決被做必先回則任取據處給色光門即保治造百規熱領七口導器志世金增爭思術極交受聯什認六共權收證改清美再採轉更單風切打白教速花帶安場身車例真務具萬每目至達走積示議聲報完類八離華名確才科張信馬節話米整空元況今集溫傳土許步群石記需段界拉林律叫且究觀越織裝影算低持音眾書布復容兒須際商非驗連斷深難近千委素技備半辦青省列習響約支般史感勞便團往歷克何除消構稱太準精值號率族維劃選標寫存候毛親快效院查型眼王按格養易置派層片始卻專狀育廠識適屬圓包火住調滿局照參紅細引聽該價嚴龍飛';
  T.fakeText = (rnd, n) => Array.from({ length: n }, () => rnd.pick(POOL)).join('');
  T.fakeTime = (rnd) => `${rnd.pick('01')}${rnd.int(0, 9)}:${rnd.pick('0134')}${rnd.pick('05')}`;
})(window.TFN);
