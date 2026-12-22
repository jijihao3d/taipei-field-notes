/* ============================================================
 * itinerary.js ── 已公開的行程內容（四層都已公開）
 *
 * 要改行程就改這個檔案。每一天：
 *   area       城市（探索的地圖搜尋會加上它）
 *   tags       首頁列表輪流解碼的關鍵字：每組三個字詞（要短，一行放得下）
 *              at＝右上座標解碼後顯示的位置（大約位置，裝飾用；導航請用地圖連結）
 *   timeline   時間軸（每天主頁顯示的順序）
 *   meals      餐飲二選一的分支（沒有就省略）
 *   night      夢中夢：route＝一句路線；groups＝分站的小酒館（夢中夢頁點開看）
 *   explore    彈性探索的候選點，依區域／類型分組（「探索」分頁顯示）
 *
 * 時間軸每一站的欄位：
 *   t        建議時間（字串，區間就好，不要逐分鐘）
 *   name     名稱
 *   short    簡稱（首頁「下一站」與左上時鐘用，避免長英文店名被截斷）
 *   s        狀態：anchor 固定時間｜main 主線｜optional 彈性｜meal 餐飲｜transfer 移動｜night 夢中夢
 *   pending  true＝營業時間、連假或檔期還沒確認（畫面會蓋「待確認」）
 *   note     一句備註
 *   info     展開後看到的資訊：[標籤, 內容] 的陣列（含「交通」一句話）
 *   map      地圖搜尋用的字串（不要放自己猜的座標）
 *   url      官網
 *   explore  這一站要接到哪一組探索（填 explore 裡的 id）
 *
 * 探索候選的欄位：name、type、map、url（note、pending、hint 只給自己看，畫面不顯示）
 * 沒核實的地址、展期、營業時間，寫進 note 並標 pending，不要寫成確定的樣子。
 * ============================================================ */

(function (T) {
  T.itinerary = {

    /* ---------------- 第一層・序之夢｜12/25（五）台中 ---------------- */
    1: {
      area: '台中',
      tags: [
        { w: '比薩・植物園・昭和布丁', at: [24.1572, 120.6662] },
        { w: '國美館・忠信市場・魚火巷', at: [24.1408, 120.6637] },
      ],
      night: { route: '魚火巷・晚餐＋小酌', groups: [
        { title: '台中最後一站', items: [
          { name: '魚火巷', type: '18:00 起・餐酒館・自治街 234 號', map: '魚火巷 台中市西區自治街234號' },
        ] },
      ] },
      timeline: [
        { t: '10:30', name: '高鐵台中站', short: '高鐵台中站', s: 'transfer', note: '寄放行李・搭中捷綠線進市區',
          info: [['交通', '高鐵站 1F 或新烏日連通道寄行李，搭中捷綠線至文心中清站（約 25 分）']],
          map: '高鐵台中站' },
        { t: '12:00', name: 'Amore Pizzeria Napoletana', short: 'Amore 比薩', s: 'anchor', note: '拿坡里比薩・已訂位',
          info: [['地址', '台中市北區太原五街 16 號'], ['交通', '中捷文心中清站步行約 12 分']],
          map: 'Amore Pizzeria Napoletana 台中市北區太原五街16號' },
        { t: '13:30', name: '科博館植物園', short: '植物園', s: 'main', note: '熱帶雨林溫室・戶外免費',
          info: [['開放', '週五 09:00–17:00（溫室 NT$20）'], ['交通', '從 Amore 搭公車或計程車約 8 分']],
          map: '國立自然科學博物館 植物園' },
        { t: '14:40', name: '韭桃 momo coffee', short: '韭桃布丁', s: 'main', note: '昭和布丁・店貓',
          info: [['地址', '台中市北區館前路 3 號'], ['開放', '週五約 14:00–19:00'], ['交通', '植物園旁，步行約 3 分']],
          map: '韭桃 momo coffee 台中市北區館前路3號' },
        { t: '15:45', name: '國立臺灣美術館', short: '國美館', s: 'main', note: '亞洲雙年展・免費，沿草悟道往南', explore: 'd1-a',
          info: [['地址', '台中市西區五權西路一段 2 號'], ['開放', '週五 09:00–17:00，免費'], ['展覽', '2026 亞洲藝術雙年展、安妮特・梅薩潔、比爾・豐塔納'], ['交通', '沿草悟道步行約 20 分（順經 PARK2 聖誕市集），或搭車 7 分']],
          map: '國立臺灣美術館', url: 'https://www.ntmofa.gov.tw/' },
        { t: '17:00', name: '忠信市場', short: '忠信市場', s: 'main', note: '老市場藝文聚落・傍晚點燈', explore: 'd1-b',
          info: [['地址', '台中市西區五權西路一段 67 巷'], ['開放', '全天開放，小店週五下午陸續營業'], ['交通', '國美館正對面，過馬路步行 2 分']],
          map: '忠信市場 台中市西區五權西路一段67巷' },
        { t: '18:00', name: '魚火巷', short: '魚火巷', s: 'anchor', note: '晚餐＋小酌',
          info: [['地址', '台中市西區自治街 234 號'], ['電話', '0912-923-808'], ['交通', '從忠信市場步行約 6–8 分']],
          map: '魚火巷 台中市西區自治街234號' },
        { t: '晚餐後', name: '回台北', short: '回台北', s: 'transfer', note: '回高鐵台中站取行李北上',
          info: [['交通', '魚火巷搭計程車約 20 分至高鐵台中站']],
          map: '高鐵台中站' },
      ],
      explore: [
        { id: 'd1-a', title: '草悟道・中美街沿途', hint: '韭桃往國美館順路散步', items: [
          { name: 'PARK2 壞聖誕俱樂部市集', type: '聖誕市集・12/25 15:00–21:00', map: 'PARK2 草悟廣場 台中' },
          { name: '本冊圖書館（佔空間）', type: '獨立出版・週五 13:00–18:00', map: '本冊圖書館 台中市西區中美街135號' },
          { name: '綠光計畫・綠光 Gallery', type: '老屋聚落・藝廊至 19:00', map: '綠光計畫范特喜文創聚落 台中' },
          { name: '現代畫廊 Modern Art Gallery', type: '藝廊・週五至 20:00', map: '現代畫廊 台中市西區公益路155巷9號' },
          { name: 'TokuToku-Matcha & Coffee', type: '抹茶・咖啡' },
        ] },
        { id: 'd1-b', title: '國美館・自治街周邊', hint: '魚火巷之前，步行 3–8 分內', items: [
          { name: '國家漫畫博物館', type: '日式官舍・漫畫展・週五至 18:00 免費', map: '國家漫畫博物館 台中市西區林森路33號' },
          { name: '留白計畫 blank plan', type: '老宅藝文選物・週五至 18:00', map: '留白計畫 台中市西區五權西四街45號' },
          { name: '梓書房', type: '獨立書店・週五 13:00–19:00', map: '梓書房 台中市西區福人街89號' },
          { name: '奉咖啡（忠信市場內）', type: '老市場手沖咖啡・下午起' },
          { name: '英老鎮玫瑰茶館（忠信市場內）', type: '午茶・週五 12:00–17:00' },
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
        { t: '09:45', name: '白色恐怖景美紀念園區', short: '景美人權園區', s: 'main',
          info: [['地址', '新北市新店區復興路 131 號'], ['開放', '週二至週日 09:00–17:00'], ['交通', '捷運大坪林站 1 號出口步行約 15 分，或轉公車 2 站']],
          map: '白色恐怖景美紀念園區', url: 'https://www.nhrm.gov.tw/' },
        { t: '10:30', name: '園區導覽', short: '園區導覽', s: 'anchor', note: '服務中心一樓集合',
          info: [['集合', '園區服務中心 1F']] },
        { t: '12:40', name: '水源市場', short: '水源市場', s: 'main', note: '午餐，慢慢逛',
          info: [['地址', '台北市中正區羅斯福路四段 92 號'], ['交通', '搭綠線至公館站 1 號出口，步行 2 分']],
          map: '水源市場 羅斯福路四段92號' },
        { t: '14:20', name: '寶藏巖', short: '寶藏巖', s: 'main', explore: 'd2-in',
          info: [['地址', '台北市中正區汀州路三段 230 巷 14 弄 2 號'], ['開放', '室內 11:00–18:00，週一休'], ['交通', '從水源市場沿汀州路步行約 10 分']],
          map: '寶藏巖國際藝術村', url: 'https://www.artistvillage.org/visit.php' },
        { t: '15:30', name: '女書店＋女巫店', short: '女書店', s: 'main', note: '或去看礦石', explore: 'd2-gem',
          info: [['地址', '台北市大安區新生南路三段 56 巷 7 號'], ['交通', '從寶藏巖步行約 15 分，或騎 YouBike 6 分']],
          map: '女書店 新生南路三段56巷7號' },
        { t: '16:30', name: 'Mangasick', short: 'Mangasick', s: 'main', note: '另類漫畫',
          info: [['地址', '台北市中正區羅斯福路三段 244 巷 10 弄 2 號 B1'], ['交通', '從女書店穿溫州街步行約 7 分']],
          map: 'Mangasick 台北', url: 'https://www.mangasick.com/' },
        { t: '17:20', name: '彈性時間', short: '公館散步', s: 'optional', explore: 'd2-a' },
        { t: '19:00', name: 'Legacy TERA', short: 'Legacy TERA', s: 'anchor', note: 'Live 演出',
          info: [['地址', '台北市南港區市民大道八段 99 號'], ['交通', '台電大樓搭綠線轉藍線至昆陽站 4 號出口，走 8 分（全程約 40 分）']],
          map: 'Legacy TERA 北流', url: 'https://www.legacy.com.tw/page/site/' },
      ],
      night: { route: '散場後・薑母鴨', groups: [
        { title: '散場後', items: [
          { name: '帝王食補世貿店', type: '16:00–01:00・離家近', map: '帝王食補 世貿店 南港' },
        ] },
      ] },
      meals: {
        title: '晚餐',
        options: [
          { tag: '演出前', name: '台南阿明炒鱔魚店',
            info: [['地址', '台北市大安區延吉街 131 巷 2 弄 5 號'], ['營業', '16:30–21:00'], ['交通', '捷運國父紀念館站 1 號出口走 5 分']], map: '台南阿明炒鱔魚 延吉街' },
          { tag: '散場後', name: '帝王食補世貿店',
            info: [['地址', '台北市南港區忠孝東路七段 633 號'], ['營業', '16:00–01:00'], ['交通', '從北流搭車約 6 分，離家近']], map: '帝王食補 世貿店 南港' },
        ],
      },
      explore: [
        { id: 'd2-gem', title: '礦石・玉石', items: [
          { name: '建國假日玉市', type: '週六 09:00–18:00・17:00 前到', map: '建國假日玉市' },
          { name: 'Crystalline 你的水晶好閨蜜', type: '週六 13:00–21:00・近古亭', map: 'Crystalline你的水晶好閨蜜 羅斯福路二段81巷16弄5號' },
        ] },
        { id: 'd2-out', title: '不那麼文青', items: [
          { name: '自來水園區', type: '老水塔・地下水宮殿・至 17:00', map: '自來水園區 思源街1號' },
          { name: '公館河濱 YouBike', type: '河濱吹風' },
          { name: '臺大校園', type: '醉月湖・散步' },
          { name: '公館商圈', type: '逛街・小吃・夾娃娃' },
        ] },
        { id: 'd2-in', title: '寶藏巖裡面', hint: '在村裡順路看，不另外移動', items: [
          { name: '《蔓生・衍續》竹圍工作室的根系網絡與文化實踐', type: '展覽・至 18:00', pending: true, note: '過往查詢展期涵蓋 12/26' },
          { name: '《開箱・連線》文化中的移動與駐地', type: '展覽・至 18:00', pending: true, note: '過往查詢展期涵蓋 12/26' },
          { name: '銀鹽專科', type: '底片攝影・暗房' },
          { name: '尖蚪', type: '咖啡・藝文空間' },
          { name: '下手上手', type: '羊毛氈・複合媒材' },
          { name: '陳治旭工藝美術創作', type: '剪紙・木作・裝置' },
        ] },
        { id: 'd2-a', title: '公館／台電大樓：順路短停', items: [
          { name: '唐山書店', type: '獨立出版・人文社科' },
          { name: '茉莉二手書店・影音館', type: '二手黑膠・CD・和 Mangasick 同巷' },
          { name: '古今書廊・博雅館', type: '二手書・舊版書刊' },
          { name: '先行一車 Senko Issha Records', type: '黑膠・獨立音樂・泰順街 12 號' },
          { name: '衛星藝廊', type: 'Mangasick 延伸展覽・泰順街 12 號 2F', pending: true, note: '當期展覽待確認',
            url: 'https://www.mangasick.com/uitshinn' },
          { name: 'Soap.VINTAGE', type: '古著・古董配件' },
          { name: '響 ART 師大店', type: '美術用品・小展覽' },
        ] },
        { id: 'd2-b', title: '古物、玩具、器物與工藝', items: [
          { name: '錦安市場・昭和町文物市集', type: '古董玩具・老招牌・海報', note: '永康街 60 號',
            url: 'https://www.tcma.gov.taipei/News_Content.aspx?n=1A4C7120ABFD0F9F&s=422A61FF6512B5D1&sms=26C5BF03E7963F4E' },
          { name: 'PLAYTOYSFOREVER Gallery 玩老', type: '設計師玩具・藝術公仔' },
          { name: '一嶼 ISland', type: '陶・玻璃・生活器物', pending: true, url: 'https://www.is-land.tw/' },
          { name: 'kuwado workshop', type: '陶藝工作室・老物', pending: true },
        ] },
        { id: 'd2-c', title: '單車／自然／週末市集', items: [
          { name: '大安森林公園', type: 'YouBike・生態池' },
          { name: '建國假日花市', type: '植物・花器・週六至 18:00' },
          { name: '青田街／溫州街／永康街', type: '巷弄散步' },
        ] },
        { id: 'd2-d', title: '展覽與建築（時間充裕才考慮）', items: [
          { name: '臺靜農人文會館', type: '日式文人故居' },
          { name: '大院子', type: '歷史建築・庭院' },
          { name: '北師美術館 MoNTUE', type: '《共流－台灣・金澤工藝展》免費' },
          { name: '空總 C-LAB', type: '替代候選', pending: true },
        ] },
      ],
    },

    /* ---------------- 第三層・城之夢｜12/27（日）三重 → 圓山 → 大稻埕 → 中山 ---------------- */
    3: {
      area: '台北',
      tags: [
        { w: '市集・水美園・迪化街', at: [25.0614, 121.4898] },
        { w: '赤峰街・猓玀苑・23 喜劇', at: [25.0546, 121.5199] },
      ],
      timeline: [
        { t: '10:00', name: '重新橋觀光市集', short: '重新橋市集', s: 'main', note: '早午餐',
          info: [['地址', '新北市三重區疏洪十六路 1 號'], ['營業', '週日 06:00–14:00'], ['交通', '捷運三重站 1 號出口步行約 10 分']],
          map: '重新橋觀光市集' },
        { t: '12:30', name: '水美園《自然相聚》', short: '水美園', s: 'main',
          info: [['地點', '花博公園爭艷館'], ['開放', '10:00–19:00，12/27 最後一天'], ['票價', '全票 NT$220／半票 NT$100'], ['看點', '天然原礦與標本展售'], ['交通', '三重搭橘線轉紅線至圓山站 1 號出口（約 25 分）']],
          map: '花博公園爭艷館' },
        { t: '14:45', name: '大稻埕・迪化街', short: '大稻埕', s: 'main', note: '挑 2–3 個', explore: 'd3-a',
          info: [['交通', '從圓山騎 YouBike 約 12 分，或紅線至雙連／大橋頭站步行 10 分']],
          map: '迪化街一段' },
        { t: '16:45', name: '赤峰街', short: '赤峰街', s: 'main', explore: 'd3-b',
          info: [['交通', '從迪化街步行約 12–15 分，或騎 YouBike 5 分']],
          map: '赤峰街' },
        { t: '19:00', name: '猓玀苑', short: '猓玀苑', s: 'anchor', note: '晚餐',
          info: [['地址', '台北市中山區興安街 40 號'], ['營業', '週日至 21:00'], ['交通', '從赤峰街騎 YouBike 約 11 分，或搭綠線至南京復興站走 7 分']],
          map: '猓玀苑 興安街40號' },
        { t: '晚餐後', name: '23 喜劇', short: '23 喜劇', s: 'main', note: '單口喜劇・酒吧',
          info: [['地址', '台北市中山區林森北路 286 號 B1'], ['入場', '依當晚節目，多為低消一杯飲料'], ['節目', '12/27 場次看 23 喜劇粉專公告'], ['交通', '從猓玀苑搭計程車約 6 分，或步行約 18 分']],
          map: '二三喜劇 Two Three Comedy 林森北路286號' },
      ],
      night: { route: '松山 → 信義 → 南港', groups: [
        { title: '第一站・松山', items: [
          { name: '台北酒驛 Turnout Taipei', type: '19:00–01:30', map: '台北酒驛 南京東路五段83號' },
          { name: 'HALF - TIME Cafe & Bar', type: '16:00–02:00', map: 'HALF-TIME Cafe & Bar 南京東路五段' },
          { name: 'Waaaa', type: '18:00–01:00', map: 'Waaaa 東興路12號' },
          { name: '角落酒吧 The Corner One', type: '24 小時', map: '角落酒吧 健康路442號' },
        ] },
        { title: '第二站・信義', items: [
          { name: 'Alchemy Bar Taipei', type: '19:30–02:00・收藏', map: 'Alchemy Bar Taipei 信義路五段16-1號' },
          { name: 'Fake Sober Taipei', type: '08:00–02:00', map: 'Fake Sober Taipei 松壽路20號' },
          { name: 'Flare Taipei', type: '18:00–02:00', map: 'Flare Taipei 松仁路101號' },
          { name: 'BAR24', type: '21:00–06:00', map: 'BAR24 松壽路22號' },
          { name: 'ParkLife Plus+ Craft Beer Bar', type: '17:30–23:00・收藏', map: 'ParkLife Plus Craft Beer Bar 通化街171巷42號' },
        ] },
        { title: '最後一站・南港', items: [
          { name: 'Play ONE 南港店', type: '16:00–00:00・飛鏢', map: 'Play ONE 南港店 興中路56巷11號' },
          { name: 'Beer李精釀小酒館', type: '18:00–23:30', map: 'Beer李精釀小酒館 南港 中南街16號' },
          { name: '喀啦咖啡吧 Cara', type: '13:00–00:00', map: '喀啦咖啡吧 Cara coffee and bar 中南街43號' },
          { name: '攏玥彡', type: '17:30–00:30', map: '攏玥彡 南港路一段87號' },
          { name: '串居留居酒屋', type: '17:00–00:30', map: '串居留居酒屋 南港 中南街21號' },
        ] },
      ] },
      explore: [
        { id: 'd3-a', title: '大稻埕・迪化街', items: [
          { name: '元信蔘藥行', type: '店貓・09:30–18:30', map: '元信蔘藥行 迪化街一段140號' },
          { name: '孵珈琲洋館', type: '咖啡・11:00–19:00', map: '孵珈琲洋館 歸綏街218-1號' },
          { name: '地衣荒物', type: '生活器物・12:30–19:30', map: '地衣荒物 民樂街34號' },
          { name: '民藝埕', type: '器物・10:00–19:00', map: '民藝埕 迪化街一段67號' },
          { name: '沙丘', type: '小店・13:13–19:09', map: '沙丘 延平北路二段62號' },
          { name: '現流冊店', type: '書店・12:00–20:00', map: '現流冊店 重慶北路二段70巷15號' },
        ] },
        { id: 'd3-b', title: '赤峰街一帶', items: [
          { name: '朋丁 Pon Ding', type: '藝文空間・12:00–19:00', map: '朋丁 中山北路一段53巷6號' },
          { name: '赤空間', type: '藝文空間', pending: true },
          { name: '日星鑄字行', type: '鉛字', pending: true },
          { name: '老式．這樣生活', type: '老物', pending: true },
          { name: 'SIDOLI RADIO', type: '小店', pending: true },
        ] },
      ],
    },

    /* ---------------- 第四層・山之夢｜12/28（一）象山 → 信義 → 松菸 → 南港 ---------------- */
    4: {
      area: '台北',
      tags: [
        { w: '象山・一蘭・信義', at: [25.0273, 121.5765] },
        { w: '松菸・咖啡・回家', at: [25.0440, 121.5606] },
      ],
      timeline: [
        { t: '09:00', name: '往象山', short: '往象山', s: 'transfer', note: '捷運象山站',
          info: [['交通', '從南港搭藍線至市政府轉公車／YouBike，或轉紅線至象山站 2 號出口（約 30 分）']] },
        { t: '09:30', name: '象山', short: '象山', s: 'main', note: '從靈雲宮上下山', explore: 'd4-a',
          info: [['入口', '代天殿靈雲宮（信義路五段原入口封閉）'], ['封閉', '六巨石路段'], ['交通', '捷運象山站 2 號出口步行約 10 分至靈雲宮登山口']],
          map: '代天殿靈雲宮 象山' },
        { t: '11:40', name: '一蘭 台灣台北本店', short: '一蘭本館', s: 'anchor', note: '取號・候位', explore: 'd4-b',
          info: [['地址', '台北市信義區松仁路 97 號'], ['交通', '下山沿信義路五段步行約 15 分，或騎 YouBike 6 分']],
          map: '一蘭 台灣台北本店 松仁路97號' },
        { t: '13:40', name: '誠品生活松菸', short: '誠品松菸', s: 'main', note: '書店・選物（四四南村週一休館）', explore: 'd4-c',
          info: [['地址', '台北市信義區菸廠路 88 號'], ['開放', '11:00–22:00（書店 24 小時）'], ['交通', '從一蘭步行約 15 分，或騎 YouBike 6 分']],
          map: '誠品生活松菸' },
        { t: '15:45', name: 'Greenriver Roastery．Archive', short: 'Greenriver 咖啡', s: 'main', note: '咖啡・喝完散步回家',
          info: [['地址', '台北市南港區中南街 121 號'], ['營業', '週一 10:00–18:00'], ['交通', '捷運國父紀念館搭藍線至南港展覽館站 5 號出口，走 6 分']],
          map: 'Greenriver Roastery Archive 中南街121號' },
      ],
      explore: [
        { id: 'd4-a', title: '象山觀景點', hint: '雨天就取消，直接去 Greenriver 喝咖啡', items: [
          { name: '象山攝手平台', type: '觀景', pending: true, note: '12/20 後才開放' },
          { name: '永春亭', type: '觀景' },
          { name: '象山煙火平台', type: '觀景' },
          { name: '象山攝影平台', type: '觀景' },
          { name: '逸賢亭', type: '觀景' },
        ] },
        { id: 'd4-b', title: '候位時在附近走走', items: [
          { name: 'DREAM PLAZA', type: '商場・博客來' },
          { name: 'Apple A13', type: 'Apple Store' },
          { name: '信義徒步區', type: '街區' },
        ] },
        { id: 'd4-c', title: '松菸周邊延伸', items: [
          { name: '松山文創園區', type: '老菸廠・戶外散步' },
          { name: '四四南村（僅戶外）', type: '週一室內休館・僅適合外拍' },
        ] },
      ],
    },
  };

  /* 地圖連結：用 Google 地圖「搜尋」，不放自己猜的座標 */
  T.mapLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

  /* 探索候選加入「今天」、打勾、不去了：存在這支手機的瀏覽器裡（旅伴各自獨立） */
  const KEY = 'tfn-picks-v1', DONE = 'tfn-done-v1', SKIP = 'tfn-skip-v1';
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無痕模式存不了，就只在這次有效 */ } };
  let picks = load(KEY), done = load(DONE), skipped = load(SKIP);
  T.isPicked = (id) => !!picks[id];
  T.togglePick = (id) => { if (picks[id]) delete picks[id]; else picks[id] = 1; save(KEY, picks); return !!picks[id]; };
  T.pickedIn = (day, groupId) => {
    const g = T.itinerary[day].explore.find((x) => x.id === groupId);
    return g ? g.items.filter((it, k) => picks[`${groupId}-${k}`]) : [];
  };
  T.isDone = (id) => !!done[id];
  T.toggleDone = (id) => { if (done[id]) delete done[id]; else done[id] = 1; save(DONE, done); return !!done[id]; };
  T.isSkipped = (id) => !!skipped[id];
  T.toggleSkip = (id) => { if (skipped[id]) delete skipped[id]; else skipped[id] = 1; save(SKIP, skipped); return !!skipped[id]; };
})(window.TFN);
