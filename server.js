/**
 * MERT ÇATI İNŞAAT & MİMARİ TAAHHÜT
 * Yerel Sunucu & Google reCAPTCHA v2 Sunucu Tarafı (Backend) Doğrulama
 *
 * Çalıştırma: node server.js
 * Adres:      http://localhost:3000
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

// 1. .env dosyasını harici paket gerektirmeden oku
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

const PORT = parseInt(process.env.PORT || '3000', 10);
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY || '';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

// Dışarıdan erişilmemesi gereken hassas dosya/klasörler
const BLOCKED_PREFIXES = ['.env', '.git', 'server.js', 'baslat.bat', 'data', 'node_modules'];

/**
 * Google reCAPTCHA siteverify API doğrulaması
 */
function verifyRecaptchaToken(token, remoteIp) {
  return new Promise((resolve, reject) => {
    const postData = new URLSearchParams({
      secret: RECAPTCHA_SECRET_KEY,
      response: token,
      ...(remoteIp ? { remoteip: remoteIp } : {})
    }).toString();

    const options = {
      hostname: 'www.google.com',
      path: '/recaptcha/api/siteverify',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (err) {
          reject(new Error('Google reCAPTCHA yanıtı çözümlenemedi.'));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

/**
 * Doğrulanmış iletişim talebini data/submissions.json dosyasına kaydet
 */
function saveSubmission(entry) {
  const dataDir = path.join(__dirname, 'data');
  const filePath = path.join(dataDir, 'submissions.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  let submissions = [];
  if (fs.existsSync(filePath)) {
    try {
      submissions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }
  }

  submissions.unshift(entry);
  fs.writeFileSync(filePath, JSON.stringify(submissions, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

/**
 * POST /api/contact — Form + reCAPTCHA Sunucu Doğrulaması
 */
function handleContactPost(req, res) {
  let rawBody = '';
  let size = 0;
  const MAX_BODY_SIZE = 1024 * 64; // 64 KB limit

  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > MAX_BODY_SIZE) {
      sendJson(res, 413, { ok: false, message: 'İstek boyutu çok büyük.' });
      req.destroy();
      return;
    }
    rawBody += chunk;
  });

  req.on('end', async () => {
    try {
      const data = JSON.parse(rawBody || '{}');
      const name = String(data.name || '').trim();
      const phone = String(data.phone || '').trim();
      const service = String(data.service || '').trim();
      const location = String(data.location || '').trim();
      const message = String(data.message || '').trim();
      const recaptchaToken = String(data.recaptchaToken || '').trim();

      if (!name || !phone || !service || !message) {
        return sendJson(res, 400, {
          ok: false,
          message: 'Lütfen tüm zorunlu alanları doldurunuz.'
        });
      }

      if (!recaptchaToken) {
        return sendJson(res, 400, {
          ok: false,
          message: 'Lütfen "Ben robot değilim" doğrulamasını tamamlayınız.'
        });
      }

      if (!RECAPTCHA_SECRET_KEY) {
        return sendJson(res, 500, {
          ok: false,
          message: 'Sunucuda RECAPTCHA_SECRET_KEY tanımlı değil.'
        });
      }

      const remoteIp = req.socket?.remoteAddress || '';
      const verification = await verifyRecaptchaToken(recaptchaToken, remoteIp);

      if (!verification.success) {
        console.warn('[reCAPTCHA RED]', verification['error-codes'] || []);
        return sendJson(res, 400, {
          ok: false,
          message: 'reCAPTCHA doğrulaması başarısız oldu. Lütfen kutuyu yeniden işaretleyip tekrar deneyin.',
          errorCodes: verification['error-codes'] || []
        });
      }

      const record = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        name,
        phone,
        service,
        location,
        message,
        recaptchaVerified: true,
        hostname: verification.hostname || null
      };

      saveSubmission(record);
      console.log(`[YENİ TALEP DOĞRULANDI] ${name} (${phone}) — ${service}`);

      return sendJson(res, 200, {
        ok: true,
        message: 'Talebiniz reCAPTCHA doğrulamasından geçti ve başarıyla kaydedildi!'
      });
    } catch (err) {
      console.error('[HATA]', err.message);
      return sendJson(res, 500, {
        ok: false,
        message: 'Sunucu doğrulaması sırasında bir hata oluştu.'
      });
    }
  });
}

/**
 * Statik Dosya Sunumu
 */
function serveStaticFile(req, res) {
  const urlPath = (req.url || '/').split('?')[0];
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    res.writeHead(400);
    return res.end('Bad Request');
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const firstSegment = relativePath.split('/')[0].toLowerCase();

  // Hassas dosyaları engelle
  if (
    relativePath.includes('..') ||
    BLOCKED_PREFIXES.some((prefix) => firstSegment === prefix || firstSegment.startsWith('.env'))
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 Forbidden');
  }

  const fullPath = path.resolve(__dirname, relativePath);
  if (!fullPath.startsWith(path.resolve(__dirname))) {
    res.writeHead(403);
    return res.end('403 Forbidden');
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Sayfa Bulunamadı');
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/contact') {
    return handleContactPost(req, res);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStaticFile(req, res);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('405 Method Not Allowed');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('====================================================');
  console.log(' MERT ÇATI Web Sunucusu & reCAPTCHA Backend Hazır!');
  console.log(` Adres:     http://localhost:${PORT}`);
  console.log(` reCAPTCHA: ${RECAPTCHA_SECRET_KEY ? 'Gizli Anahtar Yüklendi ✓' : 'EKSİK ✗'}`);
  console.log(' Durdurmak için: Ctrl + C');
  console.log('====================================================');
});
