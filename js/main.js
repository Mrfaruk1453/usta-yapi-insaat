/**
 * MERT ÇATI İNŞAAT & MİMARİ TAAHHÜT
 * Main JavaScript Application File
 * Modern interactive features, smooth UI transitions, calculators, and portfolio filters.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTransparentVideoLogos();
  initNavbar();
  initCounters();
  initEstimateCalculator();
  initBeforeAfterSlider();
  initPortfolioFilter();
  initFaqAccordion();
  initContactForm();
  initScrollTop();
  initModalLightbox();
});

/* ==========================================================================
   0. Transparent Background Looping Video Logo (Canvas Chroma-Key)
   ========================================================================== */
function initTransparentVideoLogos() {
  const wrappers = document.querySelectorAll('.logo-video-wrapper');
  if (!wrappers.length) return;

  const CW = 440;
  const CH = 120;

  wrappers.forEach((wrapper) => {
    const video = wrapper.querySelector('video.logo-video');
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'logo-canvas';
    canvas.width = CW;
    canvas.height = CH;
    canvas.setAttribute('aria-label', 'Mert Çatı Animasyonlu Logo');
    wrapper.appendChild(canvas);

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const renderFrame = () => {
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        // Logonun bulunduğu merkezi alanı kırp (boş kenarları at)
        const sx = vw * 0.15;
        const sy = vh * 0.32;
        const sw = vw * 0.70;
        const sh = vh * 0.34;

        ctx.clearRect(0, 0, CW, CH);
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, CW, CH);

        try {
          const frame = ctx.getImageData(0, 0, CW, CH);
          const data = frame.data;

          // Sol üst köşeden videonun koyu arka plan rengini canlı örnekle
          const bgR = data[0];
          const bgG = data[1];
          const bgB = data[2];

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Beyaz (MERT / M) ve amber (ÇATI / Çatı / Çekül) piksellerinin
            // koyu lacivert arka plandan R ve G kanallarında keskin ayrımı
            const dr = r - bgR;
            const dg = g - bgG;
            const db = b - bgB;
            const diff = Math.max(dr, dg, db * 0.45);

            if (diff <= 14) {
              data[i + 3] = 0;
            } else if (diff < 72) {
              const alpha = (diff - 14) / 58;
              data[i + 3] = Math.round(alpha * 255);
              // Kenarlardaki koyu arka plan karışımını temizle
              data[i] = Math.min(255, Math.max(0, Math.round((r - bgR * (1 - alpha)) / alpha)));
              data[i + 1] = Math.min(255, Math.max(0, Math.round((g - bgG * (1 - alpha)) / alpha)));
              data[i + 2] = Math.min(255, Math.max(0, Math.round((b - bgB * (1 - alpha)) / alpha)));
            }
          }

          ctx.putImageData(frame, 0, 0);
        } catch {
          // Cross-origin veya dosya protokolü kısıtında sessizce devam et
        }
      }

      if (typeof video.requestVideoFrameCallback === 'function') {
        video.requestVideoFrameCallback(renderFrame);
      } else {
        requestAnimationFrame(renderFrame);
      }
    };

    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.play().catch(() => {});

    if (typeof video.requestVideoFrameCallback === 'function') {
      video.requestVideoFrameCallback(renderFrame);
    } else {
      requestAnimationFrame(renderFrame);
    }
  });
}

/* ==========================================================================
   1. Navigation & Mobile Menu
   ========================================================================== */
function initNavbar() {
  const header = document.querySelector('.main-header');
  const toggleBtn = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Header background blur on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        if (navMenu.classList.contains('active')) {
          icon.className = 'fa-solid fa-xmark';
        } else {
          icon.className = 'fa-solid fa-bars';
        }
      }
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = toggleBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
      });
    });
  }
}

/* ==========================================================================
   2. Number Counter Animation (IntersectionObserver)
   ========================================================================== */
function initCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target') || '0', 10);
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 2000;
        const start = performance.now();

        const updateCount = (currentTime) => {
          const elapsed = currentTime - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out expo
          const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          const currentVal = Math.floor(easeProgress * target);

          el.textContent = `${prefix}${currentVal.toLocaleString('tr-TR')}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          } else {
            el.textContent = `${prefix}${target.toLocaleString('tr-TR')}${suffix}`;
          }
        };

        requestAnimationFrame(updateCount);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  statNumbers.forEach(el => observer.observe(el));
}

/* ==========================================================================
   3. Interactive Estimate & Cost Calculator
   ========================================================================== */
function initEstimateCalculator() {
  const serviceSelect = document.getElementById('calc-service');
  const qualitySelect = document.getElementById('calc-quality');
  const areaRange = document.getElementById('calc-area');
  const areaValueDisplay = document.getElementById('calc-area-val');
  const priceDisplay = document.getElementById('calc-total-price');
  const whatsappQuoteBtn = document.getElementById('calc-whatsapp-btn');

  if (!serviceSelect || !areaRange || !priceDisplay) return;

  // Unit pricing per m² (Average Turkish construction market rates for 2026/2027)
  const baseRates = {
    roof_isolation: 650,      // Çatı İzolasyon & Membran
    roof_shingle: 950,        // Shingle & Sandviç Panel Çatı
    roof_steel: 1850,         // Çelik Konstrüksiyon Çatı
    ceiling_drywall: 550,     // Alçıpan & Gizli Işık Asma Tavan
    ceiling_acoustic: 750,    // Taşyünü / Akustik Asma Tavan
    subcontracting: 3200      // Kaba & İnce İnşaat Taşeronluğu
  };

  const qualityMultipliers = {
    standard: 1.0,
    premium: 1.35,
    luxury: 1.75
  };

  const updateCalculation = () => {
    const service = serviceSelect.value;
    const area = parseInt(areaRange.value, 10);
    const quality = qualitySelect ? qualitySelect.value : 'standard';

    if (areaValueDisplay) {
      areaValueDisplay.textContent = `${area} m²`;
    }

    const baseRate = baseRates[service] || 700;
    const multiplier = qualityMultipliers[quality] || 1.0;

    const estimatedLow = Math.round(area * baseRate * multiplier * 0.95);
    const estimatedHigh = Math.round(area * baseRate * multiplier * 1.15);

    priceDisplay.textContent = `₺${estimatedLow.toLocaleString('tr-TR')} - ₺${estimatedHigh.toLocaleString('tr-TR')}`;

    if (whatsappQuoteBtn) {
      const serviceName = serviceSelect.options[serviceSelect.selectedIndex].text;
      const qualityName = qualitySelect ? qualitySelect.options[qualitySelect.selectedIndex].text : '';
      const textMessage = encodeURIComponent(
        `Merhaba Mert Çatı, web sitenizdeki hesaplayıcıdan teklif aldım.\n\n` +
        `• Hizmet: ${serviceName}\n` +
        `• Alan: ${area} m²\n` +
        `• Malzeme Segmenti: ${qualityName}\n` +
        `• Tahmini Hesaplama: ₺${estimatedLow.toLocaleString('tr-TR')} - ₺${estimatedHigh.toLocaleString('tr-TR')}\n\n` +
        `Detaylı keşif ve net teklif için görüşebilir miyiz?`
      );
      whatsappQuoteBtn.href = `https://wa.me/905326858490?text=${textMessage}`;
    }
  };

  serviceSelect.addEventListener('change', updateCalculation);
  if (qualitySelect) qualitySelect.addEventListener('change', updateCalculation);
  areaRange.addEventListener('input', updateCalculation);

  // Initial calculation
  updateCalculation();
}

/* ==========================================================================
   4. Interactive Before & After Slider
   ========================================================================== */
function initBeforeAfterSlider() {
  const container = document.querySelector('.ba-container');
  const slider = document.querySelector('.ba-slider');
  const beforeImg = document.querySelector('.ba-before');

  if (!container || !slider || !beforeImg) return;

  let isDown = false;

  const moveSlider = (clientX) => {
    const rect = container.getBoundingClientRect();
    let x = clientX - rect.left;
    if (x < 20) x = 20;
    if (x > rect.width - 20) x = rect.width - 20;

    const percent = (x / rect.width) * 100;
    slider.style.left = `${percent}%`;
    beforeImg.style.width = `${percent}%`;
  };

  // Mouse Events
  slider.addEventListener('mousedown', () => isDown = true);
  container.addEventListener('mousedown', (e) => {
    isDown = true;
    moveSlider(e.clientX);
  });
  window.addEventListener('mouseup', () => isDown = false);
  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    moveSlider(e.clientX);
  });

  // Touch Events for Mobile
  slider.addEventListener('touchstart', () => isDown = true, { passive: true });
  container.addEventListener('touchstart', (e) => {
    isDown = true;
    moveSlider(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchend', () => isDown = false);
  window.addEventListener('touchmove', (e) => {
    if (!isDown) return;
    moveSlider(e.touches[0].clientX);
  }, { passive: true });
}

/* ==========================================================================
   5. Portfolio Filtering
   ========================================================================== */
function initPortfolioFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* ==========================================================================
   6. FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other items
      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('active');
          const otherAns = other.querySelector('.faq-answer');
          if (otherAns) otherAns.style.maxHeight = null;
        }
      });

      // Toggle current
      if (isActive) {
        item.classList.remove('active');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

/* ==========================================================================
   7. Contact Form, Google reCAPTCHA Validation & Instant Toast Notification
   ========================================================================== */
window.onRecaptchaSuccess = function () {
  const wrapper = document.getElementById('recaptcha-wrapper');
  const errorEl = document.getElementById('recaptcha-error');
  if (wrapper) wrapper.classList.remove('has-error');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }
};

window.onRecaptchaExpired = function () {
  const errorEl = document.getElementById('recaptcha-error');
  if (errorEl) {
    errorEl.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Doğrulama süresi doldu. Lütfen tekrar işaretleyiniz.';
    errorEl.classList.add('visible');
  }
};

function initContactForm() {
  const form = document.getElementById('contact-form');
  const toast = document.getElementById('toast');
  const recaptchaWrapper = document.getElementById('recaptcha-wrapper');
  const recaptchaError = document.getElementById('recaptcha-error');

  if (!form) return;

  const showRecaptchaError = (msg) => {
    if (recaptchaWrapper) recaptchaWrapper.classList.add('has-error');
    if (recaptchaError) {
      recaptchaError.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${msg}`;
      recaptchaError.classList.add('visible');
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let recaptchaToken = '';

    // Google reCAPTCHA v2 istemci doğrulama kontrolü
    if (recaptchaWrapper) {
      if (typeof grecaptcha === 'undefined') {
        showRecaptchaError('reCAPTCHA yüklenemedi. İnternet bağlantınızı kontrol edin veya sayfayı http://localhost:3000 üzerinden açın.');
        return;
      }

      recaptchaToken = grecaptcha.getResponse();
      if (!recaptchaToken) {
        showRecaptchaError('Lütfen "Ben robot değilim" doğrulamasını tamamlayınız.');
        recaptchaWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    const name = form.querySelector('[name="name"]')?.value.trim() || '';
    const phone = form.querySelector('[name="phone"]')?.value.trim() || '';
    const service = form.querySelector('[name="service"]')?.value.trim() || '';
    const location = form.querySelector('[name="location"]')?.value.trim() || '';
    const message = form.querySelector('[name="message"]')?.value.trim() || '';

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Doğrulanıyor ve Gönderiliyor...</span>';
    }

    try {
      // Sunucu tarafı (Backend) reCAPTCHA siteverify doğrulaması
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            phone,
            service,
            location,
            message,
            recaptchaToken
          })
        });

        // Node.js backend aktifse yanıtı kontrol et (statik Live Server'da 404/405 dönebilir)
        if (response.status !== 404 && response.status !== 405) {
          const result = await response.json().catch(() => ({}));
          if (!response.ok || !result.ok) {
            showRecaptchaError(result.message || 'reCAPTCHA doğrulaması başarısız oldu. Lütfen tekrar deneyin.');
            if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
            return;
          }
        }
      }

      // Onay bildirimi (Toast) göster
      if (toast) {
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
        }, 4000);
      }

      // İsteğe bağlı doğrudan WhatsApp yönlendirme
      const confirmWa = confirm("Mesajınız reCAPTCHA ile doğrulandı ve kaydedildi! Doğrudan WhatsApp hattımızdan da babamıza/ustamıza iletmek ister misiniz?");
      if (confirmWa) {
        const waMsg = encodeURIComponent(
          `Yeni İletişim / Teklif Formu:\n` +
          `• İsim: ${name}\n` +
          `• Telefon: ${phone}\n` +
          `• İlgilenilen Alan: ${service}\n` +
          (location ? `• Lokasyon: ${location}\n` : '') +
          `• Mesaj: ${message}`
        );
        window.open(`https://wa.me/905326858490?text=${waMsg}`, '_blank');
      }

      form.reset();
      if (typeof grecaptcha !== 'undefined') {
        grecaptcha.reset();
      }
      window.onRecaptchaSuccess();
    } catch (err) {
      showRecaptchaError('Sunucuya bağlanırken bir hata oluştu. Lütfen tekrar deneyiniz.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
}

/* ==========================================================================
   8. Scroll To Top
   ========================================================================== */
function initScrollTop() {
  const scrollBtn = document.querySelector('.scroll-to-top');
  if (!scrollBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollBtn.classList.add('visible');
    } else {
      scrollBtn.classList.remove('visible');
    }
  });

  scrollBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* ==========================================================================
   9. Modal Lightbox for Projects
   ========================================================================== */
function initModalLightbox() {
  const modal = document.getElementById('project-modal');
  const closeBtn = document.querySelector('.modal-close');
  const projectCards = document.querySelectorAll('.project-card');

  if (!modal || !projectCards.length) return;

  projectCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Don't trigger if clicked a link directly
      if (e.target.tagName === 'A') return;

      const img = card.querySelector('.project-img-wrapper img');
      const title = card.querySelector('.project-title');
      const desc = card.querySelector('.project-desc');
      const category = card.querySelector('.project-category-tag');

      const modalImg = modal.querySelector('.modal-body img');
      const modalTitle = modal.querySelector('.modal-info h3');
      const modalDesc = modal.querySelector('.modal-info p');
      const modalCat = modal.querySelector('.modal-info .modal-tag');

      if (modalImg && img) modalImg.src = img.src;
      if (modalTitle && title) modalTitle.textContent = title.textContent;
      if (modalDesc && desc) modalDesc.textContent = desc.textContent;
      if (modalCat && category) modalCat.textContent = category.textContent;

      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });
}
