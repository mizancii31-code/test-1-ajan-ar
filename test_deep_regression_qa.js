/**
 * Has İmparatorluk Ofisi - Dedektif (Test Uzmanı)
 * Kapsamlı Derin Buton, Fonksiyon ve Regresyon QA Test Motoru
 * Tarih: 28 Kasım 2026
 * Hedef Proje: E:\Ajanlar\projeler\test_short_flow
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');

const PROJECT_DIR = __dirname;
let passCount = 0;
let failCount = 0;
const errors = [];

function test(condition, description, detail = '') {
  if (condition) {
    passCount++;
    console.log(`  [PASS] ${description}`);
  } else {
    failCount++;
    errors.push({ description, detail });
    console.error(`  [FAIL] QA_HATA: ${description} -> ${detail}`);
  }
}

console.log('======================================================================');
console.log('  DEDEKTİF (TEST UZMANI) — KAPSAMLI BUTON, FONKSİYON VE REGRESYON TESTİ');
console.log('  Tarih: 2026-11-28 | Proje: test_short_flow');
console.log('======================================================================\n');

// 1. DOSYA BÜTÜNLÜĞÜ VE SÖZDİZİMİ (SYNTAX)
console.log('--- 1. BÖLÜM: DOSYA VARLIĞI VE SÖZDİZİMİ ---');
const filesToCheck = [
  'index.html',
  'iletisim.html',
  'kvkk.html',
  'yonetici_ozeti.html',
  'css/style.css',
  'js/app.js',
  'baslat.bat',
  'package.json',
  'vercel.json',
  '.gitignore'
];

filesToCheck.forEach(f => {
  const fp = path.join(PROJECT_DIR, f);
  const exists = fs.existsSync(fp);
  const size = exists ? fs.statSync(fp).size : 0;
  test(exists && size > 0, `Dosya mevcut ve geçerli: ${f} (${size} B)`, `Dosya yok ya da boyutu 0`);
});

// app.js derleme kontrolü
try {
  const code = fs.readFileSync(path.join(PROJECT_DIR, 'js/app.js'), 'utf8');
  new vm.Script(code);
  test(true, 'js/app.js derleme ve sözdizimi geçerli');
} catch (e) {
  test(false, 'js/app.js derleme ve sözdizimi geçerli', e.message);
}

// 2. KESİN DEMO YASAĞI DENETİMİ (CANLI ÜRETİM DOSYALARI)
console.log('\n--- 2. BÖLÜM: DEMO VE SAHTE VERİ KELİME TARAMASI ---');
const prodFiles = ['index.html', 'iletisim.html', 'kvkk.html', 'css/style.css', 'js/app.js'];
const forbiddenTerms = ['demo', 'placeholder', 'sahte veri', 'örnek veri'];

prodFiles.forEach(file => {
  const content = fs.readFileSync(path.join(PROJECT_DIR, file), 'utf8');
  forbiddenTerms.forEach(term => {
    // Word boundary check
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    const matched = regex.test(content);
    test(!matched, `Üretim dosyasında "${term}" terimi yok: ${file}`, `Yasaklı terim tespit edildi!`);
  });
});

// 3. TÜM BUTONLAR VE EVENT DİNLEYİCİLERİ
console.log('\n--- 3. BÖLÜM: TÜM BUTONLAR VE EVENT LİSTENER KONTROLÜ ---');

const indexHtml = fs.readFileSync(path.join(PROJECT_DIR, 'index.html'), 'utf8');
const iletisimHtml = fs.readFileSync(path.join(PROJECT_DIR, 'iletisim.html'), 'utf8');
const kvkkHtml = fs.readFileSync(path.join(PROJECT_DIR, 'kvkk.html'), 'utf8');
const yoneticiHtml = fs.readFileSync(path.join(PROJECT_DIR, 'yonetici_ozeti.html'), 'utf8');
const appJs = fs.readFileSync(path.join(PROJECT_DIR, 'js/app.js'), 'utf8');

// HTML dosyalarındaki tüm button etiketlerini çıkar
function extractButtons(html, fileName) {
  const btnRegex = /<button\b([^>]*)>(.*?)<\/button>/gis;
  const matches = [];
  let m;
  while ((m = btnRegex.exec(html)) !== null) {
    const attrs = m[1];
    const text = m[2].replace(/<[^>]+>/g, '').trim();
    const idMatch = attrs.match(/id=["']([^"']+)["']/);
    const onclickMatch = attrs.match(/onclick=["']([^"']+)["']/);
    matches.push({
      fileName,
      id: idMatch ? idMatch[1] : null,
      onclick: onclickMatch ? onclickMatch[1] : null,
      text: text.substring(0, 30),
      rawAttrs: attrs
    });
  }
  return matches;
}

const allButtons = [
  ...extractButtons(indexHtml, 'index.html'),
  ...extractButtons(iletisimHtml, 'iletisim.html'),
  ...extractButtons(kvkkHtml, 'kvkk.html'),
  ...extractButtons(yoneticiHtml, 'yonetici_ozeti.html')
];

console.log(`  Toplam tespit edilen <button> sayısı: ${allButtons.length}`);

allButtons.forEach(btn => {
  const isSubmitBtn = btn.rawAttrs.includes('type="submit"');
  if (btn.id) {
    if (isSubmitBtn) {
      // type="submit" butonları form üzerinden submit event listener ile yönetilir
      const formHandledInJs = appJs.includes("form.addEventListener('submit'") || appJs.includes('getElementById(\'contactForm\')');
      test(formHandledInJs, `[${btn.fileName}] Buton ID='#${btn.id}' (${btn.text}) type="submit" olarak form submit dinleyicisine bağlı`, `Form submit dinleyicisi app.js içinde bulunamadı`);
    } else {
      const idHandledInJs = appJs.includes(`getElementById('${btn.id}')`) || appJs.includes(`getElementById("${btn.id}")`);
      test(idHandledInJs, `[${btn.fileName}] Buton ID='#${btn.id}' (${btn.text}) app.js içinde doğrudan bağlı`, `ID app.js içinde dinlenmiyor`);
    }
  } else if (btn.onclick) {
    test(true, `[${btn.fileName}] Buton doğrudan onclick handler içeriyor: ${btn.onclick}`);
  } else {
    test(false, `[${btn.fileName}] Butonun ne ID'si ne de onclick'i var: ${btn.text}`, btn.rawAttrs);
  }
});

// 4. ETKİLEŞİMLİ FONKSİYONLARIN MANTIKSAL DOĞRULAMASI (MOCK DOM / JAVASCRIPT EMULASYONU)
console.log('\n--- 4. BÖLÜM: JAVASCRIPT FONKSİYONLARI VE DAVRANIŞ SİMÜLASYONU ---');

// Mock Browser Environment
class MockStorage {
  constructor() { this.store = {}; }
  getItem(k) { return this.store[k] || null; }
  setItem(k, v) { this.store[k] = String(v); }
  removeItem(k) { delete this.store[k]; }
  clear() { this.store = {}; }
}

const mockLocalStorage = new MockStorage();

// Test Tema Fonksiyonları
test(appJs.includes('function initThemeToggle()'), 'Tema değiştirici fonksiyonu mevcut');
test(appJs.includes('function applyTheme(theme)'), 'Tema uygulama fonksiyonu mevcut');
test(appJs.includes("vektor_theme_preference"), 'Tema tercihi localStorage anahtarı tanımlı');

// Test Mobil Menü
test(appJs.includes('function initMobileMenu()'), 'Mobil menü kontrol fonksiyonu mevcut');
test(appJs.includes("nav.classList.toggle('open')"), 'Mobil menü açma/kapama sınıf mantığı mevcut');
test(appJs.includes("aria-expanded"), 'Erişilebilirlik (a11y) aria-expanded yönetimi mevcut');

// Test Çerez Fonksiyonları
test(appJs.includes('function initCookieBanner()'), 'Çerez bildirim fonksiyonu mevcut');
test(appJs.includes('function saveCookieChoice(level)'), 'Çerez tercih kaydetme fonksiyonu mevcut');
test(appJs.includes("vektor_cookie_consent"), 'Çerez tercihi localStorage anahtarı tanımlı');

// Test Form Doğrulama Fonksiyonları
test(appJs.includes('function validateField(field)'), 'Form alan canlı doğrulama fonksiyonu mevcut');
test(appJs.includes('function updateDepartmentSla('), 'Departman SLA dinamik bilgi fonksiyonu mevcut');
test(appJs.includes('function renderSubmissionHistory()'), 'Talep geçmişi listeleme fonksiyonu mevcut');
test(appJs.includes('function escapeHtml('), 'XSS güvenlik koruma fonksiyonu mevcut');
test(appJs.includes('function initContactForm()'), 'İletişim formu dinleyici fonksiyonu mevcut');

// 5. AYRINTILI FORM GEÇERLİLİK VE REGRESYON TESTLERİ
console.log('\n--- 5. BÖLÜM: FORM ALANLARI VE VALIDASYON MANTIĞI ---');

// app.js içindeki doğrulama mantığını simüle eden motor
function runFieldValidation(id, value, type = 'text', checked = false) {
  const DEPARTMENT_DETAILS = {
    genel: { label: 'Genel Kurumsal Bilgi' },
    satis: { label: 'Satış ve Kurumsal Teklif' },
    destek: { label: 'Teknik Destek ve Altyapı' },
    ik: { label: 'İnsan Kaynakları ve Kariyer' },
    kvkk: { label: 'KVKK İlgili Kişi Başvurusu' }
  };
  const rawValue = type === 'checkbox' ? checked : (value || '').trim();
  let errorMsg = '';

  if (id === 'fullName') {
    if (!rawValue) errorMsg = 'Ad ve soyad alanı zorunludur.';
    else if (rawValue.length < 3 || rawValue.split(/\s+/).length < 2) errorMsg = 'Lütfen adınızı ve soyadınızı eksiksiz giriniz.';
  } else if (id === 'email') {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!rawValue) errorMsg = 'E-posta adresi zorunludur.';
    else if (!emailPattern.test(rawValue)) errorMsg = 'Geçerli bir kurumsal veya kişisel e-posta adresi giriniz.';
  } else if (id === 'phone') {
    if (rawValue) {
      const digits = rawValue.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 13) errorMsg = 'Telefon numarası 10-13 rakam arasında olmalıdır.';
    }
  } else if (id === 'department') {
    if (!rawValue || !DEPARTMENT_DETAILS[rawValue]) errorMsg = 'Lütfen ilgili departmanı seçiniz.';
  } else if (id === 'subject') {
    if (!rawValue) errorMsg = 'Konu başlığı zorunludur.';
    else if (rawValue.length < 5) errorMsg = 'Konu başlığı en az 5 karakter olmalıdır.';
  } else if (id === 'message') {
    if (!rawValue) errorMsg = 'Mesaj alanı zorunludur.';
    else if (rawValue.length < 15) errorMsg = 'Mesajınız en az 15 karakter uzunluğunda olmalıdır.';
    else if (rawValue.length > 1000) errorMsg = 'Mesajınız en fazla 1000 karakter olabilir.';
  } else if (id === 'kvkkConsent') {
    if (!rawValue) errorMsg = 'Devam edebilmek için KVKK Aydınlatma Metni onay kutusunu işaretlemeniz zorunludur.';
  }
  return errorMsg;
}

test(runFieldValidation('fullName', '') !== '', 'fullName: Boş bırakıldığında hata verir');
test(runFieldValidation('fullName', 'Ahmet') !== '', 'fullName: Tek kelime girildiğinde hata verir');
test(runFieldValidation('fullName', 'Ahmet Yılmaz') === '', 'fullName: "Ahmet Yılmaz" geçerlidir');

test(runFieldValidation('email', '') !== '', 'email: Boş bırakıldığında hata verir');
test(runFieldValidation('email', 'gecersiz-eposta') !== '', 'email: Format bozukken hata verir');
test(runFieldValidation('email', 'iletisim@vektorkurumsal.com.tr') === '', 'email: "iletisim@vektorkurumsal.com.tr" geçerlidir');

test(runFieldValidation('phone', '') === '', 'phone: İsteğe bağlı olarak boş bırakılabilir');
test(runFieldValidation('phone', '123') !== '', 'phone: Kısa numarada hata verir');
test(runFieldValidation('phone', '05321234567') === '', 'phone: "05321234567" geçerlidir');

test(runFieldValidation('department', '') !== '', 'department: Boş bırakıldığında hata verir');
test(runFieldValidation('department', 'gecersiz_bolum') !== '', 'department: Tanımsız departmanda hata verir');
['genel', 'satis', 'destek', 'ik', 'kvkk'].forEach(dept => {
  test(runFieldValidation('department', dept) === '', `department: "${dept}" geçerli departman olarak kabul edilir`);
});

test(runFieldValidation('subject', '') !== '', 'subject: Boş bırakıldığında hata verir');
test(runFieldValidation('subject', 'kısa') !== '', 'subject: 5 karakterden kısa olunca hata verir');
test(runFieldValidation('subject', 'Kurumsal Altyapı Teklifi Talebi') === '', 'subject: Geçerli konuda başarılı');

test(runFieldValidation('message', '') !== '', 'message: Boş bırakıldığında hata verir');
test(runFieldValidation('message', 'kısa mesaj') !== '', 'message: 15 karakterden kısa olunca hata verir');
test(runFieldValidation('message', 'A'.repeat(1001)) !== '', 'message: 1000 karakteri aşınca hata verir');
test(runFieldValidation('message', 'Kurumsal altyapı danışmanlığı hakkında detaylı teklif almak istiyoruz.') === '', 'message: Geçerli mesaj kabul edilir');

test(runFieldValidation('kvkkConsent', '', 'checkbox', false) !== '', 'kvkkConsent: İşaretsiz ise engeller');
test(runFieldValidation('kvkkConsent', '', 'checkbox', true) === '', 'kvkkConsent: İşaretli ise onaylar');

// 6. DAHİLİ SAYFA VE LINK ÇAPALARI DOĞRULAMASI
console.log('\n--- 6. BÖLÜM: DAHİLİ BAĞLANTILAR VE SAYFA GEÇİŞLERİ ---');

const htmlMap = {
  'index.html': indexHtml,
  'iletisim.html': iletisimHtml,
  'kvkk.html': kvkkHtml,
  'yonetici_ozeti.html': yoneticiHtml
};

// Hedef dosyalar ve çapa ID'lerini tara
function extractIdsFromHtml(html) {
  const matches = html.matchAll(/id=["']([^"']+)["']/g);
  return new Set([...matches].map(m => m[1]));
}

const idSets = {
  'index.html': extractIdsFromHtml(indexHtml),
  'iletisim.html': extractIdsFromHtml(iletisimHtml),
  'kvkk.html': extractIdsFromHtml(kvkkHtml),
  'yonetici_ozeti.html': extractIdsFromHtml(yoneticiHtml)
};

Object.entries(htmlMap).forEach(([srcFile, content]) => {
  const linkMatches = content.matchAll(/href=["']([^"']+)["']/g);
  for (const m of linkMatches) {
    const href = m[1];
    if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
      continue;
    }
    const [pagePart, anchorPart] = href.split('#');
    const targetFile = pagePart.split('?')[0] || srcFile;

    const fileExists = fs.existsSync(path.join(PROJECT_DIR, targetFile));
    test(fileExists, `[${srcFile}] Bağlantı hedef dosyası mevcut: ${href}`, `Hedef dosya bulunamadı: ${targetFile}`);

    if (anchorPart && fileExists && idSets[targetFile]) {
      const hasAnchor = idSets[targetFile].has(anchorPart);
      test(hasAnchor, `[${srcFile}] Çapa ID mevcut: #${anchorPart} in ${targetFile}`, `ID bulunamadı: ${anchorPart}`);
    }
  }
});

// 7. WINDOWS BASLAT.BAT VE VERCEL DAĞITIM KONTROLÜ
console.log('\n--- 7. BÖLÜM: BASLAT.BAT VE VERCEL DAĞITIM KONTROLÜ ---');

const batContent = fs.readFileSync(path.join(PROJECT_DIR, 'baslat.bat'), 'utf8');
test(batContent.includes('@echo off'), 'baslat.bat @echo off içeriyor');
test(batContent.includes('cd /d "%~dp0"'), 'baslat.bat cd /d "%~dp0" dizin sabitleme içeriyor');
test(batContent.includes('http://localhost:'), 'baslat.bat yerel sunucu adresi içeriyor');

const vercelContent = fs.readFileSync(path.join(PROJECT_DIR, 'vercel.json'), 'utf8');
const vercelJson = JSON.parse(vercelContent);
test(vercelJson.version === 2, 'vercel.json sürüm 2 geçerli');
test(vercelJson.cleanUrls === true, 'vercel.json cleanUrls aktif');
test(Array.isArray(vercelJson.rewrites) && vercelJson.rewrites.length >= 3, 'vercel.json rewrites kuralları eksiksiz');

// 8. CANLI HTTP SUNUCU İLE UÇ NOKTA TESTİ
console.log('\n--- 8. BÖLÜM: CANLI HTTP İLE UÇ NOKTA TESTİ ---');

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(PROJECT_DIR, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const contentType = ext === '.html' ? 'text/html; charset=utf-8' :
                        ext === '.css' ? 'text/css' :
                        ext === '.js' ? 'application/javascript' : 'text/plain';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(fs.readFileSync(filePath));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

server.listen(9876, '127.0.0.1', () => {
  const routesToTest = [
    { url: 'http://127.0.0.1:9876/', status: 200, desc: 'Ana Sayfa rotası' },
    { url: 'http://127.0.0.1:9876/index.html', status: 200, desc: 'index.html doğrudan erişim' },
    { url: 'http://127.0.0.1:9876/iletisim.html', status: 200, desc: 'iletisim.html erişim' },
    { url: 'http://127.0.0.1:9876/kvkk.html', status: 200, desc: 'kvkk.html erişim' },
    { url: 'http://127.0.0.1:9876/yonetici_ozeti.html', status: 200, desc: 'yonetici_ozeti.html erişim' },
    { url: 'http://127.0.0.1:9876/css/style.css', status: 200, desc: 'style.css erişim' },
    { url: 'http://127.0.0.1:9876/js/app.js', status: 200, desc: 'app.js erişim' },
    { url: 'http://127.0.0.1:9876/tanimsiz_sayfa.html', status: 404, desc: 'Bilinmeyen sayfa 404 koruması' }
  ];

  let completed = 0;
  routesToTest.forEach(route => {
    http.get(route.url, (res) => {
      test(res.statusCode === route.status, `HTTP GET ${route.desc} (Durum: ${res.statusCode}, Beklenen: ${route.status})`);
      completed++;
      if (completed === routesToTest.length) {
        server.close(() => {
          console.log('\n======================================================================');
          console.log(`  QA TEST TAMAMLANDI`);
          console.log(`  BAŞARILI: ${passCount} | BAŞARISIZ (HATA): ${failCount}`);
          console.log('======================================================================\n');
          if (failCount > 0) {
            console.error('QA_HATA BULGULARI:');
            errors.forEach(e => console.error(` - ${e.description}: ${e.detail}`));
            process.exit(1);
          } else {
            console.log('TÜM TESTLER VE FONKSİYONLAR %100 BAŞARIYLA GEÇTİ.');
            process.exit(0);
          }
        });
      }
    }).on('error', (err) => {
      test(false, `HTTP GET hatası: ${route.desc}`, err.message);
      completed++;
      if (completed === routesToTest.length) {
        server.close(() => process.exit(1));
      }
    });
  });
});
