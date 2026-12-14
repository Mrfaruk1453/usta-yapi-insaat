/**
 * Vercel Serverless Function: POST /api/contact
 * Google reCAPTCHA v2 Sunucu Tarafı (siteverify) Doğrulama
 */
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Yalnızca POST isteği kabul edilir.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const service = String(body.service || '').trim();
    const location = String(body.location || '').trim();
    const message = String(body.message || '').trim();
    const recaptchaToken = String(body.recaptchaToken || '').trim();

    if (!name || !phone || !service || !message) {
      return res.status(400).json({
        ok: false,
        message: 'Lütfen tüm zorunlu alanları doldurunuz.'
      });
    }

    if (!recaptchaToken) {
      return res.status(400).json({
        ok: false,
        message: 'Lütfen "Ben robot değilim" doğrulamasını tamamlayınız.'
      });
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
      return res.status(500).json({
        ok: false,
        message: 'Sunucu yapılandırmasında RECAPTCHA_SECRET_KEY tanımlı değil.'
      });
    }

    const remoteIp = (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim();
    const params = new URLSearchParams({
      secret: secretKey,
      response: recaptchaToken,
      ...(remoteIp ? { remoteip: remoteIp } : {})
    });

    const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });

    const verification = await verifyRes.json();

    if (!verification.success) {
      return res.status(400).json({
        ok: false,
        message: 'reCAPTCHA doğrulaması başarısız oldu. Lütfen kutuyu yeniden işaretleyip tekrar deneyin.',
        errorCodes: verification['error-codes'] || []
      });
    }

    console.log('[YENİ İLETİŞİM TALEBİ DOĞRULANDI]', {
      name,
      phone,
      service,
      location,
      hostname: verification.hostname
    });

    return res.status(200).json({
      ok: true,
      message: 'Talebiniz reCAPTCHA ile doğrulandı ve başarıyla alındı!'
    });
  } catch (err) {
    console.error('[CONTACT API HATA]', err);
    return res.status(500).json({
      ok: false,
      message: 'Doğrulama sırasında sunucu hatası oluştu.'
    });
  }
};
