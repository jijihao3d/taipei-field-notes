/**
 * 聖誕假期 台北 藍星 ── 記帳後端（Google Apps Script）
 *
 * 帳目存在這個試算表的「帳目」工作表，網頁透過這支程式讀寫。
 *
 * 一次性設定（約 5 分鐘）：
 *   1. 開一個新的 Google 試算表 → 選單「擴充功能」→「Apps Script」
 *   2. 把這個檔案的內容整個貼進去，取代原本的程式碼，按儲存
 *   3. 上方函式選單選「setup」→ 按「執行」→ 依指示授權
 *      （會建立「帳目」工作表，並在「設定」工作表 B1 放一組隨機通關密語，可以自己改）
 *   4. 右上「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *        執行身分：我
 *        誰可以存取：所有人
 *      → 部署 → 複製「網頁應用程式網址」（https://script.google.com/macros/s/…/exec）
 *   5. 把網址貼到網站 js/config.js 的 ledger.endpoint；通關密語用 LINE 私下傳給旅伴
 *
 * 之後改了這個檔案，要「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」才會生效。
 *
 * 安全：網址會出現在公開的網站原始碼裡，所以每次讀寫都要附上通關密語；
 * 通關密語只存在這個試算表裡，不會出現在 GitHub。
 */

const SHEET = '帳目';
const HEAD = ['id', '建立時間', '日期', '項目', '金額', '付款人', '分攤', '備註', '記錄者', '刪除'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) sh = ss.insertSheet(SHEET);
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  sh.setFrozenRows(1);

  let cfg = ss.getSheetByName('設定');
  if (!cfg) cfg = ss.insertSheet('設定');
  if (!cfg.getRange('B1').getValue()) {
    const words = ['藍星', '夢境', '木星', '土星', '下潛', '醒來', '唱片', '布丁'];
    const pass = words[Math.floor(Math.random() * words.length)] + Math.floor(1000 + Math.random() * 9000);
    cfg.getRange('A1:B1').setValues([['通關密語', pass]]);
  }
  SpreadsheetApp.getUi().alert('設定完成。通關密語在「設定」工作表 B1：' + cfg.getRange('B1').getValue());
}

function passOk_(key) {
  const cfg = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('設定');
  const pass = cfg ? String(cfg.getRange('B1').getValue()).trim() : '';
  return pass && String(key || '').trim() === pass;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function rows_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, HEAD.length).getValues().map((r, k) => ({
    row: k + 2,
    id: String(r[0]), created: String(r[1]), date: String(r[2]), item: String(r[3]),
    amount: Number(r[4]) || 0, payer: String(r[5]),
    split: String(r[6]).split('、').filter(Boolean), note: String(r[7]), by: String(r[8]),
    deleted: r[9] === true || r[9] === 'TRUE' || r[9] === '是',
  }));
}

/* 讀：GET ?key=通關密語 */
function doGet(e) {
  if (!passOk_(e.parameter.key)) return json_({ ok: false, error: 'pass' });
  const list = rows_().filter((r) => !r.deleted).map(({ row, deleted, ...r }) => r);
  return json_({ ok: true, entries: list });
}

/* 寫：POST（body 是 JSON 字串）
 *   { key, action: 'add', entries: [ {id, date, item, amount, payer, split[], note, by}, … ] }
 *   { key, action: 'update', entry: {id, date, item, amount, payer, split[]} }
 *   { key, action: 'delete', id }
 * 所有人都能修改、刪除；刪除只是標記，試算表裡還查得到。 */
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad' }); }
  if (!passOk_(body.key)) return json_({ ok: false, error: 'pass' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
    const existing = rows_();
    const ids = new Set(existing.map((r) => r.id));

    const clean = (s, n) => String(s == null ? '' : s).replace(/^[=+\-@]/, "'$&").slice(0, n);   // 防止被當成試算表公式
    if (body.action === 'add') {
      const add = (body.entries || []).filter((x) => x && x.id && !ids.has(String(x.id))).map((x) => [
        // 日期、時間前面加 ' ，試算表才不會自動轉成日期格式
        clean(x.id, 40), "'" + clean(x.created, 30), "'" + clean(x.date, 10), clean(x.item, 60),
        Math.max(0, Math.round(Number(x.amount) || 0)), clean(x.payer, 10),
        (x.split || []).map((s) => clean(s, 10)).join('、'), clean(x.note, 120), clean(x.by, 10), false,
      ]);
      if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, HEAD.length).setValues(add);
      return json_({ ok: true, added: add.length });
    }

    if (body.action === 'update') {
      const x = body.entry || {};
      const r = existing.find((y) => y.id === String(x.id));
      if (r && !r.deleted) {
        // 第 3–7 欄：日期、項目、金額、付款人、分攤（建立時間、記錄者不變）
        sh.getRange(r.row, 3, 1, 5).setValues([["'" + clean(x.date, 10), clean(x.item, 60),
          Math.max(0, Math.round(Number(x.amount) || 0)), clean(x.payer, 10), (x.split || []).map((s) => clean(s, 10)).join('、')]]);
      }
      return json_({ ok: true });
    }

    if (body.action === 'delete') {
      const r = existing.find((x) => x.id === String(body.id));
      if (r) sh.getRange(r.row, HEAD.length).setValue(true);   // 只標記刪除，試算表裡還查得到
      return json_({ ok: true });
    }
    return json_({ ok: false, error: 'action' });
  } finally {
    lock.releaseLock();
  }
}
