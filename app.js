'use strict';

const LONG_EDGE = 2000;
const JPEG_QUALITY = 0.8;
const BUILD = 4;
const DAY_MS = 24 * 60 * 60 * 1000;
const KEEP_MS = 30 * DAY_MS;
// Sent photos that were never saved to the phone get a warning before removal,
// and always stay at least WARN_MS after it was first shown.
const WARN_MS = 5 * DAY_MS;
// One warning also covers everything due soon after, so it appears about weekly.
const BATCH_MS = 12 * DAY_MS;
const BATCH_PHOTOS = 20;

// All interface copy, including the installed name in manifest.json.
const copy = {
  paste: ['連携コードを貼り付け', 'Paste pairing code'],
  pair: ['連携する', 'Pair'],
  pairing: ['連携中…', 'Connecting…'],
  paired: ['連携しました', 'Paired'],
  welcome: ['届いたコードを貼り付けてください', 'Paste the code you received'],
  noCode: ['コードなしで使う', 'Use without a code'],
  copyCode: ['コードをコピーします。', 'Copy your code.'],
  addIcon: ['共有ボタンから「ホーム画面に追加」を選びます。', 'Tap Share and choose Add to Home Screen.'],
  openIcon: ['追加したアイコンを開いて、コードを貼り付けます。', 'Open the new icon and paste the code.'],
  copy: ['コピー', 'Copy'],
  copied: ['コピーしました', 'Copied'],
  copyError: ['コピーできませんでした。元のリンクをコピーしてください。', 'Could not copy. Copy the original link instead.'],
  invalidPair: ['連携コードを確認してください', 'Check the pairing code.'],
  finishFirst: ['この領収書を処理してから、連携リンクを開き直してください', 'Finish this receipt, then open the pairing link again.'],
  pairError: ['連携できません。通信とコードを確認してください。', 'Could not pair. Check your connection and code.'],
  revoked: ['連携が無効です。事務所に連絡してください', 'Pairing is invalid. Contact the agency.'],
  unpair: ['連携を解除', 'Unpair'],
  unpairConfirm: ['連携を解除しますか？ 未送信の写真は残ります。同じコードで再連携すると送信できます。', 'Unpair? Unsent photos stay here. Pair with the same code to resume sending.'],
  replacePair: ['連携先を変更しますか？ これまでの未送信の写真は元の連携先にのみ送れます。', 'Change pairing? Earlier unsent photos can only go to the original pairing.'],
  files: ['ファイルにも保存する', 'Also save to Files'],
  skipped: ['スマホに未保存', 'Not saved to phone'],
  keepOpen: ['送信が終わるまでアプリを開いたままにして、領収書は捨てないでください。', 'Keep the app open and keep the paper receipts until sending finishes.'],
  noSignal: ['電波がありません。電波のある所でアプリを開いてください。領収書は捨てないでください。', 'No signal. Open the app again when you have one, and keep the paper receipts.'],
  allSent: ['すべて送信しました', 'All sent'],
  soon: ['領収書{n}件の写真が、あと{d}日でアプリから消え始めます', 'Photos of {n} receipt(s) start leaving this app in {d} day(s)'],
  soonNote: ['事務所には送信済みです。スマホにも残したい場合は保存してください。', 'They are already sent to the agency. Save them if you also want copies on this phone.'],
  soonSave: ['選んで保存', 'Choose and save'],
  soonSkip: ['保存しない', 'No need'],
  left: ['あと{d}日でアプリから消えます', 'Leaves this app in {d} day(s)'],
  select: ['まとめて保存', 'Save several'],
  photos: ['{n}枚', '{n} photos'],
  selectTitle: ['保存する写真を選ぶ', 'Choose photos to save'],
  selectAll: ['まとめて選択', 'Select all'],
  selectNone: ['選択を解除', 'Clear'],
  selectSave: ['保存（{n}枚）', 'Save {n} photo(s)'],
  batchLimit: ['一度に保存できるのは20枚までです', 'Up to 20 photos at a time'],
  batchFail: ['保存できませんでした。枚数を減らしてお試しください。', 'Could not save. Try fewer photos.'],
  batchDone: ['保存先で写真を確認してください', 'Check the photos where you saved them'],
  unsent: ['未送信', 'Unsent'],
  unsentCount: ['未送信 {n}件', 'Unsent · {n}'],
  sent: ['送信済み', 'Sent'],
  send: ['送信', 'Send'],
  sending: ['送信します', 'Sending'],
  reconnect: ['元のコードで再連携してください', 'Pair again with the original code.'],
  noJobs: ['仕事名がありません。事務所に連絡してください。', 'No jobs available. Contact the agency.'],
  limit: ['1件につき20枚までです', 'Up to 20 pages per receipt'],
  keep: ['未送信の写真は自動で消えません。送信した写真は約30日間アプリに残ります。スマホに保存していない写真は、消える前にお知らせします。', 'Unsent photos are never removed automatically. Sent photos stay in the app for about 30 days, with a warning before unsaved ones go.'],
  title: ['領収書', 'Receipts'],
  setup: ['はじめの設定', 'Get started'],
  name: ['名前', 'Short name'],
  jobs: ['仕事名', 'Jobs'],
  lines: ['1行に1件ずつ', 'One per line'],
  next: ['次へ', 'Next'],
  done: ['完了', 'Done'],
  back: ['戻る', 'Back'],
  settings: ['設定', 'Settings'],
  language: ['EN', '日本語'],
  invalid: ['名前と仕事名を入力してください', 'Enter your name and at least one job.'],
  duplicate: ['ファイル名が同じになる仕事名があります', 'Two jobs would produce the same filename.'],
  install: ['ホーム画面に追加', 'Add to Home Screen'],
  installStep: ['共有ボタンを押して「ホーム画面に追加」を選んでください。', 'Tap Share and choose Add to Home Screen.'],
  iconStep: ['追加したアイコンから開いてください。', 'Open the new icon to begin.'],
  help: ['保存先の選び方', 'Where to save'],
  firstSave: ['初回は「ファイルに保存」を選びます。', 'First, choose Save to Files.'],
  local: ['このiPhone内', 'On My iPhone'],
  folder: ['「領収書」フォルダを「このiPhone内」に作って保存してください。', 'Create a folder called Receipts under On My iPhone and save there.'],
  signal: ['電波がなくても保存できます。', 'This works without a signal.'],
  androidHelp: ['端末内の「ダウンロード」に保存してください。', 'Save to Downloads on this device.'],
  downloads: ['ダウンロード', 'Downloads'],
  camera: ['撮影する', 'Take photo'],
  gallery: ['写真から選ぶ', 'Pick from Photos'],
  retake: ['撮り直す', 'Retake'],
  more: ['もう1枚', 'One more'],
  page: ['{n}枚目', 'Page {n}'],
  check: ['文字は読めますか？', 'Is the text clear?'],
  job: ['仕事を選ぶ', 'Choose a job'],
  processing: ['処理中…', 'Processing…'],
  history: ['履歴', 'History'],
  empty: ['まだ履歴はありません', 'No receipts yet'],
  pending: ['未保存', 'Not saved'],
  count: ['未保存 {n}件', 'Not saved · {n}'],
  shared: ['共有済み', 'Shared'],
  reminder: ['控えです。ファイルアプリに保存されたか、念のため確認してください', 'These are backup copies. Please check that the files are in Files.'],
  retention: ['共有後の写真は30日間残ります。未保存の写真は自動で削除されません。', 'Photos stay for 30 days after sharing. Unshared photos are never removed automatically.'],
  save: ['保存する', 'Save'],
  again: ['もう一度共有', 'Share again'],
  remove: ['削除', 'Delete'],
  confirm: ['アプリ内の写真と履歴を削除しますか？ 元に戻せません。', 'Delete this receipt and its photos from the app? This cannot be undone.'],
  discard: ['この領収書の写真をすべて破棄しますか？', 'Discard every page of this receipt?'],
  dropPage: ['今撮った1枚を破棄しますか？', 'Discard just this new photo?'],
  retry: ['再試行', 'Retry'],
  single: ['1枚ずつ保存してください', 'Save one page at a time'],
  savePage: ['{n}/{total}を保存', 'Save {n}/{total}'],
  later: ['あとで保存', 'Save later'],
  download: ['ダウンロードする', 'Download'],
  verify: ['端末にファイルがあるか確認してください。', 'Check that the file is on your device.'],
  verified: ['ファイルを確認しました', 'I found the file'],
  decode: ['写真を読み込めません。もう一度お試しください。', 'Could not read the photo. Please try again.'],
  storage: ['記録できません。空き容量を確認し、領収書は手元に残してください。', 'Could not store changes. Check free space and keep the paper receipt.'],
  wait: ['オフラインの準備中…', 'Preparing for offline use…'],
  offlineError: ['オフラインの準備ができません。通信を確認して開き直してください。', 'Offline setup failed. Check your connection and reopen the app.']
};

let language = 'ja';
function t(key, params = {}) {
  return copy[key][language === 'en' ? 1 : 0].replace(/\{(\w+)\}/g, (_, name) => params[name]);
}

const scope = 'receipts:' + new URL('./', location.href).pathname;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(navigator.userAgent);
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
let db;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(scope, 2);
    request.onupgradeneeded = () => {
      const database = request.result;
      for (const name of ['settings', 'receipts', 'pages', 'outbox']) {
        if (!database.objectStoreNames.contains(name)) database.createObjectStore(name);
      }
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
}

// Wait for commit, not just request success. Metadata and page writes are atomic.
function transaction(stores, mode, run) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    tx.onabort = () => reject(tx.error);
    try {
      const result = run(...stores.map(name => tx.objectStore(name)));
      tx.oncomplete = () => resolve(result?.());
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}

function read(store, key) {
  return transaction([store], 'readonly', entries => {
    const request = key === undefined ? entries.getAll() : entries.get(key);
    return () => request.result;
  });
}

// Strip incoming credentials before opening storage or making requests.
function takeLink() {
  if (!location.hash.startsWith('#pair=')) return null;
  const link = location.href;
  history.replaceState(history.state, '', location.pathname + location.search);
  return link;
}

let incoming = takeLink();
let agency;
let jobsRequest;

function decodePair(input) {
  try {
    const value = input.trim();
    const hash = value.includes('#pair=') ? new URL(value).hash : '';
    if (hash && !hash.startsWith('#pair=')) return null;
    const code = hash ? hash.slice(6) : value;
    if (!/^[\w-]+$/.test(code)) return null;
    const bytes = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
    const { v, url, token, name } = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (v !== 1 || typeof url !== 'string' ||
        !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) ||
        typeof name !== 'string' || !name.trim() || typeof token !== 'string' || !token.trim()) return null;
    return { url, token, name };
  } catch {
    return null;
  }
}

// No request URLs or response bodies go to the console, history or app cache.
async function requestJSON(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(url, {
      ...options, signal: controller.signal, redirect: 'follow',
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function saveAgency(next) {
  return transaction(['settings'], 'readwrite', store => {
    if (next) store.put(next, 'agency');
    else store.delete('agency');
  });
}

// A late job refresh must never restore a credential removed by another tab.
function patchAgency(pair, fields) {
  return transaction(['settings'], 'readwrite', store => {
    const current = store.get('agency');
    current.onsuccess = () => {
      if (current.result?.owner === pair.owner) store.put({ ...current.result, ...fields }, 'agency');
    };
  });
}

function updateWarning() {
  document.querySelector('#pairWarning').textContent = agency?.invalid ? t('revoked') : '';
}

async function invalidate(pair) {
  if (pair !== agency || pair.invalid) return;
  pair.invalid = true;
  updateWarning();
  await patchAgency(pair, { invalid: true });
}

const JobSource = {
  async fetch(pair) {
    const result = await requestJSON(pair.url + '?action=jobs&token=' + encodeURIComponent(pair.token));
    if (result?.error === 'bad_token') return 'revoked';
    if (result?.ok !== true || result.v !== 1 || !Array.isArray(result.jobs) ||
        !result.jobs.every(job => typeof job === 'string' && job.trim())) return null;
    return result.jobs;
  },

  async refresh() {
    const pair = agency;
    if (!pair || !navigator.onLine || jobsRequest === pair) return;
    jobsRequest = pair;
    try {
      const jobs = await this.fetch(pair);
      if (pair !== agency || !jobs) return;
      if (jobs === 'revoked') return await invalidate(pair);
      const changed = JSON.stringify(pair.jobs) !== JSON.stringify(jobs);
      if (!changed && !pair.invalid) return;
      pair.jobs = jobs;
      pair.invalid = false;
      updateWarning();
      if (changed && root.classList.contains('review')) showJobs();
      await patchAgency(pair, { jobs, invalid: false });
    } finally {
      if (jobsRequest === pair) jobsRequest = null;
    }
  },

  async load() {
    const settings = await read('settings', 'profile');
    if (settings) return settings;
    try { return JSON.parse(localStorage.getItem(scope)); } catch { return null; }
  },
  async save(settings) {
    await transaction(['settings'], 'readwrite', store => {
      store.put(settings, 'profile');
    });
    try { localStorage.setItem(scope, JSON.stringify(settings)); } catch { /* IndexedDB is authoritative. */ }
  }
};

function writeReceipt(record, page) {
  return transaction(['receipts', 'pages'], 'readwrite', (receipts, pages) => {
    if (page) pages.put(page, [record.id, record.count - 1]);
    receipts.put(record, record.id);
  });
}

function loadPages(record) {
  return transaction(['pages'], 'readonly', pages => {
    const request = pages.getAll(IDBKeyRange.bound([record.id, 0], [record.id, record.count - 1]));
    return () => request.result;
  }).then(blobs => {
    if (blobs.length !== record.count) throw new Error('Missing receipt page');
    return blobs;
  });
}

// Separate outbox rows keep the native share callback from overwriting an
// acknowledgement. JPEGs are already durable, so queue only references to them.
const deliveries = new Map();
const keyOf = page => page.id + ':' + page.index;
function uploadState(record) {
  if (!record.paired) return null;
  let sentAt = 0;
  for (let index = 0; index < record.count; index++) {
    const page = deliveries.get(keyOf({ id: record.id, index }));
    if (!page?.sentAt) return 'unsent';
    sentAt = Math.max(sentAt, page.sentAt);
  }
  return sentAt;
}

async function clearPages(record, removeRecord) {
  if (uploadState(record) === 'unsent') return;
  const range = IDBKeyRange.bound([record.id, 0], [record.id, record.count - 1]);
  await transaction(['receipts', 'pages', 'outbox'], 'readwrite', (receipts, pages, outbox) => {
    pages.delete(range);
    if (removeRecord) {
      receipts.delete(record.id);
      outbox.delete(range);
    } else receipts.put({ ...record, expired: true }, record.id);
  });
  if (removeRecord) {
    for (let index = 0; index < record.count; index++) deliveries.delete(keyOf({ id: record.id, index }));
  }
}

// When the full photos may go, or null while they must stay.
function expiry(item, now) {
  if (item.expired || !['shared', 'skipped'].includes(item.status)) return null;
  const sentAt = uploadState(item);
  if (sentAt === 'unsent') return null;
  const completed = Math.max(item.sharedAt || 0, sentAt || 0);
  if (!completed) return null;
  if (item.status === 'shared') return completed + KEEP_MS;
  return Math.max(completed + KEEP_MS, (item.warnedAt || now) + WARN_MS);
}

async function expireShared() {
  const now = Date.now();
  for (const item of await read('receipts')) {
    const at = expiry(item, now);
    if (at !== null && at <= now) await clearPages(item, false);
  }
}

const daysLeft = (item, now) => Math.max(1, Math.ceil((expiry(item, now) - now) / DAY_MS));

function expiringSoon(now) {
  const due = records.filter(item => item.status === 'skipped' && !item.dismissed &&
    expiry(item, now) !== null && expiry(item, now) - now <= BATCH_MS);
  return due.some(item => expiry(item, now) - now <= WARN_MS) ? due : [];
}

function updateReceipts(items, fields) {
  return transaction(['receipts'], 'readwrite', receipts => {
    for (const item of items) receipts.put({ ...item, ...fields }, item.id);
  }).then(() => {
    const ids = new Set(items.map(item => item.id));
    records = records.map(item => ids.has(item.id) ? { ...item, ...fields } : item);
  });
}

function clean(value) {
  return value.trim().normalize('NFC').replace(/[\\/:*?"<>|\s\u0000-\u001f]/g, '-');
}

const pad = n => String(n).padStart(2, '0');
function receiptName(profile, job, time, records) {
  const d = new Date(time);
  const date = [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  const base = `${clean(profile.name)}_${clean(job)}_${date}_${pad(d.getHours())}${pad(d.getMinutes())}`;
  const used = new Set(records.map(r => r.base?.toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  const seconds = base + pad(d.getSeconds());
  let candidate = seconds;
  for (let i = 2; used.has(candidate.toLowerCase()); i++) candidate = seconds + '-' + i;
  return candidate;
}

function filename(record, index) {
  return record.base + (index ? '_' + (index + 1) : '') + '.jpg';
}

// Walk JPEG markers up to the start of scan. TIFF offsets are relative to the
// byte-order marker and must stay inside this APP1 segment.
function exifDate(buffer) {
  const jpeg = new DataView(buffer);
  if (jpeg.byteLength < 4 || jpeg.getUint16(0) !== 0xffd8) return;
  for (let p = 2; p + 4 <= jpeg.byteLength;) {
    if (jpeg.getUint8(p++) !== 0xff) return;
    const marker = jpeg.getUint8(p++);
    if (marker === 0xda || marker === 0xd9) return;
    const size = jpeg.getUint16(p);
    if (size < 2 || p + size > jpeg.byteLength) return;
    if (marker === 0xe1 && size >= 16 && jpeg.getUint32(p + 2) === 0x45786966 &&
        jpeg.getUint16(p + 6) === 0) {
      const view = new DataView(buffer, p + 8, size - 8);
      const little = view.getUint16(0) === 0x4949;
      const u16 = at => view.getUint16(at, little);
      const u32 = at => view.getUint32(at, little);
      if ((!little && u16(0) !== 0x4d4d) || u16(2) !== 42) return;
      function tag(offset, id, type, count) {
        if (!offset || offset + 2 > view.byteLength) return;
        const end = offset + 2 + u16(offset) * 12;
        if (end > view.byteLength) return;
        for (let i = offset + 2; i < end; i += 12) {
          if (u16(i) === id && u16(i + 2) === type && u32(i + 4) === count) return u32(i + 8);
        }
      }
      const sub = tag(u32(4), 0x8769, 4, 1);
      const pos = tag(sub, 0x9003, 2, 20);
      if (!pos || pos + 19 > view.byteLength) return;
      const value = new TextDecoder().decode(new Uint8Array(buffer, p + 8 + pos, 19));
      const match = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)$/.exec(value);
      if (!match) return;
      const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
      const date = new Date(year, month - 1, day, hour, minute, second);
      if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day &&
          date.getHours() === hour && date.getMinutes() === minute && date.getSeconds() === second) {
        return date.getTime();
      }
    }
    p += size;
  }
}

async function captureTime(file, gallery) {
  const now = Date.now();
  if (!gallery) return now;
  const header = await file.slice(0, 1024 * 1024).arrayBuffer();
  return exifDate(header) ?? (file.lastModified || now);
}

function jpeg(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('JPEG encoding failed')), 'image/jpeg', JPEG_QUALITY));
}

async function processPhoto(file, gallery, first) {
  const time = await captureTime(file, gallery);
  const image = new Image();
  const url = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');
  try {
    image.src = url;
    await image.decode();
    const w = image.naturalWidth, h = image.naturalHeight;
    function draw(edge) {
      const ratio = Math.min(1, edge / Math.max(w, h));
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return jpeg(canvas);
    }
    const thumb = first ? await draw(200) : null;
    return { time, thumb, blob: await draw(LONG_EDGE) };
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 0;
  }
}

function localISO(time) {
  const offset = -new Date(time).getTimezoneOffset();
  const wall = new Date(time + offset * 60000).toISOString().slice(0, 19);
  return wall + (offset < 0 ? '-' : '+') + pad(Math.floor(Math.abs(offset) / 60)) + ':' + pad(Math.abs(offset) % 60);
}

function base64JPEG(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function enqueue(record, owner) {
  const entries = Array.from({ length: record.count }, (_, index) => ({ id: record.id, index, owner }));
  await transaction(['outbox', 'receipts'], 'readwrite', (outbox, receipts) => {
    for (const entry of entries) outbox.add(entry, [entry.id, entry.index]);
    receipts.put(record, record.id);
  });
  for (const entry of entries) deliveries.set(keyOf(entry), entry);
  updateDelivery();
  sendQueued();
}

async function upload(page, pair) {
  const key = [page.id, page.index];
  const receipt = await read('receipts', page.id);
  if (!receipt) {
    deliveries.delete(keyOf(page));
    updateDelivery();
    return;
  }
  const data = await base64JPEG(await read('pages', key));
  if (pair !== agency || pair.invalid) return;
  const active = await read('settings', 'agency');
  if (pair !== agency || pair.invalid) return;
  if (active?.owner !== pair.owner) {
    // Another window changed the pairing. Do not send with stale credentials.
    pair.invalid = true;
    updateWarning();
    updateDelivery();
    return;
  }
  const response = await requestJSON(pair.url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      v: 1, action: 'upload', token: pair.token, receiptId: page.id,
      page: page.index + 1, pages: receipt.count, job: receipt.job,
      takenAt: receipt.takenAt, fileName: filename(receipt, page.index), data
    })
  });
  if (response?.error === 'bad_token') return invalidate(pair);
  const update = { ...page };
  if (response?.ok === true) {
    update.sentAt = Date.now();
  } else {
    update.failures = (page.failures || 0) + 1;
    update.retryAt = Date.now() + Math.min(300000, 2000 * 2 ** (update.failures - 1));
  }
  // Another tab may already have confirmed or removed this page.
  await transaction(['outbox'], 'readwrite', store => {
    const check = store.get(key);
    check.onsuccess = () => {
      if (check.result && !check.result.sentAt) store.put(update, key);
    };
  });
  const persisted = await read('outbox', key);
  if (persisted) deliveries.set(keyOf(page), persisted);
  else deliveries.delete(keyOf(page));
  updateDelivery();
}

let sending = false, retryTimer;
function sendQueued(manual = false) {
  if (sending || !agency || agency.invalid || !navigator.onLine) return;
  clearTimeout(retryTimer);
  sending = true;
  const had = [...deliveries.values()].some(page => !page.sentAt);
  drain(manual).then(() => {
    if (had && ![...deliveries.values()].some(page => !page.sentAt)) warn('allSent');
  }).catch(() => {
    sending = false;
    warn('storage');
    retryTimer = setTimeout(sendQueued, 30000);
  });
}

async function drain(manual) {
  // Process one JPEG at a time. A failed page waits its turn without blocking
  // later pages. The deadlines survive a restart and manual Send can retry now.
  const forced = new Set(manual ? deliveries.keys() : []);
  while (agency && !agency.invalid && navigator.onLine) {
    const waiting = [...deliveries.values()].filter(p => !p.sentAt && p.owner === agency.owner);
    if (!waiting.length) break;
    const ready = waiting.find(p => forced.has(keyOf(p)) || !p.retryAt || p.retryAt <= Date.now());
    if (!ready) {
      const next = Math.min(...waiting.map(p => p.retryAt));
      retryTimer = setTimeout(sendQueued, Math.max(0, next - Date.now()));
      break;
    }
    forced.delete(keyOf(ready));
    await upload(ready, agency);
  }
  sending = false;
}

async function reconnect() {
  if (!agency) return;
  sendQueued();
  try {
    await JobSource.refresh();
    sendQueued();
  } catch {
    warn('storage');
  }
}

// Start the pending write and invoke Web Share in the same tap. A reload before
// commit leaves the original draft intact. No handoff can prove a Files save.
const ReceiptSink = {
  files(record, blobs) {
    return blobs.map((blob, i) => new File([blob], filename(record, i), {
      type: 'image/jpeg', lastModified: record.time
    }));
  },

  save(record, blobs) {
    if (!agency) return this.share(record, blobs);
    record.paired = true;
    record.status = agency.files ? 'pending' : 'skipped';
    record.takenAt = record.takenAt || localISO(record.time);
    // Issue every IDB write before sharing. Awaiting the transaction here
    // would risk losing activation. Uploads start only after commit.
    const committed = enqueue(record, agency.owner);
    if (agency.files) return this.share(record, blobs, committed);
    return committed.then(() => record);
  },

  async share(record, blobs, queued) {
    const pending = { ...record, status: 'pending', sharedAt: null };
    const files = this.files(pending, blobs);
    const selected = pending.single ? [files[pending.next]] : files;
    const committed = queued || writeReceipt(pending);
    let handoff;
    try {
      if (!navigator.share || (navigator.canShare && !navigator.canShare({ files: selected }))) {
        handoff = Promise.resolve('failed');
      } else {
        handoff = navigator.share({ files: selected }).then(() => 'shared', error =>
          error?.name === 'AbortError' ? 'cancelled' : 'failed');
      }
    } catch (error) {
      handoff = Promise.resolve(error?.name === 'AbortError' ? 'cancelled' : 'failed');
    }
    const [, result] = await Promise.all([committed, handoff]);
    if (result === 'shared') return this.advance(pending);
    if (result === 'failed') {
      pending.single = true;
      pending.resume = true;
      pending.download = !navigator.share || selected.length === 1;
    } else {
      pending.resume = false;
      if (record.status === 'skipped') pending.status = 'skipped';
    }
    await writeReceipt(pending);
    return pending;
  },

  async advance(record) {
    const next = record.single ? record.next + 1 : record.count;
    const finished = next === record.count;
    const updated = {
      ...record, next: finished ? 0 : next, resume: !finished,
      single: !finished, download: !finished && record.download,
      status: finished ? 'shared' : 'pending',
      sharedAt: finished ? Date.now() : null
    };
    await writeReceipt(updated);
    return updated;
  },

  download(record, blobs) {
    const file = this.files(record, blobs)[record.next];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
};

const root = document.querySelector('#app');
const notice = document.querySelector('#notice');
const offline = document.querySelector('#offline');
let profile, records = [], current, photos = [], replacing = false;
let unwrittenPage;
let busy = false, helpAfterSetup = false;
let offlineMessage = '';
const urls = [];
const readyPages = new Map();
let observer;

const paths = {
  settings: '<path d="M9 4l1-2h4l1 2 2 1 2-.3 2 3.5-1.3 1.7v4.2l1.3 1.7-2 3.5-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.5 1.3-1.7V9.9L3 8.2l2-3.5L7 5z"/><circle cx="12" cy="12" r="3.5"/>',
  camera: '<path d="M3.5 6.5h3l2-3h7l2 3h3A1.5 1.5 0 0 1 22 8v11a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 19V8a1.5 1.5 0 0 1 1.5-1.5z"/><circle cx="12" cy="13" r="4.3"/><path d="M18.5 9.5h.1"/>',
  gallery: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="M3 17l5-5 4 4 5-6 4 5"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2"/>',
  folder: '<path d="M2 7V5a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 9h20"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 19h4"/>',
  share: '<path d="M7 9H4v12h16V9h-3M12 14V2M7 7l5-5 5 5"/>',
  add: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  retake: '<path d="M4 10a8.5 8.5 0 1 1 .5 6M4 4v6h6"/>',
  remove: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24">${paths[name]}</svg>`;
}
const logo = '<img class="logo" src="./icon-192.png" alt="">';
function escapeText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
function urlFor(blob) {
  const url = URL.createObjectURL(blob);
  urls.push(url);
  return url;
}

function view(name, html) {
  observer?.disconnect();
  readyPages.clear();
  urls.splice(0).forEach(url => URL.revokeObjectURL(url));
  notice.textContent = '';
  root.className = name;
  root.innerHTML = html;
  window.scrollTo(0, 0);
}

function header(title, back = 'home') {
  return `<header><button class="square" data-act="${back}" aria-label="${t('back')}">${icon('back')}</button>
    <h1>${t(title)}</h1></header>`;
}
function setLanguage(lang) {
  language = lang;
  document.documentElement.lang = lang;
  document.title = t('title');
  offline.textContent = offlineMessage ? t(offlineMessage) : '';
  updateWarning();
}

function install() {
  view('intro', `${logo}<h1>${t('install')}</h1>
    <div class="drawing">${icon('share')}${icon('right')}${icon('add')}</div>
    <p>${t('installStep')}</p><p>${t('iconStep')}</p>`);
}

function pairScreen(link = null) {
  incoming = link;
  if (link && !decodePair(link)) {
    incoming = null;
    view('intro', `${header('settings', 'resume')}<p>${t('invalidPair')}</p>`);
    return;
  }
  if (link && isIOS && !standalone) {
    // This page and the Home Screen app do not share storage: the code is carried over by hand.
    view('intro', `${logo}<h1>${t('setup')}</h1>
      <ol class="steps"><li><p>${t('copyCode')}</p>
        <button class="primary" data-act="copy">${t('copy')}</button></li>
        <li><p>${t('addIcon')}</p></li><li><p>${t('openIcon')}</p></li></ol>`);
    return;
  }
  if (!link && !agency && !profile?.jobs) return welcome();
  view('intro', `${header('paste', link ? 'resume' : 'settings')}
    ${link ? `<p>${escapeText(decodePair(link).name)}</p>` :
      `<input id="code" type="password" aria-label="${t('paste')}" autocomplete="off" spellcheck="false">`}
    <button class="primary" data-act="pair">${t('pair')}</button>`);
}

// First opening without a code link: the code box comes first, local use is the exception.
function welcome() {
  view('intro', `${logo}<h1>${t('setup')}</h1>
    <label for="code">${t('welcome')}</label>
    <input id="code" type="password" autocomplete="off" spellcheck="false">
    <button class="primary" data-act="pair">${t('pair')}</button>
    <button data-act="local" class="link">${t('noCode')}</button>
    <footer><small>v${BUILD}</small><button data-act="language">${t('language')}</button></footer>`);
}

async function pairDevice() {
  const field = root.querySelector('#code');
  const pair = decodePair(incoming || field.value);
  if (field) field.value = '';
  if (!pair) return warn('invalidPair');
  if (agency && !confirm(t('replacePair'))) return;
  warn('pairing');
  const ping = await requestJSON(pair.url + '?action=ping');
  if (ping?.ok !== true || ping.v !== 1) return warn('pairError');
  const jobs = await JobSource.fetch(pair);
  if (!jobs || jobs === 'revoked') return warn(jobs || 'pairError');

  // Outbox records carry a one-way pairing identity, never credentials.
  const key = new TextEncoder().encode(JSON.stringify([pair.url, pair.token]));
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', key));
  pair.owner = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
  pair.jobs = jobs;
  pair.files = agency?.owner === pair.owner ? agency.files : false;
  pair.filesOptIn = true;
  if (!profile) {
    profile = { language, helpSeen: false };
    await JobSource.save(profile);
  }
  await changeAgency(pair);
  incoming = null;
  await resume();
  sendQueued();
  warn('paired');
}

async function changeAgency(next) {
  const previous = agency;
  agency = next;
  try {
    await saveAgency(next);
  } catch (error) {
    agency = previous;
    throw error;
  }
  updateWarning();
}

function settings(values = profile) {
  const configured = agency || profile?.jobs;
  const heading = configured ? header('settings') : `${logo}<h1>${t('setup')}</h1>`;
  view('settings', `${heading}
    ${agency ? `<p>${escapeText(agency.name)}</p>
      <label class="toggle">${t('files')}<input id="files" type="checkbox" ${agency.files ? 'checked' : ''}></label>
      <button class="link danger" data-act="unpair">${t('unpair')}</button>` : `<form>
      <label>${t('name')}<input name="name" required maxlength="36" placeholder="PerformerA" autocomplete="off"></label>
      <label>${t('jobs')}<small>${t('lines')}</small>
        <textarea name="jobs" required rows="5" placeholder="WinterGala&#10;HotelShow&#10;KidsFestival"></textarea>
      </label>
      <button class="primary" type="submit">${t(configured ? 'done' : 'next')}${icon('right')}</button>
    </form>`}
    <button data-act="paste" class="link">${t('paste')}</button>
    ${configured ? `<button data-act="help" class="link">${icon('folder')}${t('help')}</button>` : ''}
    <footer><small>v${BUILD}</small><button data-act="language">${t('language')}</button></footer>`);
  if (agency) return;
  root.querySelector('input').value = values?.name ?? '';
  root.querySelector('textarea').value = values?.jobs?.join('\n') ?? '';
}

function formValues() {
  return { name: root.querySelector('input').value, jobs: root.querySelector('textarea').value.split('\n') };
}

async function submitSettings() {
  const values = formValues();
  const jobs = values.jobs.map(j => j.trim()).filter(Boolean);
  if (!values.name.trim() || !jobs.length) return warn('invalid');
  if (new Set(jobs.map(j => clean(j).toLowerCase())).size !== jobs.length) return warn('duplicate');
  const updated = { ...profile, name: values.name.trim(), jobs, language, helpSeen: !!profile?.helpSeen };
  await JobSource.save(updated);
  profile = updated;
  if (!updated.helpSeen) help(true);
  else home();
}

function help(first = false) {
  helpAfterSetup = first;
  view('intro', `${first ? `${logo}<h1>${t('help')}</h1>` : header('help', 'settings')}
    <div class="destination">
      <div>${icon('phone')}${t(isAndroid ? 'downloads' : 'local')}</div>
      ${isAndroid ? '' : `<div>${icon('folder')}${t('title')}</div>`}
    </div>
    <p>${isAndroid ? t('androidHelp') : t('firstSave') + ' ' + t('folder')}</p>
    <p class="muted">${t('signal')}</p>
    <button class="primary" data-act="helpDone">${t('done')}</button>`);
}

function updateDelivery() {
  const panel = root.querySelector('#delivery');
  if (panel) {
    const waiting = [...deliveries.values()].filter(page => !page.sentAt);
    panel.hidden = !waiting.length;
    panel.querySelector('strong').textContent = t('unsentCount', { n: waiting.length });
    const mine = waiting.some(page => page.owner === agency?.owner);
    panel.querySelector('button').hidden = !mine;
    panel.querySelector('p').textContent = t(navigator.onLine ? 'keepOpen' : 'noSignal');
    panel.querySelector('p').hidden = !mine;
    panel.querySelector('small').hidden = !waiting.some(page => page.owner !== agency?.owner);
  }
  for (const row of root.querySelectorAll('article[data-id]')) {
    const status = row.querySelector('.delivery-state');
    if (!status) continue;
    const pending = uploadState(records.find(record => record.id === row.dataset.id)) === 'unsent';
    status.textContent = t(pending ? 'unsent' : 'sent');
    status.classList.toggle('danger', pending);
    const remove = row.querySelector('[data-act=remove]');
    if (remove) remove.disabled = pending;
  }
}

function home() {
  const pending = records.filter(r => r.status === 'pending').length;
  const now = Date.now();
  const soon = expiringSoon(now);
  current = null;
  photos = [];
  picked = null;
  view('home', `<header>${logo}<h1>${t('title')}</h1>
    <button class="square" data-act="settings" aria-label="${t('settings')}">${icon('settings')}</button></header>
    <section id="delivery" aria-live="polite" hidden>
      <strong></strong><button data-act="send">${t('send')}</button><p></p><small>${t('reconnect')}</small>
    </section>
    ${soon.length ? `<section id="expiring">
      <strong>${t('soon', { n: soon.length, d: Math.min(...soon.map(item => daysLeft(item, now))) })}</strong>
      <p>${t('soonNote')}</p>
      <button data-act="soonSave">${t('soonSave')}</button>
      <button data-act="soonSkip">${t('soonSkip')}</button>
    </section>` : ''}
    <section class="actions">
      <button class="primary take" data-act="camera">${icon('camera')}${t('camera')}</button>
      <button class="link" data-act="gallery">${icon('gallery')}${t('gallery')}</button>
    </section>
    <button class="row" data-act="history">${icon('history')}${t('history')}
      ${pending ? `<strong class="pending">${t('count', {n: pending})}</strong>` : ''}
      ${icon('right')}</button>`);
  updateDelivery();
  // Start the grace period only once the warning has really been on screen.
  const fresh = soon.filter(item => !item.warnedAt);
  if (fresh.length && document.visibilityState === 'visible') {
    updateReceipts(fresh, { warnedAt: now }).catch(() => warn('storage'));
  }
}

function preview(index) {
  const img = root.querySelector('.crop img');
  img.onload = () => {
    const box = img.parentElement;
    // One source pixel per CSS pixel, centered, with native two-axis panning.
    box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
  };
  img.src = urlFor(photos[index]);
}

function review() {
  view('review', `<header>
      <button data-act="retake">${icon('retake')}${t('retake')}</button>
      <button data-act="more" ${agency && current.count >= 20 ? 'disabled' : ''}>${icon('add')}${t('more')}</button>
    </header>
    <div class="crop"><img alt="${t('check')}"></div>
    <div class="caption"><span>${t('check')}</span><strong>${t('page', {n: current.count})}</strong></div>
    ${agency && current.count >= 20 ? `<p>${t('limit')}</p>` : ''}
    <h1>${t('job')}</h1>
    <div class="jobs"></div>
    <button class="link danger" data-act="discard">${icon('remove')}${t('remove')}</button>`);
  showJobs();
  preview(current.count - 1);
}

function showJobs() {
  const jobs = agency?.jobs ?? profile.jobs;
  root.querySelector('.jobs').innerHTML = jobs.map(job =>
    `<button data-act="job" class="${job === profile.last ? 'last' : ''}">${escapeText(job)}${icon('right')}</button>`
  ).join('') || `<p>${t('noJobs')}</p>`;
}

function single(downloaded = false) {
  const index = current.next;
  const label = t('savePage', { n: index + 1, total: current.count });
  view('single', `<h1>${t('single')}</h1>
    <div class="crop"><img alt="${t('check')}"></div>
    <p class="filename">${escapeText(filename(current, index))}</p>
    ${downloaded ? `<p>${t('verify')}</p><button class="primary" data-act="verified">${t('verified')}</button>` :
      `<button class="primary" data-act="${current.download && !navigator.share ? 'download' : 'share'}">${label}</button>`}
    ${(current.download && navigator.share) || downloaded ?
      `<button class="link" data-act="download">${t('download')}</button>` : ''}
    <button class="link" data-act="later">${t('later')}</button>`);
  preview(index);
}

function historyList() {
  const entries = records.filter(r => r.status !== 'draft').sort((a, b) => b.created - a.created);
  const now = Date.now();
  picked = null;
  view('history', `${header('history')}
    ${entries.some(item => !item.expired) ? `<button class="link select" data-act="select">${t('select')}</button>` : ''}
    ${entries.some(item => item.status !== 'skipped') || !agency ? `<p>${t('reminder')}</p>` : ''}
    ${entries.length ? '' : `<p class="muted">${t('empty')}</p>`}
    ${entries.map(item => `<article data-id="${item.id}">
      <img alt="">
      <div>${item.paired ? '<strong class="delivery-state"></strong> ' : ''}<strong class="${item.status}">${t(item.status)}</strong>
        <small>${new Date(item.time).toLocaleString(language, {dateStyle:'short', timeStyle:'short'})}</small>
        <p class="filename">${escapeText(filename(item, 0))}</p>
        ${leaving(item, now)}
        ${item.expired ? '' : `<button disabled data-act="retry">${t(item.status === 'shared' ? 'again' : 'save')}</button>`}
        ${isAndroid && item.status === 'pending' ? `<button disabled data-act="localCopy">${t('download')}</button>` : ''}
      </div>
      <button class="square danger" data-act="remove" aria-label="${t('remove')}">${icon('remove')}</button>
    </article>`).join('')}
    <p class="muted">${t(entries.some(item => item.paired) ? 'keep' : 'retention')}</p>`);
  updateDelivery();

  // Load blobs before the tap to preserve user activation, only for visible rows.
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const row = entry.target;
      const buttons = row.querySelectorAll('div button');
      if (!buttons.length) continue;
      const item = records.find(r => r.id === row.dataset.id);
      if (!entry.isIntersecting) {
        readyPages.delete(item.id);
        buttons.forEach(button => button.disabled = true);
        continue;
      }
      loadPages(item).then(blobs => {
        if (!row.isConnected) return;
        readyPages.set(item.id, blobs);
        buttons.forEach(button => button.disabled = false);
      }).catch(() => warn('storage'));
    }
  }, { rootMargin: '200px' });
  root.querySelectorAll('article').forEach((row, i) => {
    row.querySelector('img').src = urlFor(entries[i].thumb);
    observer.observe(row);
  });
}

function leaving(item, now) {
  const at = item.status === 'skipped' ? expiry(item, now) : null;
  return at !== null && at - now <= BATCH_MS ? `<p class="leaving">${t('left', { d: daysLeft(item, now) })}</p>` : '';
}

// Batch saving. Selected photos are loaded on selection because the share
// sheet must open directly from the tap on Save.
let picked = null;
const selectable = () => records.filter(item => item.status !== 'draft' && !item.expired)
  .sort((a, b) => b.created - a.created);

function pickList(ids = []) {
  const now = Date.now();
  const entries = selectable();
  view('history pick', `${header('selectTitle', 'history')}
    <button class="link select" data-act="pickAll"></button>
    ${entries.map(item => `<label><article data-id="${item.id}">
      <img alt="">
      <div>${item.paired ? '<strong class="delivery-state"></strong> ' : ''}<strong class="${item.status}">${t(item.status)}</strong>
        <small>${new Date(item.time).toLocaleString(language, {dateStyle:'short', timeStyle:'short'})}${item.count > 1 ? ' · ' + t('photos', { n: item.count }) : ''}</small>
        <p class="filename">${escapeText(filename(item, 0))}</p>
        ${leaving(item, now)}
      </div>
      <input type="checkbox" data-pick="${item.id}" aria-label="${escapeText(filename(item, 0))}">
    </article></label>`).join('')}
    <div class="bar"><button class="primary" data-act="pickSave" disabled></button></div>`);
  updateDelivery();
  root.querySelectorAll('article').forEach((row, i) => {
    row.querySelector('img').src = urlFor(entries[i].thumb);
  });
  picked = new Map();
  pickMany(entries.filter(item => ids.includes(item.id)));
}

const pickedCount = () => [...picked.keys()].reduce((sum, id) =>
  sum + records.find(item => item.id === id).count, 0);

function updatePick() {
  const n = pickedCount();
  for (const box of root.querySelectorAll('[data-pick]')) box.checked = picked.has(box.dataset.pick);
  root.querySelector('[data-act=pickAll]').textContent = t(n ? 'selectNone' : 'selectAll');
  const button = root.querySelector('[data-act=pickSave]');
  button.textContent = t('selectSave', { n });
  button.disabled = !n || [...picked.values()].includes(null);
}

function pickMany(items) {
  const selection = picked;
  for (const item of items) {
    if (selection.has(item.id)) continue;
    if (pickedCount() + item.count > BATCH_PHOTOS) {
      warn('batchLimit');
      break;
    }
    selection.set(item.id, null);
    loadPages(item).then(blobs => {
      if (selection.has(item.id)) selection.set(item.id, blobs);
    }, () => {
      selection.delete(item.id);
      warn('storage');
    }).then(() => { if (picked === selection) updatePick(); });
  }
  updatePick();
}

// Nothing may be awaited before navigator.share: iOS needs the live tap.
async function pickSave() {
  const items = [...picked].map(([id, blobs]) => ({ item: records.find(r => r.id === id), blobs }));
  const files = items.flatMap(({ item, blobs }) => ReceiptSink.files(item, blobs));
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files }))) {
    try {
      await navigator.share({ files });
    } catch (error) {
      if (error?.name !== 'AbortError') warn('batchFail');
      return;
    }
  } else if (!navigator.share) {
    for (const { item, blobs } of items) {
      blobs.forEach((blob, next) => ReceiptSink.download({ ...item, next }, blobs));
    }
    if (!confirm(t('verify'))) return;
  } else {
    return warn('batchFail');
  }
  await updateReceipts(items.map(({ item }) => item), {
    status: 'shared', sharedAt: Date.now(), next: 0, single: false, resume: false, download: false
  });
  historyList();
  warn('batchDone');
}

let messageTimer;
function warn(key) {
  clearTimeout(messageTimer);
  notice.textContent = t(key);
  if (['paired', 'copied', 'sending', 'allSent', 'batchDone', 'batchLimit'].includes(key)) {
    messageTimer = setTimeout(() => { notice.textContent = ''; }, 3000);
  }
}

async function run(action) {
  if (busy) return;
  busy = true;
  root.inert = true;
  notice.textContent = '';
  try {
    await action();
  } catch (error) {
    warn('storage');
  } finally {
    busy = false;
    root.inert = false;
  }
}

function choose(id, retake = false) {
  replacing = retake;
  const input = document.getElementById(id);
  input.value = '';
  input.click();
}

async function capture(file, gallery) {
  warn('processing');
  const first = !current || (replacing && current.count === 1);
  let page;
  try {
    page = await processPhoto(file, gallery, first);
  } catch {
    return warn('decode');
  }
  const draft = current ? { ...current } : {
    id: crypto.randomUUID(), created: Date.now(), count: 0, status: 'draft'
  };
  if (first) {
    draft.thumb = page.thumb;
    draft.time = page.time;
    draft.takenAt = localISO(page.time);
  }
  if (!replacing) draft.count++;
  unwrittenPage = { draft, blob: page.blob };
  await commitPage();
}

async function commitPage() {
  const { draft, blob } = unwrittenPage;
  try {
    await writeReceipt(draft, blob);
  } catch {
    // Keep the new JPEG in memory and leave any earlier pages untouched.
    view('single', `<p>${t('storage')}</p>
      <button class="primary" data-act="commit">${t('retry')}</button>
      <button class="link danger" data-act="dropPage">${t('remove')}</button>`);
    return;
  }
  unwrittenPage = null;
  current = draft;
  photos[draft.count - 1] = blob;
  review();
}

async function finish(record) {
  records = [record, ...records.filter(item => item.id !== record.id)];
  current = record;
  if (record.resume) single();
  else home();
}

async function tag(job) {
  if (agency && current.count > 20) return warn('limit');
  const record = {
    ...current, job, base: receiptName(agency || profile, job, current.time, records), next: 0
  };
  const result = await ReceiptSink.save(record, photos);
  await finish(result);
  if (result.status === 'skipped') warn('sending');
  profile.last = job;
  await JobSource.save(profile);
}

async function act(button) {
  const item = records.find(r => r.id === button.closest('article')?.dataset.id);
  switch (button.dataset.act) {
    case 'resume':
      incoming = null;
      return resume();
    case 'paste': return pairScreen();
    case 'copy':
      try {
        await navigator.clipboard.writeText(incoming);
        warn('copied');
      } catch {
        warn('copyError');
      }
      break;
    case 'pair': return pairDevice();
    case 'unpair':
      if (confirm(t('unpairConfirm'))) {
        await changeAgency(null);
        return resume();
      }
      break;
    case 'settings': return settings();
    case 'local': return settings();
    case 'home': return home();
    case 'language': {
      if (!agency && !root.querySelector('form')) {
        setLanguage(language === 'ja' ? 'en' : 'ja');
        welcome();
        break;
      }
      const values = agency ? profile : formValues();
      setLanguage(language === 'ja' ? 'en' : 'ja');
      settings(values);
      if (profile) {
        profile.language = language;
        await JobSource.save(profile);
      }
      break;
    }
    case 'help': return help();
    case 'helpDone':
      if (!helpAfterSetup) return settings();
      profile.helpSeen = true;
      await JobSource.save(profile);
      return home();
    case 'camera':
    case 'more': return choose('camera');
    case 'retake': return choose('camera', true);
    case 'gallery': return choose('gallery');
    case 'commit': return commitPage();
    case 'dropPage':
      if (confirm(t('dropPage'))) {
        unwrittenPage = null;
        if (current) review();
        else home();
      }
      break;
    case 'job': return tag(button.textContent);
    case 'discard':
      if (confirm(t('discard'))) {
        await clearPages(current, true);
        records = records.filter(r => r.id !== current.id);
        home();
      }
      break;
    case 'send':
      if (agency?.invalid) reconnect();
      else sendQueued(true);
      break;
    case 'history': return historyList();
    case 'select': return pickList();
    case 'soonSave': return pickList(expiringSoon(Date.now()).map(item => item.id));
    case 'soonSkip':
      await updateReceipts(expiringSoon(Date.now()), { dismissed: true });
      return home();
    case 'pickAll':
      if (picked.size) {
        picked.clear();
        return updatePick();
      }
      // Photos that are not on the phone yet come first.
      return pickMany(selectable().sort((a, b) => (a.status === 'shared') - (b.status === 'shared')));
    case 'pickSave': return pickSave();
    case 'localCopy':
      photos = readyPages.get(item.id);
      current = { ...item, single: true, download: true };
      ReceiptSink.download(current, photos);
      return single(true);
    case 'retry':
      photos = readyPages.get(item.id);
      current = item;
      if (item.single && item.download && !navigator.share) return single();
      return finish(await ReceiptSink.share(item, photos));
    case 'share': return finish(await ReceiptSink.share(current, photos));
    case 'download':
      ReceiptSink.download(current, photos);
      return single(true);
    case 'verified': return finish(await ReceiptSink.advance(current));
    case 'later': {
      const pending = { ...current, resume: false };
      await writeReceipt(pending);
      return finish(pending);
    }
    case 'remove':
      if (uploadState(item) !== 'unsent' && confirm(t('confirm'))) {
        await clearPages(item, true);
        records = records.filter(r => r.id !== item.id);
        historyList();
      }
  }
}

root.addEventListener('change', event => {
  const id = event.target.dataset.pick;
  if (id && picked) {
    if (event.target.checked) return pickMany([records.find(item => item.id === id)]);
    picked.delete(id);
    return updatePick();
  }
  if (event.target.id !== 'files') return;
  run(async () => {
    const previous = agency.files;
    agency.files = event.target.checked;
    try {
      await patchAgency(agency, { files: agency.files });
    } catch (error) {
      event.target.checked = agency.files = previous;
      throw error;
    }
    if (agency.files && !profile.helpSeen) help(true);
  });
});

root.addEventListener('click', event => {
  const button = event.target.closest('button[data-act]');
  if (button) run(() => act(button));
});
root.addEventListener('submit', event => {
  event.preventDefault();
  run(submitSettings);
});
for (const input of document.querySelectorAll('input[type=file]')) {
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (file) run(() => capture(file, input.id === 'gallery'));
  });
}

async function prepareOffline() {
  offlineMessage = 'wait';
  offline.textContent = t(offlineMessage);
  try {
    const registration = await navigator.serviceWorker.register('./sw.js');
    if (!registration.active && registration.installing) {
      const worker = registration.installing;
      await new Promise((resolve, reject) => {
        worker.addEventListener('statechange', () => {
          if (worker.state === 'activated') resolve();
          if (worker.state === 'redundant') reject();
        });
      });
    }
    await navigator.serviceWorker.ready;
    offlineMessage = '';
    offline.textContent = '';
  } catch {
    offlineMessage = 'offlineError';
    offline.textContent = t(offlineMessage);
  }
}

async function start() {
  db = await openDatabase();
  profile = await JobSource.load();
  agency = await read('settings', 'agency');
  // Version 2 saved to Files by default. Switch that off once; the setting stays.
  if (agency && !agency.filesOptIn) {
    await patchAgency(agency, { files: false, filesOptIn: true });
    agency.files = false;
    agency.filesOptIn = true;
  }
  setLanguage(profile?.language ?? 'ja');
  for (const page of await read('outbox')) deliveries.set(keyOf(page), page);
  await expireShared();
  records = await read('receipts');
  await resume();
  if (incoming) openPairLink(incoming);
  reconnect();
  // Best effort: ask the system not to clear this app's data when space is low.
  navigator.storage?.persist?.().catch(() => {});
}

async function resume() {
  if (!agency && !profile?.jobs) {
    if (isIOS && !standalone) return install();
    return welcome();
  }
  current = records.find(item => item.status === 'draft') || records.find(item => item.resume);
  if (current) {
    photos = await loadPages(current);
    if (current.status === 'draft') return review();
    return single();
  }
  if (!profile.helpSeen && (!agency || agency.files)) return help(true);
  home();
}

function openPairLink(link) {
  if (current || unwrittenPage) {
    incoming = null;
    warn('finishFirst');
    return;
  }
  pairScreen(link);
}

window.addEventListener('hashchange', () => {
  const link = takeLink();
  if (link && !busy) openPairLink(link);
});
window.addEventListener('online', () => { updateDelivery(); reconnect(); });
window.addEventListener('offline', updateDelivery);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  // An installed app can stay open for days. Refresh the warning on return.
  if (!busy && root.classList.contains('home')) home();
  reconnect();
});
prepareOffline();
run(start);
