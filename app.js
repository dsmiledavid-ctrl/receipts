'use strict';

const LONG_EDGE = 2000;
const JPEG_QUALITY = 0.8;
const BUILD = 1;
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;

// All interface copy, including the installed name in manifest.json.
const copy = {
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
    const request = indexedDB.open(scope, 1);
    request.onupgradeneeded = () => {
      for (const name of ['settings', 'receipts', 'pages']) request.result.createObjectStore(name);
    };
    request.onsuccess = () => resolve(request.result);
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

const JobSource = {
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

function clearPages(record, removeRecord) {
  return transaction(['receipts', 'pages'], 'readwrite', (receipts, pages) => {
    pages.delete(IDBKeyRange.bound([record.id, 0], [record.id, record.count - 1]));
    if (removeRecord) receipts.delete(record.id);
    else receipts.put({ ...record, expired: true }, record.id);
  });
}

async function expireShared() {
  for (const item of await read('receipts')) {
    if (item.status === 'shared' && !item.expired && Date.now() - item.sharedAt >= KEEP_MS) {
      await clearPages(item, false);
    }
  }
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

// Start the pending write and invoke Web Share in the same tap. A reload before
// commit leaves the original draft intact. No handoff can prove a Files save.
const ReceiptSink = {
  files(record, blobs) {
    return blobs.map((blob, i) => new File([blob], filename(record, i), {
      type: 'image/jpeg', lastModified: record.time
    }));
  },

  async share(record, blobs) {
    const pending = { ...record, status: 'pending', sharedAt: null };
    const files = this.files(pending, blobs);
    const selected = pending.single ? [files[pending.next]] : files;
    const committed = writeReceipt(pending);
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
}

function install() {
  view('intro', `${logo}<h1>${t('install')}</h1>
    <div class="drawing">${icon('share')}${icon('right')}${icon('add')}</div>
    <p>${t('installStep')}</p><p>${t('iconStep')}</p>`);
}

function settings(values = profile) {
  const heading = profile ? header('settings') : `${logo}<h1>${t('setup')}</h1>`;
  view('settings', `${heading}
    <form>
      <label>${t('name')}<input name="name" required maxlength="36" placeholder="PerformerA" autocomplete="off"></label>
      <label>${t('jobs')}<small>${t('lines')}</small>
        <textarea name="jobs" required rows="5" placeholder="WinterGala&#10;HotelShow&#10;KidsFestival"></textarea>
      </label>
      <button class="primary" type="submit">${t(profile ? 'done' : 'next')}${icon('right')}</button>
    </form>
    ${profile ? `<button data-act="help" class="link">${icon('folder')}${t('help')}</button>` : ''}
    <footer><small>v${BUILD}</small><button data-act="language">${t('language')}</button></footer>`);
  root.querySelector('input').value = values?.name ?? '';
  root.querySelector('textarea').value = values?.jobs.join('\n') ?? '';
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

function home() {
  const pending = records.filter(r => r.status === 'pending').length;
  current = null;
  photos = [];
  view('home', `<header>${logo}<h1>${t('title')}</h1>
    <button class="square" data-act="settings" aria-label="${t('settings')}">${icon('settings')}</button></header>
    <section class="actions">
      <button class="primary take" data-act="camera">${icon('camera')}${t('camera')}</button>
      <button class="link" data-act="gallery">${icon('gallery')}${t('gallery')}</button>
    </section>
    <button class="row" data-act="history">${icon('history')}${t('history')}
      ${pending ? `<strong class="pending">${t('count', {n: pending})}</strong>` : ''}
      ${icon('right')}</button>`);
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
      <button data-act="more">${icon('add')}${t('more')}</button>
    </header>
    <div class="crop"><img alt="${t('check')}"></div>
    <div class="caption"><span>${t('check')}</span><strong>${t('page', {n: current.count})}</strong></div>
    <h1>${t('job')}</h1>
    <div class="jobs">${profile.jobs.map((job, i) =>
      `<button data-act="job" data-index="${i}" class="${job === profile.last ? 'last' : ''}">${escapeText(job)}${icon('right')}</button>`).join('')}</div>
    <button class="link danger" data-act="discard">${icon('remove')}${t('remove')}</button>`);
  preview(current.count - 1);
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
  view('history', `${header('history')}
    <p>${t('reminder')}</p>
    ${entries.length ? '' : `<p class="muted">${t('empty')}</p>`}
    ${entries.map(item => `<article data-id="${item.id}">
      <img alt="">
      <div><strong class="${item.status}">${t(item.status)}</strong>
        <small>${new Date(item.time).toLocaleString(language, {dateStyle:'short', timeStyle:'short'})}</small>
        <p class="filename">${escapeText(filename(item, 0))}</p>
        ${item.expired ? '' : `<button disabled data-act="retry">${t(item.status === 'pending' ? 'save' : 'again')}</button>`}
        ${isAndroid && item.status === 'pending' ? `<button disabled data-act="localCopy">${t('download')}</button>` : ''}
      </div>
      <button class="square danger" data-act="remove" aria-label="${t('remove')}">${icon('remove')}</button>
    </article>`).join('')}
    <p class="muted">${t('retention')}</p>`);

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

function warn(key) {
  notice.textContent = t(key);
}

async function run(action) {
  if (busy) return;
  busy = true;
  root.inert = true;
  notice.textContent = '';
  try {
    await action();
  } catch (error) {
    console.error(error);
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
  const record = {
    ...current, job, base: receiptName(profile, job, current.time, records), next: 0
  };
  const result = await ReceiptSink.share(record, photos);
  await finish(result);
  profile.last = job;
  await JobSource.save(profile);
}

async function act(button) {
  const item = records.find(r => r.id === button.closest('article')?.dataset.id);
  switch (button.dataset.act) {
    case 'settings': return settings();
    case 'home': return home();
    case 'language': {
      const values = formValues();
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
    case 'job': return tag(profile.jobs[button.dataset.index]);
    case 'discard':
      if (confirm(t('discard'))) {
        await clearPages(current, true);
        records = records.filter(r => r.id !== current.id);
        home();
      }
      break;
    case 'history': return historyList();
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
      if (confirm(t('confirm'))) {
        await clearPages(item, true);
        records = records.filter(r => r.id !== item.id);
        historyList();
      }
  }
}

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
  setLanguage(profile?.language ?? 'ja');
  await expireShared();
  records = await read('receipts');
  if (!profile) {
    if (isIOS && !standalone) return install();
    return settings();
  }
  current = records.find(item => item.status === 'draft') || records.find(item => item.resume);
  if (current) {
    photos = await loadPages(current);
    if (current.status === 'draft') return review();
    return single();
  }
  if (!profile.helpSeen) return help(true);
  home();
}

prepareOffline();
run(start);
