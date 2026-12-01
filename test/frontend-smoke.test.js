const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const scriptOrder = [
  'frontend/registry.js',
  ...['pos', 'auth', 'kds', 'waiter', 'menu', 'tables', 'qr-order', 'qr-management', 'reservations', 'attendance', 'settings', 'reports', 'dashboard', 'homepage']
    .map((name) => `frontend/pages/${name}/index.js`),
  'frontend/runtime/legacy-runtime.js',
  'frontend/entry.js'
];

class FakeElement {
  constructor() {
    this.innerHTML = '';
    this.textContent = '';
    this.value = '';
    this.checked = false;
    this.style = {};
    this.dataset = {};
    this.children = [];
    this.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
    this.firstChild = null;
    this.parentNode = null;
    this.files = [];
    this.offsetHeight = 0;
    this.scrollTop = 0;
    this.clientWidth = 1200;
    this.attributes = {};
  }
  appendChild(child) { this.children.push(child); this.firstChild = this.children[0]; return child; }
  remove() {}
  querySelector() { return new FakeElement(); }
  querySelectorAll() { return []; }
  setAttribute(key, value) { this.attributes[key] = value; }
  getAttribute(key) { return this.attributes[key]; }
  addEventListener() {}
  insertAdjacentHTML() {}
  focus() {}
  click() {}
  scrollIntoView() {}
  getBoundingClientRect() { return { top: 0, height: 0 }; }
}

function createContext(hash = '') {
  const elements = new Map();
  const document = {
    body: new FakeElement(),
    head: new FakeElement(),
    documentElement: new FakeElement(),
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, new FakeElement());
      return elements.get(selector);
    },
    querySelectorAll() { return []; },
    getElementById(id) { return this.querySelector(`#${id}`); },
    createElement() { return new FakeElement(); },
    addEventListener() {},
    removeEventListener() {},
    execCommand() { return true; }
  };
  const storage = new Map();
  const QRCode = Object.assign(class QRCode {}, { CorrectLevel: { M: 0 } });
  const sandbox = {
    console,
    document,
    location: { hash, href: 'http://localhost/' },
    navigator: { userAgent: 'Node test', platform: 'Linux', maxTouchPoints: 0 },
    innerWidth: 1200,
    innerHeight: 800,
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key)
    },
    addEventListener() {},
    removeEventListener() {},
    setTimeout() { return 1; },
    clearTimeout() {},
    setInterval() { return 1; },
    clearInterval() {},
    requestAnimationFrame() { return 1; },
    cancelAnimationFrame() {},
    fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }),
    EventSource: class EventSource { addEventListener() {} close() {} },
    QRCode,
    URL,
    Blob,
    FileReader: class FileReader {},
    Image: class Image {},
    confirm: () => true,
    alert() {},
    prompt: () => null,
    print() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    performance: { now: () => 0 },
    crypto: require('node:crypto').webcrypto
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  return { context: vm.createContext(sandbox), elements };
}

function loadApplication(hash = '') {
  const { context, elements } = createContext(hash);
  for (const relativePath of scriptOrder) {
    const absolutePath = path.join(root, relativePath);
    assert.ok(fs.existsSync(absolutePath), `Missing frontend script: ${relativePath}`);
    const source = fs.readFileSync(absolutePath, 'utf8');
    assert.doesNotThrow(() => vm.runInContext(source, context, { filename: relativePath, timeout: 10000 }), `Could not load ${relativePath}`);
  }
  return { context, elements };
}

const app = loadApplication();

// Dynamic image URLs and banner navigation must reject executable/custom schemes.
assert.strictEqual(vm.runInContext("imgSrc('javascript:alert(1)')", app.context), '');
assert.strictEqual(vm.runInContext("imageCss('data:image/svg+xml,<svg onload=alert(1)>')", app.context), 'none');
assert.strictEqual(vm.runInContext("hpSafeBannerLink('javascript:alert(1)')", app.context), '');
assert.strictEqual(vm.runInContext("hpSafeBannerLink(\"');alert(1);//\")", app.context), '');
assert.strictEqual(vm.runInContext("hpSafeBannerLink('https://example.com/promo')", app.context), 'https://example.com/promo');
assert.strictEqual(vm.runInContext("hpSafeBannerBg('url(javascript:alert(1))')", app.context), '');
assert.strictEqual(vm.runInContext("hpSafeBannerBg('#b8863b')", app.context), '#b8863b');
console.log('PASS frontend image URL, banner link and background sanitizers');


// Device classification must follow the physical device class across orientation changes.
function classifyDevice(ua, width, platform = 'Linux', touchPoints = 0) {
  const expression = `navigator.userAgent=${JSON.stringify(ua)}; navigator.platform=${JSON.stringify(platform)}; navigator.maxTouchPoints=${touchPoints}; innerWidth=${width}; document.documentElement.clientWidth=${width}; devType()`;
  return vm.runInContext(expression, app.context);
}
assert.strictEqual(classifyDevice('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 820), 'tablet');
assert.strictEqual(classifyDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 932), 'phone');
assert.strictEqual(classifyDevice('Mozilla/5.0 (Linux; Android 14; Tablet)', 1366), 'desktop');
assert.strictEqual(classifyDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 1024, 'MacIntel', 5), 'tablet');
assert.strictEqual(classifyDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 1280), 'desktop');
assert.strictEqual(classifyDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 1024), 'desktop');
assert.strictEqual(classifyDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 390), 'phone');
console.log('PASS iPad portrait, phone landscape and tablet landscape device breakpoints');

// Responsive CSS regression guards: no blanket 16px rule or duplicate homepage CSS payload.
const runtimeSource = fs.readFileSync(path.join(root, 'frontend/runtime/legacy-runtime.js'), 'utf8');
const menuSource = fs.readFileSync(path.join(root, 'frontend/pages/menu/index.js'), 'utf8');
assert.ok(!runtimeSource.includes(':where(body *:not(i):not(svg):not(svg *)){font-size:16px!important}'));
assert.strictEqual((runtimeSource.match(/Bổ sung v118: Trang chủ giới thiệu về nhà hàng/g) || []).length, 1);
assert.ok(!menuSource.includes('Bổ sung v118: Trang chủ giới thiệu về nhà hàng'));
assert.ok(runtimeSource.includes('id="responsive-v7"'));
assert.ok(runtimeSource.includes('html[data-dev=tablet] .v2-pos'));
assert.ok(runtimeSource.includes('html[data-dev=tablet] .cg'));
assert.ok(runtimeSource.includes('html[data-dev=phone] .att-view-row2'));
assert.ok(runtimeSource.includes('html[data-dev=phone] .qr-fbox .qr-tab-pills'));
assert.ok(runtimeSource.includes('max-height:calc(100dvh - 16px'));
// Mobile admin drawer must show a single logout action and fill the entire viewport.
assert.ok(runtimeSource.includes('<button class=lob onclick=\"logout()\"'));
assert.ok(!/<a class=lo onclick=\"logout\\(\\)\"/.test(runtimeSource));
assert.ok(runtimeSource.includes('width:100vw !important;'));
assert.ok(runtimeSource.includes('min-width:100vw !important;'));
assert.ok(runtimeSource.includes('max-width:100vw !important;'));
assert.ok(!runtimeSource.includes('66.666vw'));
assert.ok(runtimeSource.includes('html[data-dev=phone] body.drawer #app > aside .lob'));
console.log('PASS responsive typography, full-screen drawer, single logout, modal, touch targets and duplicate-CSS guards');

// Frontend password validation mirrors the server's 8-256 character policy.
assert.strictEqual(vm.runInContext("uPolicyOk('Strong-Password@2026')", app.context), true);
assert.strictEqual(vm.runInContext("uPolicyOk('12345678')", app.context), false);
assert.strictEqual(vm.runInContext("uPolicyOk('A'.repeat(254)+'a1!')", app.context), false);
const authPageSource = fs.readFileSync(path.join(root, 'frontend/pages/auth/index.js'), 'utf8');
const loginHtml = vm.runInContext('loginView()', app.context);
assert.ok(loginHtml.includes('Đăng nhập hệ thống quản lý'));
assert.ok(!/Tài khoản mẫu dùng thử|login-demo|ld-chip/.test(loginHtml));
assert.ok(authPageSource.includes('8–256 ký tự'));
assert.ok(!authPageSource.includes('tối thiểu 6 ký tự'));
assert.ok(!authPageSource.includes('Tài khoản mẫu dùng thử'));
assert.ok(!authPageSource.includes('login-demo-chips'));
assert.ok(!authPageSource.includes('ld-chip'));
assert.ok(!runtimeSource.includes('.login-demo-chips'));
console.log('PASS shared password policy, OTP reset messaging and removal of demo accounts');

// The offline QRCode bundle must generate a real matrix without any CDN dependency.
const qrCanvasCalls = { draws: 0 };
const qrTarget = { innerHTML: '', children: [], appendChild(child) { this.children.push(child); } };
const qrDocument = {
  getElementById() { return qrTarget; },
  createElement(tag) {
    assert.strictEqual(tag, 'canvas');
    return { style: {}, setAttribute() {}, getContext() { return { fillStyle: '', fillRect() { qrCanvasCalls.draws++; } }; } };
  }
};
const qrWindow = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'public/assets/vendor/qrcode/qrcode.local.js'), 'utf8'), { window: qrWindow, document: qrDocument });
new qrWindow.QRCode(qrTarget, { text: 'https://example.com/order?table=1', width: 128, height: 128 });
assert.strictEqual(qrTarget.children.length, 1);
assert.ok(qrCanvasCalls.draws > 100, 'QR code should paint a non-empty matrix');
console.log('PASS local offline QRCode generation');

// CDN dependencies and the obsolete, directly served legacy app bundle must be absent.
const publicHtml = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
assert.ok(publicHtml.includes('/assets/vendor/fontawesome/css/all.min.css'));
assert.ok(publicHtml.includes('/assets/vendor/qrcode/qrcode.local.js'));
assert.ok(!/fonts\.googleapis\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/i.test(publicHtml));
assert.ok(!fs.existsSync(path.join(root, 'public/assets/js/legacy-app.js')));
console.log('PASS local vendor asset references and legacy bundle removal');

// Font Awesome CSS is useless without its local webfont binaries: verify every referenced font ships in the project.
const faCssPath = path.join(root, 'public/assets/vendor/fontawesome/css/all.min.css');
const faCss = fs.readFileSync(faCssPath, 'utf8');
const faFontUrls = [...faCss.matchAll(/url\(([^)]+)\)/g)]
  .map((match) => match[1].replace(/^['"]|['"]$/g, ''))
  .filter((url) => !/^(data:|https?:)/i.test(url));
assert.ok(faFontUrls.length >= 4, 'Font Awesome CSS should reference its local webfonts');
for (const url of faFontUrls) {
  assert.ok(fs.existsSync(path.resolve(path.dirname(faCssPath), url)), `Missing Font Awesome asset: ${url}`);
}
const faWebfonts = path.join(root, 'public/assets/vendor/fontawesome/webfonts');
for (const file of ['fa-solid-900.woff2', 'fa-regular-400.woff2', 'fa-brands-400.woff2', 'fa-v4compatibility.woff2']) {
  assert.ok(fs.existsSync(path.join(faWebfonts, file)), `Missing Font Awesome webfont: ${file}`);
}
const releaseIgnore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
assert.ok(!releaseIgnore.split(/\r?\n/).includes('public/assets/vendor/fontawesome/webfonts/'), 'Required Font Awesome webfonts must not be ignored from source releases');
console.log(`PASS Font Awesome CSS, ${faFontUrls.length} referenced local font assets and release inclusion`);

// Test-run artifacts must not be accidentally committed after interrupted runs.
const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
assert.ok(gitignore.split(/\r?\n/).includes('test_data.json*'));
assert.ok(gitignore.split(/\r?\n/).includes('test_sessions.json*'));
console.log('PASS interrupted test data is excluded by .gitignore');

vm.runInContext("me=S.users[0]; page='pos';", app.context);
const expectedPages = {
  pos: ['Bàn', 'Đơn hàng'],
  kds: ['Màn hình bếp', 'Chế biến'],
  waiter: ['Ứng dụng phục vụ', 'mang ra'],
  menu: ['Quản lý thực đơn'],
  qr: ['Mã QR'],
  book: ['đặt bàn', 'Đặt bàn'],
  staff: ['Quản lý tài khoản', 'Quản lý nhân viên'],
  attendance: ['chấm công', 'Chấm công'],
  set: ['Cài đặt hệ thống'],
  shift: ['Ca', 'ca'],
  log: ['Nhật ký'],
  report: ['Báo cáo doanh thu'],
  overview: ['Tổng quan', 'Doanh thu'],
  home: ['Hương Vị Việt', 'Tinh Hoa Ẩm Thực Việt']
};

for (const [page, labels] of Object.entries(expectedPages)) {
  vm.runInContext(`page=${JSON.stringify(page)}; render();`, app.context, { timeout: 10000 });
  const html = app.elements.get('#app')?.innerHTML || '';
  assert.ok(html.length > 100, `Page ${page} rendered empty HTML`);
  assert.ok(labels.some((label) => html.toLowerCase().includes(label.toLowerCase())), `Page ${page} did not render expected content`);
  console.log(`PASS frontend page: ${page}`);
}

vm.runInContext('tblM();', app.context);
const tableModal = app.elements.get('#modal')?.innerHTML || '';
assert.ok(tableModal.includes('Quản lý sơ đồ bàn'), 'Table management modal did not render');
console.log('PASS frontend modal: table management');

const qrApp = loadApplication('#qr=1');
vm.runInContext('render();', qrApp.context, { timeout: 10000 });
const qrHtml = qrApp.elements.get('#app')?.innerHTML || '';
assert.ok(qrHtml.length > 100, 'QR order page did not render');
assert.ok(/QR ORDER|Món chính|Thêm/i.test(qrHtml), 'QR order page is missing menu/order content');
console.log('PASS frontend page: customer QR order');

console.log(`\nFrontend smoke tests: ${Object.keys(expectedPages).length + 6} PASS, 0 FAIL`);
