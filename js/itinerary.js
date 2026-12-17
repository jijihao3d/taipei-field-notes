/* ============================================================
 * itinerary.js ── 已公開的行程內容（目前：第一層、第二層）
 *
 * 要改行程就改這個檔案。每一天：
 *   area       城市（探索的地圖搜尋會加上它）
 *   tags       首頁列表輪流解碼的關鍵字：每組三個字詞（要短，一行放得下）
 *              at＝右上座標解碼後顯示的位置（大約位置，裝飾用；導航請用地圖連結）
 *   timeline   時間軸（每天主頁顯示的順序）
 *   meals      餐飲二選一的分支（沒有就省略）
 *   explore    彈性探索的候選點，依區域／類型分組（「探索」分頁顯示）
 *
 * 時間軸每一站的欄位：
 *   t        建議時間（字串，區間就好，不要逐分鐘）
 *   name     名稱
 *   s        狀態：anchor 固定時間｜main 主線｜optional 彈性｜meal 餐飲｜transfer 移動｜night 夢中夢
 *   pending  true＝營業時間、連假或檔期還沒確認（畫面會蓋「待確認」）
 *   note     一句備註
 *   stay     建議停留
 *   info     展開後看到的資訊：[標籤, 內容] 的陣列
 *   map      地圖搜尋用的字串（不要放自己猜的座標）
 *   url      官網
 *   explore  這一站要接到哪一組探索（填 explore 裡的 id）
 *
 * 探索候選的欄位：name、type、map、url（note、pending、hint 只給自己看，畫面不顯示）
 * 沒核實的地址、展期、營業時間，寫進 note 並標 pending，不要寫成確定的樣子。
 * ============================================================ */

(function (T) {
  T.itinerary = {

    /* ---------------- 第一層・序之夢（暫名）｜12/25（五）台中 ---------------- */
    1: {
      area: '台中',
      tags: [
        { w: '比薩・植物園・昭和布丁', at: [24.1572, 120.6662] },
        { w: '冰火山・唱片・魚火巷',   at: [24.1441, 120.6801] },
      ],
      timeline: [
        { t: '中午', name: 'Amore Pizzeria Napoletana', s: 'main', map: 'Amore Pizzeria Napoletana 台中' },
        { t: '13:30', name: '科博館植物園', s: 'main', map: '國立自然科學博物館 植物園' },
        { t: '14:40', name: '韭桃 momo coffee', s: 'main', note: '昭和布丁', map: '韭桃 momo coffee 台中' },
        { t: '15:35', name: '冰火山', s: 'main', map: '冰火山 台中' },
        { t: '16:00', name: '老頭唱片', s: 'main', note: '17:00 打烊',
          info: [['地址', '台中市中區民族路 92 號 7 樓'], ['電話', '04-2280-0882']],
          map: '老頭音樂 台中市中區民族路92號', url: 'https://www.lowrecordstw.com/pages/about-us' },
        { t: '16:45', name: '彈性時間', s: 'optional', explore: 'd1-b' },
        { t: '18:00', name: '魚火巷', s: 'anchor', note: '晚餐',
          info: [['地址', '台中市西區民權路 229 巷 35 號']], map: '魚火巷 台中市西區民權路229巷35號' },
        { t: '晚餐後', name: '回台北', s: 'transfer' },
      ],
      explore: [
        { id: 'd1-a', title: '植物園／咖啡之後', hint: '擇 0–1，展名是過去討論的候選，未確認 12/25 仍在展', items: [
          { name: '夕日裡的花心鬼', type: '候選空間', pending: true, note: '實際開放與當期內容待確認' },
          { name: 'TokuToku-Matcha & Coffee', type: '抹茶・咖啡' },
          { name: '悠寂庵 Yo Chi En', type: '抹茶' },
          { name: '本冊圖書館', type: '獨立閱讀空間' },
          { name: '梓書房', type: '書店' },
          { name: 'ZASSO 草也', type: '小型展覽', pending: true, note: '曾討論《稿紙 A Sheet in Progress》' },
          { name: '月臨畫廊 Moon Gallery', type: '藝廊', pending: true, note: '曾討論《森境中的精靈絮語》' },
          { name: '雨果曐 Gallery', type: '藝廊', pending: true, note: '曾討論《如果能在畫中相擁》' },
          { name: '綠光 Gallery 2號', type: '小型藝廊' },
          { name: '現代畫廊 Modern Art Gallery', type: '藝廊' },
          { name: '臻品藝術中心', type: '藝術空間' },
        ] },
        { id: 'd1-b', title: '老頭唱片 → 魚火巷', hint: '短暫探索，保留移動緩衝', items: [
          { name: '酷庫 kuku（酷庫古物）', type: '復古文物・老物' },
          { name: '昭和館日本美術', type: '日本美術・古物' },
          { name: '潮返書店', type: '書店' },
          { name: '莞洱 Wanderer Vintage', type: '古著・老物' },
          { name: '臺中州廳', type: '歷史建築', note: '外觀探索' },
          { name: '臺中市役所', type: '歷史建築', pending: true, note: '室內開放待確認' },
          { name: '柳川水岸', type: '戶外散步' },
          { name: '白水 SpringBao', type: '指定候選' },
        ] },
      ],
    },

    /* ---------------- 第二層・南之夢｜12/26（六）景美 → 公館／師大 → 南港 ---------------- */
    2: {
      area: '台北',
      tags: [
        { w: '人權園區・水源市場・寶藏巖',  at: [24.9906, 121.5393] },
        { w: '女書店・Mangasick・TERA',    at: [25.0527, 121.5986] },
      ],
      timeline: [
        { t: '09:45', name: '白色恐怖景美紀念園區', s: 'main',
          info: [['地址', '新北市新店區復興路 131 號'], ['開放', '週二至週日 09:00–17:00']],
          map: '白色恐怖景美紀念園區', url: 'https://www.nhrm.gov.tw/' },
        { t: '10:30', name: '園區導覽', s: 'anchor', note: '服務中心一樓集合' },
        { t: '12:40', name: '水源市場', s: 'main', note: '午餐',
          info: [['地址', '台北市中正區羅斯福路四段 92 號']], map: '水源市場 羅斯福路四段92號' },
        { t: '13:50', name: '寶藏巖', s: 'main', explore: 'd2-in',
          info: [['地址', '台北市中正區汀州路三段 230 巷 14 弄 2 號'], ['開放', '室內 11:00–18:00，週一休']],
          map: '寶藏巖國際藝術村', url: 'https://www.artistvillage.org/visit.php' },
        { t: '15:00', name: '女書店＋女巫店', s: 'main',
          info: [['地址', '台北市大安區新生南路三段 56 巷 7 號']], map: '女書店 新生南路三段56巷7號' },
        { t: '16:10', name: 'Mangasick', s: 'main', note: '另類漫畫',
          info: [['地址', '台北市中正區羅斯福路三段 244 巷 10 弄 2 號 B1']], map: 'Mangasick 台北', url: 'https://www.mangasick.com/' },
        { t: '17:00', name: '彈性時間', s: 'optional', explore: 'd2-a' },
        { t: '19:00', name: 'Legacy TERA', s: 'anchor', note: '演出',
          info: [['地址', '台北市南港區市民大道八段 99 號'], ['交通', '昆陽站 4 號出口，走 8 分']],
          map: 'Legacy TERA 北流', url: 'https://www.legacy.com.tw/page/site/' },
      ],
      meals: {
        title: '晚餐',
        options: [
          { tag: '演出前', name: '台南阿明炒鱔魚店',
            info: [['地址', '台北市大安區延吉街 131 巷 2 弄 5 號'], ['營業', '16:30–21:00']], map: '台南阿明炒鱔魚 延吉街' },
          { tag: '散場後', name: '帝王食補世貿店',
            info: [['地址', '台北市南港區忠孝東路七段 633 號'], ['營業', '16:00–01:00']], map: '帝王食補 世貿店 南港' },
        ],
      },
      explore: [
        { id: 'd2-in', title: '寶藏巖裡面', hint: '在村裡順路看，不另外移動', items: [
          { name: '《蔓生・衍續》竹圍工作室的根系網絡與文化實踐', type: '展覽', pending: true, note: '過往查詢展期涵蓋 12/26' },
          { name: '《開箱・連線》文化中的移動與駐地', type: '展覽', pending: true, note: '過往查詢展期涵蓋 12/26' },
          { name: '銀鹽專科', type: '底片攝影・暗房' },
          { name: '尖蚪', type: '咖啡・藝文空間' },
          { name: '下手上手', type: '羊毛氈・複合媒材' },
          { name: '陳治旭工藝美術創作', type: '剪紙・木作・裝置' },
        ] },
        { id: 'd2-a', title: '公館／台電大樓：順路短停', items: [
          { name: '唐山書店', type: '獨立出版・人文社科' },
          { name: '茉莉二手書店・影音館', type: '二手黑膠・CD・DVD', note: '和 Mangasick 同巷' },
          { name: '古今書廊・博雅館', type: '二手書・舊版書刊' },
          { name: '先行一車 Senko Issha Records', type: '黑膠・獨立音樂', note: '泰順街 12 號 1 樓' },
          { name: '衛星藝廊', type: 'Mangasick 延伸展覽', pending: true, note: '泰順街 12 號 2 樓；當期展覽待確認',
            url: 'https://www.mangasick.com/uitshinn' },
          { name: 'Soap.VINTAGE', type: '古著・古董配件' },
          { name: '響 ART 師大店', type: '美術用品・小展覽' },
        ] },
        { id: 'd2-b', title: '古物、玩具、器物與工藝', items: [
          { name: '錦安市場・昭和町文物市集', type: '古董玩具・老招牌・海報', note: '永康街 60 號；跟書店不同的探索',
            url: 'https://www.tcma.gov.taipei/News_Content.aspx?n=1A4C7120ABFD0F9F&s=422A61FF6512B5D1&sms=26C5BF03E7963F4E' },
          { name: 'PLAYTOYSFOREVER Gallery 玩老', type: '設計師玩具・藝術公仔', note: '泰順街 40 巷 29 號' },
          { name: '一嶼 ISland', type: '陶・玻璃・生活器物', pending: true, note: '青田街 6 巷 10 號；當期展覽待確認',
            url: 'https://www.is-land.tw/' },
          { name: 'kuwado workshop', type: '陶藝工作室・老物', pending: true, note: '建國南路二段 39 巷 9 號；開放須確認' },
        ] },
        { id: 'd2-c', title: '單車／自然／週末市集', items: [
          { name: '大安森林公園', type: 'YouBike・生態池', note: '還車後散步，不要騎進公園步道' },
          { name: '建國假日花市', type: '植物・花器', note: '星期六開市' },
          { name: '建國假日玉市', type: '礦石・古董・文物', note: '星期六開市' },
          { name: '青田街／溫州街／永康街', type: '巷弄散步', note: '可沿路找上面的店' },
        ] },
        { id: 'd2-d', title: '展覽與建築（時間充裕才考慮）', items: [
          { name: '臺靜農人文會館', type: '日式文人故居' },
          { name: '大院子', type: '歷史建築・庭院' },
          { name: '北師美術館 MoNTUE', type: '《共流－台灣・金澤工藝展》', note: '先前查到展到 2027/02/21，免費；45–90 分' },
          { name: '空總 C-LAB', type: '替代候選', pending: true, note: '視檔期' },
        ] },
      ],
    },
  };

  /* 地圖連結：用 Google 地圖「搜尋」，不放自己猜的座標 */
  T.mapLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

  /* 探索候選加入「今天」：存在這支手機的瀏覽器裡（旅伴各自的選擇不會互相影響） */
  const KEY = 'tfn-picks-v1', DONE = 'tfn-done-v1';
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無痕模式存不了，就只在這次有效 */ } };
  let picks = load(KEY), done = load(DONE);
  T.isPicked = (id) => !!picks[id];
  T.togglePick = (id) => { if (picks[id]) delete picks[id]; else picks[id] = 1; save(KEY, picks); return !!picks[id]; };
  T.pickedIn = (day, groupId) => {
    const g = T.itinerary[day].explore.find((x) => x.id === groupId);
    return g ? g.items.filter((it, k) => picks[`${groupId}-${k}`]) : [];
  };
  T.isDone = (id) => !!done[id];
  T.toggleDone = (id) => { if (done[id]) delete done[id]; else done[id] = 1; save(DONE, done); return !!done[id]; };
})(window.TFN);
