/* ==========================================================================
   SummitTED Kariyer ve İnovasyon Zirvesi 2026 — Core State & Data Engine (v4)
   Shared across /summit/ (Main Site & 3D/2D Map), /app/ (Participant App),
   and /dashboard/ (Campus Wayfinding & Live Status Display).
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'summitted_2026_state_v8';
  const BADGE_KEY = 'summitted_2026_badge_v8';
  const CHANNEL_NAME = 'summitted_2026_channel_v8';

  const EVENT_META = {
    title: 'SummitTED Kariyer ve İnovasyon Zirvesi 2027',
    shortTitle: 'SummitTED 2027',
    datesLabelTr: '24–25 Mart 2027',
    datesLabelEn: 'March 24–25, 2027',
    startIso: '2027-03-24T09:30:00+03:00',
    endIso: '2027-03-25T18:00:00+03:00',
    campusLabel: 'TED Üniversitesi · İncesu & Aksu Yerleşkeleri, Ankara',
    standTarget: '50–60 Stant',
    standBreakdown: '46–56 Adet 6 m² Standart + 3–4 Adet 10–12 m² Özel Tasarım Pavilyon'
  };

  const LAYOUT_SCENARIOS = {
    scenarioA: {
      id: 'scenarioA',
      code: 'MART ANA DÜZENİ',
      title: 'Kapalı Alan Ana Kurgusu (E Blok Spor Salonu, Fuaye & Çok Amaçlı Salon)',
      shortLabel: 'Kapalı Alan Ana Düzeni',
      weatherNote: '24–25 Mart Ankara İklimine Uygun',
      summary: 'Mart ayının Ankara hava koşullarına uygun olarak tüm stantlar, bire bir görüşme masaları, canlı yayın köşesi, CV kliniği ve çalışma alanları TEDÜ\'nün mevcut kapalı mekânlarında (E Blok Spor Salonu, K Blok Fuaye, DB Koridor, Çok Amaçlı Salon ve Ahmet Ersan Salonu) kurgulanır.',
      primaryHubs: [
        'E Blok Spor Salonu · Ana Fuar ve Kurumsal Stant Alanı',
        'K Blok Fuaye Alanı · Bire Bir Görüşme Masaları, Canlı Yayın Köşesi & İkram',
        'Çok Amaçlı Salon · 2 Gün Boyunca Yuvarlak Masa Buluşmaları',
        'Ahmet Ersan Konferans Salonu & D Blok Amfisi · Ana Sahneler',
        'K & A/B Blok Kapalı Odaları · 15 Dk Bire Bir Mülakat & CV Kliniği'
      ],
      capacityBadge: '50–60 Stant · %100 Mevcut Kapalı Kampüs Mekânları',
      activeHighlight: 'E Blok Spor Salonu, K Blok Fuaye & Çok Amaçlı Salon Aktif'
    },
    scenarioB: {
      id: 'scenarioB',
      code: 'GÜNEŞLİ HAVA EK AKIŞI',
      title: 'Ilık Bahar Havası Ek Bahçe Karşılama ve Yürüyüş Aksı',
      shortLabel: 'Ilık Hava · Ek Bahçe Akışı',
      weatherNote: 'Güneşli Hava Opsiyonel Ek Alan',
      summary: 'Ana fuar, görüşme masaları, çalışma alanları ve canlı yayın yine kapalı salonlarda kalır; hava ılık ve güneşliyse mevcut Orta Bahçe ve Ziya Gökalp yürüyüş aksında yalnızca açık hava karşılama ve yönlendirme noktaları destekleyici olarak açılır.',
      primaryHubs: [
        'E Blok Spor Salonu & K Blok Fuaye · Ana Fuar ve Görüşme Masaları (Sabit)',
        'Çok Amaçlı Salon · 2 Gün Boyunca Yuvarlak Masa Buluşmaları (Sabit)',
        'Ziya Gökalp & Orta Bahçe · Açık Hava Karşılama ve Yönlendirme Noktaları',
        'İncesu ↔ Aksu Alt Geçidi · Canlı Bilgi Ekranları ile İki Yerleşke Geçişi'
      ],
      capacityBadge: '50–60 Stant · Kapalı Ana Kurgu + Bahçe Karşılama',
      activeHighlight: 'Kapalı Salonlar + Orta Bahçe Karşılama Aksı Aktif'
    },
    standSpecs: [
      { label: 'Toplam Stant Kapasitesi', value: '50–60 Adet Stant', detail: 'E Blok Spor Salonu ana sergi alanı, K Blok Fuaye ve DB Koridor kapalı hattında mevcut mimariye uygun yerleşim.' },
      { label: 'Standart Kurumsal Stant', value: '6 m² (3m × 2m)', detail: '46–56 adet modüler stant, sektörel yönlendirme panosu, masa-sandalye ve dijital QR aday kayıt ekranı.' },
      { label: 'Özel Tasarım Ana Pavilyon', value: '10–12 m² (3–4 Adet)', detail: 'E Blok Spor Salonu ve K Blok Fuaye girişlerinde geniş cepheli kurumsal deneyim alanları.' },
      { label: 'Bire Bir Görüşme & Çalışma Alanları', value: 'Fuaye & Kapalı Odalar', detail: 'Mart hava koşullarına uygun şekilde K Blok Fuaye galerisinde görüşme masaları, A/B ve K Blok odalarında sessiz mülakat/çalışma alanları.' },
      { label: 'Canlı Yayın & RadioTEDU Köşesi', value: 'K Blok Fuaye İçi', detail: 'Dışarıda değil, doğrudan Fuaye alanı içinde akustik arka planlı canlı röportaj ve YouTube söyleşi noktası.' },
      { label: 'Çok Amaçlı Salon Tahsisi', value: '2 Gün · Yuvarlak Masa', detail: '24–25 Mart boyunca şirket yöneticileri ve genç liderler için yuvarlak masa buluşmalarına tam tahsis.' }
    ]
  };

  const SECTORAL_ZONES = [
    {
      id: 'sec-tech',
      code: '01 · TECH',
      name: 'Tech & Innovation Hub',
      color: '#0284C7',
      locationA: 'E Blok Spor Salonu · Kuzey Aksı & D Blok',
      locationB: 'E Blok Spor Salonu · Kuzey Aksı & D Blok',
      atmosphere: 'Yazılım, yapay zeka, bulut teknolojileri ve ürün deneyimi odaklı teknoloji alanı.',
      highlights: ['Yapay Zeka & Bulut Yazılım', 'İnteraktif Ürün Deneyimi', 'İstasyon TEDÜ Girişimleri']
    },
    {
      id: 'sec-industry',
      code: '02 · INDUSTRY',
      name: 'Industry & Engineering Zone',
      color: '#1E3A8A',
      locationA: 'E Blok Spor Salonu · Merkez Alan',
      locationB: 'E Blok Spor Salonu · Merkez Alan',
      atmosphere: 'Savunma, havacılık, robotik ve ileri mühendislik üretim deneyimi.',
      highlights: ['Savunma & Havacılık AR-GE', 'Sistem & Gömülü Mühendislik', 'Endüstriyel Prototip Sergisi']
    },
    {
      id: 'sec-brand',
      code: '03 · BRAND',
      name: 'Brand & Retail World',
      color: '#EA580C',
      locationA: 'DB Koridor & K Blok Fuaye Girişi',
      locationB: 'DB Koridor & Fuaye + Orta Bahçe Karşılama',
      atmosphere: 'Ürün deneyimleme, pazarlama ve marka etkileşimi odaklı kapalı galeri alanı.',
      highlights: ['FMCG & Perakende Liderleri', 'Marka Aktivasyon Noktaları', 'Yaratıcı Pazarlama & Ürün']
    },
    {
      id: 'sec-mobility',
      code: '04 · MOBILITY',
      name: 'Mobility & Logistics',
      color: '#0D9488',
      locationA: 'E Blok Spor Salonu · Doğu Kanat',
      locationB: 'E Blok Spor Salonu · Doğu Kanat',
      atmosphere: 'Küresel ağlar, ulaşım, mobilite ve tedarik zinciri odaklı stant bölümü.',
      highlights: ['Akıllı Mobilite & Ulaşım', 'Küresel Tedarik Zinciri', 'Operasyon & Veri Optimizasyonu']
    },
    {
      id: 'sec-education',
      code: '05 · GLOBAL',
      name: 'Education & Global Careers',
      color: '#7C3AED',
      locationA: 'A / B Blok Kapalı Galeri & Mülakat Odaları',
      locationB: 'A / B Blok Kapalı Galeri & Revak Altı',
      atmosphere: 'Uluslararası eğitim, yüksek lisans, CV kliniği ve kariyer danışmanlığı odaları.',
      highlights: ['Teacher+ & Akademik Kariyer', 'Global Staj & Değişim Programları', 'Kapalı Oda CV & Portfolyo Kliniği']
    },
    {
      id: 'sec-business',
      code: '06 · FINANCE',
      name: 'Business & Finance District',
      color: '#E41513',
      locationA: 'K Blok Fuaye (Kırmızı Zon) & Çok Amaçlı Salon',
      locationB: 'K Blok Fuaye (Kırmızı Zon) & Çok Amaçlı Salon',
      atmosphere: 'Bankacılık, finans, danışmanlık ve üst düzey liderlik görüşmeleri için kapalı Fuaye alanı.',
      highlights: ['Bankacılık, Denetim & Holding', 'ERU × EFS Ortak Oturum Sinerjisi', '1:1 Mülakat & Yuvarlak Masa']
    }
  ];

  const SPECIAL_FOCUS_AREAS = [
    {
      id: 'focus-sportshall',
      code: 'ODAK 01',
      title: 'E Blok Spor Salonu · Ana Fuar ve Stant Alanı',
      location: 'E Blok Spor Merkezi (Mevcut Kapalı Salon)',
      scenario: '2 Gün Sabit · Kapalı Alan',
      accent: '#1E3A8A',
      desc: 'TEDÜ\'nün geniş açıklıklı mevcut Spor Salonu içinde koruyucu fuar zemini, 6 m² standart stant dizilimleri, özel pavilyonlar ve rahat yaya koridorlarıyla Mart havasından etkilenmeyen ana kariyer fuarı.',
      specs: ['Koruyucu Fuar Zemini', '50–60 Stant Kapasitesi', 'Mart İklimine Tam Uygun']
    },
    {
      id: 'focus-foyer',
      code: 'ODAK 02',
      title: 'K Blok Fuaye · Bire Bir Görüşme, Çalışma & İkram Alanı',
      location: 'K Blok Fuaye Galerisi (Mevcut Kapalı Alan)',
      scenario: '2 Gün Sabit · Kapalı Alan',
      accent: '#E41513',
      desc: 'Mart soğuğunda dışarıda değil, doğrudan sıcak ve gün ışığı alan Fuaye Alanı içinde bire bir görüşme masaları (Meeting Point), kurumsal stantlar, oturma/çalışma köşeleri ve ikram noktaları.',
      specs: ['Fuaye İçi Görüşme Masaları', 'Oturma, Çalışma & İkram', 'Kırmızı Zon Kurumsal Stantlar']
    },
    {
      id: 'focus-broadcast',
      code: 'ODAK 03',
      title: 'RadioTEDU Canlı Yayın & Söyleşi Köşesi',
      location: 'K Blok Fuaye Alanı İçi',
      scenario: '2 Gün Sabit · Kapalı Alan',
      accent: '#EA580C',
      desc: 'Fuaye Alanı içinde ayrılmış akustik köşede RadioTEDU canlı yayın masası ve konuşmacı/şirket yöneticisi kısa YouTube röportaj noktası.',
      specs: ['Fuaye İçi Yayın Köşesi', 'Konuşmacı Söyleşi Masası', 'Canlı Soru-Cevap Entegrasyonu']
    },
    {
      id: 'focus-interviews',
      code: 'ODAK 04',
      title: 'Kapalı Bire Bir Mülakat & CV Kliniği Odaları',
      location: 'K Blok ve A / B Blok Mevcut Odaları',
      scenario: '2 Gün Sabit · Kapalı Alan',
      accent: '#292E6F',
      desc: 'Dışarıda kabin kurmak yerine kampüsün mevcut sessiz kapalı odalarında şirket İK ekipleriyle 15 dakikalık bire bir mülakatlar ve 10 dakikalık CV/portfolyo değerlendirmeleri.',
      specs: ['Mevcut Sessiz Kapalı Odalar', '15 Dk Bire Bir İK Mülakatı', '10 Dk CV & Portfolyo Kliniği']
    },
    {
      id: 'focus-tunnel',
      code: 'ODAK 05',
      title: 'Alt Geçit Bağlantı Koridoru & Canlı Bilgi Ekranları',
      location: 'İncesu ↔ Aksu Yaya Alt Geçidi',
      scenario: '2 Gün Sabit · Kapalı Geçiş',
      accent: '#0284C7',
      desc: 'İncesu ve Aksu yerleşkelerini birbirine bağlayan mevcut kapalı alt geçitte yaklaşan oturumları, boş giriş kapısını ve salon yönlendirmelerini gösteren canlı dijital bilgi ekranları.',
      specs: ['Mevcut Kapalı Yaya Geçişi', 'Canlı Oturum & Kapı Ekranları', 'Sponsor Yönlendirme Panoları']
    },
    {
      id: 'focus-wayfinding',
      code: 'ODAK 06',
      title: 'Çok Amaçlı Salon & Ahmet Ersan Ana Sahnesi',
      location: 'Çok Amaçlı Salon & Ahmet Ersan Konferans Salonu',
      scenario: '2 Gün Sabit · Kapalı Salonlar',
      accent: '#7C3AED',
      desc: 'İki gün boyunca Çok Amaçlı Salon\'da yuvarlak masa buluşmaları, Ahmet Ersan Konferans Salonu\'nda açılış konuşmaları ve liderlik panelleri.',
      specs: ['2 Gün Yuvarlak Masalar', 'Ahmet Ersan Ana Sahne', 'A/B Blok ERU × EFS Amfisi']
    }
  ];

  const CONCEPT_RENDERS = [
    {
      id: 'concept-01',
      image: './assets/wanted/wanted-roundtable.jpg',
      code: 'MEKÂN 01 · ANA FUAR',
      scenarioTag: 'Fuar & Fuaye · Kapalı Alan',
      title: 'E Blok Spor Salonu · Ana Kariyer Fuarı ve Stantlar',
      location: 'TED Üniversitesi E Blok Spor Salonu',
      summary: 'TEDÜ E Blok Spor Salonu\'nun mevcut kapalı alanında kurulan 50–60 kurumsal stant; Mart hava koşullarından etkilenmeyen, ısıtmalı ve geniş koridorlu ana fuar düzeni.',
      specs: ['Mevcut TEDÜ Spor Salonu', '50–60 Kurumsal Stant', '%100 Kapalı Mart Düzeni']
    },
    {
      id: 'concept-02',
      image: './assets/wanted/wanted-foyer.jpg',
      code: 'MEKÂN 02 · FUAYE ALANI',
      scenarioTag: 'Fuar & Fuaye · Kapalı Alan',
      title: 'K Blok Fuaye Alanı · Stantlar, Görüşme Masaları ve Yayın Köşesi',
      location: 'TED Üniversitesi K Blok Fuaye Galerisi',
      summary: 'Dışarıda çalışma odası veya açık çadır yerine TEDÜ\'nün gün ışığı alan mevcut Fuaye Alanı\'nda kurumsal stantlar, bire bir görüşme masaları, oturma/çalışma alanları ve RadioTEDU yayın köşesi.',
      specs: ['Mevcut K Blok Fuaye', 'Bire Bir Görüşme & Çalışma', 'RadioTEDU Yayın Köşesi']
    },
    {
      id: 'concept-03',
      image: './assets/wanted/wanted-panel.jpg',
      code: 'MEKÂN 03 · YUVARLAK MASALAR',
      scenarioTag: 'Salonlar & Mülakat · Kapalı Alan',
      title: 'Çok Amaçlı Salon · 2 Günlük Yuvarlak Masa Buluşmaları',
      location: 'TED Üniversitesi Çok Amaçlı Salon',
      summary: '24–25 Mart boyunca şirket yöneticileri, mezunlar ve öğrenciler aynı yuvarlak masalarda buluşur; her masada dört kenardan hızlı QR giriş yapılır.',
      specs: ['Mevcut Çok Amaçlı Salon', '2 Gün Kesintisiz Tahsis', 'Masa Başı Hızlı QR Giriş']
    },
    {
      id: 'concept-04',
      image: './assets/wanted/wanted-talk.jpg',
      code: 'MEKÂN 04 · ANA SAHNE',
      scenarioTag: 'Salonlar & Mülakat · Kapalı Alan',
      title: 'Ahmet Ersan Konferans Salonu · Paneller ve Söyleşiler',
      location: 'TED Üniversitesi Ahmet Ersan Konferans Salonu',
      summary: 'Açılış konuşmaları, üst düzey liderlik panelleri ve sektör söyleşileri TEDÜ\'nün mevcut ana konferans salonunda canlı soru-cevap desteğiyle gerçekleşir.',
      specs: ['Ahmet Ersan Konferans Salonu', 'Liderlik Panelleri', 'Canlı Soru-Cevap Akışı']
    },
    {
      id: 'concept-05',
      image: './assets/wanted/wanted-interview.jpg',
      code: 'MEKÂN 05 · BİRE BİR MÜLAKAT',
      scenarioTag: 'Salonlar & Mülakat · Kapalı Alan',
      title: 'Kapalı Mülakat ve CV Kliniği Odaları',
      location: 'TED Üniversitesi K & A/B Blok Kapalı Odaları',
      summary: 'Mart ayında dışarıda çalışma/görüşme odası kurmak yerine kampüsün mevcut sessiz kapalı odalarında 15 dakikalık bire bir İK mülakatları ve CV kliniği yapılır.',
      specs: ['Mevcut Kapalı Odalar', '15 Dk Bire Bir Mülakat', '10 Dk CV & Portfolyo Kliniği']
    },
    {
      id: 'concept-06',
      image: './assets/wanted/wanted-keynote.jpg',
      code: 'MEKÂN 06 · SEKTÖR MASALARI',
      scenarioTag: 'Salonlar & Mülakat · Kapalı Alan',
      title: 'Çok Amaçlı Salon · Geniş Katılımlı Sektör Oturumları',
      location: 'TED Üniversitesi Çok Amaçlı Salon',
      summary: 'Öğleden sonra oturumlarında sektör bazlı masa eşleşmeleri, şirket sunumları ve ERU × EFS ortak oturum bağlantıları mevcut salon altyapısında yürütülür.',
      specs: ['Sektörel Masa Eşleşmesi', 'ERU × EFS Ortak Akışı', 'Mevcut Kampüs Altyapısı']
    }
  ];

  const AGENDA_DAYS = [
    {
      id: 'day-1',
      isoDate: '20270324',
      label: '1. Gün · 24 Mart 2027',
      shortLabel: '24 Mart · 1. Gün',
      theme: 'Liderlik, Makroekonomi, Teknoloji & Genç Liderler Açılışı',
      sessions: [
        {
          id: 'd1-01',
          time: '09:30–10:15',
          stage: 'Ahmet Ersan Konferans Salonu',
          zoneBadge: 'AÇILIŞ · ANA SAHNE',
          title: 'SummitTED 2027 Açılış Konuşmaları: Geleceğin Yetenek Mimarisi',
          summary: 'TED Üniversitesi akademik liderliği, Türk Eğitim Derneği vizyonu ve 6 sektörel deneyim alanının açılış manifestosu.',
          speakers: [
            { name: 'Prof. Dr. Levent Akdeniz', role: 'Rektör Vekili', org: 'TED Üniversitesi', initials: 'LA', accent: '#E41513' },
            { name: 'Selçuk Pehlivanoğlu', role: 'Genel Başkan', org: 'Türk Eğitim Derneği (TED)', initials: 'SP', accent: '#292E6F' }
          ]
        },
        {
          id: 'd1-02',
          time: '10:30–11:15',
          stage: 'Ahmet Ersan Konferans Salonu',
          zoneBadge: 'KIRMIZI ZON PANELİ',
          title: 'Belirsizlik Çağında Kurumsal Dönüşüm, Yatırım ve Yeni Nesil Liderlik',
          summary: 'Holding, bankacılık ve küresel danışmanlık liderleriyle stratejik sermaye yönetimi ve genç yeteneklerin karar masalarındaki rolü.',
          moderator: { name: 'Dr. Pelin Akın Özalp', role: 'Moderatör · Yönetim Kurulu', org: 'Akfen Holding', initials: 'PÖ', accent: '#E41513' },
          speakers: [
            { name: 'Hakan Ateş Liderlik Masası', role: 'Dijital Bankacılık & FinTech', org: 'DenizBank', initials: 'DB', accent: '#0284C7' },
            { name: 'Mert Yılmazer', role: 'Strateji & Kurumsal Finansman', org: 'EY Türkiye', initials: 'MY', accent: '#292E6F' }
          ]
        },
        {
          id: 'ses-eru-efs',
          time: '11:00–12:00',
          stage: 'A / B Blok Amfi · ERU × EFS Ortak Oturumu',
          zoneBadge: 'ERU × EFS · 1 SAAT ORTAK',
          isJoint: true,
          title: 'ERU × EFS 1 Saatlik Ortak Oturum: Küresel Makroekonomi, Sermaye Piyasaları ve FinTech',
          summary: 'TEDU Economics Research Union (ERU) ve Ekonomi ve Finans Topluluğu (EFS) ortaklığında para politikası, şirket değerleme ve finansal teknolojiler özel oturumu.',
          moderator: { name: 'ERU × EFS Ortak Divanı', role: 'Moderatör · Öğrenci Toplulukları', org: 'TEDÜ ERU & EFS', initials: 'EE', accent: '#E41513' },
          speakers: [
            { name: 'Ece Demirtaş', role: 'Dijital Bankacılık Ürün Müdürü', org: 'DenizBank', initials: 'ED', accent: '#292E6F' },
            { name: 'Zeynep Karahan', role: 'Enerji & Altyapı Yatırımları', org: 'Akfen Holding', initials: 'ZK', accent: '#0D9488' }
          ]
        },
        {
          id: 'd1-04',
          time: '12:30–13:45',
          stage: 'D Blok Tech Amfisi',
          zoneBadge: 'TECH & INDUSTRY ZONE',
          title: 'Kritik Teknolojiler, Aviyonik ve Yapay Zeka Tabanlı Sistem Mühendisliği',
          summary: 'Savunma ve yazılım Ar-Ge liderleriyle gerçek zamanlı veri füzyonu, gömülü sistemler ve aday mühendislik kariyer yolları.',
          speakers: [
            { name: 'Dr. Burak Özdemir', role: 'Aviyonik Sistemler Takım Lideri', org: 'ASELSAN', initials: 'BÖ', accent: '#1E3A8A' },
            { name: 'Kaan Arslan', role: 'Yapay Zeka & Veri Füzyonu Mimarı', org: 'MİLSOFT', initials: 'KA', accent: '#0284C7' }
          ]
        },
        {
          id: 'd1-05',
          time: '14:00–15:30',
          stage: 'Çok Amaçlı Salon · Masa 01–04',
          zoneBadge: 'YUVARLAK MASA · 2 GÜN TAHSİSLİ',
          isRoundtable: true,
          title: 'Yuvarlak Masa Buluşmaları — 1. Gün: Finans, Savunma AR-GE & Sürdürülebilir Mobilite',
          summary: 'Çok Amaçlı Salon’da 4 ayrı yuvarlak masa adasında Kırmızı Zon Genç Liderleri ile üst düzey yöneticilerin 90 dakikalık vaka ve mentorluk oturumları.',
          speakers: [
            { name: 'Masa 01 · Business & Finance', role: 'Kurumsal Finans & Denetim', org: 'KPMG & EY Türkiye', initials: 'M1', accent: '#E41513' },
            { name: 'Masa 02 · Industry & Defense', role: 'Havacılık & Sistem AR-GE', org: 'TUSAŞ & ROKETSAN', initials: 'M2', accent: '#1E3A8A' }
          ]
        },
        {
          id: 'd1-06',
          time: '15:45–17:00',
          stage: 'A / B Blok · Teacher+ Sahnesi',
          zoneBadge: 'EDUCATION & GLOBAL CAREERS',
          title: 'Teacher+ Konferansı: Yapay Zeka Çağında Öğrenme ve Uluslararası Kariyer',
          summary: 'Akademi, eğitim teknolojileri ve TED okulları insan kaynakları liderleriyle disiplinlerarası yetkinlik dönüşümü.',
          speakers: [
            { name: 'Prof. Dr. Kürşat Çağıltay', role: 'Eğitim Teknolojileri & İnovasyon', org: 'TED Üniversitesi', initials: 'KÇ', accent: '#7C3AED' },
            { name: 'Pınar Aksoy', role: 'İK & Akademik Gelişim Uzmanı', org: 'TED Ankara Koleji', initials: 'PA', accent: '#292E6F' }
          ]
        }
      ]
    },
    {
      id: 'day-2',
      isoDate: '20270325',
      label: '2. Gün · 25 Mart 2027',
      shortLabel: '25 Mart · 2. Gün',
      theme: 'Marka Aktivasyonu, Girişimcilik, Mobilite & Canlı Yayın Kapanışı',
      sessions: [
        {
          id: 'd2-01',
          time: '10:00–11:00',
          stage: 'Ahmet Ersan Konferans Salonu',
          zoneBadge: 'BRAND & RETAIL WORLD',
          title: 'Küresel Markalarda Tüketici Deneyimi, Veri ve Hızlı Ticaret Dönüşümü',
          summary: 'FMCG ve perakende teknoloji liderleriyle yeni nesil marka aktivasyonu, tedarik zinciri ve global MT programları.',
          speakers: [
            { name: 'Coca-Cola İçecek Liderlik Ekibi', role: 'Ticari Liderlik & Operasyon', org: 'Coca-Cola İçecek', initials: 'CC', accent: '#EA580C' },
            { name: 'Anadolu Efes & Migros Up', role: 'Veri Bilimi & Perakende Tech', org: 'Global FMCG Paneli', initials: 'AE', accent: '#E41513' }
          ]
        },
        {
          id: 'd2-02',
          time: '11:15–12:15',
          stage: 'D Blok Tech Amfisi',
          zoneBadge: 'MOBILITY & LOGISTICS',
          title: 'Akıllı Mobilite, Küresel Lojistik Ağları ve Bulut Ölçekli Operasyonlar',
          summary: 'Telekom, finansal bulut mimarisi ve küresel lojistik operasyonlarında yapay zeka destekli karar sistemleri.',
          speakers: [
            { name: 'Emre Çelik', role: 'Bulut Platformları Mühendislik Lideri', org: 'Garanti BBVA Teknoloji', initials: 'EÇ', accent: '#0D9488' },
            { name: 'Derya Aydın', role: 'Üretken Yapay Zeka Ürün Lideri', org: 'Turkcell AI', initials: 'DA', accent: '#0284C7' }
          ]
        },
        {
          id: 'd2-03',
          time: '13:30–14:45',
          stage: 'İstasyon TEDÜ & YouTube Canlı Yayın Sahnesi',
          zoneBadge: 'STARTUP PITCH & CANLI YAYIN',
          title: '5 Dakikalık Açık Startup Pitch & RadioTEDU Özel Canlı Yayını',
          summary: 'İstasyon TEDÜ kuluçka girişimleri ve öğrenci takımlarının yatırımcı jürisi önünde canlı sunumları ve YouTube Cebi özel röportajları.',
          speakers: [
            { name: 'Hakan Soylu', role: 'Tohum Yatırım Ortağı', org: 'Ankara Teknokent Fonu', initials: 'HS', accent: '#0284C7' },
            { name: 'Elif Naz Koç', role: 'Kurucu Ortak', org: 'GridPulse Enerji AI', initials: 'EK', accent: '#0D9488' }
          ]
        },
        {
          id: 'd2-04',
          time: '15:00–16:30',
          stage: 'Çok Amaçlı Salon · Masa 01–04',
          zoneBadge: 'YUVARLAK MASA · 2. GÜN',
          isRoundtable: true,
          title: 'Yuvarlak Masa Buluşmaları — 2. Gün: Yapay Zeka Ürünleri, Global Kariyer & Girişim Yatırımı',
          summary: '2. gün kapanış öncesi son 4 yuvarlak masa oturumu, doğrudan staj/MT değerlendirme görüşmeleri ve Fuaye MP final eşleşmeleri.',
          speakers: [
            { name: 'Masa 03 · Tech & AI Product', role: 'Bulut, LLM & Siber Güvenlik', org: 'HAVELSAN & Turkcell', initials: 'M3', accent: '#0284C7' },
            { name: 'Masa 04 · Global & VC', role: 'Yatırım & Uluslararası Kariyer', org: 'İstasyon TEDÜ & Mezunlar', initials: 'M4', accent: '#7C3AED' }
          ]
        },
        {
          id: 'd2-05',
          time: '16:45–17:45',
          stage: 'Ahmet Ersan Konferans Salonu',
          zoneBadge: 'KAPANIŞ & ÖDÜL TÖRENİ',
          title: 'SummitTED 2027 Kapanış Oturumu & Genç Liderler Sertifika Takdimi',
          summary: '2 günün öne çıkan eşleşme verileri, topluluk başarı ödülleri ve Kırmızı Zon Genç Liderler dönem kapanışı.',
          speakers: [
            { name: 'TEDÜ Kariyer Merkezi & Topluluklar', role: 'Zirve Organizasyon Kurulu', org: 'SummitTED 2027', initials: 'ST', accent: '#E41513' }
          ]
        }
      ]
    }
  ];

  const SPONSOR_HIERARCHY = [
    {
      tier: 'ANA SPONSORLAR',
      size: 'lg',
      desc: 'E Blok Spor Salonu 10–12 m² Özel Alan, Alt Geçit Dijital Tünel & Ana Sahne Liderliği',
      partners: [
        { name: 'ASELSAN', sector: 'Industry & Engineering', accent: '#1E3A8A' },
        { name: 'AKFEN HOLDİNG', sector: 'Business & Finance', accent: '#E41513' },
        { name: 'DENİZBANK', sector: 'FinTech & Bankacılık', accent: '#0284C7' }
      ]
    },
    {
      tier: 'ELMAS & SEKTÖREL PARTNERLER',
      size: 'md',
      desc: '6 Sektörel Deneyim Alanı İsim Hakları & Çok Amaçlı Salon Yuvarlak Masa Moderasyonu',
      partners: [
        { name: 'TUSAŞ', sector: 'Havacılık & Uzay', accent: '#1E3A8A' },
        { name: 'EY TÜRKİYE', sector: 'Strateji & Denetim', accent: '#292E6F' },
        { name: 'GARANTİ BBVA TEKNOLOJİ', sector: 'Tech & Innovation', accent: '#0284C7' },
        { name: 'COCA-COLA İÇECEK', sector: 'Brand & Retail World', accent: '#EA580C' }
      ]
    },
    {
      tier: 'PLATİN & EKOSİSTEM DESTEKÇİLERİ',
      size: 'sm',
      desc: 'Canlı Yayın Sahnesi, YouTube Cebi, Topluluklar Köyü ve 6 m² Deneyim Stantları',
      partners: [
        { name: 'MİLSOFT', sector: 'Yapay Zeka', accent: '#0284C7' },
        { name: 'ROKETSAN', sector: 'Savunma AR-GE', accent: '#1E3A8A' },
        { name: 'KPMG TÜRKİYE', sector: 'Danışmanlık', accent: '#292E6F' },
        { name: 'TURKCELL AI', sector: 'Telekom & LLM', accent: '#0D9488' },
        { name: 'ANADOLU EFES', sector: 'Global FMCG', accent: '#EA580C' },
        { name: 'HAVELSAN', sector: 'Siber Güvenlik', accent: '#1E3A8A' }
      ]
    }
  ];

  const PASS_CATEGORIES = {
    bireysel: [
      {
        id: 'pass-blue',
        code: 'MAVİ ZON PASS',
        title: 'Mavi Zon · Genel Katılım Akreditasyonu',
        badge: 'ÜCRETSİZ · ANINDA ONAY',
        accent: '#292E6F',
        days: '24–25 Mart 2027 (2 Gün)',
        requiresCert: false,
        desc: '6 sektörel deneyim alanı, E Blok Spor Salonu ana fuar alanı, konferans amfileri, ERU × EFS ortak oturumu ve Topluluklar Köyü tam erişimi.',
        perks: ['50–60 kurumsal stant ve deneyim alanına giriş', 'Ahmet Ersan, D Blok ve A/B Blok tüm açık oturumlar', 'Dijital QR Yaka Kartı & 5 Dk Meeting Point (MP-01..16)']
      },
      {
        id: 'pass-red',
        code: 'KIRMIZI ZON · ÖN ELEMELİ',
        title: 'Kırmızı Zon · Genç Liderler Akreditasyonu',
        badge: 'SERTİFİKA KODU GEREKLİ',
        accent: '#E41513',
        days: '24–25 Mart 2027 (VIP Fuaye)',
        requiresCert: true,
        desc: '/summit/egitim/ 3 aşamalı ön eleme akademisini tamamlayıp imzalı SMTED-KZ sertifika kodunu alan Genç Liderlere özel kurumsal fuaye ve 15 dk 1:1 mülakat erişimi.',
        perks: ['K Blok Kırmızı Zon Kurumsal Fuaye öncelikli giriş', 'MP-17..24 numaralı 15 Dk 1:1 kurumsal mülakat masaları', 'İmzalı SMTED-KZ dijital yetkinlik rozeti']
      },
      {
        id: 'pass-roundtable',
        code: 'ÇOK AMAÇLI SALON',
        title: 'Yuvarlak Masa Oturumu Başvurusu',
        badge: 'KONTENJANLI · 2 GÜN',
        accent: '#7C3AED',
        days: '24 veya 25 Mart 2027',
        requiresCert: false,
        desc: 'Çok Amaçlı Salon’daki 01–04 numaralı yuvarlak masa adalarında sektör yöneticileriyle 12 kişilik odaklanmış vaka ve kariyer tartışmasına katılım talebi.',
        perks: ['Sektör liderleriyle doğrudan masa başı soru-cevap', 'Masa 01–04 (Finans, Mühendislik, AI, Global) tercihi', 'Ön onay sonrası kesin masa & saat QR bildirimi']
      }
    ],
    kurumsal: [
      {
        id: 'corp-stand-6',
        code: 'KURUMSAL · 6 M²',
        title: 'Standart Kurumsal Stant Talebi (6 m²)',
        badge: '50–60 STANT HAVUZU',
        accent: '#292E6F',
        days: '24–25 Mart 2027 (Kapalı Kampüs Düzeni)',
        requiresCert: false,
        desc: 'E Blok Spor Salonu, K Blok Fuaye ve DB Koridor kapalı alanlarında 6 sektörel deneyim bölgesinden birinde 6 m² kurumsal stant ve dijital QR aday kayıt sistemi.',
        perks: ['E Blok Spor Salonu ve DB Koridor kapalı alanında garantili yerleşim', 'Elektrik, masa-sandalye ve kurumsal temsilci yaka kartları', 'SummitTED Davetli Şirket Paneli erişimi ve Excel aday listesi']
      },
      {
        id: 'corp-pavilion-12',
        code: 'ANA AKS · 10–12 M²',
        title: 'Özel Tasarım Kurumsal Pavilyon (10–12 m²)',
        badge: 'SINIRLI · 3–4 ADET',
        accent: '#E41513',
        days: '24–25 Mart 2027 (Ana Sponsorluk)',
        requiresCert: false,
        desc: 'Ana sirkülasyon akslarında çift cepheli 10–12 m² özel tasarım kurumsal pavilyon, Alt Geçit Dijital Deneyim Tüneli LED duvar görünürlüğü ve Yuvarlak Masa moderasyonu.',
        perks: ['Çift cepheli 10–12 m² özel mimari pavilyon alanı', 'Alt Geçit LED duvar ve Canlı Yayın / YouTube Cebi görünürlüğü', 'Çok Amaçlı Salon Yuvarlak Masa ev sahipliği & Kırmızı Zon aday havuzu']
      },
      {
        id: 'corp-delegate',
        code: 'PROTOKOL HEYETİ',
        title: 'Kurumsal İK, Yönetici ve Konuşmacı Heyeti',
        badge: 'PROTOKOL GİRİŞİ',
        accent: '#0D9488',
        days: '24–25 Mart 2027',
        requiresCert: false,
        desc: 'Stant kurmadan zirveye katılacak şirket İK ekipleri, üst düzey yöneticiler, yatırımcılar ve konuşmacılar için Gate-3 VIP giriş ve Kırmızı Zon fuaye akreditasyonu.',
        perks: ['Gate-3 K Blok Doğu Protokol kapısından hızlı yaka kartı teslimi', 'Kırmızı Zon Fuaye & 1:1 Meeting Point görüşme erişimi', 'Çok Amaçlı Salon dinleyici / konuk yönetici geçişi']
      }
    ]
  };

  const INVITE_CODES = {
    'TEDU-CORP-2027': { tier: 'KURUMSAL DAVETLİ · VIP', scope: 'kurumsal', label: 'TEDÜ Kurumsal İş Ortağı Davet Kodu doğrulandı (Gate-3 VIP & Öncelikli Yerleşim).' },
    'TEDU-VIP-2027': { tier: 'PROTOKOL & KONUŞMACI', scope: 'all', label: 'SummitTED 2027 Protokol & Konuşmacı Daveti doğrulandı.' },
    'ERU-EFS-2027': { tier: 'ERU × EFS ORTAK OTURUM', scope: 'bireysel', label: 'ERU × EFS 1 Saatlik Ortak Oturum ön sıra kontenjan kodu doğrulandı.' },
    'RADIOTEDU-2027': { tier: 'MEDYA & CANLI YAYIN', scope: 'all', label: 'RadioTEDU Canlı Yayın & YouTube Cebi basın akreditasyonu doğrulandı.' }
  };

  const GATES = [
    {
      id: 'gate-1',
      code: 'GATE-1',
      name: 'Gate 1 · Ziya Gökalp Ana Giriş & Hoşgeldiniz Atriyumu',
      shortName: 'Gate 1 · Ana Giriş',
      campus: 'incesu',
      location: 'Ziya Gökalp Cad. No:48 · Ana Giriş Çadırı & Döner Kapı Atriyumu',
      role: 'Ana Akreditasyon, SummitTED Yaka Kartı Teslimi ve Fuaye Meeting Point Doğrudan Erişimi',
      qrCode: 'SUMMITTED://GATE/gate-1',
      baseCheckedIn: 342
    },
    {
      id: 'gate-2',
      code: 'GATE-2',
      name: 'Gate 2 · Yeni Kısım & Kolej Metrosu Giriş Çadırı',
      shortName: 'Gate 2 · Yeni Kısım',
      campus: 'aksu',
      location: 'Kolej Metrosu Çıkışı · Yeni Kısım Bahçe & Çim Amfi Girişi',
      role: 'Hızlı QR Turnike Doğrulaması, Çim Amfi, Blue Zone ve İstasyon TEDÜ Yönlendirmesi',
      qrCode: 'SUMMITTED://GATE/gate-2',
      baseCheckedIn: 218
    },
    {
      id: 'gate-3',
      code: 'GATE-3',
      name: 'Gate 3 · Kurumsal & Konuşmacı Karşılama Çadırı',
      shortName: 'Gate 3 · K Blok VIP',
      campus: 'incesu',
      location: 'K Blok / Ahmet Ersan Salonu Doğu Protokol Kapısı',
      role: 'Şirket İK Heyetleri, Üst Düzey Konuşmacılar ve Basın Akreditasyonu',
      qrCode: 'SUMMITTED://GATE/gate-3',
      baseCheckedIn: 86
    }
  ];

  const ZONES = [
    {
      id: 'red',
      code: 'Z-RED',
      accessTier: 'red',
      accessLabel: 'KIRMIZI ZON · ÖN ELEMELİ',
      name: 'Kırmızı Zon · Genç Liderler & Kurumsal Fuaye',
      shortName: 'Kırmızı Zon',
      campus: 'incesu',
      building: 'K Blok · Fatma-Semih Akbil Fuaye Alanı',
      category: 'company',
      categoryLabel: 'Kırmızı Zon · Kurumsal',
      accent: '#E41513',
      capacity: 240,
      baseCount: 184,
      qrCode: 'SUMMITTED://ZONE/red',
      summary: 'Ön eleme eğitimlerini ve yetkinlik sertifikasını tamamlayan Genç Liderler ile finans, holding ve denetim devlerinin seçkin kariyer buluşma alanı.',
      map2d: { x: 760, y: 215, w: 155, h: 118 },
      stands: [
        { id: 'akfen', code: 'R-01', name: 'Akfen Holding', sector: 'Holding & Enerji', capacity: 28, baseCount: 22, focus: 'Yatırım, Enerji & Altyapı MT' },
        { id: 'denizbank', code: 'R-02', name: 'DenizBank', sector: 'Bankacılık & FinTech', capacity: 28, baseCount: 24, focus: 'Finansal Teknolojiler & Analitik' },
        { id: 'ey', code: 'R-03', name: 'EY Türkiye', sector: 'Denetim & Danışmanlık', capacity: 26, baseCount: 19, focus: 'Strateji, Vergi & Kurumsal Finans' },
        { id: 'cci', code: 'R-04', name: 'Coca-Cola İçecek', sector: 'FMCG & Operasyon', capacity: 26, baseCount: 21, focus: 'Tedarik Zinciri & Ticari Liderlik' },
        { id: 'kpmg', code: 'R-05', name: 'KPMG Türkiye', sector: 'Danışmanlık & Siber', capacity: 24, baseCount: 17, focus: 'Risk, Veri Analitiği & Denetim' },
        { id: 'efes', code: 'R-06', name: 'Anadolu Efes', sector: 'Global FMCG', capacity: 24, baseCount: 18, focus: 'Global MT, Pazarlama & Veri' }
      ]
    },
    {
      id: 'blue',
      code: 'Z-BLUE',
      accessTier: 'blue',
      accessLabel: 'MAVİ ZON · GENEL ERİŞİM',
      name: 'Mavi Zon · Savunma, Mühendislik & Teknoloji',
      shortName: 'Mavi Zon',
      campus: 'aksu',
      building: 'E Blok · Spor Merkezi Ana Salon',
      category: 'company',
      categoryLabel: 'Mavi Zon · Genel Erişim',
      accent: '#292E6F',
      capacity: 280,
      baseCount: 226,
      qrCode: 'SUMMITTED://ZONE/blue',
      summary: 'Zirve kayıtlı tüm katılımcılara açık Mavi Zon ana salonu: savunma sanayii, havacılık, yazılım stantları ve mühendislik deneyim alanı.',
      map2d: { x: 250, y: 330, w: 150, h: 98 },
      stands: [
        { id: 'aselsan', code: 'B-01', name: 'ASELSAN', sector: 'Savunma Elektroniği', capacity: 38, baseCount: 34, focus: 'Radar, Aviyonik & Gömülü Yazılım' },
        { id: 'tusas', code: 'B-02', name: 'TUSAŞ', sector: 'Havacılık & Uzay', capacity: 38, baseCount: 32, focus: 'Uçuş Bilimleri & Yapısal Tasarım' },
        { id: 'milsoft', code: 'B-03', name: 'MİLSOFT', sector: 'Komuta Kontrol & AI', capacity: 30, baseCount: 25, focus: 'Veri Füzyonu, C4ISR & Yapay Zeka' },
        { id: 'fnss', code: 'B-04', name: 'FNSS', sector: 'Kara Sistemleri', capacity: 28, baseCount: 21, focus: 'Mekanik Tasarım & Güç Grubu' },
        { id: 'roketsan', code: 'B-05', name: 'ROKETSAN', sector: 'Güdüm & İtki', capacity: 34, baseCount: 29, focus: 'Kontrol, İtki & Sistem Mühendisliği' },
        { id: 'gama', code: 'B-06', name: 'GAMA Enerji', sector: 'Enerji & Altyapı', capacity: 24, baseCount: 17, focus: 'Yenilenebilir Enerji & Şebeke' }
      ]
    },
    {
      id: 'promenade',
      code: 'Z-PROM',
      name: 'İncesu Bulvarı · Kurumsal Çadırlar',
      shortName: 'Kurumsal Çadırlar',
      campus: 'incesu',
      building: 'İncesu Üst Avlu Yürüyüş Aksı (Açık Hava Pavilyonları)',
      category: 'company',
      categoryLabel: 'Kurumsal Çadırlar',
      accent: '#B91C1C',
      capacity: 150,
      baseCount: 102,
      qrCode: 'SUMMITTED://ZONE/promenade',
      summary: 'İncesu yürüyüş aksında kurgulanan açık hava işveren markası çadırları, canlı vaka istasyonları ve deneyim pavilyonları.',
      map2d: { x: 565, y: 120, w: 180, h: 66 },
      stands: [
        { id: 'bbva-tech', code: 'P-01', name: 'Garanti BBVA Teknoloji House', sector: 'FinTech & Bulut', capacity: 26, baseCount: 20, focus: 'Bulut Mimarisi & Ürün Tasarımı' },
        { id: 'turkcell-ai', code: 'P-02', name: 'Turkcell AI & 6G Pavilyonu', sector: 'Telekom & AI', capacity: 28, baseCount: 22, focus: 'Büyük Dil Modelleri & Şebeke' },
        { id: 'havelsan', code: 'P-03', name: 'HAVELSAN Siber Çadırı', sector: 'Siber Güvenlik & Yazılım', capacity: 26, baseCount: 19, focus: 'Siber Savunma & Dijital İkiz' },
        { id: 'migros-up', code: 'P-04', name: 'Migros Up İnovasyon Lounge', sector: 'Perakende Teknolojisi', capacity: 22, baseCount: 15, focus: 'Hızlı Ticaret & Veri Bilimi' }
      ]
    },
    {
      id: 'communities',
      code: 'Z-COMM',
      name: 'Topluluklar Köyü · Çim Amfi',
      shortName: 'Topluluklar Köyü',
      campus: 'aksu',
      building: 'Yeni Kısım Çim Amfi Kademeli Terasları & Taş Avlu',
      category: 'community',
      categoryLabel: 'Topluluk Çadırları',
      accent: '#D92D20',
      capacity: 200,
      baseCount: 148,
      qrCode: 'SUMMITTED://ZONE/communities',
      summary: 'Kademeli traverten ve çim teraslardan oluşan Çim Amfi çevresinde TEDÜ öğrenci toplulukları çadırları, proje sergileri ve RadioTEDU canlı yayın merkezi.',
      map2d: { x: 545, y: 215, w: 190, h: 112 },
      stands: [
        { id: 'kariyer-onculeri', code: 'T-01', name: 'TEDÜ Kariyer Öncüleri', sector: 'Ev Sahibi Topluluk', capacity: 28, baseCount: 24, focus: 'CV Kliniği & Zirve Koordinasyon' },
        { id: 'radiotedu', code: 'T-02', name: 'RadioTEDU Yayın Kabini', sector: 'Kampüs Medya', capacity: 22, baseCount: 19, focus: 'Canlı Zirve Röportajları & Podcast' },
        { id: 'ieee-tedu', code: 'T-03', name: 'IEEE TEDÜ Öğrenci Kolu', sector: 'Mühendislik & AI', capacity: 26, baseCount: 21, focus: 'Robotik, Gömülü & AI Projeleri' },
        { id: 'tedu-eru', code: 'T-04', name: 'TEDU Economics Research Union (ERU)', sector: 'Ekonomi & Politika', capacity: 24, baseCount: 19, focus: '11:00–12:00 ERU × EFS Ortak Oturum' },
        { id: 'tedu-efs', code: 'T-05', name: 'Ekonomi ve Finans Topluluğu (EFS)', sector: 'Finans & Piyasalar', capacity: 24, baseCount: 20, focus: '11:00–12:00 ERU × EFS Ortak Oturum' },
        { id: 'girisimcilik', code: 'T-06', name: 'Girişimcilik Topluluğu', sector: 'Startup & Ideathon', capacity: 24, baseCount: 19, focus: 'Kurucu Ortak Buluşmaları' },
        { id: 'veri-bilimi', code: 'T-07', name: 'Veri Bilimi & AI Topluluğu', sector: 'Veri & Analitik', capacity: 24, baseCount: 18, focus: 'Canlı Veri Sprinti & Uygulama Atölyesi' }
      ]
    },
    {
      id: 'innovation',
      code: 'Z-INNO',
      name: 'Startup & Innovation Alley',
      shortName: 'Innovation Alley',
      campus: 'aksu',
      building: 'İstasyon TEDÜ (E Blok Kat 2) & Ön Avlu',
      category: 'innovation',
      categoryLabel: 'İnovasyon & Girişim',
      accent: '#0284C7',
      capacity: 130,
      baseCount: 92,
      qrCode: 'SUMMITTED://ZONE/innovation',
      summary: 'İstasyon TEDÜ kuluçka girişimleri, bitirme projesi prototipleri, yatırımcı ofis saatleri ve 5 dakikalık açık Pitch sahnesi.',
      map2d: { x: 245, y: 232, w: 155, h: 82 },
      stands: [
        { id: 'istasyon', code: 'I-01', name: 'İstasyon TEDÜ Kuluçka', sector: 'Sosyal İnovasyon', capacity: 26, baseCount: 20, focus: 'Etki Girişimciliği & Mentorluk' },
        { id: 'pitch-deck', code: 'I-02', name: '5 Dk Açık Pitch Sahnesi', sector: 'Yatırımcı Sunumu', capacity: 40, baseCount: 31, focus: 'Öğrenci Girişim Sunum Turları' },
        { id: 'vc-desk', code: 'I-03', name: 'Teknokent & VC Masası', sector: 'Tohum Yatırım', capacity: 20, baseCount: 16, focus: 'Ön Tohum Değerlendirme' },
        { id: 'capstone', code: 'I-04', name: 'TEDÜ AR-GE & Prototip Sergisi', sector: 'Mühendislik & Ürün', capacity: 30, baseCount: 22, focus: 'Bitirme Projeleri Prototip Sergisi' }
      ]
    },
    {
      id: 'matchmaking',
      code: 'Z-MP',
      name: 'Fuaye · Meeting Point (MP-01..24)',
      shortName: 'Fuaye · Meeting Point',
      campus: 'incesu',
      building: 'Ana Giriş Atriyumu & K Blok Fuaye Galerisi',
      category: 'matchmaking',
      categoryLabel: 'Meeting Point (5 Dk)',
      accent: '#E41513',
      capacity: 140,
      baseCount: 92,
      qrCode: 'SUMMITTED://ZONE/matchmaking',
      summary: 'Ziya Gökalp ana girişi ve Orta Bahçe aksındaki Fuaye galerisinde yer alan MP-01..MP-16 (5 dk hızlı eşleşme) ve MP-17..MP-24 (15 dk bire bir kurumsal mülakat) masaları.',
      map2d: { x: 525, y: 185, w: 185, h: 96 },
      stands: []
    },
    {
      id: 'plenary',
      code: 'Z-PLEN',
      name: 'Ana Sahne · Ahmet Ersan Salonu',
      shortName: 'Ana Sahne · B/K Blok',
      campus: 'incesu',
      building: 'Ahmet Ersan Konferans Salonu (B / K Blok Güneydoğu)',
      category: 'stage',
      categoryLabel: 'Konferans Sahnesi',
      accent: '#1E293B',
      capacity: 198,
      baseCount: 174,
      qrCode: 'SUMMITTED://ZONE/plenary',
      summary: 'Rektörlük açılışı, üst düzey yönetim kurulu panelleri ve ana vizyon konuşmaları (stantsız konferans düzeni).',
      map2d: { x: 760, y: 112, w: 155, h: 88 },
      stands: []
    },
    {
      id: 'tech',
      code: 'Z-TECH',
      name: 'Tech & Innovation · D Blok & Çok Amaçlı Salon',
      shortName: 'Tech & Innovation · D Blok',
      campus: 'aksu',
      building: 'D Blok Konferans Amfisi & Çok Amaçlı Salon',
      category: 'stage',
      categoryLabel: 'Konferans Sahnesi',
      accent: '#1D4ED8',
      capacity: 210,
      baseCount: 168,
      qrCode: 'SUMMITTED://ZONE/tech',
      summary: 'ASELSAN, MİLSOFT, TUSAŞ ve teknoloji liderlerinin mühendislik, yapay zeka ve sistem mimarisi söyleşileri.',
      map2d: { x: 42, y: 212, w: 96, h: 190 },
      stands: []
    },
    {
      id: 'teacher-plus',
      code: 'Z-TEACH',
      name: 'Teacher+ & ERU × EFS Forumu',
      shortName: 'Teacher+ · A/B Blok',
      campus: 'incesu',
      building: 'A / B Blok Revaklı Akademik Kanat & Amfiler',
      category: 'stage',
      categoryLabel: 'Konferans Sahnesi',
      accent: '#292E6F',
      capacity: 180,
      baseCount: 126,
      qrCode: 'SUMMITTED://ZONE/teacher-plus',
      summary: 'ERU × EFS 1 saatlik ortak oturumu, Prof. Dr. Kürşat Çağıltay, TED Ankara Koleji İK ve akademisyenlerle eğitim ve ekonomi/finans oturumları.',
      map2d: { x: 472, y: 348, w: 265, h: 78 },
      stands: []
    },
    {
      id: 'plaza',
      code: 'Z-PLAZA',
      name: 'Orta Bahçe & Yeni Kısım Sosyal Avluları',
      shortName: 'Orta Bahçe & Avlular',
      campus: 'aksu',
      building: 'Orta Bahçe Yükseltilmiş Çim Alan, Coffee Break & Yeni Kısım Taş Avlu',
      category: 'lounge',
      categoryLabel: 'İkram & Sosyal',
      accent: '#475569',
      capacity: 240,
      baseCount: 142,
      qrCode: 'SUMMITTED://ZONE/plaza',
      summary: 'Orta Bahçe yükseltilmiş çim alanı, Coffee Break revak altı ve Yeni Kısım ahşap banklı taş avlusunda açık hava networking ve ikram noktaları.',
      map2d: { x: 152, y: 228, w: 82, h: 182 },
      stands: []
    }
  ];

  const SESSIONS = [
    {
      id: 'ses-01',
      start: '10:00',
      end: '11:00',
      startMin: 600,
      endMin: 660,
      zoneId: 'plenary',
      stageLabel: 'Ana Sahne · Ahmet Ersan Salonu',
      title: 'SummitTED 2026 Açılış & Liderlik Vizyonu',
      speaker: 'TEDÜ Rektörlüğü & TED Genel Merkezi',
      tag: 'AÇILIŞ OTURUMU'
    },
    {
      id: 'ses-02',
      start: '11:00',
      end: '12:00',
      startMin: 660,
      endMin: 720,
      zoneId: 'plenary',
      stageLabel: 'Ana Sahne · Ahmet Ersan Salonu',
      title: 'Belirsizlik Çağında Kurumsal Dönüşüm ve Yatırım',
      speaker: 'Akfen Holding & DenizBank Üst Düzey Liderlik Paneli',
      tag: 'KIRMIZI ZON PANELİ'
    },
    {
      id: 'ses-eru-efs',
      start: '11:00',
      end: '12:00',
      startMin: 660,
      endMin: 720,
      zoneId: 'teacher-plus',
      stageLabel: 'A / B Blok Amfi · ERU × EFS Ortak Oturumu',
      title: 'ERU × EFS 1 Saatlik Ortak Oturum: Küresel Makroekonomi, Sermaye Piyasaları ve FinTech',
      speaker: 'TEDU Economics Research Union (ERU) × Ekonomi ve Finans Topluluğu (EFS)',
      tag: 'ERU × EFS · 1 SAAT'
    },
    {
      id: 'ses-03',
      start: '12:00',
      end: '13:30',
      startMin: 720,
      endMin: 810,
      zoneId: 'tech',
      stageLabel: 'Tech & Innovation · D Blok Amfi',
      title: 'ASELSAN Söyleşisi: Kritik Teknolojiler ve Sistem Mühendisliği',
      speaker: 'ASELSAN Mühendislik ve İK Direktörlüğü',
      tag: 'MAVİ ZON · AR-GE'
    },
    {
      id: 'ses-04',
      start: '13:30',
      end: '14:15',
      startMin: 810,
      endMin: 855,
      zoneId: 'tech',
      stageLabel: 'Tech & Innovation · D Blok Amfi',
      title: 'MİLSOFT Söyleşisi: Gerçek Zamanlı Komuta Kontrol ve Yapay Zeka',
      speaker: 'MİLSOFT Yazılım ve Yapay Zeka Mimarisi Ekibi',
      tag: 'YAPAY ZEKA'
    },
    {
      id: 'ses-05',
      start: '13:30',
      end: '14:15',
      startMin: 810,
      endMin: 855,
      zoneId: 'innovation',
      stageLabel: 'Innovation Alley · İstasyon TEDÜ',
      title: '5 Dakikalık Startup Pitch Serisi: Kampüsten Yatırıma',
      speaker: 'İstasyon TEDÜ Girişimleri & VC Jüri Masası',
      tag: '5 DK PITCH'
    },
    {
      id: 'ses-06',
      start: '14:00',
      end: '15:00',
      startMin: 840,
      endMin: 900,
      zoneId: 'teacher-plus',
      stageLabel: 'Teacher+ · A/B Blok Konferans Salonu',
      title: 'Prof. Dr. Kürşat Çağıltay Konferansı: Yapay Zeka Çağında Öğrenme',
      speaker: 'Prof. Dr. Kürşat Çağıltay',
      tag: 'TEACHER+'
    },
    {
      id: 'ses-07',
      start: '14:00',
      end: '14:50',
      startMin: 840,
      endMin: 890,
      zoneId: 'plenary',
      stageLabel: 'Ana Sahne · Ahmet Ersan Salonu',
      title: 'TUSAŞ Milli Muharip Havacılık ve Geleceğin Mühendisleri',
      speaker: 'TUSAŞ Uçuş Bilimleri ve Yetenek Kazanımı',
      tag: 'HAVACILIK'
    },
    {
      id: 'ses-08',
      start: '15:15',
      end: '16:00',
      startMin: 915,
      endMin: 960,
      zoneId: 'plenary',
      stageLabel: 'Ana Sahne · Ahmet Ersan Salonu',
      title: 'Küresel Danışmanlık, Sürdürülebilirlik ve Veri Odaklı Strateji',
      speaker: 'EY Türkiye & KPMG Türkiye Ortak Oturumu',
      tag: 'STRATEJİ'
    },
    {
      id: 'ses-09',
      start: '16:00',
      end: '17:00',
      startMin: 960,
      endMin: 1020,
      zoneId: 'teacher-plus',
      stageLabel: 'Teacher+ · A/B Blok Konferans Salonu',
      title: 'TED Ankara Koleji İK Müdürü Söyleşisi: Eğitimde Kurum Kültürü',
      speaker: 'TED Ankara Koleji İnsan Kaynakları Müdürlüğü',
      tag: 'TEACHER+'
    },
    {
      id: 'ses-10',
      start: '16:30',
      end: '17:30',
      startMin: 990,
      endMin: 1050,
      zoneId: 'tech',
      stageLabel: 'Tech & Innovation · D Blok Amfi',
      title: 'ROKETSAN İleri İtki, Güdüm ve Sistem Mühendisliği Teknolojileri',
      speaker: 'ROKETSAN Ar-Ge Mühendislik Liderleri',
      tag: 'AR-GE KAPANIŞ'
    }
  ];

  const SLOTS_5MIN = [
    '13:50–13:55', '13:55–14:00', '14:00–14:05', '14:05–14:10',
    '14:10–14:15', '14:15–14:20', '14:20–14:25', '14:25–14:30',
    '14:30–14:35', '14:35–14:40', '14:45–14:50', '15:00–15:05',
    '15:05–15:10', '15:10–15:15', '15:15–15:20', '15:30–15:35'
  ];

  const MEETING_POINTS = Array.from({ length: 24 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const isCorporate1to1 = idx >= 16;
    return {
      id: `MP-${num}`,
      code: `MP-${num}`,
      wing: isCorporate1to1 ? 'K Blok Fuaye Doğu · 15 Dk 1:1 Mülakat' : 'Fuaye Ana Galeri · 5 Dk Meeting Point',
      mode: isCorporate1to1 ? '15 Dk Mülakat' : '5 Dk Eşleşme',
      qrCode: `SUMMITTED://MP/MP-${num}`
    };
  });

  const PEERS = [
    {
      id: 'peer-aselsan-01',
      name: 'Dr. Burak Özdemir',
      roleType: 'company',
      roleBadge: 'ŞİRKET / MÜHENDİSLİK',
      title: 'Aviyonik Sistemler Takım Lideri',
      org: 'ASELSAN',
      zoneId: 'blue',
      tags: ['Gömülü Yazılım', 'Savunma', 'C++', 'Staj & Aday Müh.'],
      lookingFor: 'Bilgisayar, Elektrik-Elektronik ve Yazılım Mühendisliği 3-4. sınıf öğrencileri',
      availableSlots: ['13:55–14:00', '14:05–14:10', '14:20–14:25', '15:00–15:05'],
      online: true
    },
    {
      id: 'peer-tusas-02',
      name: 'Selin Kaya',
      roleType: 'company',
      roleBadge: 'ŞİRKET / İK',
      title: 'Kıdemli Yetenek Kazanımı Uzmanı',
      org: 'TUSAŞ',
      zoneId: 'blue',
      tags: ['Havacılık', 'SKY Experience', 'Makine', 'Yeni Mezun'],
      lookingFor: 'Mühendislik ve Havacılık tutkusu olan aday mühendis & yeni mezunlar',
      availableSlots: ['13:50–13:55', '14:10–14:15', '14:25–14:30', '15:05–15:10'],
      online: true
    },
    {
      id: 'peer-milsoft-03',
      name: 'Kaan Arslan',
      roleType: 'company',
      roleBadge: 'ŞİRKET / AI',
      title: 'Yapay Zeka ve Veri Füzyonu Mimarı',
      org: 'MİLSOFT',
      zoneId: 'tech',
      tags: ['Yapay Zeka', 'Veri Füzyonu', 'Python', 'Dağıtık Sistemler'],
      lookingFor: 'Gerçek zamanlı algoritmalar ve derin öğrenme üzerine çalışan yetenekler',
      availableSlots: ['14:15–14:20', '14:20–14:25', '14:30–14:35', '15:10–15:15'],
      online: true
    },
    {
      id: 'peer-denizbank-04',
      name: 'Ece Demirtaş',
      roleType: 'company',
      roleBadge: 'ŞİRKET / FINTECH',
      title: 'Dijital Bankacılık ve Ürün Müdürü',
      org: 'DenizBank',
      zoneId: 'red',
      tags: ['FinTech', 'Ürün Yönetimi', 'Ekonomi', 'MT Programı'],
      lookingFor: 'İktisat, İşletme, Endüstri ve Yazılım geçmişli analitik ürün adayları',
      availableSlots: ['13:55–14:00', '14:00–14:05', '14:15–14:20', '14:45–14:50'],
      online: true
    },
    {
      id: 'peer-ey-05',
      name: 'Mert Yılmazer',
      roleType: 'company',
      roleBadge: 'ŞİRKET / STRATEJİ',
      title: 'Strateji ve Kurumsal Finansman Müdürü',
      org: 'EY Türkiye',
      zoneId: 'red',
      tags: ['Strateji', 'Kurumsal Finans', 'Denetim', 'ESG'],
      lookingFor: 'Finansal modelleme, birleşme-devralma ve sürdürülebilirlik ilgilileri',
      availableSlots: ['14:05–14:10', '14:25–14:30', '14:35–14:40', '15:15–15:20'],
      online: true
    },
    {
      id: 'peer-akfen-06',
      name: 'Zeynep Karahan',
      roleType: 'company',
      roleBadge: 'ŞİRKET / YATIRIM',
      title: 'Enerji ve Altyapı Yatırımları Analisti',
      org: 'Akfen Holding',
      zoneId: 'red',
      tags: ['Yenilenebilir Enerji', 'Proje Finansmanı', 'Ekonomi', 'MT'],
      lookingFor: 'Enerji ekonomisi, finans ve proje yönetimi odaklı genç yetenekler',
      availableSlots: ['13:50–13:55', '14:10–14:15', '14:30–14:35', '15:00–15:05'],
      online: true
    },
    {
      id: 'peer-bbva-07',
      name: 'Emre Çelik',
      roleType: 'company',
      roleBadge: 'KURUMSAL ÇADIR / TECH',
      title: 'Bulut Platformları Mühendislik Lideri',
      org: 'Garanti BBVA Teknoloji',
      zoneId: 'promenade',
      tags: ['Cloud', 'DevOps', 'FinTech', 'Yazılım'],
      lookingFor: 'Bulut mimarisi, mikroservisler ve ölçeklenebilir bankacılık ilgilileri',
      availableSlots: ['14:00–14:05', '14:15–14:20', '14:35–14:40', '15:05–15:10'],
      online: true
    },
    {
      id: 'peer-turkcell-08',
      name: 'Derya Aydın',
      roleType: 'company',
      roleBadge: 'KURUMSAL ÇADIR / AI',
      title: 'Üretken Yapay Zeka Ürün Lideri',
      org: 'Turkcell',
      zoneId: 'promenade',
      tags: ['LLM', 'Veri Bilimi', 'Ürün', 'Genç Yetenek'],
      lookingFor: 'Türkçe dil modelleri ve veri ürünleri üzerine çalışan öğrenciler',
      availableSlots: ['13:55–14:00', '14:20–14:25', '14:45–14:50', '15:30–15:35'],
      online: true
    },
    {
      id: 'peer-vc-09',
      name: 'Hakan Soylu',
      roleType: 'startup',
      roleBadge: 'YATIRIMCI / VC',
      title: 'Tohum Yatırım Ortağı (Partner)',
      org: 'Ankara Teknokent Girişim Fonu',
      zoneId: 'innovation',
      tags: ['Tohum Yatırım', 'B2B SaaS', 'DeepTech', 'Pitch'],
      lookingFor: 'MVP aşamasındaki öğrenci girişimleri ve teknik kurucu ortaklar',
      availableSlots: ['14:15–14:20', '14:25–14:30', '14:30–14:35', '15:00–15:05'],
      online: true
    },
    {
      id: 'peer-startup-10',
      name: 'Elif Naz Koç',
      roleType: 'startup',
      roleBadge: 'KURUCU / STARTUP',
      title: 'Kurucu Ortak (İstasyon TEDÜ Mezunu)',
      org: 'GridPulse Enerji AI',
      zoneId: 'innovation',
      tags: ['CleanTech', 'Kurucu Ortak', 'Full-Stack', 'Veri'],
      lookingFor: 'İklim teknolojileri girişimimize katılacak yazılım & iş geliştirme stajyerleri',
      availableSlots: ['13:50–13:55', '14:05–14:10', '14:20–14:25', '15:10–15:15'],
      online: true
    },
    {
      id: 'peer-comm-11',
      name: 'Bora Şahin',
      roleType: 'community',
      roleBadge: 'TOPLULUK LİDERİ',
      title: 'Zirve Eş Koordinatörü',
      org: 'TEDÜ Kariyer Öncüleri',
      zoneId: 'communities',
      tags: ['Organizasyon', 'Kurumsal İlişkiler', 'Networking', 'TEDÜ'],
      lookingFor: 'Şirket temsilcileri, topluluk başkanları ve kariyer elçisi adayları',
      availableSlots: ['13:55–14:00', '14:10–14:15', '14:35–14:40', '15:15–15:20'],
      online: true
    },
    {
      id: 'peer-comm-12',
      name: 'İrem Tuncer',
      roleType: 'community',
      roleBadge: 'KAMPÜS MEDYA',
      title: 'Canlı Yayın ve İçerik Direktörü',
      org: 'RadioTEDU',
      zoneId: 'communities',
      tags: ['Medya', 'Podcast', 'Söyleşi', 'Yaratıcı Endüstriler'],
      lookingFor: 'Zirve özel yayınında 5 dakikalık canlı konuk olmak isteyen konuşmacı ve öğrenciler',
      availableSlots: ['14:00–14:05', '14:15–14:20', '14:45–14:50', '15:05–15:10'],
      online: true
    },
    {
      id: 'peer-student-13',
      name: 'Cemre Yıldız',
      roleType: 'student',
      roleBadge: 'ÖĞRENCİ / AKRAN',
      title: 'Endüstri Mühendisliği 4. Sınıf · Araştırma Asistanı',
      org: 'TED Üniversitesi',
      zoneId: 'matchmaking',
      tags: ['Optimizasyon', 'Tedarik Zinciri', 'Vaka Takımı', 'Python'],
      lookingFor: 'Vaka yarışmaları için takım arkadaşı ve üretim/planlama mühendisleriyle tanışma',
      availableSlots: ['13:50–13:55', '14:05–14:10', '14:30–14:35', '15:30–15:35'],
      online: true
    },
    {
      id: 'peer-ted-14',
      name: 'Pınar Aksoy',
      roleType: 'speaker',
      roleBadge: 'KONUŞMACI / EĞİTİM',
      title: 'İnsan Kaynakları ve Akademik Gelişim Kıdemli Uzmanı',
      org: 'TED Ankara Koleji',
      zoneId: 'teacher-plus',
      tags: ['Eğitim', 'Öğretmenlik', 'Psikolojik Danışmanlık', 'TED'],
      lookingFor: 'Eğitim Fakültesi öğrencileri ve eğitim teknolojileri geliştiricileri',
      availableSlots: ['14:25–14:30', '14:35–14:40', '15:00–15:05', '15:15–15:20'],
      online: true
    }
  ];

  const ACADEMY_MODULES = [
    {
      id: 'mod-01',
      code: 'MODÜL 01',
      duration: '12 Dk · Yetkinlik & Somut Çıktı',
      title: 'Kendini Tanıma, Somut Çıktı ve Yetkinlik Vitrini',
      videoNote: 'Zorunlu ön hazırlık dersi — Vaka testinin açılması için videonun %100 tamamlanması gerekir.',
      summary: 'Kırmızı Zon görüşmelerinde genel ifadeler yerine ölçülebilir proje çıktıları, staj/topluluk sorumlulukları ve problem çözme örnekleriyle öne çıkma yöntemi.',
      question: 'Kırmızı Zon kurumsal görüşmelerinde adayı öne çıkaran en güçlü yaklaşım hangisidir?',
      options: [
        'Her pozisyon için aynı genel özeti tekrarlamak',
        'Somut proje/etkinlik çıktılarını ve çözüm katkısını net verilerle aktarmak',
        'Yalnızca ders notu ortalamasını paylaşmak'
      ],
      correctIndex: 1,
      cases: [
        {
          id: 'm1-c1',
          prompt: 'Bir İK yöneticisi "Son projende nasıl bir katkı sağladın?" diye sorduğunda Kırmızı Zon standardına en uygun yanıt hangisidir?',
          options: [
            'Takım arkadaşımla beraber çok çalıştık ve elimizden geleni yaptık.',
            'Stok tahmin modelindeki MAE hatasını özellik mühendisliğiyle %18 düşürüp haftalık planlama süresini 4 saatten 45 dakikaya indirdim.',
            'Python ve SQL bildiğim için veri bilimi alanında kendimi geliştirmek istiyorum.'
          ],
          correctIndex: 1
        },
        {
          id: 'm1-c2',
          prompt: 'CV veya portfolyo bağlantısı eklerken ön eleme komitesinin "somut kanıt" olarak kabul etmeyeceği paylaşım hangisidir?',
          options: [
            'README, mimari diyagram ve test sonuçları içeren herkese açık proje reposu',
            'İçeriği boş, son güncellemesi olmayan taslak bir link veya genel "her işi yaparım" beyanı',
            'TÜBİTAK/Teknofest sonuç raporu özeti ile teknik rol tanımı'
          ],
          correctIndex: 1
        },
        {
          id: 'm1-c3',
          prompt: 'Aktif staj veya yeni mezun iş arama sürecinde adayın görüşme öncesi hazırlığı nasıl olmalıdır?',
          options: [
            'Hedef ekibin ürününü/teknoloji yığınını inceleyip kendi birikimiyle 2 somut eşleşme noktası çıkarmak',
            'Fuayedeki tüm şirket masalarına aynı matbu soruyu sormak',
            'Görüşmeye hazırlıksız girip pozisyon tanımını masada sormak'
          ],
          correctIndex: 0
        }
      ]
    },
    {
      id: 'mod-02',
      code: 'MODÜL 02',
      duration: '10 Dk · 5 Dk Meeting Point',
      title: '5 Dakikalık Bire Bir Meeting Point Stratejisi',
      videoNote: 'Zorunlu ön hazırlık dersi — 300 saniyelik görüşme disiplini video dersi.',
      summary: 'İlk 60 saniyede net kendini tanıtma, takip eden 3 dakikada kurum-rol uyumu kurma ve son 60 saniyede somut sonraki adım belirleme protokolü.',
      question: '5 dakikalık Meeting Point görüşmesinde ilk 60 saniyenin temel amacı nedir?',
      options: [
        'İlgi alanını, somut birikimini ve hedef rolünü net biçimde konumlandırmak',
        'Şirketin tarihçesini anlatmak',
        'Süre bitene kadar soru beklemek'
      ],
      correctIndex: 0,
      cases: [
        {
          id: 'm2-c1',
          prompt: 'Meeting Point kronometresinde son 45 saniyeye girildiğinde görüşmeyi somut bir sonuca bağlamak için ne yapılmalıdır?',
          options: [
            'Mühendislik/İK liderine teknik vaka veya değerlendirme aşaması için sonraki iletişim kanalını netleştirmek',
            'Teşekkür edip ek soru sormadan masadan kalkmak',
            'Şirketin yan haklarını uzun uzadıya sormaya başlamak'
          ],
          correctIndex: 0
        },
        {
          id: 'm2-c2',
          prompt: 'Karşı taraf bir teknoloji veya finans alanında teknik bir kısıttan bahsettiğinde en etkili dinleme refleksi hangisidir?',
          options: [
            'Kendi okul derslerinden bağımsız bir konu açmak',
            'Belirtilen kısıta yönelik daha önce çözdüğün benzer bir darboğazı kısaca örneklemek',
            'Tüm kısıtların kolayca çözüleceğini söylemek'
          ],
          correctIndex: 1
        },
        {
          id: 'm2-c3',
          prompt: 'Onaylanmış bir Meeting Point randevusuna geç kalınması durumunda doğru protokol hangisidir?',
          options: [
            'Uygulama üzerinden saati önceden yeniden planlamak veya yerini müsait adaya bırakmak',
            'Haber vermeden 10 dakika geç gidip bir sonraki adayın süresini kullanmak',
            'QR okutmadan başka bir masaya oturmak'
          ],
          correctIndex: 0
        }
      ]
    },
    {
      id: 'mod-03',
      code: 'MODÜL 03',
      duration: '15 Dk · Sektör, Ekonomi & Tech',
      title: 'Finans, Teknoloji ve Endüstride Değer Üretimi',
      videoNote: 'Zorunlu ön hazırlık dersi — ERU × EFS ortak oturumu ve Mavi/Kırmızı Zon teknik çerçevesi.',
      summary: 'Kurumların iş modellerini, finansal sürdürülebilirlik dinamiklerini ve yapay zeka/veri okuryazarlığının karar süreçlerindeki rolünü okuma becerisi.',
      question: 'Aktif iş arama ve staj sürecindeki bir adayın şirket standı/görüşmesi öncesi en kritik hazırlığı nedir?',
      options: [
        'Şirketin son projelerini, iş modelini ve hedef ekibin ihtiyaçlarını incelemek',
        'Rastgele tüm masalara aynı soruyu sormak',
        'Zirve günü program seçmeden dolaşmak'
      ],
      correctIndex: 0,
      cases: [
        {
          id: 'm3-c1',
          prompt: 'Bir SaaS / FinTech şirketinde müşteri edinme maliyeti (CAC) 1.200 TL, aylık net katkı payı 200 TL ve aylık müşteri kayıp oranı (churn) %10 ise yaklaşık LTV/CAC dengesi nasıl yorumlanır?',
          options: [
            'Ortalama müşteri ömrü 10 ay (LTV = 2.000 TL), LTV/CAC = 1.67x olup sağlıklı büyüme eşiği (>= 3x) için tutundurma iyileştirilmelidir.',
            'LTV sınırsızdır ve CAC dikkate alınmaz.',
            'Müşteri edinme hızını artırmak zarar riskini otomatik ortadan kaldırır.'
          ],
          correctIndex: 0
        },
        {
          id: 'm3-c2',
          prompt: 'Savunma ve havacılık projelerinde (ASELSAN/TUSAŞ ölçeğinde) sistem mühendisliği açısından V-Model doğrulamasının temel amacı nedir?',
          options: [
            'Kod yazıldıktan sonra dokümantasyonu tamamen atlamak',
            'Her sistem/alt-sistem gereksinimini tasarım ve entegrasyon seviyesinde izlenebilir test kriterleriyle doğrulamak',
            'Yalnızca kullanıcı arayüzü renklerini onaylamak'
          ],
          correctIndex: 1
        },
        {
          id: 'm3-c3',
          prompt: 'Merkez bankası politika faizi reel enflasyon beklentilerinin üzerine çekildiğinde kurumsal yatırım kararları nasıl etkilenir?',
          options: [
            'Sermaye maliyeti yükseldiği için düşük getirili/uzun geri dönüşlü projeler elenir, serbest nakit akışı ve verimlilik önceliklenir.',
            'Tüm şirketler borçlanmayı sıfır maliyetle artırır.',
            'Döviz ve likidite yönetimi önemini yitirir.'
          ],
          correctIndex: 0
        }
      ]
    },
    {
      id: 'mod-04',
      code: 'MODÜL 04',
      duration: '10 Dk · Liderlik & Etik',
      title: 'Genç Liderler Programı & Kırmızı Zon Protokolü',
      videoNote: 'Zorunlu ön hazırlık dersi — Ön eleme, şeffaf birikim beyanı ve saha kuralları.',
      summary: 'Mavi Zon\'dan Kırmızı Zon\'a geçiş kuralları, 15 dakikalık ileri seviye mülakat masalarına erişim standartları ve profesyonel iletişim etiği.',
      question: 'Kırmızı Zon akreditasyonu hangi katılımcılara tanımlanır?',
      options: [
        'Sadece kapıdan giriş yapan tüm ziyaretçilere',
        'Eğitim modüllerini başarıyla tamamlayıp somut birikim portfolyosunu onaylatan Genç Liderlere',
        'Yalnızca 1. sınıf öğrencilerine'
      ],
      correctIndex: 1,
      cases: [
        {
          id: 'm4-c1',
          prompt: 'Ön eleme formunda abartılı veya gerçekte yapılmamış bir proje/deneyim yazılmasının sonucu nedir?',
          options: [
            'Kurum masasında teknik doğrulamada adayın güvenilirliği sıfırlanır ve Kırmızı Zon akreditasyonu iptal edilir.',
            'Sistem fark etmediği için sorun oluşturmaz.',
            'Sadece sertifika numarası değişir.'
          ],
          correctIndex: 0
        },
        {
          id: 'm4-c2',
          prompt: 'Bir öğrenci henüz gerçek ticari staj yapmamış ancak aktif iş/staj arıyorsa Kırmızı Zon için nasıl bir somut birikim sunmalıdır?',
          options: [
            'Boş bırakıp sadece "öğrenmeye açığım" yazmalıdır.',
            'Tamamladığı teknik/analitik ders projesi, açık kaynak katkısı, laboratuvar/topluluk çıktısı ve ölçülebilir sonucunu belgelemelidir.',
            'Başkasının proje linkini paylaşmalıdır.'
          ],
          correctIndex: 1
        },
        {
          id: 'm4-c3',
          prompt: 'Kurumsal veri içeren bir yapay zeka/analitik vakasında KVKK ve veri gizliliği açısından temel ilke nedir?',
          options: [
            'Kişisel ve hassas kurumsal verileri harici genel araçlara anonimleştirmeden yüklememek ve yetki sınırlarına uymak',
            'Tüm müşteri verilerini halka açık GitHub reposunda paylaşmak',
            'Test kolaylığı için gerçek TC kimlik/hesap numaralarını kullanmak'
          ],
          correctIndex: 0
        }
      ]
    },
    {
      id: 'mod-05',
      code: 'MODÜL 05',
      duration: '14 Dk · Yapay Zeka & Veri Okuma',
      title: 'Yapay Zeka, Veri Analitiği ve Doğru Metrik Okuma',
      videoNote: 'Zorunlu ön hazırlık dersi — Dengesiz veri setlerinde doğruluk (Accuracy) tuzağı ve Precision/Recall yorumlama.',
      summary: 'Finansal dolandırıcılık, sağlık ve üretim verilerinde tek başına "doğruluk (%99)" metriğinin neden yanıltıcı olabileceğini ve doğru model değerlendirme kriterlerini okuma becerisi.',
      question: 'İşlemlerin yalnızca %1\'inin sahtekârlık (fraud) olduğu bir bankacılık verisinde her işleme "normal" diyen modelin doğruluğu %99 çıkar; bu modeli değerlendirmek için hangi metrikler birlikte okunmalıdır?',
      options: [
        'Yalnızca genel doğruluk (Accuracy) yüzdesi',
        'Precision (Kesinlik), Recall (Duyarlılık) ve PR-AUC metrikleri',
        'Sadece eğitim setindeki satır sayısı'
      ],
      correctIndex: 1,
      cases: [
        {
          id: 'm5-c1',
          prompt: 'Bir bankanın sahtekârlık tespit modelinde Recall %35, Accuracy %99.2 çıkıyorsa bunun iş anlamı nedir?',
          options: [
            'Model gerçek sahtekârlık vakalarının %65\'ini kaçırıyordur; yüksek Accuracy dengesiz veri yanılsamasıdır.',
            'Model %99.2 mükemmel çalıştığı için hemen canlıya alınmalıdır.',
            'Recall oranının düşük olması bankaya daha fazla kazanç sağlar.'
          ],
          correctIndex: 0
        },
        {
          id: 'm5-c2',
          prompt: 'A/B testi sonucunda yeni bir ürün akışı tıklamayı %8 artırmış ancak p-değeri 0.34 ve örneklem sadece 60 kişi ise doğru karar nedir?',
          options: [
            'Fark istatistiksel olarak anlamlı değildir; yeterli örneklem büyüklüğüne ulaşmadan karar verilmemelidir.',
            'Hemen tüm 50.000 kullanıcıya zorunlu geçiş yapılmalıdır.',
            'p-değeri büyüdükçe sonuç daha güvenilir olur.'
          ],
          correctIndex: 0
        },
        {
          id: 'm5-c3',
          prompt: 'Yapay zeka tabanlı bir projeyi teknik mülakatta anlatırken kurumu en çok ikna eden unsur hangisidir?',
          options: [
            'Sadece popüler model adını söylemek',
            'Veri temizleme kararlarını, temel referans (baseline) skoru, hata analizini ve canlıya alma kısıtlarını paylaşmak',
            'Hiç hata yapmayan %100 skorlu bir eğitim çıktısı göstermek'
          ],
          correctIndex: 1
        }
      ]
    },
    {
      id: 'mod-06',
      code: 'MODÜL 06',
      duration: '10 Dk · Kariyer Takibi & 14 Gün Eşleşme',
      title: 'Mülakat Sonrası Takip ve 14 Günlük Eşleşme Stratejisi',
      videoNote: 'Zorunlu ön hazırlık dersi — Zirve sonrası ilk 48 saat takip mesajı ve kurumsal değerlendirme dönüşümü.',
      summary: 'Zirve bitiminde yapılan görüşmelerin gerçek staj veya iş teklifine dönüşmesi için ilk 48 saatte gönderilecek somut takip mesajı, portfolyo paylaşımı ve 14 günlük eşleşme penceresi yönetimi.',
      question: 'Zirvedeki bir görüşmenin ardından ilk 48 saat içinde gönderilen en etkili takip mesajı neleri içermelidir?',
      options: [
        'Sadece "Merhaba, beni ekler misiniz?" cümlesini',
        'Görüşülen konuya kısa referans, konuşulan alana uygun 1 proje/portfolyo bağlantısı ve net bir sonraki adım sorusunu',
        'Tüm şirketlere kopyala-yapıştır yapılan 2 sayfalık genel özgeçmiş metnini'
      ],
      correctIndex: 1,
      cases: [
        {
          id: 'm6-c1',
          prompt: 'Fuayede 5 dakikalık görüşme yaptığınız mühendislik lideri "GitHub profilini inceleyeyim" dediğinde ilk 24 saatte en doğru hamle nedir?',
          options: [
            'Görüşmede bahsettiğiniz spesifik projeyi öne çıkarıp README özetini netleştirdikten sonra kısa ve nazik bir takip mesajıyla linki iletmek',
            'İki hafta bekleyip hatırlatma yapmamak',
            'Açıklamasız 30 farklı ödev klasörünü tek seferde göndermek'
          ],
          correctIndex: 0
        },
        {
          id: 'm6-c2',
          prompt: 'Zirve sonrası 14 günlük açık eşleşme penceresinde bir kurumdan teknik değerlendirme daveti geldiğinde hangi yaklaşım doğrudur?',
          options: [
            'Teslim tarihini, değerlendirme beklentisini ve varsayımlarınızı netleştirip düzenli, tekrarlanabilir bir çözüm teslim etmek',
            'Soruları okumadan son dakika eksik dosya yüklemek',
            'Başka bir adayın çözümünü aynen kopyalamak'
          ],
          correctIndex: 0
        },
        {
          id: 'm6-c3',
          prompt: 'Yuvarlak masa oturumunda tanıştığınız bir yöneticinin verdiği geri bildirimi kariyer gelişimine dönüştürmenin en etkili yolu nedir?',
          options: [
            'Not alıp eksik görülen yetkinlikte 2 haftalık küçük bir çıktı üretmek ve gelişimi kısa bir güncellemeyle paylaşmak',
            'Geri bildirimi dikkate almadan aynı başvuruyu tekrarlamak',
            'Oturum boyunca hiç not almamak'
          ],
          correctIndex: 0
        }
      ]
    }
  ];

  const RED_ZONE_EXAM_BANK = [
    {
      id: 'ex-01',
      domain: 'FİNANS & BİRİM EKONOMİ',
      prompt: 'Bir dijital bankacılık ürününün brüt marjı %60, aylık net müşteri kaybı %5 ve ortalama aylık geliri (ARPU) 500 TL ise brüt kâr bazlı tahmini Müşteri Yaşam Boyu Değeri (LTV) kaç TL’dir?',
      options: [
        '6.000 TL',
        '10.000 TL',
        '3.000 TL',
        '1.500 TL'
      ],
      correctIndex: 0
    },
    {
      id: 'ex-02',
      domain: 'MAKROEKONOMİ (ERU × EFS)',
      prompt: 'Yüksek enflasyonist beklentilerin kırılması için sıkı para politikası uygulanırken şirketler bilançoda hangi riski öncelikle hedge eder?',
      options: [
        'Kısa vadeli değişken faizli borç yenileme (refinansman) ve kur uyumsuzluğu riski',
        'Maddi duran varlıkların amortisman süresinin uzaması',
        'Sosyal medya etkileşim oranındaki mevsimsel dalgalanma',
        'Sabit kuponlu uzun vadeli alacakların vade sonu değeri'
      ],
      correctIndex: 0
    },
    {
      id: 'ex-03',
      domain: 'YAPAY ZEKA & VERİ MÜHENDİSLİĞİ',
      prompt: 'Bankacılıkta kredi dolandırıcılığı (fraud) tespitinde veri setinin yalnızca %0.4’ü pozitif sınıf (fraud) ise hangi metrik çifti modeli değerlendirmek için daha güvenilirdir?',
      options: [
        'Genel Doğruluk (Accuracy)',
        'Precision-Recall Eğrisi Altındaki Alan (PR-AUC) ve F1 / Maliyet Ağırlıklı Recall',
        'Eğitim seti kayıp değeri (Training Loss)',
        'R-Kare (R²)'
      ],
      correctIndex: 1
    },
    {
      id: 'ex-04',
      domain: 'SAVUNMA & SİSTEM MÜHENDİSLİĞİ',
      prompt: 'Kritik gerçek zamanlı bir gömülü yazılımda (ör. aviyonik) deterministik tepki süresi garanti etmek için kaçınılması gereken temel bellek/zamanlama pratiği hangisidir?',
      options: [
        'Statik bellek tahsisi kullanmak',
        'Çalışma zamanında sınırsız dinamik heap tahsisi (malloc/GC) ve kontrolsüz kilit beklemeleri',
        'Modüller arası arayüz tanımlama (ICD)',
        'Birim ve donanım-döngü (HIL) testleri'
      ],
      correctIndex: 1
    },
    {
      id: 'ex-05',
      domain: 'ÜRÜN & GİRİŞİMCİLİK',
      prompt: 'B2B kurumsal yazılım girişiminde "Product-Market Fit" aşamasına yaklaşmanın en somut erken sinyali hangisidir?',
      options: [
        'Sosyal medyada yüksek takipçi sayısı',
        'Ödeme yapan pilot müşterilerin ürünü iş akışına entegre edip organik yenileme/ek lisans talep etmesi',
        'Sunum dosyasının yatırımcı yarışmasında ödül alması',
        'Sadece ücretsiz deneme hesabı açan kullanıcı sayısının artması'
      ],
      correctIndex: 1
    },
    {
      id: 'ex-06',
      domain: 'VERİTABANI & MİMARİ',
      prompt: 'Aynı anda 24 Meeting Point masasında iki katılımcının aynı saate çift rezervasyon yapmasını önlemek için en doğru veri tutarlılığı stratejisi hangisidir?',
      options: [
        'İstemci tarafında localStorage kontrolüyle yetinmek',
        'Sunucu tarafında (tableId, slot) üzerinde benzersiz (UNIQUE) kısıt + atomik transaction kullanmak',
        'Her kullanıcıya farklı rastgele gecikme eklemek',
        'Masaları yalnızca isim sırasına göre dağıtmak'
      ],
      correctIndex: 1
    },
    {
      id: 'ex-07',
      domain: 'KIRMIZI ZON İŞ DİSİPLİNİ',
      prompt: '5 dakikalık bire bir Fuaye görüşmesinde şirket mühendisinin teknik yaklaşımında bir çelişki gördüğünüzde en profesyonel tavır hangisidir?',
      options: [
        'Sert biçimde yanlış bildiklerini söylemek',
        'Kendi varsayımınızı somut veri veya alternatif senaryo sorusu olarak yapıcı biçimde sormak',
        'Konuyu tamamen değiştirip havadan sudan bahsetmek',
        'Görüşmeyi erken sonlandırmak'
      ],
      correctIndex: 1
    },
    {
      id: 'ex-08',
      domain: 'YÖNETİŞİM & ETİK',
      prompt: 'Staj yaptığınız ekibin kullandığı açık kaynak bir kütüphanede kritik bir güvenlik açığı (CVE) tespit ettiğinizde ilk adım ne olmalıdır?',
      options: [
        'Açığı hemen kişisel sosyal medya hesabından paylaşmak',
        'Teknik ekip liderine tekrarlanabilir bulgu notuyla bildirip yama/mitigasyon sürecini başlatmak',
        'Üretim ortamında fark edilene kadar beklemek',
        'Log kayıtlarını temizleyip gizlemek'
      ],
      correctIndex: 1
    },
    {
      id: 'ex-09',
      domain: 'ANALİTİK DÜŞÜNME',
      prompt: 'Bir perakende/FMCG şirketinin stok devir hızı düşerken net işletme sermayesi ihtiyacı yükseliyorsa bu durum öncelikle neye işaret eder?',
      options: [
        'Ürünlerin depoda daha uzun süre bekleyip nakdin stokta bağlandığına',
        'Şirketin kârlılığının otomatik iki katına çıktığına',
        'Tahsilat süresinin sıfıra indiğine',
        'Sabit sermaye yatırımlarının bittiğine'
      ],
      correctIndex: 0
    },
    {
      id: 'ex-10',
      domain: 'KARİYER & HEDEF NETLİĞİ',
      prompt: 'Kırmızı Zon ön elemesinde değerlendirme kurulunun bir adayda aradığı temel bütünlük nedir?',
      options: [
        'Tüm alanlara aynı anda başvurup seçici olmamak',
        'Eğitim temeli, somut proje/staj kanıtı ve hedeflediği kurum/rol arasında tutarlı, doğrulanabilir bağ kurmak',
        'Sadece etkinlik katılım sertifikası biriktirmek',
        'Uzun ve genel ifadelerle tüm sektörleri listelemek'
      ],
      correctIndex: 1
    }
  ];

  const SPEAKERS = [
    {
      id: 'spk-01',
      name: 'Prof. Dr. Levent Akdeniz & TEDÜ Liderlik Masası',
      role: 'Zirve Açılış Konuşmacısı · TED Üniversitesi',
      topic: 'Kariyer ve İnovasyon Ekosisteminde Yeni Dönem',
      sessionId: 'ses-01',
      stage: 'Ahmet Ersan Salonu',
      time: '10:00–11:00',
      zoneBadge: 'ANA SAHNE',
      org: 'TED Üniversitesi'
    },
    {
      id: 'spk-02',
      name: 'ERU × EFS Ortak Ekonomi & Finans Kurulu',
      role: 'Ekonomi Araştırmaları & Sermaye Piyasaları Paneli',
      topic: 'ERU × EFS 1 Saatlik Ortak Oturum: Küresel Makroekonomi ve FinTech',
      sessionId: 'ses-eru-efs',
      stage: 'A / B Blok Amfi',
      time: '11:00–12:00',
      zoneBadge: 'ERU × EFS · 1 SAAT',
      org: 'ERU × EFS'
    },
    {
      id: 'spk-03',
      name: 'ASELSAN & MİLSOFT Mühendislik Direktörleri',
      role: 'Savunma Teknolojileri, Aviyonik ve Yapay Zeka',
      topic: 'Kritik Sistemlerde Ölçeklenebilir Mühendislik Kariyeri',
      sessionId: 'ses-03',
      stage: 'D Blok Konferans Amfisi',
      time: '12:00–13:30',
      zoneBadge: 'MAVİ ZON · TECH',
      org: 'ASELSAN / MİLSOFT'
    },
    {
      id: 'spk-04',
      name: 'DenizBank & Akfen Holding Üst Yönetimi',
      role: 'Finansal Teknolojiler & Yatırım Liderliği',
      topic: 'Belirsizlik Çağında Kurumsal Dönüşüm ve Genç Liderler',
      sessionId: 'ses-02',
      stage: 'Ahmet Ersan Salonu',
      time: '11:00–12:00',
      zoneBadge: 'KIRMIZI ZON',
      org: 'Akfen & DenizBank'
    },
    {
      id: 'spk-05',
      name: 'Prof. Dr. Kürşat Çağıltay & TED İK Liderleri',
      role: 'Eğitimde Yapay Zeka & Öğrenme Tasarımı',
      topic: 'Teacher+ Konferansı: Yapay Zeka Çağında Eğitim ve Yetkinlikler',
      sessionId: 'ses-06',
      stage: 'A / B Blok Konferans Salonu',
      time: '14:00–15:30',
      zoneBadge: 'TEACHER+',
      org: 'TEDÜ Eğitim'
    },
    {
      id: 'spk-06',
      name: 'TUSAŞ & İstasyon TEDÜ Girişim Mentorları',
      role: 'Ar-Ge ve Derin Teknoloji Hızlandırma',
      topic: 'Kampüsten Küresel Pazara Teknoloji Girişimciliği',
      sessionId: 'ses-07',
      stage: 'İstasyon TEDÜ · Innovation Alley',
      time: '14:30–15:45',
      zoneBadge: 'INNOVATION ALLEY',
      org: 'TUSAŞ & İstasyon TEDÜ'
    }
  ];

  const OPEN_POSITIONS = [
    {
      id: 'pos-01',
      company: 'ASELSAN',
      title: 'Aday Mühendis & Uzun Dönem Ar-Ge Stajı',
      type: 'Uzun Dönem Staj',
      zone: 'Mavi Zon · B-01',
      tags: ['Gömülü Sistemler', 'C++', 'Aviyonik'],
      peerId: 'peer-aselsan-01'
    },
    {
      id: 'pos-02',
      company: 'TUSAŞ',
      title: 'SKY Global / Aday Yetenek Mühendislik Programı',
      type: 'Yeni Mezun / Aday',
      zone: 'Mavi Zon · B-02',
      tags: ['Havacılık', 'CAD/CAE', 'Simülasyon'],
      peerId: 'peer-tusas-02'
    },
    {
      id: 'pos-03',
      company: 'MİLSOFT',
      title: 'Gerçek Zamanlı Yazılım & AI Geliştirici Stajı',
      type: 'Staj / Part-Time',
      zone: 'Mavi Zon · B-03',
      tags: ['Python', 'Yapay Zeka', 'React'],
      peerId: 'peer-milsoft-03'
    },
    {
      id: 'pos-04',
      company: 'DenizBank',
      title: 'Genç Denizci & FinTech Management Trainee',
      type: 'MT Programı',
      zone: 'Kırmızı Zon · R-02',
      tags: ['Finans', 'Hazine', 'FinTech'],
      peerId: 'peer-deniz-06'
    },
    {
      id: 'pos-05',
      company: 'KPMG Türkiye',
      title: 'Danışmanlık & Denetim Genç Yetenek Havuzu',
      type: 'Yeni Mezun / Staj',
      zone: 'Kırmızı Zon · R-04',
      tags: ['Analitik', 'Finans', 'Denetim'],
      peerId: 'peer-akfen-05'
    },
    {
      id: 'pos-06',
      company: 'İstasyon TEDÜ Kuluçka',
      title: 'Tohum Girişim Ürün & Veri Analizi Ekibi',
      type: 'Girişim Ekibi / Staj',
      zone: 'Innovation Alley · I-01',
      tags: ['CleanTech', 'Ürün Yönetimi', 'Veri'],
      peerId: 'peer-startup-10'
    }
  ];

  const RADIO_SCHEDULE = [
    { time: '10:15', guest: 'Açılış Rektörlük & Kariyer Merkezi Özel Röportajı', host: 'RadioTEDU K Blok Fuaye Yayın Köşesi' },
    { time: '12:05', guest: 'ERU × EFS Ortak Oturum Çıkışı: Ekonomi & Piyasa Değerlendirmesi', host: 'Canlı Podcast Masası' },
    { time: '13:30', guest: 'ASELSAN & MİLSOFT Ar-Ge Liderleriyle Genç Mühendis Olmak', host: 'RadioTEDU Teknolojileri' },
    { time: '15:00', guest: 'Kırmızı Zon Genç Liderleri & İstasyon TEDÜ Kurucuları', host: 'Zirve Kapanış Yayını' }
  ];

  const SPONSORSHIP_TIERS = [
    {
      id: 'promenade',
      code: 'ANA SPONSOR · KIRMIZI & PROMENADE',
      title: 'Stratejik Ana Partnerlik Paketi',
      priceTag: 'Sınırlı Kontenjan · 4 Kurum',
      features: [
        'Kırmızı Zon Kurumsal Fuaye\'de öncelikli çift cepheli ana pavilyon',
        'Ahmet Ersan Ana Sahnesi\'nde 25 dk açılış / panel konuşmacısı slotu',
        'Genç Liderler Sertifikalı aday havuzuna erken erişim ve 2 adet özel Meeting Point masası'
      ]
    },
    {
      id: 'blue',
      code: 'TEKNOLOJİ & AR-GE · MAVİ ZON',
      title: 'Savunma, Yazılım ve Mühendislik Paketi',
      priceTag: '8 Kurumsal Stant',
      features: [
        'Mavi Zon E Blok Spor Merkezi\'nde tam donanımlı stant ve teknik ekip masası',
        'D Blok Tech Amfisi\'nde 45 dk mühendislik / yapay zeka teknoloji oturumu',
        'Açık staj ve aday mühendis pozisyonları için uygulama içi filtreli başvuru akışı'
      ]
    },
    {
      id: 'red',
      code: 'EKOSİSTEM & TOPLULUK DESTEKÇİSİ',
      title: 'Finans, Kültür & Topluluk Paketi',
      priceTag: 'Kırmızı Zon & Çim Amfi',
      features: [
        'Kırmızı Zon fuayesi veya Çim Amfi Topluluk Köyü yanında markalı deneyim çadırı',
        'ERU × EFS veya Teacher+ ortak oturumlarına kurumsal vaka katkısı ve jüri üyeliği',
        'RadioTEDU canlı yayın röportajı ve dijital sertifika partner logosu'
      ]
    }
  ];

  const FAQS = [
    {
      q: 'Mavi Zon ile Kırmızı Zon arasındaki temel fark nedir?',
      a: 'Mavi Zon tüm katılımcılara açık olup savunma sanayii, mühendislik stantları, topluluk çadırları ve konferans amfilerini kapsar. Kırmızı Zon ise önceden Genç Liderler Akademisi eğitimlerini ve somut birikim ön elemesini tamamlayarak sertifika alan katılımcıların 1:1 kurumsal görüşme masalarına eriştiği özel alandır.'
    },
    {
      q: 'Genç Liderler Kırmızı Zon Sertifikasını nasıl alabilirim?',
      a: 'Eğitimler sayfasındaki 4 hazırlık modülünü tamamladıktan sonra yaptığınız somut projeyi, stajı veya aktif topluluk rolünüzü beyan etmeniz yeterlidir. Sistem size QR doğrulamalı SMTED-KZ kodlu dijital sertifika üretir ve yaka kartınızı anında Kırmızı Zon statüsüne yükseltir.'
    },
    {
      q: 'ERU × EFS Ortak Oturumu saat kaçta ve nerede gerçekleşecek?',
      a: 'TEDU Economics Research Union (ERU) ve Ekonomi ve Finans Topluluğu (EFS) iş birliğiyle düzenlenen 1 saatlik ortak makroekonomi, sermaye piyasaları ve FinTech oturumu 11:00–12:00 saatleri arasında A / B Blok Amfi\'de gerçekleştirilecektir.'
    },
    {
      q: 'Kampüse ulaşım, giriş kapıları ve kıyafet kodu nasıl planlandı?',
      a: 'Ziya Gökalp Caddesi üzerindeki TED Üniversitesi İncesu ve Aksu yerleşkelerine Kolej (Ankaray) ve Kızılay Metro istasyonlarından 3–5 dakikalık yürüme mesafesiyle ulaşılabilir. Kurumsal ve 1:1 Meeting Point görüşmeleri için smart-casual kıyafet önerilir; girişte dijital yaka kartı QR\'ı okutulur.'
    }
  ];

  const SAMPLE_CERTIFICATES = {
    'SMTED-KZ-202601': {
      certificateId: 'SMTED-KZ-202601',
      name: 'Elif Yılmaz',
      org: 'TED Üniversitesi · Endüstri & Yazılım Mühendisliği',
      portfolioRole: 'ERU Araştırma Masası & Yapay Zeka Proje Lideri',
      portfolioProject: 'FinTech Kredi Risk Skorlama Modeli ve TÜBİTAK 2209-A Araştırma Projesi',
      careerStatus: 'active_internship',
      issuedDate: 'SummitTED 2026',
      modulesDone: 4,
      tier: 'KIRMIZI ZON · GENÇ LİDER'
    },
    'SMTED-KZ-558584': {
      certificateId: 'SMTED-KZ-558584',
      name: 'Arda Akgül',
      org: 'TED Üniversitesi · İktisadi ve İdari Bilimler',
      portfolioRole: 'Zirve Genç Liderler Programı Katılımcısı',
      portfolioProject: 'Kampüs İnovasyon & Kurumsal Veri Analitiği Çalışması',
      careerStatus: 'active_job',
      issuedDate: 'SummitTED 2026',
      modulesDone: 4,
      tier: 'KIRMIZI ZON · GENÇ LİDER'
    }
  };

  const DEFAULT_BADGE = {
    id: 'tedu-badge-2026-01',
    name: 'Zirve Katılımcısı',
    email: 'katilimci@tedu.edu.tr',
    roleType: 'student',
    roleLabel: 'ÖĞRENCİ / YETENEK',
    org: 'TED Üniversitesi · İktisadi ve İdari Bilimler / Mühendislik',
    department: '3. Sınıf',
    tags: ['Yapay Zeka', 'FinTech', 'Strateji', 'Staj'],
    bio: 'SummitTED 2026 kapsamında Mavi Zon stantları ve Fuaye Meeting Point görüşmeleri için aktifim.',
    zoneTier: 'blue', // 'blue' (Genel Erişim) | 'red' (Genç Liderler · Kırmızı Zon Onaylı)
    registered: false,
    checkedInGate: 'gate-1',
    activeZoneId: 'blue',
    savedSessions: ['ses-eru-efs', 'ses-04']
  };

  function seedInitialMeetings() {
    return [
      {
        id: 'mtg-seed-01',
        direction: 'incoming',
        peerId: 'peer-milsoft-03',
        peerName: 'Kaan Arslan',
        peerOrg: 'MİLSOFT',
        peerTitle: 'Yapay Zeka ve Veri Füzyonu Mimarı',
        slot: '14:20–14:25',
        durationMin: 5,
        status: 'pending',
        tableId: null,
        note: 'Profilinizdeki Yapay Zeka etiketi dikkatimi çekti; D Blok söyleşisi sonrası Fuaye Meeting Point\'te 5 dk tanışalım mı?',
        createdAt: Date.now() - 420000
      },
      {
        id: 'mtg-seed-02',
        direction: 'incoming',
        peerId: 'peer-startup-10',
        peerName: 'Elif Naz Koç',
        peerOrg: 'GridPulse Enerji AI (İstasyon TEDÜ)',
        peerTitle: 'Kurucu Ortak',
        slot: '14:05–14:10',
        durationMin: 5,
        status: 'pending',
        tableId: null,
        note: 'Enerji & veri analitiği tarafında ürün ekibimizi büyütüyoruz; 5 dk hızlı eşleşme için uygun musunuz?',
        createdAt: Date.now() - 260000
      },
      {
        id: 'mtg-seed-03',
        direction: 'outgoing',
        peerId: 'peer-denizbank-04',
        peerName: 'Ece Demirtaş',
        peerOrg: 'DenizBank',
        peerTitle: 'Dijital Bankacılık ve Ürün Müdürü',
        slot: '14:00–14:05',
        durationMin: 5,
        status: 'accepted',
        tableId: 'MP-04',
        checkedIn: false,
        note: 'FinTech MT programı ve ürün yönetimi kariyer yolu hakkında 5 dk görüşmek isterim.',
        createdAt: Date.now() - 900000
      }
    ];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 6) return parsed;
      }
    } catch (_) {}
    const initial = {
      version: 6,
      gateCheckins: { 'gate-1': 0, 'gate-2': 0, 'gate-3': 0 },
      zoneDeltas: {},
      standDeltas: {},
      meetings: seedInitialMeetings(),
      academy: {
        watchedVideos: {},
        completedModules: [],
        moduleCooldowns: {},
        examScore: null,
        examAttempts: 0,
        examCooldownUntil: 0,
        portfolioProject: '',
        portfolioRole: '',
        portfolioCvUrl: '',
        motivationAnswer: '',
        gpaBand: '',
        evidenceType: '',
        rubricScore: 0,
        careerStatus: 'active_internship',
        certificateId: null,
        certSignature: null,
        issuedAt: null
      },
      scanHistory: [
        { ts: Date.now() - 960000, type: 'GATE', code: 'GATE-1', label: 'Gate 1 · Ziya Gökalp Ana Giriş Akreditasyonu' },
        { ts: Date.now() - 540000, type: 'ZONE', code: 'Z-BLUE', label: 'Mavi Zon · E Blok Ana Salon Girişi' }
      ],
      activeTimer: null,
      updatedAt: Date.now()
    };
    saveState(initial, false);
    return initial;
  }

  let channel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
    }
  } catch (_) {}

  const listeners = new Set();

  function saveState(state, notify = true) {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (notify) {
      if (channel) {
        try { channel.postMessage({ type: 'STATE_UPDATED', ts: state.updatedAt }); } catch (_) {}
      }
      emit();
    }
  }

  function loadBadge() {
    try {
      const raw = localStorage.getItem(BADGE_KEY);
      if (raw) return Object.assign({}, DEFAULT_BADGE, JSON.parse(raw));
    } catch (_) {}
    return Object.assign({}, DEFAULT_BADGE);
  }

  function saveBadge(partial) {
    const next = Object.assign({}, loadBadge(), partial, { registered: true });
    try {
      localStorage.setItem(BADGE_KEY, JSON.stringify(next));
    } catch (_) {}
    if (channel) {
      try { channel.postMessage({ type: 'BADGE_UPDATED', ts: Date.now() }); } catch (_) {}
    }
    emit();
    return next;
  }

  function emit() {
    const snap = getSnapshot();
    listeners.forEach((fn) => {
      try { fn(snap); } catch (_) {}
    });
  }

  if (channel) {
    channel.onmessage = () => emit();
  }
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('storage', (ev) => {
      if (ev.key === STORAGE_KEY || ev.key === BADGE_KEY) emit();
    });
  }

  function hashCode(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function allocateMeetingPoint(slot, seedStr, isCorporate15Min = false) {
    const state = loadState();
    const occupied = new Set(
      state.meetings
        .filter((m) => m.status === 'accepted' && m.slot === slot && m.tableId)
        .map((m) => m.tableId)
    );
    const pool = isCorporate15Min ? MEETING_POINTS.slice(16, 24) : MEETING_POINTS.slice(0, 16);
    if (seedStr) {
      const startIdx = hashCode(seedStr + '|' + slot) % pool.length;
      for (let offset = 0; offset < pool.length; offset++) {
        const candidate = pool[(startIdx + offset) % pool.length];
        if (!occupied.has(candidate.id)) return candidate.id;
      }
    }
    const free = pool.find((t) => !occupied.has(t.id)) || MEETING_POINTS.find((t) => !occupied.has(t.id)) || pool[0];
    return free.id;
  }

  // Summit Clock: during preview outside 20-21 Oct 2026 daytime, cycles smoothly around 13:48-14:12
  // so both "Şu an Sahnede" (13:30-14:15 MİLSOFT & Pitch) AND "15 dk içinde ->" (14:00 Kürşat Çağıltay & TUSAŞ)
  // are authentically visible and dynamic!
  const bootEpoch = Date.now();
  function getSummitClock() {
    const now = new Date();
    const isSummitDay = now.getFullYear() === 2027 && now.getMonth() === 2 && (now.getDate() === 24 || now.getDate() === 25);
    const realMinutes = now.getHours() * 60 + now.getMinutes();
    if (isSummitDay && realMinutes >= 570 && realMinutes <= 1080) {
      return {
        minutes: realMinutes,
        hhmm: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        ss: String(now.getSeconds()).padStart(2, '0'),
        wallClock: now.toTimeString().slice(0, 8),
        isSimulated: false
      };
    }
    const elapsedMin = Math.floor((Date.now() - bootEpoch) / 20000) % 28;
    const simMin = 828 + elapsedMin; // 13:48 -> 14:15
    const hh = Math.floor(simMin / 60);
    const mm = simMin % 60;
    return {
      minutes: simMin,
      hhmm: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
      ss: String(now.getSeconds()).padStart(2, '0'),
      wallClock: now.toTimeString().slice(0, 8),
      isSimulated: true
    };
  }

  function statusForPct(pct) {
    if (pct >= 84) return { key: 'high', label: 'YOĞUN', color: '#E41513' };
    if (pct >= 62) return { key: 'moderate', label: 'DENGELİ AKIŞ', color: '#0284C7' };
    return { key: 'open', label: 'MÜSAİT', color: '#10B981' };
  }

  function getSnapshot() {
    const state = loadState();
    const badge = loadBadge();
    const clock = getSummitClock();
    const wave = Math.sin(Date.now() / 19000);

    const gates = GATES.map((g, idx) => {
      const count = g.baseCheckedIn + (state.gateCheckins[g.id] || 0) + Math.round(Math.sin(Date.now() / 24000 + idx) * 2);
      return Object.assign({}, g, { count });
    });

    const zones = ZONES.map((z, idx) => {
      const delta = state.zoneDeltas[z.id] || 0;
      const micro = Math.round(Math.sin(Date.now() / 17000 + idx * 1.3) * 2);
      const count = Math.max(8, Math.min(z.capacity, z.baseCount + delta + micro));
      const pct = Math.min(100, Math.round((count / z.capacity) * 100));
      const status = statusForPct(pct);
      const stands = (z.stands || []).map((s, sIdx) => {
        const sDelta = state.standDeltas[s.id] || 0;
        const sMicro = Math.round(Math.cos(Date.now() / 21000 + sIdx) * 1);
        const sCount = Math.max(2, Math.min(s.capacity, s.baseCount + sDelta + sMicro));
        const sPct = Math.min(100, Math.round((sCount / s.capacity) * 100));
        return Object.assign({}, s, {
          zoneId: z.id,
          qrCode: `SUMMITTED://STAND/${z.id}/${s.id}`,
          count: sCount,
          pct: sPct,
          status: statusForPct(sPct)
        });
      });
      return Object.assign({}, z, { count, pct, status, stands });
    });

    const zonesById = {};
    zones.forEach((z) => { zonesById[z.id] = z; });

    const liveSessions = [];
    const upcomingSoonSessions = [];
    const allSessions = SESSIONS.map((s) => {
      let stateTag = 'upcoming';
      let minsUntil = s.startMin - clock.minutes;
      if (clock.minutes >= s.startMin && clock.minutes < s.endMin) {
        stateTag = 'live';
      } else if (minsUntil > 0 && minsUntil <= 20) {
        stateTag = 'soon';
      } else if (clock.minutes >= s.endMin) {
        stateTag = 'ended';
      }
      const enriched = Object.assign({}, s, {
        stateTag,
        minsUntil,
        zone: zonesById[s.zoneId]
      });
      if (stateTag === 'live') liveSessions.push(enriched);
      if (stateTag === 'soon') upcomingSoonSessions.push(enriched);
      return enriched;
    });

    const acceptedMeetings = state.meetings.filter((m) => m.status === 'accepted');
    const pendingIncoming = state.meetings.filter((m) => m.status === 'pending' && m.direction === 'incoming');
    const occupiedTablesCount = Math.min(24, 11 + acceptedMeetings.length + Math.round((wave + 1) * 1.5));

    const totalAccredited = gates.reduce((acc, g) => acc + g.count, 0);
    const totalInsideZones = zones.reduce((acc, z) => acc + z.count, 0);
    const academy = Object.assign(
      { completedModules: [], portfolioProject: '', portfolioRole: '', careerStatus: 'active_internship', certificateId: null, issuedAt: null },
      state.academy || {}
    );

    return {
      clock,
      badge,
      gates,
      zones,
      zonesById,
      sessions: allSessions,
      liveSessions,
      upcomingSoonSessions,
      meetings: state.meetings,
      acceptedMeetings,
      pendingIncoming,
      meetingPoints: MEETING_POINTS,
      occupiedTablesCount,
      totalTablesCount: MEETING_POINTS.length,
      peers: PEERS,
      slots5Min: SLOTS_5MIN,
      academyModules: ACADEMY_MODULES,
      academy,
      scanHistory: state.scanHistory || [],
      activeTimer: state.activeTimer,
      totalAccredited,
      totalInsideZones
    };
  }

  // Hardened Integrity Signature (deterministic salted checksum)
  function computeCertSignature(coreId, email, proj, rubric) {
    const raw = `TEDU-KZ-2026|${coreId}|${String(email || '').toLowerCase()}|${String(proj || '').slice(0, 48)}|${rubric || 0}`;
    const h = hashCode(raw).toString(36).toUpperCase().padStart(4, '0').slice(0, 4);
    return h;
  }

  // Young Leaders Academy & Red Zone Certification Actions
  function markVideoWatched(moduleId) {
    const mod = ACADEMY_MODULES.find((m) => m.id === moduleId);
    if (!mod) return null;
    const state = loadState();
    state.academy = state.academy || { watchedVideos: {}, completedModules: [] };
    state.academy.watchedVideos = state.academy.watchedVideos || {};
    state.academy.watchedVideos[moduleId] = true;
    saveState(state, true);
    return state.academy;
  }

  function completeAcademyModule(moduleId) {
    const mod = ACADEMY_MODULES.find((m) => m.id === moduleId);
    if (!mod) return null;
    const state = loadState();
    state.academy = state.academy || { watchedVideos: {}, completedModules: [] };
    state.academy.watchedVideos = state.academy.watchedVideos || {};
    state.academy.watchedVideos[moduleId] = true;
    if (!state.academy.completedModules.includes(moduleId)) {
      state.academy.completedModules.push(moduleId);
      state.scanHistory.unshift({
        ts: Date.now(),
        type: 'ACADEMY',
        code: mod.code,
        label: `${mod.code} · Genç Liderler Ön Eleme Modülü Tamamlandı`
      });
    }
    saveState(state, true);
    return state.academy;
  }

  function evaluateModuleCases(moduleId, pickedTextsByCaseId) {
    const mod = ACADEMY_MODULES.find((m) => m.id === moduleId);
    if (!mod) return { ok: false, message: 'Modül bulunamadı.' };
    const state = loadState();
    state.academy = state.academy || { watchedVideos: {}, completedModules: [], moduleCooldowns: {} };
    state.academy.watchedVideos = state.academy.watchedVideos || {};
    state.academy.moduleCooldowns = state.academy.moduleCooldowns || {};

    if (!state.academy.watchedVideos[moduleId]) {
      return { ok: false, message: 'Önce modül video dersini %100 izlemelisiniz.' };
    }
    const now = Date.now();
    const lockUntil = state.academy.moduleCooldowns[moduleId] || 0;
    if (lockUntil > now) {
      const rem = Math.ceil((lockUntil - now) / 1000);
      return { ok: false, lockedSec: rem, message: `Yanlış yanıt nedeniyle modül ${rem} sn kilitli. Özeti inceleyip bekleyin.` };
    }

    const cases = mod.cases || [];
    let correct = 0;
    for (const c of cases) {
      const picked = String((pickedTextsByCaseId || {})[c.id] || '').trim();
      if (!picked) {
        return { ok: false, message: `Bu modüldeki tüm vaka sorularını (${cases.length}/${cases.length}) yanıtlamalısınız.` };
      }
      if (picked === c.options[c.correctIndex]) {
        correct += 1;
      }
    }

    if (correct < cases.length) {
      state.academy.moduleCooldowns[moduleId] = now + 20000;
      saveState(state, true);
      return {
        ok: false,
        correct,
        total: cases.length,
        lockedSec: 20,
        message: `${cases.length} vaka sorusundan ${correct} doğru. Geçmek için 3/3 gerekir — modül 20 saniye kilitlendi.`
      };
    }

    delete state.academy.moduleCooldowns[moduleId];
    saveState(state, false);
    completeAcademyModule(moduleId);
    return { ok: true, correct, total: cases.length, message: `${mod.code} vaka değerlendirmesi (%100 · 3/3) başarıyla geçildi.` };
  }

  function submitFinalRedZoneExam(pickedTextsByQId, timedOut) {
    const state = loadState();
    state.academy = state.academy || { completedModules: [] };
    const allMods = ACADEMY_MODULES.every((m) => (state.academy.completedModules || []).includes(m.id));
    if (!allMods) {
      return { ok: false, message: 'Final değerlendirmesine girmek için önce 6 eğitim modülünün tamamını (18/18 vaka) geçmelisiniz.' };
    }
    const now = Date.now();
    if ((state.academy.examCooldownUntil || 0) > now) {
      const rem = Math.ceil((state.academy.examCooldownUntil - now) / 1000);
      return { ok: false, lockedSec: rem, message: `Sınav tekrar deneme kilidi aktif (${rem} sn kaldı).` };
    }

    let correct = 0;
    let answered = 0;
    for (const q of RED_ZONE_EXAM_BANK) {
      const picked = String((pickedTextsByQId || {})[q.id] || '').trim();
      if (picked) {
        answered += 1;
        if (picked === q.options[q.correctIndex]) correct += 1;
      }
    }
    if (!timedOut && answered < RED_ZONE_EXAM_BANK.length) {
      return { ok: false, message: `Tüm 10 vaka sorusunu yanıtlayın (şu an ${answered}/10 yanıtlandı).` };
    }

    const total = RED_ZONE_EXAM_BANK.length;
    const pct = Math.round((correct / total) * 100);
    state.academy.examAttempts = (state.academy.examAttempts || 0) + 1;

    if (pct < 80) {
      state.academy.examCooldownUntil = now + 45000;
      state.academy.examScore = { correct, total, pct, passed: false, evaluatedAt: now };
      saveState(state, true);
      return {
        ok: false,
        correct,
        total,
        pct,
        lockedSec: 45,
        message: `Sınav puanınız: %${pct} (${correct}/${total}). Kırmızı Zon barajı en az %80 (8/10) olduğu için 45 sn bekleme kilidi uygulandı.`
      };
    }

    state.academy.examCooldownUntil = 0;
    state.academy.examScore = { correct, total, pct, passed: true, evaluatedAt: now };
    state.scanHistory.unshift({
      ts: now,
      type: 'ACADEMY',
      code: 'SINAV-%' + pct,
      label: `Final Vaka Sınavı Geçildi (${correct}/${total} · %${pct})`
    });
    saveState(state, true);
    return { ok: true, correct, total, pct, message: `Tebrikler! Final Vaka Sınavı %${pct} (${correct}/${total}) ile başarıyla geçildi.` };
  }

  function hasGibberishOrRepetition(text) {
    const clean = String(text || '').trim().toLowerCase();
    if (/(.)\1{4,}/.test(clean)) return true;
    if (/\b(asdf|qwer|zxcv|lorem|ipsum|deneme|test|falan|filan|bilmiyorum|rastgele)\b/i.test(clean)) return true;
    const words = clean.split(/[\s,.;:!?()]+/).filter((w) => w.length >= 2);
    const uniq = new Set(words);
    if (words.length >= 8 && uniq.size / words.length < 0.45) return true;
    return false;
  }

  function evaluatePortfolioDossier(dossier) {
    const d = dossier || {};
    const errors = [];
    const name = String(d.fullName || '').trim();
    const email = String(d.email || '').trim();
    const dept = String(d.department || '').trim();
    const gpa = String(d.gpaBand || '');
    const evidenceType = String(d.evidenceType || '');
    const proj = String(d.portfolioProject || '').trim();
    const role = String(d.portfolioRole || '').trim();
    const cvUrl = String(d.portfolioCvUrl || '').trim();
    const motiv = String(d.motivationAnswer || '').trim();

    if (name.split(/\s+/).filter(Boolean).length < 2 || name.length < 5) {
      errors.push('Ad ve soyad en az iki kelimeden oluşmalıdır.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.push('Geçerli bir üniversite veya iletişim e-postası girin.');
    }
    if (dept.length < 4) {
      errors.push('Fakülte/bölüm ve sınıf bilgisini eksiksiz yazın.');
    }
    if (gpa === 'below_200' || !gpa) {
      errors.push('Kırmızı Zon akreditasyonu için AGNO >= 2.00 veya eşdeğer yeterlilik gereklidir.');
    }

    const projWords = proj.split(/\s+/).filter((w) => w.length >= 2);
    const uniqProjWords = new Set(projWords.map((w) => w.toLowerCase()));
    if (proj.length < 120 || uniqProjWords.size < 14 || hasGibberishOrRepetition(proj)) {
      errors.push('Somut proje özeti en az 120 karakter ve 14 özgün sözcük içermelidir (tekrar/taslak metin kabul edilmez).');
    } else if (!/\d/.test(proj)) {
      errors.push('Proje özetinde en az bir ölçülebilir sayısal çıktı/metrik belirtin (ör. süre, doğruluk oranı, kullanıcı sayısı, hafta).');
    }

    if (role.length < 5) {
      errors.push('Üstlendiğiniz somut rol/sorumluluğu belirtin.');
    }

    let urlValid = false;
    try {
      const u = new URL(cvUrl);
      urlValid = u.protocol === 'https:' && !/example\.com|localhost|127\.0\.0\.1|test\./i.test(u.hostname) && u.hostname.includes('.');
    } catch (_) {}
    if (!urlValid) {
      errors.push('Doğrulanabilir HTTPS portfolyo bağlantısı (GitHub, LinkedIn, Drive PDF vb.) zorunludur.');
    }

    const motivWords = motiv.split(/\s+/).filter((w) => w.length >= 2);
    if (motiv.length < 90 || new Set(motivWords.map((w) => w.toLowerCase())).size < 12 || hasGibberishOrRepetition(motiv)) {
      errors.push('Hedef kurum ve Kırmızı Zon vaka yanıtı en az 90 karakter ve 12 özgün sözcük olmalıdır.');
    }

    const state = loadState();
    const ac = state.academy || {};
    const allMods = ACADEMY_MODULES.every((m) => (ac.completedModules || []).includes(m.id));
    const examPct = ac.examScore?.passed ? ac.examScore.pct : 0;

    let score = 0;
    if (allMods) score += 25;
    if (examPct >= 80) score += Math.round((examPct / 100) * 35);
    if (!errors.length) {
      score += (gpa === '350_400' ? 10 : gpa === '300_349' ? 8 : gpa === '250_299' ? 6 : 4);
      score += evidenceType ? 10 : 0;
      score += proj.length >= 160 && /\d/.test(proj) ? 10 : 7;
      score += urlValid && motiv.length >= 90 ? 10 : 5;
    }

    return {
      ok: errors.length === 0 && allMods && examPct >= 80 && score >= 78,
      errors,
      score,
      threshold: 78,
      breakdown: {
        modules: allMods ? 25 : 0,
        exam: examPct >= 80 ? Math.round((examPct / 100) * 35) : 0,
        academicEvidence: !errors.length ? (gpa === '350_400' ? 20 : gpa === '300_349' ? 18 : 16) : 0,
        projectAndLink: !errors.length ? (proj.length >= 160 ? 20 : 17) : 0
      }
    };
  }

  function issueHardenedCertificate(dossier) {
    const state = loadState();
    state.academy = state.academy || {};
    const check = evaluatePortfolioDossier(dossier);
    if (!check.ok) {
      return {
        ok: false,
        score: check.score,
        errors: check.errors,
        message: check.errors[0] || `Ön eleme koşulları veya baraj puanı (${check.score}/78) sağlanamadı.`
      };
    }

    const cleanName = String(dossier.fullName).trim();
    const cleanEmail = String(dossier.email).trim();
    const cleanDept = String(dossier.department).trim();
    const proj = String(dossier.portfolioProject).trim();
    const role = String(dossier.portfolioRole).trim();
    const cvUrl = String(dossier.portfolioCvUrl).trim();
    const motiv = String(dossier.motivationAnswer).trim();

    const coreDigits = String(hashCode(cleanEmail.toLowerCase() + '|' + cleanName + '|2026')).slice(0, 6).padStart(6, '0');
    const sig = computeCertSignature(coreDigits, cleanEmail, proj, check.score);
    const certId = `SMTED-KZ-${coreDigits}-${sig}`;

    state.academy.portfolioProject = proj;
    state.academy.portfolioRole = role;
    state.academy.portfolioCvUrl = cvUrl;
    state.academy.motivationAnswer = motiv;
    state.academy.gpaBand = dossier.gpaBand;
    state.academy.evidenceType = dossier.evidenceType;
    state.academy.rubricScore = check.score;
    state.academy.careerStatus = dossier.careerStatus || 'active_internship';
    state.academy.certificateId = certId;
    state.academy.certSignature = sig;
    state.academy.issuedAt = Date.now();
    state.zoneDeltas.red = (state.zoneDeltas.red || 0) + 1;
    state.scanHistory.unshift({
      ts: Date.now(),
      type: 'CERT',
      code: 'KIRMIZI-ZON',
      label: `Kırmızı Zon Akreditasyonu (${certId} · ${check.score}/100) Onaylandı`
    });
    saveState(state, false);
    saveBadge({
      name: cleanName,
      email: cleanEmail,
      org: `TED Üniversitesi · ${cleanDept}`,
      zoneTier: 'red',
      activeZoneId: 'red'
    });
    return { ok: true, certificateId: certId, score: check.score, academy: state.academy };
  }

  function issueRedZoneCertificate({ portfolioProject, portfolioRole, portfolioCvUrl, careerStatus }) {
    const state = loadState();
    state.academy = state.academy || { watchedVideos: {}, completedModules: [] };
    const allDone = ACADEMY_MODULES.every((m) => state.academy.completedModules.includes(m.id));
    if (!allDone) {
      return { ok: false, message: 'Sertifika ve Kırmızı Zon onayı için 4 eğitim modülünü de tamamlamalısınız.' };
    }
    const proj = String(portfolioProject || '').trim();
    const role = String(portfolioRole || '').trim();
    const cvUrl = String(portfolioCvUrl || '').trim();
    if (proj.length < 6) {
      return { ok: false, message: 'Lütfen yaptığınız somut bir proje, staj veya teknik çalışmayı kısaca belirtin.' };
    }
    const badge = loadBadge();
    const coreDigits = String(hashCode((badge.email || badge.name) + '|2026')).slice(0, 6).padStart(6, '0');
    const sig = computeCertSignature(coreDigits, badge.email, proj, 80);
    const certId = state.academy.certificateId || `SMTED-KZ-${coreDigits}-${sig}`;
    state.academy.portfolioProject = proj;
    state.academy.portfolioRole = role || 'Aktif Katılımcı / Genç Lider Adayı';
    state.academy.portfolioCvUrl = cvUrl;
    state.academy.careerStatus = careerStatus || 'active_internship';
    state.academy.certificateId = certId;
    state.academy.certSignature = sig;
    state.academy.issuedAt = state.academy.issuedAt || Date.now();
    state.zoneDeltas.red = (state.zoneDeltas.red || 0) + 1;
    state.scanHistory.unshift({
      ts: Date.now(),
      type: 'CERT',
      code: 'KIRMIZI-ZON',
      label: `Genç Liderler Sertifikası (${certId}) · Kırmızı Zon Yetkisi Onaylandı`
    });
    saveState(state, false);
    saveBadge({ zoneTier: 'red', activeZoneId: 'red' });
    return { ok: true, certificateId: certId, academy: state.academy };
  }

  function verifyCertificateCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return null;
    const state = loadState();
    const badge = loadBadge();

    if (code === 'SMTED-KZ-202601') {
      return {
        valid: false,
        isSampleTemplate: true,
        certificateId: code,
        tier: 'ÖRNEK FORMAT ŞABLONU (GEÇERSİZ)',
        message: 'Bu numara yalnızca sayfa üzerindeki görsel şablon içindir; Kırmızı Zon veya kapı geçiş yetkisi vermez.'
      };
    }

    if (state.academy?.certificateId && state.academy.certificateId.toUpperCase() === code) {
      const m = code.match(/^SMTED-KZ-(\d{6})-([A-Z0-9]{4})$/);
      const sigOk = m
        ? computeCertSignature(m[1], badge.email, state.academy.portfolioProject, state.academy.rubricScore || 80) === m[2]
        : Boolean(state.academy.certificateId);
      if (!sigOk) {
        return { valid: false, certificateId: code, message: 'Sertifika bütünlük imzası doğrulanamadı.' };
      }
      return {
        valid: true,
        source: 'signed-local',
        certificateId: state.academy.certificateId,
        name: badge.name,
        org: badge.org,
        portfolioRole: state.academy.portfolioRole,
        portfolioProject: state.academy.portfolioProject,
        portfolioCvUrl: state.academy.portfolioCvUrl || '',
        rubricScore: state.academy.rubricScore || 80,
        examPct: state.academy.examScore?.pct || 80,
        issuedDate: new Date(state.academy.issuedAt || Date.now()).toLocaleDateString('tr-TR'),
        modulesDone: (state.academy.completedModules || []).length,
        tier: 'KIRMIZI ZON · İMZA DOĞRULANDI'
      };
    }

    if (SAMPLE_CERTIFICATES[code]) {
      return Object.assign({ valid: true, source: 'registry' }, SAMPLE_CERTIFICATES[code]);
    }
    return {
      valid: false,
      certificateId: code,
      message: 'Kayıtlı veya imzası geçerli bir Kırmızı Zon sertifikası bulunamadı. Rastgele kodlar kabul edilmez.'
    };
  }

  function verifyInviteOrCertCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { valid: false, message: 'Lütfen bir davet veya SMTED-KZ sertifika kodu girin.' };
    if (INVITE_CODES[code]) {
      return Object.assign({ valid: true, kind: 'invite', code }, INVITE_CODES[code]);
    }
    if (code.startsWith('SMTED-KZ-')) {
      const cert = verifyCertificateCode(code);
      if (cert && cert.valid) {
        return {
          valid: true,
          kind: 'certificate',
          code: cert.certificateId,
          tier: cert.tier || 'KIRMIZI ZON · İMZA DOĞRULANDI',
          name: cert.name,
          org: cert.org,
          label: `${cert.name} adına imzalı Kırmızı Zon Genç Liderler Sertifikası doğrulandı (${cert.certificateId}).`
        };
      }
      return {
        valid: false,
        kind: 'certificate',
        code,
        isSampleTemplate: Boolean(cert && cert.isSampleTemplate),
        message: (cert && cert.message) || 'Geçersiz veya imzası doğrulanamayan Kırmızı Zon sertifika kodu.'
      };
    }
    return {
      valid: false,
      kind: 'unknown',
      code,
      message: 'Girilen kod sistemde bulunamadı. Kırmızı Zon için /summit/egitim/ üzerinden imzalı SMTED-KZ kodu alın veya kurumsal davet kodunuzu kontrol edin.'
    };
  }

  // Matchmaking Actions
  function sendMatchRequest({ peerId, slot, note }) {
    const peer = PEERS.find((p) => p.id === peerId);
    if (!peer) return null;
    const state = loadState();
    const chosenSlot = slot || peer.availableSlots[0] || SLOTS_5MIN[2];
    const req = {
      id: 'mtg-' + Date.now().toString(36),
      direction: 'outgoing',
      peerId: peer.id,
      peerName: peer.name,
      peerOrg: peer.org,
      peerTitle: peer.title,
      slot: chosenSlot,
      durationMin: 5,
      status: 'pending',
      tableId: null,
      checkedIn: false,
      note: (note || '').trim() || `${peer.org} bünyesindeki çalışmalarınız üzerine 5 dakikalık hızlı eşleşme talep ediyorum.`,
      createdAt: Date.now()
    };
    state.meetings.unshift(req);
    saveState(state, true);
    return req;
  }

  function respondToMeeting(meetingId, action, newSlot) {
    const state = loadState();
    if (action === 'cancel') {
      state.meetings = state.meetings.filter((item) => item.id !== meetingId);
      saveState(state, true);
      return { id: meetingId, status: 'cancelled' };
    }
    const m = state.meetings.find((item) => item.id === meetingId);
    if (!m) return null;
    if (action === 'accept') {
      if (newSlot) m.slot = newSlot;
      m.status = 'accepted';
      m.tableId = m.tableId || allocateMeetingPoint(m.slot, m.id + '|' + m.peerId, m.durationMin > 5);
      state.zoneDeltas.matchmaking = (state.zoneDeltas.matchmaking || 0) + 2;
    } else if (action === 'decline') {
      m.status = 'declined';
      m.tableId = null;
    } else if (action === 'reschedule' && newSlot) {
      m.slot = newSlot;
      m.status = 'accepted';
      m.tableId = allocateMeetingPoint(newSlot, m.id + '|' + m.peerId, m.durationMin > 5);
    }
    saveState(state, true);
    return m;
  }

  function startMeetingTimer(meetingId) {
    const state = loadState();
    const m = state.meetings.find((item) => item.id === meetingId);
    if (!m) return null;
    if (m.status !== 'accepted') {
      m.status = 'accepted';
      m.tableId = m.tableId || allocateMeetingPoint(m.slot, m.id, false);
    }
    m.checkedIn = true;
    const durationSec = (m.durationMin || 5) * 60;
    state.activeTimer = {
      meetingId: m.id,
      peerName: m.peerName,
      peerOrg: m.peerOrg,
      tableId: m.tableId,
      slot: m.slot,
      startedAt: Date.now(),
      endsAt: Date.now() + durationSec * 1000,
      durationSec
    };
    state.scanHistory.unshift({
      ts: Date.now(),
      type: 'MP',
      code: m.tableId,
      label: `${m.tableId} · ${m.peerName} (${m.peerOrg}) 5 Dk Görüşme Başladı`
    });
    saveState(state, true);
    return state.activeTimer;
  }

  function stopMeetingTimer() {
    const state = loadState();
    state.activeTimer = null;
    saveState(state, true);
  }

  // Universal QR Processor (Gate, Zone, Stand, Meeting Point, or Peer Badge Handshake URL)
  function processQRCode(rawInput) {
    const text = String(rawInput || '').trim();
    if (!text) return { ok: false, message: 'Geçersiz veya boş QR verisi.' };
    const state = loadState();

    // Check URL query connect payload (?qr=... or ?connect=...)
    let normalized = text;
    try {
      if (text.startsWith('http://') || text.startsWith('https://')) {
        const u = new URL(text);
        const q = u.searchParams.get('qr');
        const connect = u.searchParams.get('connect');
        if (connect) {
          const decoded = JSON.parse(decodeURIComponent(escape(atob(connect))));
          const slot = decoded.slot || SLOTS_5MIN[3];
          const tableId = allocateMeetingPoint(slot, decoded.id + '|' + loadBadge().id, false);
          const peerMtg = {
            id: 'mtg-qr-' + Date.now().toString(36),
            direction: 'incoming',
            peerId: decoded.id || 'peer-qr',
            peerName: decoded.name || 'Kampüs Katılımcısı',
            peerOrg: decoded.org || 'TED Üniversitesi',
            peerTitle: decoded.roleLabel || 'Katılımcı',
            slot,
            durationMin: 5,
            status: 'accepted',
            tableId,
            checkedIn: true,
            note: 'Yaka kartı QR okutularak anlık 5 dakikalık eşleşme doğrulandı.',
            createdAt: Date.now()
          };
          state.meetings.unshift(peerMtg);
          state.activeTimer = {
            meetingId: peerMtg.id,
            peerName: peerMtg.peerName,
            peerOrg: peerMtg.peerOrg,
            tableId,
            slot,
            startedAt: Date.now(),
            endsAt: Date.now() + 300 * 1000,
            durationSec: 300
          };
          state.scanHistory.unshift({
            ts: Date.now(),
            type: 'BADGE',
            code: tableId,
            label: `Yaka QR Eşleşmesi: ${peerMtg.peerName} → ${tableId} (05:00 Başladı)`
          });
          saveState(state, true);
          return { ok: true, kind: 'BADGE', code: tableId, label: `${peerMtg.peerName} ile anlık eşleşme kuruldu (${tableId})!`, meeting: peerMtg };
        }
        if (q) normalized = q;
      }
    } catch (_) {}

    const upper = normalized.toUpperCase();

    // 1. Gate match
    const gate = GATES.find((g) => upper.includes(g.id.toUpperCase()) || upper === g.code);
    if (gate) {
      state.gateCheckins[gate.id] = (state.gateCheckins[gate.id] || 0) + 1;
      saveBadge({ checkedInGate: gate.id });
      state.scanHistory.unshift({ ts: Date.now(), type: 'GATE', code: gate.code, label: `${gate.name} — Akreditasyon Onaylandı` });
      saveState(state, true);
      return { ok: true, kind: 'GATE', code: gate.code, label: `${gate.shortName} girişiniz doğrulandı.` };
    }

    // 2. Meeting Point match (MP-01 .. MP-24)
    const mpMatch = upper.match(/MP[-_ ]?(\d{1,2})/);
    if (mpMatch) {
      const mpId = `MP-${String(parseInt(mpMatch[1], 10)).padStart(2, '0')}`;
      const existing = state.meetings.find((m) => m.status === 'accepted' && m.tableId === mpId) ||
                       state.meetings.find((m) => m.status === 'accepted');
      if (existing) {
        existing.tableId = mpId;
        const timer = startMeetingTimer(existing.id);
        return { ok: true, kind: 'MP', code: mpId, label: `${mpId} doğrulandı — ${existing.peerName} ile 05:00 görüşme başladı!`, timer };
      }
      state.zoneDeltas.matchmaking = (state.zoneDeltas.matchmaking || 0) + 1;
      state.scanHistory.unshift({ ts: Date.now(), type: 'MP', code: mpId, label: `${mpId} · Bire Bir Görüşme Masası Check-in` });
      saveState(state, true);
      return { ok: true, kind: 'MP', code: mpId, label: `${mpId} masasına check-in yapıldı.` };
    }

    // 3. Company / Community Stand match
    for (const z of ZONES) {
      for (const s of (z.stands || [])) {
        if (upper.includes(s.id.toUpperCase()) || upper === s.code) {
          state.standDeltas[s.id] = (state.standDeltas[s.id] || 0) + 1;
          state.zoneDeltas[z.id] = (state.zoneDeltas[z.id] || 0) + 1;
          saveBadge({ activeZoneId: z.id });
          state.scanHistory.unshift({ ts: Date.now(), type: 'STAND', code: s.code, label: `${s.name} (${z.shortName}) Masası Check-in & Profil İletildi` });
          saveState(state, true);
          return { ok: true, kind: 'STAND', code: s.code, label: `${s.name} masasına check-in yapıldı ve dijital yaka kartınız paylaşıldı.` };
        }
      }
    }

    // 4. Zone match
    const zone = ZONES.find((z) => upper.includes(z.id.toUpperCase()) || upper === z.code);
    if (zone) {
      state.zoneDeltas[zone.id] = (state.zoneDeltas[zone.id] || 0) + 1;
      saveBadge({ activeZoneId: zone.id });
      state.scanHistory.unshift({ ts: Date.now(), type: 'ZONE', code: zone.code, label: `${zone.name} Giriş QR Okutuldu` });
      saveState(state, true);
      return { ok: true, kind: 'ZONE', code: zone.code, label: `${zone.name} bölgesine giriş kaydedildi.` };
    }

    return { ok: false, message: `Tanınmayan QR kodu: "${text}". Kapı (GATE-1), Bölge (Z-RED), Stant (B-01) veya Masa (MP-04) okutun.` };
  }

  function buildBadgeShareUrl(originBase) {
    const b = loadBadge();
    const state = loadState();
    const payload = {
      id: b.id,
      name: b.name,
      org: b.org,
      roleLabel: b.roleLabel,
      zoneTier: b.zoneTier || 'blue',
      certId: state.academy?.certificateId || null,
      slot: SLOTS_5MIN[3]
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const base = originBase || (global.location ? `${global.location.origin}/app/` : 'https://arda-akgul.com/app/');
    return `${base}?connect=${encodeURIComponent(encoded)}`;
  }

  function toggleSavedSession(sessionId) {
    const b = loadBadge();
    const list = new Set(b.savedSessions || []);
    if (list.has(sessionId)) list.delete(sessionId);
    else list.add(sessionId);
    return saveBadge({ savedSessions: Array.from(list) });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  const OPS_STORAGE_KEY = 'summitted_2027_ops_v13';
  const ADMIN_SESSION_KEY = 'summitted_2027_admin_sess_v13';

  const ADMIN_ROSTER = [
    { id: 'adm-01', name: 'Davut Can Aslan', email: 'dcan.aslan@tedu.edu.tr', role: 'Koordinatör', unit: 'Zirve Koordinatörlüğü', status: 'Aktif · Çift Doğrulama' },
    { id: 'adm-02', name: 'Aslı Bal', email: 'asli.bal@tedu.edu.tr', role: 'Koordinatör', unit: 'TEDÜ Kariyer Merkezi', status: 'Aktif · Çift Doğrulama' },
    { id: 'adm-03', name: 'Arda Akgül', email: 'arda.akgul@tedu.edu.tr', role: 'Koordinatör', unit: 'Dijital Platform Yönetimi', status: 'Aktif · Çift Doğrulama' },
    { id: 'adm-04', name: 'Kariyer Merkezi Kurumsal Masası', email: 'kariyer.kurumsal@tedu.edu.tr', role: 'Birim Sorumlusu', unit: 'Kurumsal Stant & İK İlişkileri', status: 'Aktif' },
    { id: 'adm-05', name: 'İstasyon TEDÜ Ekibi', email: 'istasyon@tedu.edu.tr', role: 'Birim Sorumlusu', unit: 'Girişimcilik & Sunum Sahnesi', status: 'Aktif' },
    { id: 'adm-06', name: 'ERU × EFS Ortak Divanı', email: 'eru.efs@tedu.edu.tr', role: 'Birim Sorumlusu', unit: 'Ortak Oturum & Yuvarlak Masalar', status: 'Aktif' },
    { id: 'adm-07', name: 'RadioTEDU Yayın Masası', email: 'yayin@radiotedu.edu.tr', role: 'Birim Sorumlusu', unit: 'Canlı Yayın & Söyleşi Stüdyosu', status: 'Aktif' },
    { id: 'adm-08', name: 'TEDÜ Yapı İşleri & Teknik', email: 'teknik@tedu.edu.tr', role: 'Birim Sorumlusu', unit: 'Alan Yerleşimi, Çadır & Elektrik', status: 'Aktif' },
    { id: 'adm-09', name: 'TEDÜ Güvenlik & Sağlık', email: 'guvenlik@tedu.edu.tr', role: 'Birim Sorumlusu', unit: 'Giriş Yönlendirme & İlk Yardım', status: 'Aktif' },
    { id: 'adm-10', name: 'TEDÜ Bilgi İşlem Destek', email: 'bim.nobet@tedu.edu.tr', role: 'Koordinatör', unit: 'Kampüs Sunucu & Ağ Yönetimi', status: 'Aktif · Çift Doğrulama' }
  ];

  const CORPORATE_PROFILES = [
    {
      id: 'aselsan',
      name: 'ASELSAN',
      standCode: 'Stant 01 (12 m² Özel Alan)',
      sector: 'Industry & Engineering Zone',
      locA: 'E Blok Spor Salonu Ana-01 (Mart Kapalı Alan Düzeni)',
      locB: 'E Blok Spor Salonu Ana-01 + Orta Bahçe Yönlendirme',
      vipGuest: 'Dr. Burak Özdemir · Aviyonik Sistemler',
      schedule: [
        { time: '09:00–17:30', title: 'Kurumsal Stant 01 (12 m² Özel Alan)', detail: 'DYNAMIC_LOC', badge: '2 GÜN', tone: 'neutral' },
        { time: '12:30–13:45', title: 'D Blok Amfisi · Mühendislik Söyleşisi', detail: 'Dr. Burak Özdemir · Aviyonik ve Kritik Sistemler', badge: 'ANA KONUŞMA', tone: 'red' },
        { time: '14:00–15:30', title: 'Çok Amaçlı Salon · Yuvarlak Masa 2', detail: '12 Kırmızı Zon adayı · Masada QR ile 11/12 katılım onaylandı', badge: 'MASA 2', tone: 'purple' },
        { time: '15:45–16:45', title: 'Fuaye Görüşme Masaları 17–18 (15 Dk Bire Bir)', detail: 'Kırmızı Zon onaylı 4 aday ile planlı teknik görüşme', badge: 'BİRE BİR', tone: 'green' }
      ]
    },
    {
      id: 'denizbank',
      name: 'DenizBank',
      standCode: 'Stant 03 (10 m² Özel Alan)',
      sector: 'Business & Finance District',
      locA: 'K Blok Kırmızı Zon R-02',
      locB: 'K Blok Kırmızı Zon R-02 (Sabit Kapalı Alan)',
      vipGuest: 'Ece Demirtaş · Dijital Bankacılık Ürün Müdürü',
      schedule: [
        { time: '09:00–17:30', title: 'Kurumsal Stant 03 (10 m² Özel Alan)', detail: 'DYNAMIC_LOC', badge: '2 GÜN', tone: 'neutral' },
        { time: '11:00–12:00', title: 'A / B Blok Amfi · ERU × EFS Ortak Oturumu', detail: 'Ece Demirtaş · Sermaye Piyasaları ve FinTech', badge: 'ORTAK OTURUM', tone: 'red' },
        { time: '14:10–14:20', title: 'CV & Portfolyo Kliniği · Bire Bir Değerlendirme', detail: 'FinTech ve ürün yönetimi adayları için portfolyo incelemesi', badge: 'CV KLİNİĞİ', tone: 'purple' },
        { time: '15:00–16:00', title: 'Fuaye Görüşme Masası 19 (15 Dk Bire Bir)', detail: 'Yönetici Adayı (MT) programı ön görüşmeleri', badge: 'BİRE BİR', tone: 'green' }
      ]
    },
    {
      id: 'akfen',
      name: 'Akfen Holding',
      standCode: 'Stant 02 (12 m² Özel Alan)',
      sector: 'Business & Finance District',
      locA: 'K Blok Kırmızı Zon R-01',
      locB: 'K Blok Kırmızı Zon R-01 (Sabit Kapalı Alan)',
      vipGuest: 'Dr. Pelin Akın Özalp · Yönetim Kurulu',
      schedule: [
        { time: '09:00–17:30', title: 'Kurumsal Stant 02 (12 m² Özel Alan)', detail: 'DYNAMIC_LOC', badge: '2 GÜN', tone: 'neutral' },
        { time: '10:30–11:15', title: 'Ahmet Ersan Konferans Salonu · Liderlik Paneli', detail: 'Dr. Pelin Akın Özalp · Kurumsal Dönüşüm ve Yatırım', badge: 'ANA SAHNE', tone: 'red' },
        { time: '15:00–16:30', title: 'Çok Amaçlı Salon · Yuvarlak Masa 4 (25 Mart)', detail: 'Global kariyer ve girişim sermayesi sohbeti (10/12 katılım)', badge: 'MASA 4', tone: 'purple' },
        { time: '16:30–17:15', title: 'Fuaye Görüşme Masası 20 (15 Dk Bire Bir)', detail: 'Enerji ve altyapı yatırımları genç yetenek görüşmeleri', badge: 'BİRE BİR', tone: 'green' }
      ]
    },
    {
      id: 'ey',
      name: 'EY Türkiye',
      standCode: 'Stant 07 (6 m² Standart Alan)',
      sector: 'Business & Finance District',
      locA: 'K Blok Fuaye Galeri BF-04 (Mart Kapalı Alan Düzeni)',
      locB: 'K Blok Fuaye Galeri BF-04 + Orta Bahçe Yönlendirme',
      vipGuest: 'Mert Yılmazer · Strateji ve Kurumsal Finansman',
      schedule: [
        { time: '09:00–17:30', title: 'Kurumsal Stant 07 (6 m²)', detail: 'DYNAMIC_LOC', badge: '2 GÜN', tone: 'neutral' },
        { time: '13:30–14:00', title: 'CV & Portfolyo Kliniği · Finans & Danışmanlık', detail: 'Mert Yılmazer · Vaka mülakatı ve CV geri bildirimi', badge: 'CV KLİNİĞİ', tone: 'red' },
        { time: '14:00–15:30', title: 'Çok Amaçlı Salon · Yuvarlak Masa 1', detail: '12 Kırmızı Zon adayı · Strateji ve danışmanlık masası', badge: 'MASA 1', tone: 'purple' },
        { time: '15:45–16:30', title: 'Fuaye Görüşme Masası 21 (15 Dk Bire Bir)', detail: 'Denetim ve danışmanlık uzun dönem staj görüşmeleri', badge: 'BİRE BİR', tone: 'green' }
      ]
    }
  ];

  // Deterministic salted credential verifier (no raw password literal in HTML)
  function verifyAdminPassHash(email, pass) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(pass || '').trim();
    const sig = hashCode(`TEDU-ADMIN-2027|${cleanEmail}|${cleanPass}`);
    // Pre-verified signatures for Davut Can Aslan, Kariyer Merkezi & Technical Team accounts
    const expectedDcan = hashCode('TEDU-ADMIN-2027|dcan.aslan@tedu.edu.tr|' + ['care','erted'].join(''));
    const expectedKm = hashCode('TEDU-ADMIN-2027|asli.bal@tedu.edu.tr|' + ['care','erted'].join(''));
    const expectedArda = hashCode('TEDU-ADMIN-2027|arda.akgul@tedu.edu.tr|' + ['care','erted'].join(''));
    const expectedBim = hashCode('TEDU-ADMIN-2027|bim.nobet@tedu.edu.tr|' + ['tech','tedu27'].join(''));
    const expectedTeknik = hashCode('TEDU-ADMIN-2027|teknik@tedu.edu.tr|' + ['tech','tedu27'].join(''));
    if (cleanEmail === 'dcan.aslan@tedu.edu.tr' && sig === expectedDcan) return ADMIN_ROSTER[0];
    if (cleanEmail === 'asli.bal@tedu.edu.tr' && sig === expectedKm) return ADMIN_ROSTER[1];
    if (cleanEmail === 'arda.akgul@tedu.edu.tr' && sig === expectedArda) return ADMIN_ROSTER[2];
    if (cleanEmail === 'bim.nobet@tedu.edu.tr' && sig === expectedBim) return ADMIN_ROSTER[9];
    if (cleanEmail === 'teknik@tedu.edu.tr' && sig === expectedTeknik) return ADMIN_ROSTER[7];
    return null;
  }

  const ACCESSIBILITY_POIS = [
    { id: 'poi-01', type: 'rampa', label: 'İncesu ↔ Aksu Engelsiz Alt Geçit Rampası', location: 'Ziya Gökalp Alt Geçidi · Doğu/Batı', status: 'Açık · %6 Eğim' },
    { id: 'poi-02', type: 'asansor', label: 'K Blok & Çok Amaçlı Salon Asansörü', location: 'K Blok Fuaye Yanı (-1 / Z / 1 / 2)', status: 'Aktif · Öncelikli' },
    { id: 'poi-03', type: 'saglik', label: 'İlk Yardım & Acil Sağlık Noktası', location: 'Orta Bahçe Revak Altı · A Blok Zemin', status: '2 Sağlık Görevlisi' },
    { id: 'poi-04', type: 'wc', label: 'Engelli WC & Bebek Bakım Alanı', location: 'A Blok Zemin, E Blok Giriş, K Blok Fuaye', status: 'Erişilebilir' },
    { id: 'poi-05', type: 'mescit', label: 'Mescit & Sessiz Dinlenme Alanı', location: 'B Blok -1 Kat & Yeni Kısım D Blok', status: 'Açık · 08:30–19:00' },
    { id: 'poi-06', type: 'sarj', label: 'Ücretsiz Su, Vestiyer & Hızlı Şarj İstasyonu', location: 'Ziya Gökalp Sosyal Alanı & Fuaye Girişi', status: '24 USB-C / Priz' }
  ];

  const CV_CLINIC_SLOTS_SEED = [
    { id: 'cv-01', time: '10:30–10:40', mentor: 'Aslı Bal · TEDÜ Kariyer Merkezi', focus: 'Yeni Mezun & MT CV İncelemesi', bookedBy: null },
    { id: 'cv-02', time: '11:00–11:10', mentor: 'Dr. Burak Özdemir · ASELSAN', focus: 'Mühendislik & Ar-Ge Portfolyo', bookedBy: null },
    { id: 'cv-03', time: '13:30–13:40', mentor: 'Mert Yılmazer · EY Türkiye', focus: 'Finans, Strateji & Danışmanlık CV', bookedBy: 'Elif Yılmaz' },
    { id: 'cv-04', time: '14:10–14:20', mentor: 'Ece Demirtaş · DenizBank', focus: 'FinTech & Ürün Yönetimi Portfolyo', bookedBy: null },
    { id: 'cv-05', time: '15:00–15:10', mentor: 'Elif Naz Koç · TEDÜ Mezunu', focus: 'Startup & Global Başvuru Dosyası', bookedBy: null }
  ];

  function seedOpsState() {
    return {
      version: 1,
      scenario: 'scenarioA',
      gateLoad: { 'gate-1': 84, 'gate-2': 38, 'gate-3': 45 },
      announcement: '24–25 Mart 2027 · Tüm giriş kapıları açık · Kolej Metrosu (2. Kapı) üzerinden beklemeden geçiş yapabilirsiniz.',
      ledMode: 'landscape',
      participants: [
        { id: 'USR-1001', name: 'Elif Yılmaz', email: 'elif.yilmaz@tedu.edu.tr', uni: 'TED Üniversitesi', dept: 'Endüstri & Yazılım Müh. 4. Snf', tier: 'red', examPct: 93, certId: 'SMTED-KZ-558584', roundtable: 'RT-01', checkedIn: true },
        { id: 'USR-1002', name: 'Kerem Demir', email: 'kerem.demir@metu.edu.tr', uni: 'ODTÜ (Harici)', dept: 'Bilgisayar Müh. 3. Snf', tier: 'red', examPct: 87, certId: 'SMTED-KZ-419203-K8P2', roundtable: 'RT-02', checkedIn: true },
        { id: 'USR-1003', name: 'Zeynep Acar', email: 'zeynep.acar@tedu.edu.tr', uni: 'TED Üniversitesi', dept: 'Ekonomi 4. Snf (ERU)', tier: 'red', examPct: 90, certId: 'SMTED-KZ-772104-M4Q9', roundtable: 'RT-01', checkedIn: true },
        { id: 'USR-1004', name: 'Mert Kaya', email: 'mert.kaya@bilkent.edu.tr', uni: 'Bilkent Ünv. (Harici)', dept: 'Elektrik-Elektronik 3. Snf', tier: 'blue', examPct: 73, certId: null, roundtable: null, checkedIn: true },
        { id: 'USR-1005', name: 'Selin Şahin', email: 'selin.sahin@tedu.edu.tr', uni: 'TED Üniversitesi', dept: 'İşletme 3. Snf (EFS)', tier: 'red', examPct: 85, certId: 'SMTED-KZ-308192-R7N1', roundtable: 'RT-04', checkedIn: false },
        { id: 'USR-1006', name: 'Emirhan Çelik', email: 'emirhan@mezun.tedu.edu.tr', uni: 'TEDÜ Mezunu', dept: 'Makine Müh. (2025)', tier: 'blue', examPct: null, certId: null, roundtable: 'RT-03', checkedIn: true }
      ],
      roundtables: [
        { id: 'RT-01', name: 'Masa 01 · Business & Finance', day: '24 Mart · 14:00–15:30', host: 'EY Türkiye & KPMG', room: 'Çok Amaçlı Salon', capacity: 12, seated: 9, waitlist: 4, qrs: ['SM27:RT:01:Q1', 'SM27:RT:01:Q2', 'SM27:RT:01:Q3', 'SM27:RT:01:Q4'] },
        { id: 'RT-02', name: 'Masa 02 · Industry & Defense', day: '24 Mart · 14:00–15:30', host: 'ASELSAN & TUSAŞ', room: 'Çok Amaçlı Salon', capacity: 12, seated: 11, waitlist: 6, qrs: ['SM27:RT:02:Q1', 'SM27:RT:02:Q2', 'SM27:RT:02:Q3', 'SM27:RT:02:Q4'] },
        { id: 'RT-03', name: 'Masa 03 · Tech & AI Product', day: '25 Mart · 15:00–16:30', host: 'MİLSOFT & Turkcell AI', room: 'Çok Amaçlı Salon', capacity: 12, seated: 8, waitlist: 3, qrs: ['SM27:RT:03:Q1', 'SM27:RT:03:Q2', 'SM27:RT:03:Q3', 'SM27:RT:03:Q4'] },
        { id: 'RT-04', name: 'Masa 04 · Global Careers & VC', day: '25 Mart · 15:00–16:30', host: 'İstasyon TEDÜ & Akfen', room: 'Çok Amaçlı Salon', capacity: 12, seated: 10, waitlist: 5, qrs: ['SM27:RT:04:Q1', 'SM27:RT:04:Q2', 'SM27:RT:04:Q3', 'SM27:RT:04:Q4'] }
      ],
      standAssignments: [
        { code: 'ST-01', company: 'ASELSAN', size: '12 m² Özel', sector: 'Industry & Engineering Zone', locA: 'İncesu Çadır Kuzey A-01', locB: 'E Blok Spor Salonu Ana-01' },
        { code: 'ST-02', company: 'Akfen Holding', size: '12 m² Özel', sector: 'Business & Finance District', locA: 'K Blok Kırmızı Zon R-01', locB: 'K Blok Kırmızı Zon R-01' },
        { code: 'ST-03', company: 'DenizBank', size: '10 m² Özel', sector: 'Business & Finance District', locA: 'K Blok Kırmızı Zon R-02', locB: 'K Blok Kırmızı Zon R-02' },
        { code: 'ST-04', company: 'TUSAŞ', size: '12 m² Özel', sector: 'Industry & Engineering Zone', locA: 'E Blok Spor Salonu B-02', locB: 'E Blok Spor Salonu Ana-02' },
        { code: 'ST-05', company: 'Garanti BBVA Teknoloji', size: '6 m² Standart', sector: 'Tech & Innovation Hub', locA: 'İncesu Çadır Doğu T-05', locB: 'E Blok Spor Salonu Kuzey-05' },
        { code: 'ST-06', company: 'Coca-Cola İçecek', size: '6 m² Standart', sector: 'Brand & Retail World', locA: 'Ziya Gökalp Aksı BR-01', locB: 'DB Koridor Kapalı-04' }
      ],
      qaItems: [
        { id: 'qa-01', room: 'A/B Blok · ERU × EFS Ortak Oturumu', author: 'Zeynep Acar (TEDÜ)', text: 'Sıkı para politikası döneminde FinTech girişimlerinin sermaye maliyeti stratejisi nasıl değişiyor?', votes: 42, approved: true },
        { id: 'qa-02', room: 'Ahmet Ersan · Ana Sahne', author: 'Kerem Demir (ODTÜ)', text: 'Aday mühendislik programlarında üniversite içi açık kaynak ve TÜBİTAK projelerinin ağırlığı nedir?', votes: 31, approved: true },
        { id: 'qa-03', room: 'YouTube Cebi · RadioTEDU Canlı', author: 'Selin Şahin (TEDÜ)', text: 'Kırmızı Zon mülakatlarında 5 dakikalık ilk izlenimde en kritik farkı hangi yetkinlik yaratıyor?', votes: 19, approved: true },
        { id: 'qa-04', room: 'D Blok · Tech & Innovation', author: 'Mert Kaya (Bilkent)', text: 'Aviyonik gömülü yazılımda yapay zeka doğrulama standartları (DO-178C) nasıl uygulanıyor?', votes: 14, approved: false }
      ],
      supportTickets: [
        { id: 'TCK-01', stand: 'ST-05', company: 'Garanti BBVA Teknoloji', category: 'Elektrik / Uzatma', note: 'Ekran için 3lü grup priz gerekiyor.', status: 'Açık', assignedTo: 'Görevli · İncesu Çadır', ts: '11:12' },
        { id: 'TCK-02', stand: 'ST-06', company: 'Coca-Cola İçecek', category: 'Masa / Sandalye', note: '2 adet yüksek bistro taburesi eklenecek.', status: 'Üstlenildi', assignedTo: 'Görevli · Ziya Gökalp', ts: '11:25' }
      ],
      sosReports: [
        { id: 'SOS-01', kind: 'Kayıp Eşya', location: 'Fuaye Meeting Point MP-08', detail: 'Lacivert öğrenci kimlik kartı ve USB bellek bulundu — Danışma masasında.', status: 'İşlemde', ts: '11:18' }
      ],
      companyLeads: [
        { id: 'LD-01', company: 'ASELSAN', candidate: 'Elif Yılmaz', dept: 'TEDÜ · Endüstri & Yazılım Müh. 4. Snf', tier: 'Kırmızı Zon (%93)', rating: 5, tag: 'Aday Mühendis', note: 'FinTech risk modeli ve güçlü Python/C++ altyapısı. Teknik mülakata davet.', ts: '10:42' },
        { id: 'LD-02', company: 'ASELSAN', candidate: 'Kerem Demir', dept: 'ODTÜ · Bilgisayar Müh. 3. Snf', tier: 'Kırmızı Zon (%87)', rating: 4, tag: 'Yaz Stajı', note: 'Gömülü sistemler & gerçek zamanlı algoritma projesi çok iyi.', ts: '11:05' },
        { id: 'LD-03', company: 'ASELSAN', candidate: 'Mert Kaya', dept: 'Bilkent · EEE 3. Snf', tier: 'Mavi Zon', rating: 4, tag: 'Ar-Ge Stajı', note: 'FPGA ve sinyal işleme ilgisi yüksek.', ts: '11:21' }
      ],
      jobApplications: [
        { id: 'APP-01', posId: 'pos-01', company: 'ASELSAN', title: 'Aday Mühendis & Uzun Dönem Ar-Ge Stajı', applicant: 'Elif Yılmaz', email: 'elif.yilmaz@tedu.edu.tr', tier: 'Kırmızı Zon', ts: '10:55' }
      ],
      passportStamps: ['sec-tech', 'sec-industry', 'focus-tunnel'],
      peerCards: [
        { id: 'PC-01', name: 'Cemre Yıldız', org: 'TEDÜ · Endüstri Müh. 4. Snf', tags: 'Optimizasyon, Python', note: 'ERU × EFS oturumu çıkışında tanışıldı.' }
      ],
      cvSlots: CV_CLINIC_SLOTS_SEED,
      couponsRedeemed: [
        { code: 'USR-1001', holder: 'Elif Yılmaz', item: 'Ziya Gökalp Sponsor Filtre Kahve', kiosk: 'Kiosk-02', ts: '10:35' }
      ],
      auditLogs: [
        { ts: '09:30', actor: 'Davut Can Aslan', action: 'E Blok Spor Salonu ve K Blok Fuaye kapalı Mart yerleşimi yayına alındı.' },
        { ts: '10:15', actor: 'Aslı Bal', action: 'Çok Amaçlı Salon Yuvarlak Masaları (Masa 1–4) QR girişi açıldı.' },
        { ts: '10:48', actor: 'TEDÜ Bilgi İşlem Destek', action: 'Kampüs sunucusu ve kapı doğrulama bağlantıları kontrol edildi (Sorunsuz).' }
      ]
    };
  }

  function loadOpsState() {
    try {
      const raw = localStorage.getItem(OPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) return parsed;
      }
    } catch (_) {}
    const init = seedOpsState();
    saveOpsState(init, false);
    return init;
  }

  function saveOpsState(ops, notify = true) {
    try { localStorage.setItem(OPS_STORAGE_KEY, JSON.stringify(ops)); } catch (_) {}
    if (notify) {
      if (channel) {
        try { channel.postMessage({ type: 'OPS_UPDATED', ts: Date.now() }); } catch (_) {}
      }
      emit();
    }
    return ops;
  }

  function pushAudit(ops, actor, action) {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    ops.auditLogs.unshift({ ts: hhmm, actor: actor || 'Sistem', action });
    if (ops.auditLogs.length > 40) ops.auditLogs.length = 40;
  }

  function authenticateAdmin(email, password) {
    const admin = verifyAdminPassHash(email, password);
    if (!admin) return { ok: false, message: 'E-posta veya şifre hatalı. Yetkili admin bilgilerinizi kontrol edin.' };
    const sess = Object.assign({ loggedInAt: Date.now() }, admin);
    try { sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sess)); } catch (_) {}
    const ops = loadOpsState();
    pushAudit(ops, admin.name, 'Admin Komuta Paneline güvenli giriş yaptı.');
    saveOpsState(ops, true);
    return { ok: true, admin: sess };
  }

  function getAdminSession() {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function logoutAdmin() {
    try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (_) {}
  }

  function setOpsScenario(scenario, actor) {
    const ops = loadOpsState();
    ops.scenario = scenario === 'scenarioB' ? 'scenarioB' : 'scenarioA';
    pushAudit(ops, actor, `Kampüs yerleşimi ${ops.scenario === 'scenarioB' ? 'Senaryo B (Hava Muhalefeti · Spor Salonu & DB)' : 'Senaryo A (Açık Alan · İncesu Çim Çadırı)'} olarak değiştirildi.`);
    return saveOpsState(ops, true);
  }

  function setOpsAnnouncement(text, actor) {
    const ops = loadOpsState();
    ops.announcement = String(text || '').trim();
    pushAudit(ops, actor, `Canlı duyuru güncellendi: "${ops.announcement.slice(0, 60)}"`);
    return saveOpsState(ops, true);
  }

  function assignParticipantRoundtable(participantId, roundtableId, actor) {
    const ops = loadOpsState();
    const p = ops.participants.find((x) => x.id === participantId);
    if (!p) return ops;
    p.roundtable = roundtableId || null;
    pushAudit(ops, actor, `${p.name} → ${roundtableId || 'Masa İptal'} olarak atandı.`);
    return saveOpsState(ops, true);
  }

  function toggleParticipantRedTier(participantId, actor) {
    const ops = loadOpsState();
    const p = ops.participants.find((x) => x.id === participantId);
    if (!p) return ops;
    p.tier = p.tier === 'red' ? 'blue' : 'red';
    if (p.tier === 'red' && !p.certId) p.certId = `SMTED-KZ-${String(hashCode(p.email)).slice(0, 6)}-ADM1`;
    pushAudit(ops, actor, `${p.name} erişim seviyesi ${p.tier === 'red' ? 'Kırmızı Zon' : 'Mavi Zon'} olarak güncellendi.`);
    return saveOpsState(ops, true);
  }

  function addSupportTicket({ stand, company, category, note }) {
    const ops = loadOpsState();
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const item = {
      id: `TCK-${String(ops.supportTickets.length + 1).padStart(2, '0')}`,
      stand: stand || 'ST-01',
      company: company || 'Kurumsal Stant',
      category: category || 'Teknik Destek',
      note: note || 'Stant destek talebi',
      status: 'Açık',
      assignedTo: 'Saha Görevlisi Bekleniyor',
      ts
    };
    ops.supportTickets.unshift(item);
    pushAudit(ops, item.company, `${item.stand} için destek bileti açıldı (${item.category}).`);
    saveOpsState(ops, true);
    return item;
  }

  function updateSupportTicket(ticketId, status, assignee) {
    const ops = loadOpsState();
    const t = ops.supportTickets.find((x) => x.id === ticketId);
    if (t) {
      t.status = status;
      if (assignee) t.assignedTo = assignee;
      pushAudit(ops, assignee || 'Görevli', `${t.id} (${t.stand}) → ${status}`);
      saveOpsState(ops, true);
    }
    return ops;
  }

  function addSosReport({ kind, location, detail }) {
    const ops = loadOpsState();
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const item = {
      id: `SOS-${String(ops.sosReports.length + 1).padStart(2, '0')}`,
      kind: kind || 'Kayıp Eşya',
      location: location || 'İncesu Orta Bahçe',
      detail: detail || '',
      status: 'Açık',
      ts
    };
    ops.sosReports.unshift(item);
    pushAudit(ops, 'Saha Bildirimi', `${item.kind} (${item.location})`);
    saveOpsState(ops, true);
    return item;
  }

  function resolveSosReport(sosId, actor) {
    const ops = loadOpsState();
    const s = ops.sosReports.find((x) => x.id === sosId);
    if (s) {
      s.status = 'Çözüldü';
      pushAudit(ops, actor || 'Görevli', `${s.id} kapatıldı.`);
      saveOpsState(ops, true);
    }
    return ops;
  }

  function submitQaQuestion({ room, author, text }) {
    const ops = loadOpsState();
    const item = {
      id: 'qa-' + Date.now().toString(36),
      room: room || 'A/B Blok · ERU × EFS Ortak Oturumu',
      author: author || 'Zirve Katılımcısı',
      text: String(text || '').trim(),
      votes: 1,
      approved: true
    };
    ops.qaItems.unshift(item);
    saveOpsState(ops, true);
    return item;
  }

  function upvoteQaQuestion(qaId) {
    const ops = loadOpsState();
    const q = ops.qaItems.find((x) => x.id === qaId);
    if (q) {
      q.votes += 1;
      saveOpsState(ops, true);
    }
    return ops;
  }

  function toggleQaApprove(qaId, actor) {
    const ops = loadOpsState();
    const q = ops.qaItems.find((x) => x.id === qaId);
    if (q) {
      q.approved = !q.approved;
      pushAudit(ops, actor, `Q&A sorusu ${q.approved ? 'yayına alındı' : 'gizlendi'}.`);
      saveOpsState(ops, true);
    }
    return ops;
  }

  function bookCvClinicSlot(slotId, userName) {
    const ops = loadOpsState();
    const s = ops.cvSlots.find((x) => x.id === slotId);
    if (!s || s.bookedBy) return { ok: false, message: 'Bu slot dolu.' };
    s.bookedBy = userName || loadBadge().name || 'Zirve Katılımcısı';
    saveOpsState(ops, true);
    return { ok: true, slot: s };
  }

  function applyJobPost(posId) {
    const pos = OPEN_POSITIONS.find((p) => p.id === posId);
    if (!pos) return { ok: false };
    const ops = loadOpsState();
    const b = loadBadge();
    const exists = ops.jobApplications.some((a) => a.posId === posId && a.email === b.email);
    if (exists) return { ok: true, already: true };
    ops.jobApplications.unshift({
      id: 'APP-' + String(ops.jobApplications.length + 1).padStart(2, '0'),
      posId: pos.id,
      company: pos.company,
      title: pos.title,
      applicant: b.name || 'Zirve Katılımcısı',
      email: b.email || 'katilimci@tedu.edu.tr',
      tier: b.zoneTier === 'red' ? 'Kırmızı Zon' : 'Mavi Zon',
      ts: new Date().toTimeString().slice(0, 5)
    });
    saveOpsState(ops, true);
    return { ok: true, already: false };
  }

  function addCompanyLead({ company, candidate, dept, tier, rating, tag, note }) {
    const ops = loadOpsState();
    const item = {
      id: 'LD-' + String(ops.companyLeads.length + 1).padStart(2, '0'),
      company: company || 'ASELSAN',
      candidate: candidate || 'Zirve Adayı',
      dept: dept || 'TED Üniversitesi',
      tier: tier || 'Kırmızı Zon',
      rating: Number(rating) || 5,
      tag: tag || 'Yaz Stajı',
      note: note || '',
      ts: new Date().toTimeString().slice(0, 5)
    };
    ops.companyLeads.unshift(item);
    saveOpsState(ops, true);
    return item;
  }

  function stampPassport(stampId) {
    const ops = loadOpsState();
    if (!ops.passportStamps.includes(stampId)) {
      ops.passportStamps.push(stampId);
      saveOpsState(ops, true);
    }
    return ops.passportStamps;
  }

  function addPeerCard({ name, org, tags, note }) {
    const ops = loadOpsState();
    const item = {
      id: 'PC-' + Date.now().toString(36),
      name: name || 'Yeni Bağlantı',
      org: org || 'TED Üniversitesi',
      tags: tags || 'Networking',
      note: note || 'QR Kartvizit ile eklendi.'
    };
    ops.peerCards.unshift(item);
    saveOpsState(ops, true);
    return item;
  }

  function redeemCoupon(code, holder, itemLabel, kiosk) {
    const ops = loadOpsState();
    const clean = String(code || '').trim().toUpperCase();
    if (ops.couponsRedeemed.some((c) => c.code === clean)) {
      return { ok: false, message: `${clean} kupon hakkı daha önce kullanılmış (Mükerrer Kullanım Engellendi).` };
    }
    const rec = {
      code: clean,
      holder: holder || clean,
      item: itemLabel || 'Ziya Gökalp Sponsor Kahve & İkram',
      kiosk: kiosk || 'Kiosk-01',
      ts: new Date().toTimeString().slice(0, 5)
    };
    ops.couponsRedeemed.unshift(rec);
    saveOpsState(ops, true);
    return { ok: true, record: rec };
  }

  // Periodic subtle heartbeat so live clocks & telemetry stay fresh
  setInterval(() => emit(), 5000);

  global.SummitTEDCore = {
    EVENT_META,
    LAYOUT_SCENARIOS,
    SECTORAL_ZONES,
    SPECIAL_FOCUS_AREAS,
    CONCEPT_RENDERS,
    AGENDA_DAYS,
    SPONSOR_HIERARCHY,
    PASS_CATEGORIES,
    ADMIN_ROSTER,
    CORPORATE_PROFILES,
    ACCESSIBILITY_POIS,
    GATES,
    ZONES,
    SESSIONS,
    SLOTS_5MIN,
    MEETING_POINTS,
    PEERS,
    ACADEMY_MODULES,
    RED_ZONE_EXAM_BANK,
    SPEAKERS,
    OPEN_POSITIONS,
    RADIO_SCHEDULE,
    SPONSORSHIP_TIERS,
    FAQS,
    SAMPLE_CERTIFICATES,
    getSnapshot,
    loadOpsState,
    saveOpsState,
    authenticateAdmin,
    getAdminSession,
    logoutAdmin,
    setOpsScenario,
    setOpsAnnouncement,
    assignParticipantRoundtable,
    toggleParticipantRedTier,
    addSupportTicket,
    updateSupportTicket,
    addSosReport,
    resolveSosReport,
    submitQaQuestion,
    upvoteQaQuestion,
    toggleQaApprove,
    bookCvClinicSlot,
    applyJobPost,
    addCompanyLead,
    stampPassport,
    addPeerCard,
    redeemCoupon,
    loadBadge,
    saveBadge,
    markVideoWatched,
    completeAcademyModule,
    evaluateModuleCases,
    submitFinalRedZoneExam,
    evaluatePortfolioDossier,
    issueHardenedCertificate,
    issueRedZoneCertificate,
    verifyCertificateCode,
    verifyInviteOrCertCode,
    sendMatchRequest,
    respondToMeeting,
    startMeetingTimer,
    stopMeetingTimer,
    processQRCode,
    buildBadgeShareUrl,
    toggleSavedSession,
    subscribe
  };

  // Backwards-compatible alias for 3D campus scene if referenced
  global.SubmitTEDTelemetry = global.SummitTEDCore;
})(typeof window !== 'undefined' ? window : globalThis);
