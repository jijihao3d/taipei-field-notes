/* ============================================================
 * itinerary.js ── 已公開的行程內容（目前：第一層、第二層）
 *
 * 要改行程就改這個檔案。每一天分三塊：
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
 * 探索候選的欄位：name、type、note、pending、map、url
 * 沒核實的地址、展期、營業時間，寫進 note 並標 pending，不要寫成確定的樣子。
 * ============================================================ */

(function (T) {
  T.itinerary = {

    /* ---------------- 第一層・序之夢（暫名）｜12/25（五）台中 ---------------- */
    1: {
      area: '台中',
      route: '比薩 → 植物園 → 布丁 → 唱片 → 晚餐 → 北上',
      anchors: ['18:00 魚火巷晚餐', '17:00 老頭唱片週五打烊'],
      timeline: [
        { t: '中午–13:15', name: 'Amore Pizzeria Napoletana', s: 'main', stay: '60–75 分',
          note: '拿坡里比薩午餐。抵達台中的時間待確認', map: 'Amore Pizzeria Napoletana 台中' },
        { t: '13:30–14:20', name: '國立自然科學博物館・植物園', s: 'main', stay: '約 50 分',
          note: '溫室與自然散步，依天氣縮放；不用逛完整個科博館', map: '國立自然科學博物館 植物園' },
        { t: '14:40–15:35', name: '韭桃 momo coffee', s: 'main', stay: '45–60 分',
          note: '昭和布丁＋咖啡', map: '韭桃 momo coffee 台中' },
        { t: '15:35–16:00', name: '冰火山／轉場', s: 'main', stay: '時間許可',
          note: '前面延誤就跳過，直接去唱片行', map: '冰火山 台中' },
        { t: '16:00–16:45', name: '老頭唱片（老頭音樂）', s: 'main', pending: true, stay: '約 45 分',
          note: '唱片與獨立音樂。17:00 前要離開',
          info: [['地址', '台中市中區民族路 92 號 7 樓'], ['電話', '04-2280-0882'],
                 ['營業', '官網列週五 10:00–17:00；連假是否照常待確認']],
          map: '老頭音樂 台中市中區民族路92號', url: 'https://www.lowrecordstw.com/pages/about-us' },
        { t: '16:45–17:45', name: '彈性探索／前往晚餐', s: 'optional', explore: 'd1-b',
          note: '選 0–1 個，不能影響 18:00' },
        { t: '18:00', name: '魚火巷', s: 'anchor', stay: '60–90 分',
          note: '台中最後一站，晚餐依聚餐狀況延長',
          info: [['地址', '台中市西區民權路 229 巷 35 號'], ['備註', '先前也寫作「漁火巷」；18:00 是已確認的時間，不是代訂位']],
          map: '魚火巷 台中市西區民權路229巷35號' },
        { t: '晚餐後', name: '返回台北', s: 'transfer', pending: true,
          note: '交通方式、班次、抵達時間待確認；不再加台中行程' },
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
      area: '景美 → 公館／師大 → 南港',
      route: '人權園區 → 水源市場 → 寶藏巖 → 女書店 → Mangasick → TERA',
      anchors: ['10:30 景美園區導覽', '19:00 前抵達 Legacy TERA'],
      timeline: [
        { t: '09:45–10:30', name: '白色恐怖景美紀念園區', s: 'main', stay: '自由看展',
          note: '先抵達，在服務中心一樓集合',
          info: [['地址', '新北市新店區復興路 131 號'], ['開放', '週二至週日 09:00–17:00，免費'], ['電話', '02-8219-2692']],
          map: '白色恐怖景美紀念園區', url: 'https://www.nhrm.gov.tw/' },
        { t: '10:30–11:30', name: '園區定時導覽', s: 'anchor', pending: true, stay: '約 60 分',
          note: '常態散客導覽 10:30；12/26 當日公告待確認' },
        { t: '11:30–12:15', name: '自由補逛', s: 'main', note: '依導覽後想看的展延長' },
        { t: '12:00–12:40', name: '前往公館', s: 'transfer', note: '依現場交通浮動' },
        { t: '12:40–13:40', name: '水源市場', s: 'main', stay: '至少 60 分',
          note: '午餐，可以逛好幾攤', info: [['地址', '台北市中正區羅斯福路四段 92 號']], map: '水源市場 羅斯福路四段92號' },
        { t: '13:50–15:00', name: '寶藏巖國際藝術村', s: 'main', stay: '60–90 分', explore: 'd2-in',
          note: '聚落、巷弄、公共展覽、工作室',
          info: [['地址', '台北市中正區汀州路三段 230 巷 14 弄 2 號'], ['開放', '公共室內 11:00–18:00、戶外 11:00–22:00（週一休）'],
                 ['備註', '個別工作室各自公告，不保證當天都開']],
          map: '寶藏巖國際藝術村', url: 'https://www.artistvillage.org/visit.php' },
        { t: '15:00–16:00', name: '女書店＋女巫店', s: 'main', note: '同一棟，樓上樓下',
          info: [['地址', '台北市大安區新生南路三段 56 巷 7 號（女書店 2 樓、女巫店 1 樓）'],
                 ['看點', '女書店：獨立出版、性別議題。女巫店：白天咖啡、桌遊']],
          map: '女書店 新生南路三段56巷7號', url: 'https://www.fembooks.com.tw/tc/page.aspx?mid=11' },
        { t: '16:10–17:15', name: 'Mangasick', s: 'main', stay: '不要趕',
          note: '另類漫畫、自費出版、小型展覽',
          info: [['地址', '台北市中正區羅斯福路三段 244 巷 10 弄 2 號 B1'], ['營業', '官網週五至週一 14:00–21:00，一般不用預約']],
          map: 'Mangasick 台北', url: 'https://www.mangasick.com/' },
        { t: '17:00–18:00', name: '彈性探索或演出前晚餐', s: 'optional', explore: 'd2-a',
          note: '二選一；時間不夠就直接去南港' },
        { t: '17:40–18:45', name: '前往 Legacy TERA', s: 'transfer',
          note: '預留 40–60 分，往昆陽站，依當時起點調整' },
        { t: '19:00 前', name: 'Legacy TERA', s: 'anchor', stay: '目標 18:45–18:55 到',
          note: '北流文化館內',
          info: [['地址', '台北市南港區市民大道八段 99 號'], ['交通', '昆陽站 4 號出口，步行約 8 分']],
          map: 'Legacy TERA 北流', url: 'https://www.legacy.com.tw/page/site/' },
        { t: '散場後', name: '晚餐／宵夜、夢中夢', s: 'night', pending: true,
          note: '演出結束時間未確認，不設固定開始時間' },
      ],
      meals: {
        title: '晚餐二選一',
        hint: '正餐至少 60 分。逛太晚就先吃點小東西去 TERA，散場再好好吃鍋。',
        options: [
          { tag: 'A｜演出前', name: '台南阿明炒鱔魚店', note: '只有能留完整一小時＋交通緩衝才選',
            info: [['地址', '台北市大安區延吉街 131 巷 2 弄 5 號'], ['營業', '公開資料 16:30–21:00']],
            map: '台南阿明炒鱔魚 延吉街', url: 'https://supertaste.tvbs.com.tw/infocard/33197' },
          { tag: 'B｜散場後', name: '帝王食補世貿店', note: '薑母鴨首選，離住處近', pending: true,
            info: [['地址', '台北市南港區忠孝東路七段 633 號'], ['營業', '公開資料 16:00–翌日 01:00；最後收客待確認']],
            map: '帝王食補 世貿店 南港', url: 'https://www.tain.com.tw/store/' },
          { tag: '備選', name: '阿和師薑母鴨南港店', note: '東新街 10-11 號；和回家方向相反，至約 01:00', alt: true,
            map: '阿和師薑母鴨 南港' },
          { tag: '備選', name: '莫宰羊松山北寧店', note: '北寧路 30 號；羊肉爐備選，較偏離動線', alt: true,
            map: '莫宰羊 北寧' },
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
