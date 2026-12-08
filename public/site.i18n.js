/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js?v=20261204c';

/**
 * Page strings for the borehole log site. Turkish lives in the HTML;
 * runtime-only keys keep a Turkish entry so lookups never fall back to the key.
 */
export const STRINGS = {
  tr: {
    'meta.title': 'NMG Sondaj — DTH tabanca, buton bit ve sondaj ekipmanları',
    'meta.desc': "NMG Sondaj 1995'ten beri Ankara'da DTH tabanca, buton bit, kaya delgi ve su sondaj ekipmanı üretir.",
    'brand.header': 'NMG Sondaj · Ankara',
    'skip': 'İçeriğe geç',
    'nav.label': 'Bölümler',
    'nav.lang': 'Dil',
    'nav.groups': 'Ürün grupları',
    'nav.guide': 'Birim ve kodlar',
    'nav.gallery': 'Görseller',
    'nav.tech': 'Teknik',
    'nav.plant': 'Tesis',
    'nav.handbook': 'El kitabı',
    'nav.photos': 'Fotoğraflar',
    'nav.products': 'Ürünler',
    'nav.quote': 'Teklif',
    'nav.contact': 'İletişim',
    'cta.quote': 'Teklif iste',
    'hero.title': '<span>Her formasyona</span><span>doğru takım.</span>',
    'hero.desc': "NMG Sondaj 1995'ten beri Ankara İvedik'te DTH tabanca, buton bit, kaya delgi tiji ve su sondaj ekipmanı üretir. Kuyunuzun başlığını doldurun; logu birlikte çizelim.",
    'hero.catalog': 'Ürün kataloğunu aç',
    'hero.catalogAlt': 'DTH çekiçler, bitler, tijler ve daha fazlası',
    'form.label': 'Kuyu simülatörü',
    'form.formation': 'Formasyon',
    'form.diameter': 'Kuyu çapı',
    'form.pressure': 'Basınç',
    'form.depth': 'Derinlik',
    'log.label': 'Simüle edilen kuyu logu',
    'log.depth': 'Derinlik ',
    'log.depthUnit': '(m)',
    'log.lith': 'Litoloji',
    'log.lithShort': 'Lit.',
    'log.time': 'Süre ',
    'log.timeUnit': '(sa)',
    'log.notes': 'Tahmini sonuç',
    'note.formation': 'Formasyon',
    'note.hammer': 'Tabanca',
    'note.bit': 'Bit',
    'note.rop': 'Delme hızı',
    'note.cfm': 'Hava ihtiyacı',
    'note.td': 'Kuyu sonu (TD)',
    'log.cta': 'Bu kuyu için teklif iste',
    'hb.title': 'Ürün kataloğu',
    'hb.lede': 'Ürün gruplarımız; her ürünün ölçüleri ve teknik özellikleri kendi sayfasında.',
    'hb.all': 'Tüm ürünleri gör',
    'hb.weldTitle': 'Sürtünme kaynağı hattı',
    'hb.weldText': 'Türkiye’de sürtünme kaynağı ile API standartlarında tij üreten sayılı yerli imalatçılardan biriyiz. Eski tijlerinizin tooljointleri kesilerek yenilenir.',
    'hb.stockTitle': 'Stok deposu',
    'hb.dlTitle': 'Katalog PDF',
    'hb.dlMeta': 'Türkçe ve İngilizce · PDF, 10 MB',
    'hb.dlBtn': 'PDF’i indir',
    'groups.title': 'Üç ekipman grubu',
    'groups.lede': 'Tünel aynasından su kuyusunun dibine: her grup, sahada karşılaştığınız bir işin takımıdır.',
    'g1.title': 'Kuyu dibi tabanca ve bit',
    'g1.desc': '3″ ile 12″ arası DTH tabancalar; granit ve kuvarsitte aşınmaya dayanıklı karbür buton bitler.',
    'g1.f1': 'DHD, Mission, QL ve SD şaft uyumu',
    'g1.f2': 'Konkav, konveks ve düz ayna bitler',
    'g1.f3': 'Vakumlu ısıl işlem görmüş gövde',
    'g2.title': 'Kaya delgi ve tünel',
    'g2.desc': 'NATM tünel, baraj enjeksiyonu, zemin ankrajı ve açık ocak için top-hammer takımları.',
    'g2.f1': 'R32, T38, T45, T51 diş profilli tijler',
    'g2.f2': 'Shank adaptör ve manşonlar',
    'g2.f3': 'Retrac buton bitler',
    'g3.title': 'Su sondaj',
    'g3.desc': 'Derin su kuyusu, tarımsal sulama ve jeotermal keşif için rotary tijler ve ağır baskı takımları.',
    'g3.f1': 'API Spec 7-1 sürtünme kaynaklı tijler',
    'g3.f2': 'Drill collar ve stabilizer',
    'g3.f3': 'Tricone ve PDC matkaplar',
    'tech.title': 'Teknik referans',
    'tech.lede': 'El kitabındaki tüm teknik bilgiler.',
    'plant.title': "İvedik'teki tesis",
    'plant.lede': 'Talaşlı imalat, ısıl işlem ve test aynı çatı altında.',
    'p1.title': 'CNC işleme',
    'p1.desc': 'API diş bağlantıları ve şaft profilleri CNC torna ve frezelerde işlenir.',
    'p2.title': 'Isıl işlem',
    'p2.desc': 'Kontrollü atmosferli fırınlarda menevişleme ve indüksiyonla yüzey sertleştirme.',
    'p3.title': 'Test',
    'p3.desc': 'Her üretim lotu spektrometre, sertlik (HRC) ve ultrasonik çatlak testinden geçer.',
    'p4.title': 'Sevkiyat',
    'p4.desc': 'Ahşap ihracat sandığı ve nem bariyeriyle deniz ve karayolu sevkiyatı.',
    'media.title': 'Sahadan kayıtlar',
    'media.lede': 'Atölye üretimini, şantiye delgilerini ve montaj eğitimlerini kanallarımızdan izleyin.',
    'media.ig': 'Şantiyelerden delgi görüntüleri, teslimatlar ve Reels paylaşımları.',
    'media.igCta': 'Takip et',
    'media.yt': 'DTH tabanca montajı, rulman dizilim hataları ve derin kuyu delgi eğitimleri.',
    'media.ytCta': 'Abone ol',
    'media.fb': 'İvedik fabrikasından şantiyelere sevkiyatlar, fuar duyuruları ve kurumsal haberler.',
    'media.fbCta': 'Sayfayı aç',
    'contact.title': 'Kuyunuzu konuşalım',
    'contact.lede': 'Formasyon, çap ve derinliği yazın; mühendislik ekibimiz teknik çizim ve proforma teklifle dönsün.',
    'contact.form': 'Teklif formunu aç',
    'contact.hotline': '0312 354 58 24',
    'contact.address': 'Adres',
    'contact.addressValue': 'Yuvaköy Mah., İvedikköy, 3703. Sk. No:8, 06370 Yenimahalle / Ankara',
    'contact.phone': 'Santral',
    'contact.phoneValue': '+90 (312) 354 58 24',
    'contact.email': 'E-posta',
    'contact.emailValue': 'info@nmgsondaj.com.tr',
    'contact.hours': 'Saatler',
    'contact.hoursValue': 'Pazartesi–Cuma 08:00–18:30<br />Cumartesi 08:30–14:00',
    'rfq.lede': 'Formasyon, çap ve derinliği yazın; mühendislik ekibimiz teknik çizim ve proforma teklifle dönsün. Acil yedek parça için doğrudan arayın.',
    'rfq.formLabel': 'Teklif talep formu',
    'rfq.name': 'Ad soyad *',
    'rfq.company': 'Firma',
    'rfq.email': 'Kurumsal e-posta *',
    'rfq.phone': 'Telefon / WhatsApp *',
    'rfq.category': 'Ürün grubu *',
    'rfq.optDth': 'Kuyu dibi tabanca ve buton bit',
    'rfq.optRock': 'Kaya delgi ve tünel',
    'rfq.optWater': 'Su sondaj tijleri ve ağır baskı',
    'rfq.optCustom': 'Özel proje / fason imalat',
    'rfq.diameter': 'Kuyu çapı (mm)',
    'rfq.depth': 'Derinlik (m)',
    'rfq.notes': 'Proje notları, saha jeolojisi, adet',
    'rfq.notesPh': 'Formasyon, teslim süresi, makine modeli…',
    'rfq.captcha': 'Güvenlik doğrulaması *',
    'rfq.captchaNew': 'Yeni soru',
    'rfq.captchaPh': 'Cevap',
    'rfq.kvkk': 'KVKK aydınlatma metnini okudum; kişisel verilerimin teklif süreci için işlenmesini onaylıyorum. *',
    'rfq.kvkkMore': 'Aydınlatma metnini oku',
    'kvkk.p1': '6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti. veri sorumlusudur.',
    'kvkk.p2': 'Bu sitede paylaştığınız ad, soyad, firma, e-posta ve telefon bilgileri yalnız teknik teklif hazırlama, sipariş takibi ve kurumsal iletişim için işlenir.',
    'kvkk.p3': 'Verileriniz üçüncü taraflarla paylaşılmaz ve endüstri standardı güvenlik önlemleriyle korunur. KVKK m. 11 kapsamındaki haklarınız için <a href="mailto:info@nmgsondaj.com.tr">info@nmgsondaj.com.tr</a> adresine yazabilirsiniz.',
    'rfq.submit': 'Teklif talebini gönder',
    'rfq.required': '* zorunlu alan',
    'ok.title': 'Teklif talebiniz alındı',
    'ok.text': 'Talebiniz mühendislik ekibimize iletildi. Referans numaranız:',
    'ok.follow': 'Satış mühendisimiz teknik bilgileri inceleyip verdiğiniz iletişim bilgilerinden proforma teklif ve stok durumuyla dönecek.',
    'ok.again': 'Yeni talep',
    'foot.copy': '© 1995–2026 NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti.',
    'foot.docs': 'Teknik dökümanlar (PDF)',
    'foot.brand': 'Kurumsal kimlik',
    'catpage.title': 'Ürün kataloğu',
    'catpage.lede': 'Ürün gruplarımız ve her ürünün ölçüleri, bağlantıları ve teknik özellikleri. Bir ürüne tıklayın, ayrıntıları ayrı sayfada açılır.',
    'catpage.quote': 'Bu ürün için teklif iste',
    'catpage.disclaimer': 'Ölçü ve değerler katalog verisidir; güncel stok, ölçü ve fiyat için bizi arayın.',
    'rfq.prefillItem': 'İlgilendiğim ürün: {name}. Teknik detay ve fiyat teklifi istiyorum.',
    'rfq.prefillSim': 'Simülatör: {formation} formasyon, {diameter} mm çap, {pressure} bar, {depth} m derinlik. Önerilen: {hammer}. Bu kuyu için teknik teklif istiyorum.',
    'rfq.captchaFailed': 'Güvenlik doğrulaması tutmadı. Yeni soruyla tekrar deneyin.',
    'lith.soil': 'Örtü',
    'lith.soft': 'Kalker, marn',
    'lith.medium': 'Kireçtaşı, kumtaşı',
    'lith.hard': 'Granit, andezit',
    'lith.vhard': 'Kuvarsit, bazalt',
    'unit.mh': 'm/sa',
    'unit.h': 'sa',
    'unit.m': 'm',
    'unit.mm': 'mm',
    'unit.bar': 'bar',
    'unit.kg': 'kg',
    'hammer.series': 'Serisi',
    'f.SOFT': 'Yumuşak',
    'f.MEDIUM': 'Orta sert',
    'f.HARD': 'Sert',
    'f.VERY_HARD': 'Çok sert',
    'r.SOFT': 'Kalker, marn',
    'r.MEDIUM': 'Kireçtaşı, kumtaşı',
    'r.HARD': 'Granit, andezit',
    'r.VERY_HARD': 'Kuvarsit, bazalt',
    'b.SOFT': 'Düz ayna, balistik buton',
    'b.MEDIUM': 'Konveks ayna, yarı balistik',
    'b.HARD': 'Konkav ayna, küresel buton',
    'b.VERY_HARD': 'Ağır konkav, güçlendirilmiş karbür',
    'nav.tricone3d': '3D Tricone',
    'tricone3d.title': '8 1/2″ Tricone Matkap Başlığı — 3D Mekanizma ve Koni Hareketi',
    'tricone3d.lede': 'Üç konili TCI sondaj başlığının döner kesme mekanizmasını canlı izleyin, patlatma sürgüsüyle konileri ayırın veya X-Ray modunda konilerin içindeki rulman millerini inceleyin.',
    'tricone3d.rotary': 'Dönüş Simülasyonu',
    'tricone3d.faceView': 'Üstten Bakış',
    'nav.dth3d': '3D DTH',
    'nav.videos': 'Videolar',
    'videos.title': 'Videolar',
    'videos.lede': 'Atölyemizdeki imalat süreçlerini ve sahadaki delgi performansını izleyin.',
    'videos.empty': 'Saha ve üretim videoları hazırlanıyor.',
    'videos.play': 'Videoyu oynat',
    'dth3d.title': '5″ DTH Tabanca — 3D Kesit ve Parça İnceleme',
    'dth3d.lede': '9 modüler parçadan oluşan DTH çekiç montajını döndürün, patlatma görünümüyle katmanlarına ayırın veya X-Ray modunda piston darbe döngüsünü inceleyin.',
    'dth3d.hint': 'Sol tık: Döndür · Sağ tık: Kaydır · Tekerlek: Yakınlaş',
    'dth3d.loading': '3D CAD MODEL YÜKLENİYOR…',
    'dth3d.explode': 'Patlatma',
    'dth3d.xray': 'X-Ray Kesit',
    'dth3d.impact': 'Darbe Simülasyonu',
    'dth3d.reset': 'Sıfırla',
    'dth3d.download': '.GLB İndir',
    'dth3d.parts': 'Montaj Parçaları',
    'dth3d.material': 'Malzeme',
    'dth3d.weight': 'Ağırlık'
  },
  en: {
    'brand.header': 'NMG Sondaj · Ankara',
    'hb.title': 'Product catalog',
    'hb.lede': 'Our product groups; the sizes, connections and technical specifications of every product are on its own page.',
    'hb.all': 'See all products',
    'hb.weldTitle': 'Friction welding line',
    'hb.weldText': 'We are one of the few Turkish manufacturers producing API standard drill pipe by friction welding. Worn tool joints on your old pipe are cut off and renewed.',
    'hb.stockTitle': 'Our stock',
    'hb.dlTitle': 'Catalog PDF',
    'hb.dlMeta': 'Turkish and English · PDF, 10 MB',
    'hb.dlBtn': 'Download PDF',
    'tech.title': 'Technical reference',
    'tech.lede': 'All technical reference information from our handbook.',
    'contact.hotline': '0312 354 58 24',
    'contact.phoneValue': '+90 (312) 354 58 24',
    'contact.emailValue': 'info@nmgsondaj.com.tr',
    'foot.copy': '© 1995–2026 NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti.',
    'catpage.title': 'Product catalog',
    'catpage.lede': 'Our product groups with the sizes, connections and technical specifications of every product. Click a product to open its own page.',
    'catpage.quote': 'Request a quote for this product',
    'catpage.disclaimer': 'Sizes and values are catalog data; call us for current stock, sizes and prices.',
    'nav.quote': 'Quote',
    'media.title': 'From the field',
    'media.lede': 'Workshop production, site drilling and assembly training on our channels.',
    'media.ig': 'Drilling footage from sites, deliveries and Reels.',
    'media.igCta': 'Follow',
    'media.yt': 'DTH hammer assembly, bearing alignment fixes and deep-well drilling training.',
    'media.ytCta': 'Subscribe',
    'media.fb': 'Shipments from the İvedik plant, trade fair news and company updates.',
    'media.fbCta': 'Open page',
    'rfq.lede': 'Write the formation, diameter and depth; our engineers reply with a technical drawing and a pro forma quote. For urgent spare parts, call us.',
    'rfq.formLabel': 'Quote request form',
    'rfq.name': 'Full name *',
    'rfq.company': 'Company',
    'rfq.email': 'Work email *',
    'rfq.phone': 'Phone / WhatsApp *',
    'rfq.category': 'Product group *',
    'rfq.optDth': 'DTH hammers and button bits',
    'rfq.optRock': 'Rock drilling and tunnelling',
    'rfq.optWater': 'Water well rods and drill collars',
    'rfq.optCustom': 'Custom project / contract manufacturing',
    'rfq.diameter': 'Hole diameter (mm)',
    'rfq.depth': 'Depth (m)',
    'rfq.notes': 'Project notes, site geology, quantities',
    'rfq.notesPh': 'Formation, delivery time, rig model…',
    'rfq.captcha': 'Security check *',
    'rfq.captchaNew': 'New question',
    'rfq.captchaPh': 'Answer',
    'rfq.kvkk': 'I have read the KVKK privacy notice and consent to my personal data being processed for this quote. *',
    'rfq.kvkkMore': 'Read the privacy notice',
    'kvkk.p1': 'Under Turkish Personal Data Protection Law No. 6698 (“KVKK”), NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti. acts as the data controller.',
    'kvkk.p2': 'Personal data you share on this website, such as your name, company, email address and phone number, is processed only to prepare technical quotes, track orders and handle business communication.',
    'kvkk.p3': 'Your data is never shared with third parties and is protected with industry-standard security measures. To exercise your rights under Article 11 of the KVKK, write to <a href="mailto:info@nmgsondaj.com.tr">info@nmgsondaj.com.tr</a>.',
    'rfq.submit': 'Send quote request',
    'rfq.required': '* required',
    'ok.title': 'Your quote request is in',
    'ok.text': 'It has been forwarded to our engineering team. Keep this reference:',
    'ok.follow': 'Our sales engineer will review the specifications and reply with a pro forma quote and stock status using the contact details you gave.',
    'ok.again': 'New request',
    'rfq.prefillItem': 'Product of interest: {name}. I would like technical details and a price quote.',
    'rfq.prefillSim': 'Simulator: {formation} formation, {diameter} mm hole, {pressure} bar, {depth} m depth. Suggested: {hammer}. Please quote for this well.',
    'rfq.captchaFailed': 'The security check did not match. Try again with the new question.',
    'log.lithShort': 'Lith.',
    'lith.soil': 'Overburden',
    'lith.soft': 'Chalk, marl',
    'lith.medium': 'Limestone, sandstone',
    'lith.hard': 'Granite, andesite',
    'lith.vhard': 'Quartzite, basalt',
    'meta.title': 'NMG Sondaj — DTH hammers, button bits and drilling tools',
    'meta.desc': 'NMG Sondaj manufactures DTH hammers, button bits, rock drilling and water well tools in Ankara since 1995.',
    'skip': 'Skip to content',
    'nav.label': 'Sections',
    'nav.lang': 'Language',
    'nav.groups': 'Product groups',
    'nav.plant': 'Plant',
    'nav.handbook': 'Handbook',
    'nav.photos': 'Photos',
    'nav.products': 'Products',
    'hero.catalog': 'Open the product catalog',
    'nav.guide': 'Units and codes',
    'nav.gallery': 'Images',
    'hero.catalogAlt': 'DTH hammers, bits, drill pipes and more',
    'nav.tech': 'Technical',
    'foot.docs': 'Technical documents (PDF)',
    'foot.brand': 'Brand identity',
    'nav.contact': 'Contact',
    'cta.quote': 'Request a quote',
    'hero.title': '<span>The right tool</span><span>for every formation.</span>',
    'hero.desc': 'Since 1995 NMG Sondaj has manufactured DTH hammers, button bits, rock drill rods and water well equipment in Ankara İvedik. Fill in your well header and we draw the log together.',
    'form.label': 'Well simulator',
    'form.formation': 'Formation',
    'form.diameter': 'Hole diameter',
    'form.pressure': 'Pressure',
    'form.depth': 'Depth',
    'log.label': 'Simulated borehole log',
    'log.depth': 'Depth ',
    'log.depthUnit': '(m)',
    'log.lith': 'Lithology',
    'log.time': 'Time ',
    'log.timeUnit': '(h)',
    'log.notes': 'Estimated result',
    'note.formation': 'Formation',
    'note.hammer': 'Hammer',
    'note.bit': 'Bit',
    'note.rop': 'Penetration rate',
    'note.cfm': 'Air demand',
    'note.td': 'Total depth (TD)',
    'log.cta': 'Request a quote for this well',
    'groups.title': 'Three equipment groups',
    'groups.lede': 'From the tunnel face to the bottom of a water well: each group is the tooling for a job you meet on site.',
    'g1.title': 'DTH hammers and bits',
    'g1.desc': '3″ to 12″ DTH hammers; carbide button bits that resist wear in granite and quartzite.',
    'g1.f1': 'DHD, Mission, QL and SD shank fit',
    'g1.f2': 'Concave, convex and flat face bits',
    'g1.f3': 'Vacuum heat-treated body',
    'g2.title': 'Rock drilling and tunnelling',
    'g2.desc': 'Top-hammer tooling for NATM tunnels, dam grouting, ground anchors and open-pit work.',
    'g2.f1': 'R32, T38, T45, T51 threaded rods',
    'g2.f2': 'Shank adapters and couplings',
    'g2.f3': 'Retrac button bits',
    'g3.title': 'Water well drilling',
    'g3.desc': 'Rotary rods and heavy weight tooling for deep water wells, irrigation and geothermal exploration.',
    'g3.f1': 'API Spec 7-1 friction-welded rods',
    'g3.f2': 'Drill collars and stabilisers',
    'g3.f3': 'Tricone and PDC bits',
    'plant.title': 'Our plant in İvedik',
    'plant.lede': 'Machining, heat treatment and testing under one roof.',
    'p1.title': 'CNC machining',
    'p1.desc': 'API thread connections and shank profiles are machined on CNC lathes and mills.',
    'p2.title': 'Heat treatment',
    'p2.desc': 'Tempering in controlled-atmosphere furnaces and induction surface hardening.',
    'p3.title': 'Testing',
    'p3.desc': 'Every production lot goes through spectrometer, hardness (HRC) and ultrasonic crack testing.',
    'p4.title': 'Shipping',
    'p4.desc': 'Sea and road freight in wooden export crates with a moisture barrier.',
    'contact.title': 'Let us talk about your well',
    'contact.lede': 'Send the formation, diameter and depth; our engineers reply with a technical drawing and a pro forma quote.',
    'contact.form': 'Open the quote form',
    'contact.address': 'Address',
    'contact.addressValue': 'Yuvaköy Mah., İvedikköy, 3703. Sk. No:8, 06370 Yenimahalle / Ankara, Türkiye',
    'contact.phone': 'Switchboard',
    'contact.email': 'Email',
    'contact.hours': 'Hours',
    'contact.hoursValue': 'Monday–Friday 08:00–18:30<br />Saturday 08:30–14:00',
    'unit.mh': 'm/h',
    'unit.h': 'h',
    'unit.m': 'm',
    'unit.mm': 'mm',
    'unit.bar': 'bar',
    'unit.kg': 'kg',
    'hammer.series': 'Series',
    'f.SOFT': 'Soft',
    'f.MEDIUM': 'Medium-hard',
    'f.HARD': 'Hard',
    'f.VERY_HARD': 'Very hard',
    'r.SOFT': 'Chalk, marl',
    'r.MEDIUM': 'Limestone, sandstone',
    'r.HARD': 'Granite, andesite',
    'r.VERY_HARD': 'Quartzite, basalt',
    'b.SOFT': 'Flat face, ballistic buttons',
    'b.MEDIUM': 'Convex face, semi-ballistic',
    'b.HARD': 'Concave face, spherical buttons',
    'b.VERY_HARD': 'Heavy concave, reinforced carbide',
    'nav.tricone3d': '3D Tricone',
    'tricone3d.title': '8 1/2″ Tricone Drill Bit — 3D Mechanism & Cone Motion',
    'tricone3d.lede': 'Watch the live rotary cutting motion of the three-cone TCI drill bit, separate cones with the explode slider, or switch on X-Ray to inspect the bearing journals inside.',
    'tricone3d.rotary': 'Rotary Sim',
    'tricone3d.faceView': 'Face View',
    'nav.dth3d': '3D DTH',
    'nav.videos': 'Videos',
    'videos.title': 'Videos',
    'videos.lede': 'Watch manufacturing inside our plant and drilling operations in the field.',
    'videos.empty': 'Field and workshop videos are being prepared.',
    'videos.play': 'Play video',
    'dth3d.title': '5″ DTH Hammer — 3D Cutaway & Part Inspector',
    'dth3d.lede': 'Orbit the 9-part modular DTH hammer assembly, separate components with exploded view, or inspect the piston stroke in X-Ray mode.',
    'dth3d.hint': 'Left click: Orbit · Right click: Pan · Wheel: Zoom',
    'dth3d.loading': 'LOADING 3D CAD MODEL…',
    'dth3d.explode': 'Explode',
    'dth3d.xray': 'X-Ray Cutaway',
    'dth3d.impact': 'Impact Sim',
    'dth3d.reset': 'Reset',
    'dth3d.download': 'Download .GLB',
    'dth3d.parts': 'Assembly Parts',
    'dth3d.material': 'Material',
    'dth3d.weight': 'Weight'
  }
};

let runtimeOverrides = {};

/**
 * Sets runtime text overrides fetched from the CMS API.
 * @param {Record<string, { tr?: string, en?: string }>} overrides
 */
export function setRuntimeTextOverrides(overrides) {
  runtimeOverrides = overrides && typeof overrides === 'object' ? overrides : {};
}

/**
 * Returns the effective localized string for a key, preferring runtime CMS overrides.
 * @param {string} key
 * @param {string} [lang]
 * @returns {string}
 */
export function getEffectiveString(key, lang = getLanguage()) {
  const ov = runtimeOverrides[key];
  if (ov && typeof ov === 'object') {
    const val = ov[lang] || ov.tr;
    if (val) return val;
  }
  return STRINGS[lang]?.[key] ?? STRINGS.tr[key] ?? key;
}

/**
 * Looks up a page string in the active language, falling back to Turkish, then to the key.
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 */
export function L(key, vars = {}) {
  const lang = getLanguage();
  const template = getEffectiveString(key, lang);
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
}

/**
 * Client-side DOMParser whitelist sanitizer for inline HTML overrides ([data-t-html]).
 * Allows only b, i, em, strong, br, span (no attrs) and a[href] with safe protocols.
 * @param {string} raw
 * @returns {string}
 */
export function sanitizeSafeHtml(raw) {
  const input = String(raw ?? '');
  if (!input || !input.includes('<') || typeof DOMParser === 'undefined') {
    return input;
  }
  const doc = new DOMParser().parseFromString(`<body>${input}</body>`, 'text/html');
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) continue;
      if (child.nodeType !== 1) {
        child.remove();
        continue;
      }
      const tag = child.tagName.toLowerCase();
      if (tag === 'br') {
        for (const attr of [...child.attributes]) child.removeAttribute(attr.name);
        continue;
      }
      if (tag === 'b' || tag === 'i' || tag === 'em' || tag === 'strong' || tag === 'span') {
        for (const attr of [...child.attributes]) child.removeAttribute(attr.name);
        walk(child);
        continue;
      }
      if (tag === 'a') {
        const href = String(child.getAttribute('href') || '').replace(/[\t\r\n]/g, '').trim();
        for (const attr of [...child.attributes]) child.removeAttribute(attr.name);
        const safeHref = href && !/^[\/\\]{2}/.test(href) && (
          href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:') || (href.startsWith('/') && !href.startsWith('//'))
        );
        if (safeHref) {
          child.setAttribute('href', href);
          if (href.startsWith('https://')) {
            child.setAttribute('target', '_blank');
            child.setAttribute('rel', 'noopener noreferrer');
          }
        }
        walk(child);
        continue;
      }
      // Unwrap unknown elements to text
      const txt = doc.createTextNode(child.textContent || '');
      child.replaceWith(txt);
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}

/**
 * Applies page strings to elements tagged with data-t, data-t-html or data-t-attr.
 */
export function applyPageTranslations() {
  const lang = getLanguage();
  document.documentElement.setAttribute('lang', lang);
  const hasOverrides = Object.keys(runtimeOverrides).length > 0;
  if (lang !== 'tr' || hasOverrides) {
    const table = STRINGS[lang] || STRINGS.tr;
    const resolveKey = (k) => {
      const ov = runtimeOverrides[k];
      if (ov && typeof ov === 'object') {
        const v = ov[lang] || ov.tr;
        if (v) return v;
      }
      return lang !== 'tr' ? table[k] : undefined;
    };

    document.querySelectorAll('[data-t]').forEach((el) => {
      const val = resolveKey(el.dataset.t);
      if (val !== undefined) el.textContent = val;
    });
    document.querySelectorAll('[data-t-html]').forEach((el) => {
      const val = resolveKey(el.dataset.tHtml);
      if (val !== undefined) el.innerHTML = sanitizeSafeHtml(val);
    });
    document.querySelectorAll('[data-t-attr]').forEach((el) => {
      el.dataset.tAttr.split(',').forEach((pair) => {
        const [attr, key] = pair.split('=').map((part) => part.trim());
        const val = key ? resolveKey(key) : undefined;
        if (attr && val !== undefined) el.setAttribute(attr, val);
      });
    });
    const metaTitle = resolveKey('meta.title');
    if (metaTitle) document.title = metaTitle;
  }
  document.documentElement.classList.remove('i18n-pending');
}
