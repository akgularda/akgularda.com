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
      name: 'Prof. Dr. İhsan Sabuncuoğlu & TEDÜ Liderlik Masası',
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
    { time: '10:15', guest: 'Açılış Rektörlük & Kariyer Merkezi Özel Röportajı', host: 'RadioTEDU Çim Amfi Stüdyosu' },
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
    const isSummitDay = now.getFullYear() === 2026 && now.getMonth() === 9 && (now.getDate() === 20 || now.getDate() === 21);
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
      return { ok: false, message: 'Final Vaka Sınavına girmek için önce 4 modülün tamamını (12/12 vaka) geçmelisiniz.' };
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

  // Periodic subtle heartbeat so live clocks & telemetry stay fresh
  setInterval(() => emit(), 5000);

  global.SummitTEDCore = {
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
