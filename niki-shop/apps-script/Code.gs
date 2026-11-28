/**
 * NIKI SHOP backend — Google Sheets + Apps Script
 *
 * 用法：在 Google 試算表選「擴充功能 → Apps Script」，貼上這份程式。
 * 管理密碼不要寫在程式裡：Apps Script 左邊「專案設定 → 指令碼屬性」新增
 *   名稱 ADMIN_PW   值 你的密碼
 */
const NOTIFY_EMAIL = 'alisharosesamia90@gmail.com'; // 有新訂單時寄通知；留空則不寄
const IMG_FOLDER = 'NIKI SHOP images';               // 後台上傳的圖片會存在你 Drive 這個資料夾

const ORDER_HEADER = ['Time', 'Order No', 'Shop', 'Company', 'Contact', 'Mobile', 'Email',
  'Address', 'Preferred date', 'Notes', 'Items', 'Subtotal', 'VAT 12%', 'Total', 'Status'];

/* ---------- 入口 ---------- */
function doGet(e) {
  try {
    if (e && e.parameter && e.parameter.a === 'list') {
      return out_({ ok: true, cats: readCats_(), products: readProducts_() });
    }
    return out_({ ok: true, msg: 'NIKI SHOP API' });
  } catch (err) { return out_({ ok: false, error: String(err.message || err) }); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const b = JSON.parse(e.postData.contents);
    if (b.a === 'order') return out_(addOrder_(b));       // 顧客下單：不需要密碼
    checkPw_(b.pw);                                        // 以下都是管理動作
    switch (b.a) {
      case 'login':     return out_({ ok: true });
      case 'save':      return out_({ ok: true, product: saveProduct_(b.product) });
      case 'del':       delProduct_(b.id); return out_({ ok: true });
      case 'cats':      saveCats_(b.cats); return out_({ ok: true });
      case 'order_ids': reorder_(b.ids); return out_({ ok: true });
      default:          throw new Error('Unknown action');
    }
  } catch (err) {
    return out_({ ok: false, error: String(err.message || err) });
  } finally { try { lock.releaseLock(); } catch (x) {} }
}

/* ---------- 工具 ---------- */
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function sheet_(name, header) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(header); s.setFrozenRows(1); }
  return s;
}
function checkPw_(pw) {
  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_PW');
  if (!real) throw new Error('Wrong password (ADMIN_PW is not set in Script Properties)');
  if (String(pw || '') !== real) throw new Error('Wrong password');
}
// 避免訂單內容被試算表當成公式執行
function safe_(v) {
  v = v == null ? '' : String(v).slice(0, 2000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/* ---------- 商品（Products 分頁：id | name | json，列順序＝顯示順序） ---------- */
function productSheet_() { return sheet_('Products', ['id', 'name', 'json']); }

function readProducts_() {
  const s = productSheet_(), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 3).getValues()
    .filter(r => r[0] && r[2])
    .map(r => JSON.parse(r[2]));
}

function saveProduct_(p) {
  if (!p || !p.id) throw new Error('Missing product id');
  p = JSON.parse(JSON.stringify(p));
  p.img = img_(p.img, p.id);
  (p.sizes || []).forEach((z, i) => { z.img = img_(z.img, p.id + '-' + (z.s || i)); });
  const s = productSheet_(), n = s.getLastRow() - 1;
  const row = [p.id, p.name || '', JSON.stringify(p)];
  if (row[2].length > 49000) throw new Error('Product data too large');
  let at = 0;
  if (n > 0) {
    const ids = s.getRange(2, 1, n, 1).getValues();
    for (let i = 0; i < ids.length; i++) if (ids[i][0] === p.id) { at = i + 2; break; }
  }
  if (at) s.getRange(at, 1, 1, 3).setValues([row]); else s.appendRow(row);
  return p;
}

function delProduct_(id) {
  const s = productSheet_(), n = s.getLastRow() - 1;
  if (n < 1) return;
  const ids = s.getRange(2, 1, n, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (ids[i][0] === id) s.deleteRow(i + 2);
}

function reorder_(ids) {
  const s = productSheet_(), n = s.getLastRow() - 1;
  if (n < 1 || !ids) return;
  const rows = s.getRange(2, 1, n, 3).getValues(), by = {};
  rows.forEach(r => by[r[0]] = r);
  const sorted = [];
  ids.forEach(id => { if (by[id]) { sorted.push(by[id]); delete by[id]; } });
  rows.forEach(r => { if (by[r[0]]) sorted.push(r); });   // 沒被列到的排在最後
  s.getRange(2, 1, sorted.length, 3).setValues(sorted);
}

/* ---------- 分類（Cats 分頁：id | name | store） ---------- */
function readCats_() {
  const s = sheet_('Cats', ['id', 'name', 'store']), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 3).getValues().filter(r => r[0])
    .map(r => ({ id: r[0], name: r[1], store: r[2] }));
}
function saveCats_(cats) {
  const s = sheet_('Cats', ['id', 'name', 'store']), n = s.getLastRow() - 1;
  if (n > 0) s.getRange(2, 1, n, 3).clearContent();
  const rows = (cats || []).map(c => [c.id, c.name, c.store || 'clean']);
  if (rows.length) s.getRange(2, 1, rows.length, 3).setValues(rows);
}

/* ---------- 圖片：後台上傳的 data:image 轉存 Drive，換成公開網址 ---------- */
function img_(v, name) {
  if (typeof v !== 'string' || v.indexOf('data:image/') !== 0) return v || '';
  const m = v.match(/^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+\/=]+)$/i);
  if (!m) return '';
  const ext = m[1].split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
  const it = DriveApp.getFoldersByName(IMG_FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(IMG_FOLDER);
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1],
    String(name).replace(/[^\w.-]+/g, '_') + '-' + Date.now() + '.' + ext));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://lh3.googleusercontent.com/d/' + file.getId();
}

/* ---------- 訂單（Orders 分頁） ---------- */
function addOrder_(b) {
  if (!b.orderNo || !b.name || !b.phone || !b.address) throw new Error('Missing order fields');
  const items = (b.items || []).slice(0, 100);
  const itemText = items.map(l =>
    l.product + ' ' + l.size + (l.option ? ' (' + l.option + ')' : '') + ' x' + l.qty + ' @' + l.price + ' = ' + l.amount
  ).join('\n');
  const s = sheet_('Orders', ORDER_HEADER);
  s.appendRow([new Date(), safe_(b.orderNo), safe_(b.shop), safe_(b.company), safe_(b.name),
    "'" + String(b.phone).slice(0, 40), safe_(b.email), safe_(b.address), safe_(b.date), safe_(b.notes),
    safe_(itemText), Number(b.subtotal) || 0, Number(b.vat) || 0, Number(b.total) || 0, 'New']);
  if (NOTIFY_EMAIL) {
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New order ' + b.orderNo + ' — ' + b.shop,
        'Order ' + b.orderNo + '\nContact: ' + b.name + ' / ' + b.phone + '\nAddress: ' + b.address +
        '\n\n' + itemText + '\n\nTotal (ex-shipping): ' + b.total + '\nNotes: ' + (b.notes || ''));
    } catch (x) { /* 寄信失敗不影響下單 */ }
  }
  return { ok: true };
}
