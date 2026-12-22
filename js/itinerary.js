/* ============================================================
 * itinerary.js ── 已公開的行程內容（極致減法定稿版）
 * ============================================================ */

(function (T) {
  T.itinerary = {

    /* ---------------- 第一層・序之夢｜12/25（五）台中 ---------------- */
    1: {
      area: '台中',
      tags: [
        { w: '比薩・植物園・國美館', at: [24.1572, 120.6662] },
      ],
      timeline: [
        { t: '10:30', name: '高鐵台中站', short: '高鐵台中站', s: 'transfer', note: '寄行李',
          info: [['交通', '1F 寄行李・中捷文心中清 25 分']],
          map: '高鐵台中站' },
        { t: '12:00', name: 'Amore 比薩', short: 'Amore 比薩', s: 'anchor', note: '已訂位',
          info: [['交通', '文心中清走 12 分']],
          map: 'Amore Pizzeria Napoletana 台中市北區太原五街16號' },
        { t: '13:30', name: '科博館植物園', short: '植物園', s: 'main',
          info: [['開放', '09:00–17:00・溫室 $20'], ['交通', '搭車 8 分']],
          map: '國立自然科學博物館 植物園' },
        { t: '14:40', name: '韭桃 momo coffee', short: '韭桃布丁', s: 'main', note: '布丁',
          info: [['開放', '14:00–19:00'], ['交通', '走 3 分']],
          map: '韭桃 momo coffee 台中市北區館前路3號' },
        { t: '15:45', name: '國立臺灣美術館', short: '國美館', s: 'main', explore: 'd1-a',
          info: [['開放', '09:00–17:00・免費'], ['展覽', '亞洲雙年展'], ['交通', '草悟道走 20 分 / 搭車 7 分']],
          map: '國立臺灣美術館', url: 'https://www.ntmofa.gov.tw/' },
        { t: '17:00', name: '忠信市場', short: '忠信市場', s: 'main', explore: 'd1-b',
          info: [['交通', '過馬路走 2 分']],
          map: '忠信市場 台中市西區五權西路一段67巷' },
        { t: '18:00', name: '魚火巷', short: '魚火巷', s: 'anchor', note: '晚餐・小酌',
          info: [['交通', '走 7 分']],
          map: '魚火巷 台中市西區自治街234號' },
        { t: '晚餐後', name: '回台北', short: '回台北', s: 'transfer', note: '取行李',
          info: [['交通', '計程車 20 分']],
          map: '高鐵台中站' },
      ],
      explore: [
        { id: 'd1-a', title: '草悟道・中美街', items: [
          { name: 'PARK2 壞聖誕俱樂部市集', type: '15:00–21:00', map: 'PARK2 草悟廣場 台中' },
          { name: '本冊圖書館（佔空間）', type: '獨立出版・13:00–18:00', map: '本冊圖書館 台中市西區中美街135號' },
        ] },
        { id: 'd1-b', title: '國美館・自治街', items: [
          { name: '國家漫畫博物館', type: '漫畫展・至 18:00 免費', map: '國家漫畫博物館 台中市西區林森路33號' },
          { name: '留白計畫 blank plan', type: '老宅藝文・至 18:00', map: '留白計畫 台中市西區五權西四街45號' },
          { name: '梓書房', type: '獨立書店・13:00–19:00', map: '梓書房 台中市西區福人街89號' },
        ] },
      ],
    },

    /* ---------------- 第二層・南之夢｜12/26（六）景美 → 公館 → 南港 ---------------- */
    2: {
      area: '台北',
      tags: [
        { w: '人權・寶藏巖・演出', at: [24.9906, 121.5393] },
      ],
      timeline: [
        { t: '09:45', name: '白色恐怖景美紀念園區', short: '景美人權園區', s: 'main',
          info: [['開放', '09:00–17:00'], ['交通', '大坪林 1 號走 15 分 / 公車 2 站']],
          map: '白色恐怖景美紀念園區' },
        { t: '10:30', name: '園區導覽', short: '園區導覽', s: 'anchor', note: '服務中心 1F 集合' },
        { t: '12:40', name: '水源市場', short: '水源市場', s: 'main', note: '午餐',
          info: [['交通', '公館 1 號走 2 分']],
          map: '水源市場 羅斯福路四段92號' },
        { t: '14:20', name: '寶藏巖', short: '寶藏巖', s: 'main', explore: 'd2-in',
          info: [['開放', '室內 11:00–18:00'], ['交通', '沿汀州路走 10 分']],
          map: '寶藏巖國際藝術村' },
        { t: '15:30', name: '女書店＋女巫店', short: '女書店', s: 'main', explore: 'd2-gem',
          info: [['交通', '走 15 分 / UBike 6 分']],
          map: '女書店 新生南路三段56巷7號' },
        { t: '16:30', name: 'Mangasick', short: 'Mangasick', s: 'main', note: '漫畫・B1',
          info: [['交通', '穿溫州街走 7 分']],
          map: 'Mangasick 台北' },
        { t: '17:20', name: '公館散步', short: '公館散步', s: 'optional', note: '或晚餐', explore: 'd2-a' },
        { t: '19:00', name: 'Legacy TERA', short: 'Legacy TERA', s: 'anchor', note: '演出',
          info: [['交通', '昆陽 4 號走 8 分（全程 40 分）']],
          map: 'Legacy TERA 北流' },
      ],
      meals: {
        title: '晚餐',
        options: [
          { tag: '演出前', name: '台南阿明炒鱔魚店',
            info: [['營業', '16:30–21:00'], ['交通', '國父紀念館 1 號走 5 分']], map: '台南阿明炒鱔魚 延吉街' },
          { tag: '散場後', name: '帝王食補世貿店',
            info: [['營業', '16:00–01:00'], ['交通', '北流搭車 6 分']], map: '帝王食補 世貿店 南港' },
        ],
      },
      explore: [
        { id: 'd2-gem', title: '礦石・玉石', items: [
          { name: '建國假日玉市', type: '09:00–18:00・17:00 前到', map: '建國假日玉市' },
          { name: 'Crystalline 你的水晶好閨蜜', type: '13:00–21:00・近古亭', map: 'Crystalline你的水晶好閨蜜 羅斯福路二段81巷16弄5號' },
        ] },
        { id: 'd2-in', title: '寶藏巖裡面', items: [
          { name: '銀鹽專科', type: '底片暗房', map: '寶藏巖 銀鹽專科' },
          { name: '尖蚪', type: '咖啡・藝文', map: '寶藏巖 尖蚪' },
          { name: '下手上手', type: '羊毛氈', map: '寶藏巖 下手上手' },
          { name: '陳治旭工藝美術創作', type: '剪紙・木作', map: '寶藏巖 陳治旭工藝美術創作' },
        ] },
        { id: 'd2-a', title: '公館・台電大樓', items: [
          { name: '唐山書店', type: '獨立出版', map: '唐山書店 公館' },
          { name: '茉莉二手書店・影音館', type: '二手黑膠・CD', map: '茉莉二手書店 影音館 台電大樓' },
          { name: '先行一車 Senko Issha Records', type: '黑膠・獨立音樂', map: '先行一車 泰順街12號' },
          { name: '衛星藝廊', type: 'Mangasick 延伸展', map: '衛星藝廊 泰順街12號2樓' },
        ] },
      ],
    },

    /* ---------------- 第三層・城之夢｜12/27（日）三重 → 圓山 → 大稻埕 → 中山 ---------------- */
    3: {
      area: '台北',
      tags: [
        { w: '市集・大稻埕・23 喜劇', at: [25.0614, 121.4898] },
      ],
      timeline: [
        { t: '10:00', name: '重新橋觀光市集', short: '重新橋市集', s: 'main', note: '早午餐',
          info: [['營業', '06:00–14:00'], ['交通', '三重 1 號走 10 分']],
          map: '重新橋觀光市集' },
        { t: '12:30', name: '水美園《自然相聚》', short: '水美園', s: 'main', note: '原礦展・爭艷館',
          info: [['開放', '10:00–19:00・最後一天'], ['票價', '$220 / $100'], ['交通', '圓山 1 號 25 分']],
          map: '花博公園爭艷館' },
        { t: '14:45', name: '大稻埕・迪化街', short: '大稻埕', s: 'main', explore: 'd3-a',
          info: [['交通', 'UBike 12 分 / 雙連走 10 分']],
          map: '迪化街一段' },
        { t: '16:45', name: '赤峰街', short: '赤峰街', s: 'main', explore: 'd3-b',
          info: [['交通', '走 12 分 / UBike 5 分']],
          map: '赤峰街' },
        { t: '19:00', name: '猓玀苑', short: '猓玀苑', s: 'anchor', note: '晚餐',
          info: [['營業', '至 21:00'], ['交通', 'UBike 11 分 / 南京復興走 7 分']],
          map: '猓玀苑 興安街40號' },
        { t: '晚餐後', name: '23 喜劇', short: '23 喜劇', s: 'main', note: 'B1',
          info: [['節目', '看粉專'], ['交通', '計程車 6 分 / 走 18 分']],
          map: '二三喜劇 Two Three Comedy 林森北路286號' },
      ],
      night: { route: '松山 → 信義 → 南港', groups: [
        { title: '松山', items: [
          { name: '台北酒驛 Turnout Taipei', type: '19:00–01:30', map: '台北酒驛 南京東路五段83號' },
          { name: 'HALF - TIME Cafe & Bar', type: '16:00–02:00', map: 'HALF-TIME Cafe & Bar 南京東路五段' },
        ] },
        { title: '信義', items: [
          { name: 'Alchemy Bar Taipei', type: '19:30–02:00', map: 'Alchemy Bar Taipei 信義路五段16-1號' },
          { name: 'Fake Sober Taipei', type: '08:00–02:00', map: 'Fake Sober Taipei 松壽路20號' },
          { name: 'BAR24', type: '21:00–06:00', map: 'BAR24 松壽路22號' },
        ] },
        { title: '南港', items: [
          { name: 'Beer李精釀小酒館', type: '18:00–23:30', map: 'Beer李精釀小酒館 南港 中南街16號' },
          { name: '攏玥彡', type: '17:30–00:30', map: '攏玥彡 南港路一段87號' },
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
        { id: 'd3-b', title: '赤峰街', items: [
          { name: '朋丁 Pon Ding', type: '藝文空間・12:00–19:00', map: '朋丁 中山北路一段53巷6號' },
        ] },
      ],
    },

    /* ---------------- 第四層・山之夢｜12/28（一）象山 → 信義 → 松菸 → 南港 ---------------- */
    4: {
      area: '台北',
      tags: [
        { w: '象山・一蘭・松菸', at: [25.0273, 121.5765] },
      ],
      timeline: [
        { t: '09:30', name: '象山', short: '象山', s: 'main', note: '09:00 出發・靈雲宮進（原入口封）',
          info: [['封閉', '六巨石'], ['交通', '象山 2 號走 10 分']],
          map: '代天殿靈雲宮 象山' },
        { t: '11:40', name: '一蘭 台灣台北本店', short: '一蘭本館', s: 'anchor',
          info: [['交通', '走 15 分 / UBike 6 分']],
          map: '一蘭 台灣台北本店 松仁路97號' },
        { t: '13:40', name: '誠品生活松菸', short: '誠品松菸', s: 'main', note: '四四南村週一休',
          info: [['開放', '11:00–22:00'], ['交通', '走 15 分 / UBike 6 分']],
          map: '誠品生活松菸' },
        { t: '15:45', name: 'Greenriver 咖啡', short: 'Greenriver 咖啡', s: 'main',
          info: [['營業', '至 18:00'], ['交通', '南港展覽館 5 號走 6 分']],
          map: 'Greenriver Roastery Archive 中南街121號' },
      ],
      explore: [],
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
