# USTA YAPI | İnşaat, Mimarlık, Çatı & Tavan Taşeronluk Web Sitesi

🌐 **Canlı Site (Vercel):** https://usta-yapi-insaat.vercel.app

Modern, kurumsal, tam duyarlı (responsive) ve SEO uyumlu İnşaat & Mimarlık web sitesi. 
Bu proje, **30 yıllık sahadan gelen çatı ve asma tavan ustalığı geleneğini**, kurumsal inşaat taşeronluğu ve modern mimari taahhüt vizyonuyla buluşturan profesyonel bir vitrin olarak tasarlanmıştır.

---

## 🌟 Öne Çıkan Özellikler

1. **Özel Vektörel Logo ve Kurumsal Kimlik (`assets/logo.svg` & `favicon.svg`):**
   - Altın sarısı, çelik mavisi ve antrasit renk paletinde; çatı makası, mimari cetvel ve modüler asma tavan çizgilerini barındıran modern SVG logo.

2. **Duyarlı ve Lüks Tasarım (Responsive & Dark Luxury Aesthetic):**
   - Mobil, tablet, laptop ve 4K ekranlara tam uyumlu arayüz.
   - Glassmorphism efektli yapışkan üst menü (Sticky Blur Header).
   - Akıcı geçişler ve modern tipografi (`Plus Jakarta Sans`).

3. **İnteraktif Maliyet & Bütçe Hesaplama Aracı (Estimate Calculator):**
   - Müşteriler; Çatı İzolasyon, Shingle/Panel Çatı, Alçıpan Asma Tavan, Akustik Tavan veya Kaba/İnce İnşaat Taşeronluğu seçeneklerinden birini belirler.
   - Metrekare sürgüsünü (30 m² - 2000 m²) kaydırarak anında tahmini bütçe aralığını görür.
   - **Tek tıkla WhatsApp'a aktarma:** Seçilen metrekare ve fiyat aralığı otomatik olarak WhatsApp mesajına dönüştürülüp ustaya iletilir.

4. **İnteraktif Öncesi / Sonrası (Before / After Transformation Slider):**
   - Eski, su akıtan yıpranmış çatılardan -> Modern kenet çatı ve kusursuz asma tavan imalatlarına dönüşümü fare veya dokunmatik ekranla sağa-sola kaydırarak gösteren interaktif bileşen.

5. **Dinamik Şantiye Portföyü & Filtreleme (Portfolio Lightbox):**
   - Tümü, Çatı Sistemleri, Asma Tavan, İnşaat Taşeronluğu ve Mimari Yapılar kategorileriyle anında filtreleme.
   - Projeye tıklandığında açılan yüksek çözünürlüklü Lightbox / Modal penceresi.

6. **SEO & Arama Motoru Optimizasyonu (Google Uyumlu):**
   - Schema.org JSON-LD Structured Data (`GeneralContractor`, `RoofingContractor`, `FAQPage`, `BreadcrumbList`).
   - Semantik HTML5 mimarisi (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
   - OpenGraph ve Twitter Card etiketleri.
   - `sitemap.xml` ve `robots.txt` dosyaları hazır.

7. **Kapsamlı Sayfa Mimarisi:**
   - `index.html`: Ana Sayfa (Tüm interaktif bölümler, hikaye, hizmetler, hesaplayıcı, portföy, referanslar, SSS).
   - `hakkimizda.html`: Babanın 30 yıllık iskele ve çatı ustalığından kurumsal taşeronluğa uzanan hikayesi ve kalite ilkeleri.
   - `hizmetler.html`: Çatı sistemleri, asma tavan & alçıpan, kaba/ince taşeronluk, çelik yapılar detaylı teknik sayfası.
   - `projeler.html`: 9 adet gerçekçi, yüksek çözünürlüklü şantiye referansı ve teknik detaylar.
   - `iletisim.html`: Ücretsiz keşif talep formu, anlık Toast bildirimi, WhatsApp doğrudan yönlendirme ve acil arama hattı.

---

## 📁 Dosya Yapısı

```
İnşaat & Mimarlık web sitesi/
├── index.html              # Ana Sayfa (Master Page)
├── hakkimizda.html         # Hakkımızda & Babanın Hikayesi
├── hizmetler.html          # Hizmetlerimiz & Teknik Açıklamalar
├── projeler.html           # Tamamlanan Şantiye Portföyü
├── iletisim.html           # İletişim & Ücretsiz Keşif Formu
├── sitemap.xml             # Arama motoru haritası
├── robots.txt              # Arama motoru tarama kuralları
├── assets/
│   ├── logo.svg            # Özgün Kurumsal Vektör Logo
│   └── favicon.svg         # Tarayıcı Sekme İkonu
├── css/
│   └── style.css           # Tasarım, Animasyonlar ve Responsive CSS
└── js/
    └── main.js             # İnteraktif Hesaplayıcı, Before/After Slider, Filtreler
```

---

## 🚀 Nasıl Çalıştırılır?

Herhangi bir kurulum veya ek paket gerektirmez! Tamamen saf, yüksek performanslı HTML5, CSS3 ve modern Vanilla JavaScript ile kodlanmıştır.
- `index.html` dosyasına çift tıklayarak doğrudan Google Chrome, Edge veya istediğiniz tarayıcıda açabilirsiniz.
- VS Code kullanıyorsanız `Live Server` eklentisiyle de çalıştırabilirsiniz.

---

## 🛠️ Nasıl Kişiselleştirilir? (İsim & Telefon Değiştirme)

1. **Telefon Numarası:** `0532 000 00 00` yerine babanızın gerçek telefon numarasını yazabilirsiniz.
2. **WhatsApp Bağlantısı:** `https://wa.me/905320000000` kısmındaki numarayı babanızın WhatsApp numarasıyla güncelleyebilirsiniz.
3. **Firma İsmi:** Varsayılan olarak *"USTA YAPI İNŞAAT & MİMARİ TAAHHÜT"* kullanılmıştır; dilerseniz ailenizin soyadıyla (Örn: *KAYA YAPI*, *YILMAZ ÇATI & İNŞAAT*) kolayca değiştirebilirsiniz.
