/**
 * Has İmparatorluk Ofisi - Dedektif (Test Uzmanı)
 * Dağıtım Öncesi Derleme, Güvenlik ve Uçtan Uca Bütünlük Test Paketi
 * Hedef Proje: E:\Ajanlar\projeler\test_short_flow
 * Tarih: 2026-11-28
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');

const PROJECT_DIR = __dirname;
let passed = 0;
let failed = 0;
const errors = [];

function test(condition, name, details = '') {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${name}`);
  } else {
    failed++;
    errors.push({ name, details });
    console.error(`  [FAIL] ${name} -> ${details}`);
  }
}

async function runPredeployQA() {
  console.log('========================================================================');
  console.log('  DEDEKTİF (TEST UZMANI) — DAĞITIM ÖNCESİ DOĞRULAMA VE QA TESTİ');
  console.log('  Tarih: 2026-11-28 | Hedef: E:\\Ajanlar\\projeler\\test_short_flow');
  console.log('========================================================================\n');

  // 1. DOSYA BÜTÜNLÜĞÜ VE DİZİN YAPISI
  console.log('--- 1. BÖLÜM: DOSYA BÜTÜNLÜĞÜ VE YAPILANDIRMA DOSYALARI ---');
  const requiredFiles = [
    { file: 'index.html', desc: 'Ana Sayfa' },
    { file: 'iletisim.html', desc: 'İletişim ve Talep Masası' },
    { file: 'kvkk.html', desc: 'KVKK ve Çerez Politikası' },
    { file: 'yonetici_ozeti.html', desc: 'Yönetici Teslimat Raporu' },
    { file: 'css/style.css', desc: 'Kurumsal CSS Tasarım Sistemi' },
    { file: 'js/app.js', desc: 'İstemci Taraflı Uygulama Mantığı' },
    { file: 'baslat.bat', desc: 'Windows Başlatıcı Betiği' },
    { file: '.gitignore', desc: 'Git İhmal Kuralları' },
    { file: 'vercel.json', desc: 'Vercel Dağıtım ve Yönlendirme Yapılandırması' },
    { file: 'package.json', desc: 'NPM Paket ve Görev Tanımları' }
  ];

  for (const item of requiredFiles) {
    const fullPath = path.join(PROJECT_DIR, item.file);
    const exists = fs.existsSync(fullPath);
    const size = exists ? fs.statSync(fullPath).size : 0;
    test(exists && size > 0, `${item.desc} (${item.file}) mevcut ve dolu (${size} bayt)`, 'Dosya eksik veya boş');
  }

  // 2. GÜVENLİK VE GİZLİLİK DENETİMİ (SECRET & ENV LEAKS)
  console.log('\n--- 2. BÖLÜM: GÜVENLİK, ORTAM DEĞİŞKENLERİ VE GİZLİLİK DENETİMİ ---');
  const gitignorePath = path.join(PROJECT_DIR, '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
    test(gitignoreContent.includes('.env'), '.gitignore: .env ve ortam değişkenlerini kapsıyor');
    test(gitignoreContent.includes('node_modules'), '.gitignore: node_modules dizinini kapsıyor');
    test(gitignoreContent.includes('.vercel'), '.gitignore: .vercel dağıtım dizinini kapsıyor');
  } else {
    test(false, '.gitignore dosyası mevcut değil', 'Kritik güvenlik eksikliği');
  }

  // Repo içinde sızmış gizli anahtar/ortam dosyası var mı kontrol et
  const forbiddenFiles = ['.env', '.env.local', '.env.production', 'id_rsa', 'private.key'];
  for (const f of forbiddenFiles) {
    const p = path.join(PROJECT_DIR, f);
    test(!fs.existsSync(p), `Hassas dosya repoda bulunmuyor: ${f}`, 'Hassas dosya tespit edildi!');
  }

  // 3. VERCEL DAĞITIM VE ROUTER YAPILANDIRMASI
  console.log('\n--- 3. BÖLÜM: VERCEL YAPILANDIRMASI (vercel.json) DENETİMİ ---');
  const vercelPath = path.join(PROJECT_DIR, 'vercel.json');
  if (fs.existsSync(vercelPath)) {
    try {
      const vercelConfig = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
      test(vercelConfig.version === 2, 'vercel.json sürümü 2 olarak tanımlı');
      test(vercelConfig.cleanUrls === true, 'vercel.json: cleanUrls etkinleştirilmiş');
      test(Array.isArray(vercelConfig.headers) && vercelConfig.headers.length > 0, 'vercel.json: Güvenlik başlıkları (headers) tanımlı');
      
      const hasSecurityHeaders = vercelConfig.headers.some(h => {
        return h.headers && h.headers.some(hh => hh.key === 'X-Content-Type-Options');
      });
      test(hasSecurityHeaders, 'vercel.json: X-Content-Type-Options güvenlik başlığı mevcut');

      test(Array.isArray(vercelConfig.rewrites) && vercelConfig.rewrites.length >= 3, 'vercel.json: Sayfa yönlendirme kuralları (rewrites) eksiksiz');
    } catch (e) {
      test(false, 'vercel.json JSON sözdizimi geçerli', e.message);
    }
  }

  // 4. PACKAGE.JSON VE SCRIPT GEÇERLİLİĞİ
  console.log('\n--- 4. BÖLÜM: PACKAGE.JSON VE NPM BETİKLERİ DENETİMİ ---');
  const pkgPath = path.join(PROJECT_DIR, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      test(pkg.name === 'vektor-kurumsal-web', `package.json adı geçerli: ${pkg.name}`);
      test(Boolean(pkg.scripts && pkg.scripts.build), 'package.json: build betiği mevcut');
      test(Boolean(pkg.scripts && pkg.scripts.test), 'package.json: test betiği mevcut');
      test(Boolean(pkg.scripts && pkg.scripts.start), 'package.json: start sunucu betiği mevcut');
    } catch (e) {
      test(false, 'package.json JSON ayrıştırma hatası', e.message);
    }
  }

  // 5. KESİN DEMO VE TASLAK YASAK KELİME TARAMASI
  console.log('\n--- 5. BÖLÜM: ÜRETİM KODLARINDA DEMO VE TASLAK SÖZCÜK TARAMASI ---');
  const prodFiles = ['index.html', 'iletisim.html', 'kvkk.html', 'css/style.css', 'js/app.js'];
  const forbiddenWords = ['demo', 'placeholder', 'sahte veri', 'örnek veri'];

  for (const pf of prodFiles) {
    const fPath = path.join(PROJECT_DIR, pf);
    if (!fs.existsSync(fPath)) continue;
    const content = fs.readFileSync(fPath, 'utf8').toLowerCase();
    for (const w of forbiddenWords) {
      const regex = new RegExp(`\\b${w}\\b`, 'i');
      const hasWord = regex.test(content);
      test(!hasWord, `Üretim dosyasında "${w}" yasaklı kelimesi yok: ${pf}`, `Dosyada "${w}" bulundu!`);
    }
  }

  // 6. JAVASCRIPT DERLEME VE SÖZDİZİMİ (SYNTAX & RUNTIME CHECK)
  console.log('\n--- 6. BÖLÜM: JAVASCRIPT ÇALIŞMA ZAMANI VE SÖZDİZİMİ KONTROLÜ ---');
  try {
    const appJsContent = fs.readFileSync(path.join(PROJECT_DIR, 'js/app.js'), 'utf8');
    new vm.Script(appJsContent);
    test(true, 'js/app.js Node.js vm modülü ile hatasız derlendi');
  } catch (e) {
    test(false, 'js/app.js derleme hatası', e.message);
  }

  // 7. YEREL HTTP SUNUCU VE UÇ NOKTA ERİŞİM TESTLERİ (SIMULATION)
  console.log('\n--- 7. BÖLÜM: CANLI YEREL HTTP SUNUCU VE ROTA DOĞRULAMA TESTLERİ ---');
  const server = http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    let target = reqUrl === '/' ? 'index.html' : reqUrl.replace(/^\//, '');
    let full = path.join(PROJECT_DIR, target);

    if (!fs.existsSync(full) && fs.existsSync(full + '.html')) {
      full = full + '.html';
    }

    if (fs.existsSync(full) && !fs.statSync(full).isDirectory()) {
      const ext = path.extname(full);
      const mime = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8'
      };
      res.writeHead(200, { 'Content-Type': mime[ext] || 'text/plain' });
      fs.createReadStream(full).pipe(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Sayfa Bulunamadı');
    }
  });

  await new Promise((resolve) => {
    server.listen(8099, '127.0.0.1', () => {
      resolve();
    });
  });

  const routesToTest = [
    { url: '/', expectedCode: 200, matchText: 'Vektör Kurumsal' },
    { url: '/index.html', expectedCode: 200, matchText: 'ISO/IEC 27001' },
    { url: '/iletisim.html', expectedCode: 200, matchText: 'Kurumsal İletişim Merkezi' },
    { url: '/kvkk.html', expectedCode: 200, matchText: '6698 sayılı' },
    { url: '/yonetici_ozeti.html', expectedCode: 200, matchText: 'Yönetici Teslimat' },
    { url: '/css/style.css', expectedCode: 200, matchText: ':root' },
    { url: '/js/app.js', expectedCode: 200, matchText: 'DOMContentLoaded' },
    { url: '/olmayan-sayfa-rotasi.html', expectedCode: 404, matchText: '404' }
  ];

  for (const r of routesToTest) {
    await new Promise((resolveRoute) => {
      http.get(`http://127.0.0.1:8099${r.url}`, (res) => {
        let body = '';
        res.on('data', chunk => { body += chunk; });
        res.on('end', () => {
          const codeMatch = res.statusCode === r.expectedCode;
          const textMatch = body.includes(r.matchText);
          test(codeMatch && textMatch, `HTTP GET ${r.url} -> Durum: ${res.statusCode} (Beklenen: ${r.expectedCode}) ve İçerik Doğrulandı`);
          resolveRoute();
        });
      }).on('error', (e) => {
        test(false, `HTTP GET ${r.url} bağlantı hatası`, e.message);
        resolveRoute();
      });
    });
  }

  server.close();

  // 8. WINDOWS BAŞLATICI (.BAT) STANDART DENETİMİ
  console.log('\n--- 8. BÖLÜM: WINDOWS BASLAT.BAT BETİĞİ STANDART DENETİMİ ---');
  const batPath = path.join(PROJECT_DIR, 'baslat.bat');
  if (fs.existsSync(batPath)) {
    const batContent = fs.readFileSync(batPath, 'utf8');
    test(batContent.includes('@echo off'), 'baslat.bat: @echo off komutu mevcut');
    test(batContent.includes('cd /d "%~dp0"'), 'baslat.bat: Dizin güvenliği "cd /d \"%~dp0\"" mevcut');
    test(batContent.includes('http://localhost:8092'), 'baslat.bat: Yerel sunucu port yönlendirmesi mevcut');
  }

  console.log('\n========================================================================');
  console.log(`  QA TEST ÖZETİ: Toplam ${passed + failed} Test`);
  console.log(`  BAŞARILI: ${passed} | BAŞARISIZ: ${failed}`);
  console.log('========================================================================');

  if (failed === 0) {
    console.log('\n[SONUÇ: TAM BAŞARI] Proje GitHub ve Vercel dağıtımına %100 hazırdır. Bloke edici hata yoktur.');
    process.exit(0);
  } else {
    console.error(`\n[SONUÇ: QA_HATA] Toplam ${failed} adet test başarısız oldu!`);
    process.exit(1);
  }
}

runPredeployQA().catch(err => {
  console.error('Kritik test motoru hatası:', err);
  process.exit(1);
});
