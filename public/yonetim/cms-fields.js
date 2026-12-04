/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const CMS_TEXT_GROUPS = [
  {
    id: 'general',
    label: 'Genel, Üst Menü & SEO',
    fields: [
      { key: 'brand.header', label: 'Üst Çubuk Marka Yazısı', type: 'text' },
      { key: 'contact.hotline', label: 'Üst Çubuk ve Büyük Telefon Numarası', type: 'text' },
      { key: 'cta.quote', label: 'Üst Menü Teklif Butonu', type: 'text' },
      { key: 'nav.products', label: 'Üst Menü Ürünler Sekmesi', type: 'text' },
      { key: 'nav.groups', label: 'Menü: Ürün Grupları', type: 'text' },
      { key: 'nav.tricone3d', label: 'Menü: 3D Tricone', type: 'text' },
      { key: 'nav.dth3d', label: 'Menü: 3D DTH', type: 'text' },
      { key: 'nav.videos', label: 'Menü: Videolar', type: 'text' },
      { key: 'nav.guide', label: 'Menü: Birim ve Kodlar', type: 'text' },
      { key: 'nav.gallery', label: 'Menü: Görseller', type: 'text' },
      { key: 'nav.tech', label: 'Menü: Teknik', type: 'text' },
      { key: 'nav.plant', label: 'Menü: Tesis', type: 'text' },
      { key: 'nav.quote', label: 'Menü: Teklif', type: 'text' },
      { key: 'nav.contact', label: 'Menü: İletişim', type: 'text' },
      { key: 'meta.title', label: 'Tarayıcı Sekme Başlığı (SEO Title)', type: 'text' },
      { key: 'meta.desc', label: 'Arama Motoru Açıklaması (SEO Description)', type: 'textarea' }
    ]
  },
  {
    id: 'hero',
    label: 'Giriş & Kuyu Simülatörü (Hero)',
    fields: [
      { key: 'hero.title', label: 'Ana Manşet Başlığı (2 satır için Enter kullanın)', type: 'textarea' },
      { key: 'hero.desc', label: 'Ana Sayfa Giriş Paragrafı', type: 'textarea' },
      { key: 'hero.catalog', label: 'Ana Buton (Katalog Aç)', type: 'text' },
      { key: 'hero.catalogAlt', label: 'Ana Buton Yan Bağlantı Yazısı', type: 'text' },
      { key: 'form.formation', label: 'Simülatör: Formasyon Etiketi', type: 'text' },
      { key: 'form.diameter', label: 'Simülatör: Kuyu Çapı Etiketi', type: 'text' },
      { key: 'form.pressure', label: 'Simülatör: Basınç Etiketi', type: 'text' },
      { key: 'form.depth', label: 'Simülatör: Derinlik Etiketi', type: 'text' },
      { key: 'log.cta', label: 'Simülatör Teklif Butonu', type: 'text' }
    ]
  },
  {
    id: 'handbook',
    label: 'Ürün Kataloğu & Kaynak Hattı',
    fields: [
      { key: 'hb.title', label: 'Bölüm Başlığı (Ürün Kataloğu)', type: 'text' },
      { key: 'hb.lede', label: 'Bölüm Alt Açıklaması', type: 'textarea' },
      { key: 'hb.all', label: 'Tüm Ürünleri Gör Butonu', type: 'text' },
      { key: 'hb.weldTitle', label: 'Sürtünme Kaynağı Başlığı', type: 'text' },
      { key: 'hb.weldText', label: 'Sürtünme Kaynağı Açıklaması', type: 'textarea' },
      { key: 'hb.stockTitle', label: 'Stok Deposu Başlığı', type: 'text' },
      { key: 'hb.dlTitle', label: 'PDF Katalog Başlığı', type: 'text' },
      { key: 'hb.dlMeta', label: 'PDF Katalog Alt Bilgisi', type: 'text' },
      { key: 'hb.dlBtn', label: 'PDF İndirme Butonu', type: 'text' },
      { key: 'tech.title', label: 'Teknik Referans Başlığı', type: 'text' },
      { key: 'tech.lede', label: 'Teknik Referans Alt Yazısı', type: 'text' }
    ]
  },
  {
    id: 'groups',
    label: 'Ekipman Grupları Bölümü',
    fields: [
      { key: 'groups.title', label: 'Bölüm Başlığı', type: 'text' },
      { key: 'groups.lede', label: 'Bölüm Alt Açıklaması', type: 'textarea' },
      { key: 'g1.title', label: '1. Grup Başlığı', type: 'text' },
      { key: 'g1.desc', label: '1. Grup Açıklaması', type: 'textarea' },
      { key: 'g1.f1', label: '1. Grup Madde 1', type: 'text' },
      { key: 'g1.f2', label: '1. Grup Madde 2', type: 'text' },
      { key: 'g1.f3', label: '1. Grup Madde 3', type: 'text' },
      { key: 'g2.title', label: '2. Grup Başlığı', type: 'text' },
      { key: 'g2.desc', label: '2. Grup Açıklaması', type: 'textarea' },
      { key: 'g2.f1', label: '2. Grup Madde 1', type: 'text' },
      { key: 'g2.f2', label: '2. Grup Madde 2', type: 'text' },
      { key: 'g2.f3', label: '2. Grup Madde 3', type: 'text' },
      { key: 'g3.title', label: '3. Grup Başlığı', type: 'text' },
      { key: 'g3.desc', label: '3. Grup Açıklaması', type: 'textarea' },
      { key: 'g3.f1', label: '3. Grup Madde 1', type: 'text' },
      { key: 'g3.f2', label: '3. Grup Madde 2', type: 'text' },
      { key: 'g3.f3', label: '3. Grup Madde 3', type: 'text' }
    ]
  },
  {
    id: 'models3d',
    label: '3D Tricone & DTH İnceleyiciler',
    fields: [
      { key: 'tricone3d.title', label: '3D Tricone Başlığı', type: 'text' },
      { key: 'tricone3d.lede', label: '3D Tricone Açıklaması', type: 'textarea' },
      { key: 'dth3d.title', label: '3D DTH Başlığı', type: 'text' },
      { key: 'dth3d.lede', label: '3D DTH Açıklaması', type: 'textarea' },
      { key: 'videos.title', label: 'Videolar Bölümü Başlığı', type: 'text' },
      { key: 'videos.lede', label: 'Videolar Bölümü Açıklaması', type: 'textarea' }
    ]
  },
  {
    id: 'plant',
    label: 'Tesis & Sosyal Medya',
    fields: [
      { key: 'plant.title', label: 'Tesis Bölümü Başlığı', type: 'text' },
      { key: 'plant.lede', label: 'Tesis Bölümü Alt Yazısı', type: 'text' },
      { key: 'p1.title', label: 'İstasyon 1 Başlık', type: 'text' },
      { key: 'p1.desc', label: 'İstasyon 1 Açıklama', type: 'textarea' },
      { key: 'p2.title', label: 'İstasyon 2 Başlık', type: 'text' },
      { key: 'p2.desc', label: 'İstasyon 2 Açıklama', type: 'textarea' },
      { key: 'p3.title', label: 'İstasyon 3 Başlık', type: 'text' },
      { key: 'p3.desc', label: 'İstasyon 3 Açıklama', type: 'textarea' },
      { key: 'p4.title', label: 'İstasyon 4 Başlık', type: 'text' },
      { key: 'p4.desc', label: 'İstasyon 4 Açıklama', type: 'textarea' },
      { key: 'media.title', label: 'Sosyal Medya Başlığı', type: 'text' },
      { key: 'media.lede', label: 'Sosyal Medya Alt Yazısı', type: 'textarea' },
      { key: 'media.ig', label: 'Instagram Açıklaması', type: 'text' },
      { key: 'media.igCta', label: 'Instagram Buton Yazısı', type: 'text' },
      { key: 'media.yt', label: 'YouTube Açıklaması', type: 'text' },
      { key: 'media.ytCta', label: 'YouTube Buton Yazısı', type: 'text' },
      { key: 'media.fb', label: 'Facebook Açıklaması', type: 'text' },
      { key: 'media.fbCta', label: 'Facebook Buton Yazısı', type: 'text' }
    ]
  },
  {
    id: 'rfq',
    label: 'Teklif Formu, İletişim & Altbilgi',
    fields: [
      { key: 'contact.title', label: 'Teklif / İletişim Başlığı', type: 'text' },
      { key: 'rfq.lede', label: 'Teklif Formu Açıklaması', type: 'textarea' },
      { key: 'rfq.submit', label: 'Form Gönder Butonu', type: 'text' },
      { key: 'ok.title', label: 'Teklif Alındı Başlığı', type: 'text' },
      { key: 'ok.follow', label: 'Teklif Alındı Açıklaması', type: 'textarea' },
      { key: 'contact.addressValue', label: 'Açık Adres', type: 'textarea' },
      { key: 'contact.phoneValue', label: 'Santral Telefonu', type: 'text' },
      { key: 'contact.emailValue', label: 'Kurumsal E-posta', type: 'text' },
      { key: 'contact.hoursValue', label: 'Çalışma Saatleri (HTML <br /> destekler)', type: 'textarea' },
      { key: 'foot.copy', label: 'Altbilgi Telif / Firma Satırı', type: 'text' },
      { key: 'foot.docs', label: 'Altbilgi PDF Link Yazısı', type: 'text' },
      { key: 'foot.brand', label: 'Altbilgi Kurumsal Kimlik Yazısı', type: 'text' }
    ]
  },
  {
    id: 'catpage',
    label: 'Katalog Sayfası (/urunler/)',
    fields: [
      { key: 'catpage.title', label: 'Katalog Sayfa Başlığı', type: 'text' },
      { key: 'catpage.lede', label: 'Katalog Sayfa Açıklaması', type: 'textarea' },
      { key: 'catpage.quote', label: 'Ürün Detay Teklif Butonu', type: 'text' },
      { key: 'catpage.disclaimer', label: 'Katalog Alt Uyarı Notu', type: 'textarea' }
    ]
  }
];
