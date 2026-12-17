/* ============================================================
 * config.js ── 行程設定（最常改的檔案）
 *
 * 要改日期、四層夢境的名字或描述，只要改這裡。
 * 已公開的行程內容寫在 js/itinerary.js；這裡只放名字與描述。
 * 還沒公開的層（目前第三、四層）不要把真的地點寫進來：原始碼任何人都看得到。
 * ============================================================ */

window.TFN = {

  /* 出發日（台北時間）。倒數天數以這天 00:00 為準 */
  trip: { year: 2026, month: 12, day: 25 },

  /* 行程共幾天（出發後首頁會顯示「夢境中・第 N 層」） */
  tripLength: 4,

  /* 鎖住的東西被點到時顯示的字。{days} 會換成剩餘天數 */
  lockedMessage: '12/25 解鎖・還有 {days} 天',
  lockedMessageAfter: '即將更新，再等一下',

  /* 四天＝四層夢境
   *   n      章節大數字
   *   date   顯示的日期
   *   layer  層名（貼紙）
   *   name   夢境名（大標題）
   *   hue    進入章節時背景的色相旋轉（0–360 度）
   *   mood   一句描述
   *   cards  這一天還沒公開時，顯示幾張模糊的行程卡
   *   draft  true＝名字還是暫名（畫面會貼一張「暫名」） */
  days: [
    { n: '01', date: '12/25（五）', layer: '第一層', name: '序之夢',   hue: 195, cards: 1, draft: true,
      mood: '在台中先做一場暖身的夢：比薩、溫室、昭和布丁和唱片，吃完晚餐再北上。' },
    { n: '02', date: '12/26（六）', layer: '第二層', name: '南之夢',   hue: 290, cards: 1,
      mood: '記憶被收在牆裡；穿過市場、山坡上的聚落和地下漫畫，夜裡去聽一場演出。' },
    { n: '03', date: '12/27（日）', layer: '第三層', name: '城之夢',   hue: 0,   cards: 3,
      mood: '紅磚漂在雲上，午後的時間會融化。' },
    { n: '04', date: '12/28（一）', layer: '第四層', name: '山之夢',   hue: 95,  cards: 3,
      mood: '爬到最高的地方，就能看見整座城的形狀，然後醒來。' },
  ],

  /* 夢中夢：前三晚可選的夜間支線（不是第五層）
   * 首頁看不到它；它藏在各層的一顆神秘行星裡，點了才進得去。
   * 預告期間描述一律模糊，這裡「不要」寫任何真實內容。
   *   nights   哪幾層的晚上有夢中夢（要四層都有就改成 [1, 2, 3, 4]）
   *   planets  神秘行星在各層的位置（x, y 以 390 寬的設計稿為準） */
  night: {
    name: '夢中夢',
    nights: [1, 2, 3],
    planets: { 1: { x: 318, y: 238 }, 2: { x: 350, y: 184 }, 3: { x: 346, y: 330 } },
    lockedMessage: '夢中夢・12/25 解鎖',
  },

  /* 右上遙測座標
   * 預告期只公開「台北」這一層（度＋分的十位，約 17 km），其他位數用 █ 遮住。
   * 原始碼公開，所以這裡「不能」放任何地點的真實座標，也不要放住處。
   *   lat / lng   要顯示的明碼部分，█ 是遮住的位數
   *   cycleSec    首頁每幾秒換到下一層 */
  coords: {
    lat: 'N 25°0█′██″',
    lng: 'E 121°3█′██″',
    cycleSec: 2,
  },

  /* 記帳（js/ledger.js；後端在 apps-script/Code.gs，設定步驟寫在那個檔案最上面）
   *   endpoint  Apps Script 部署後的「網頁應用程式網址」。空白＝還沒接上，帳只會存在各自手機
   *   members   一起分帳的人（順序＝畫面上的順序；名字最後一個字會放進圓圈）
   *   defaultSplit  新增一筆時「誰要分」預設勾哪些人
   *   passHint  輸入通關密語時的提示
   *   site      正式網址（Claude 預覽頁連不到 Google，會提示改用這個網址記帳）
   * 通關密語「不要」寫在這裡：原始碼是公開的。 */
  ledger: {
    endpoint: 'https://script.google.com/macros/s/AKfycbyVwa1hU8zeTEsWxFbRwd-nt09Old8TRLZfC0sHmv51pSnF8ERg7dsT0_VUn1F5sWTQbg/exec',
    members: ['志豪', '采權', '宜潔', '雅婷'],
    defaultSplit: ['志豪', '采權', '宜潔'],
    passHint: '問志豪',
    site: 'https://jijihao3d.github.io/taipei-field-notes/',
  },
};
