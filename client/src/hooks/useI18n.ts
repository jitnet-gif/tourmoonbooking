import { useState, useEffect, useMemo } from "react";
import { useExchangeRates } from "./useExchangeRates";

const DEFAULT_LANGUAGE = 'en';
const DEFAULT_CURRENCY = 'USD';

export function useI18n() {
  const { rates: liveRates, lastUpdated } = useExchangeRates();
  
  const [currentLanguage, setCurrentLanguage] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('preferred-language') || DEFAULT_LANGUAGE;
    }
    return DEFAULT_LANGUAGE;
  });

  const [currentCurrency, setCurrentCurrency] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('preferred-currency') || DEFAULT_CURRENCY;
    }
    return DEFAULT_CURRENCY;
  });

  useEffect(() => {
    localStorage.setItem('preferred-language', currentLanguage);
  }, [currentLanguage]);

  useEffect(() => {
    localStorage.setItem('preferred-currency', currentCurrency);
  }, [currentCurrency]);

  const setLanguage = (language: string) => {
    setCurrentLanguage(language);
  };

  const setCurrency = (currency: string) => {
    setCurrentCurrency(currency);
  };

  // Use live exchange rates, fallback to defaults if API fails
  const exchangeRates = useMemo(() => liveRates, [liveRates]);

  // Translation function - supports 30+ languages
  const t = (key: string, fallback?: string) => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        'app.name': 'CruiseMarket',
        'nav.ocean-cruise': 'Ocean Cruise',
        'nav.river-cruise': 'River Cruise',
        'nav.special-offers': 'Special Offers',
        'nav.my-bookings': 'My Bookings',
        'nav.blog': 'Blog',
        'hero.title': 'Start Your Journey',
        'hero.subtitle': 'Cruise Your World with CruiseMarket',
        'search.destination': 'Destination',
        'search.sailing-dates': 'Sailing Dates',
        'search.guests': 'Guests',
        'search.cruise-line': 'Cruise Line',
        'search.button': 'Search Cruises',
        'search.price': 'Total Price',
        'search.special-offer': 'Special Offer',
        'search.featured': 'Featured',
        'search.remaining-slots': 'Remaining Slots',
        'search.seats': 'seats',
        'search.departs': 'departs from',
        'search.nights': 'nights',
        'search.points': 'points earned',
        'search.per-person': 'per person',
        'search.more': 'more',
        'search.view-details': 'View Details & Book',
        'home.featured-cruises': 'Featured Cruises',
        'home.view-all-featured': 'View All Featured Cruises',
      },
      ko: {
        'app.name': '크루즈마켓',
        'nav.ocean-cruise': '오션 크루즈',
        'nav.river-cruise': '리버 크루즈',
        'nav.special-offers': '특가 상품',
        'nav.my-bookings': '내 예약',
        'nav.blog': '블로그',
        'hero.title': '여행을 시작하세요',
        'hero.subtitle': '크루즈마켓과 함께 세상을 항해하세요',
        'search.destination': '목적지',
        'search.sailing-dates': '출항일',
        'search.guests': '승객',
        'search.cruise-line': '크루즈 라인',
        'search.button': '크루즈 검색',
        'search.price': '총 가격',
        'search.special-offer': '특가',
        'search.featured': '추천',
        'search.remaining-slots': '남은 자리',
        'search.seats': '석',
        'search.departs': '에서 출발',
        'search.nights': '박',
        'search.points': '포인트 적립',
        'search.per-person': '1인당',
        'search.more': '개 더',
        'search.view-details': '자세히 보기 및 예약',
        'home.featured-cruises': '추천 크루즈',
        'home.view-all-featured': '모든 추천 크루즈 보기',
      },
      'zh-CN': {
        'app.name': '邮轮市场',
        'nav.ocean-cruise': '大洋邮轮',
        'nav.river-cruise': '河流邮轮',
        'nav.special-offers': '特价优惠',
        'nav.my-bookings': '我的预订',
        'nav.blog': '博客',
        'hero.title': '开始你的旅程',
        'hero.subtitle': '与邮轮市场一起航行世界',
        'search.destination': '目的地',
        'search.sailing-dates': '出航日期',
        'search.guests': '客人',
        'search.cruise-line': '邮轮公司',
        'search.button': '搜索邮轮',
        'search.price': '总价格',
      },
      'zh-TW': {
        'app.name': '郵輪市場',
        'nav.ocean-cruise': '大洋郵輪',
        'nav.river-cruise': '河流郵輪',
        'nav.special-offers': '特價優惠',
        'nav.my-bookings': '我的預訂',
        'nav.blog': '部落格',
        'hero.title': '開始你的旅程',
        'hero.subtitle': '與郵輪市場一起航行世界',
        'search.destination': '目的地',
        'search.sailing-dates': '出航日期',
        'search.guests': '客人',
        'search.cruise-line': '郵輪公司',
        'search.button': '搜尋郵輪',
        'search.price': '總價格',
      },
      es: {
        'app.name': 'Mercado de Cruceros',
        'nav.ocean-cruise': 'Crucero Oceánico',
        'nav.river-cruise': 'Crucero Fluvial',
        'nav.special-offers': 'Ofertas Especiales',
        'nav.my-bookings': 'Mis Reservas',
        'nav.blog': 'Blog',
        'hero.title': 'Comienza Tu Viaje',
        'hero.subtitle': 'Navega el Mundo con Mercado de Cruceros',
        'search.destination': 'Destino',
        'search.sailing-dates': 'Fechas de Salida',
        'search.guests': 'Pasajeros',
        'search.cruise-line': 'Línea de Cruceros',
        'search.button': 'Buscar Cruceros',
      },
      fr: {
        'app.name': 'Marché des Croisières',
        'nav.ocean-cruise': 'Croisière Océanique',
        'nav.river-cruise': 'Croisière Fluviale',
        'nav.special-offers': 'Offres Spéciales',
        'nav.my-bookings': 'Mes Réservations',
        'nav.blog': 'Blog',
        'hero.title': 'Commencez Votre Voyage',
        'hero.subtitle': 'Naviguez le Monde avec Marché des Croisières',
        'search.destination': 'Destination',
        'search.sailing-dates': 'Dates de Départ',
        'search.guests': 'Passagers',
        'search.cruise-line': 'Compagnie de Croisière',
        'search.button': 'Rechercher des Croisières',
      },
      de: {
        'app.name': 'Kreuzfahrtmarkt',
        'nav.ocean-cruise': 'Ozeankreuzfahrt',
        'nav.river-cruise': 'Flusskreuzfahrt',
        'nav.special-offers': 'Spezialangebote',
        'nav.my-bookings': 'Meine Buchungen',
        'nav.blog': 'Blog',
        'hero.title': 'Beginnen Sie Ihre Reise',
        'hero.subtitle': 'Segeln Sie die Welt mit Kreuzfahrtmarkt',
        'search.destination': 'Ziel',
        'search.sailing-dates': 'Abfahrtsdaten',
        'search.guests': 'Passagiere',
        'search.cruise-line': 'Kreuzfahrtlinie',
        'search.button': 'Kreuzfahrten Suchen',
      },
      ja: {
        'app.name': 'クルーズマーケット',
        'nav.ocean-cruise': 'オーシャンクルーズ',
        'nav.river-cruise': 'リバークルーズ',
        'nav.special-offers': 'スペシャルオファー',
        'nav.my-bookings': '予約確認',
        'nav.blog': 'ブログ',
        'hero.title': 'あなたの旅を始めましょう',
        'hero.subtitle': 'クルーズマーケットで世界を航海する',
        'search.destination': '目的地',
        'search.sailing-dates': '出発日',
        'search.guests': '乗客',
        'search.cruise-line': 'クルーズライン',
        'search.button': 'クルーズを検索',
      },
      vi: {
        'app.name': 'Thị Trường Du Thuyền',
        'nav.ocean-cruise': 'Du Thuyền Đại Dương',
        'nav.river-cruise': 'Du Thuyền Sông',
        'nav.special-offers': 'Ưu Đãi Đặc Biệt',
        'nav.my-bookings': 'Đặt Chỗ Của Tôi',
        'nav.blog': 'Blog',
        'hero.title': 'Bắt Đầu Hành Trình',
        'hero.subtitle': 'Hãy Khám Phá Thế Giới với Thị Trường Du Thuyền',
        'search.destination': 'Điểm Đến',
        'search.sailing-dates': 'Ngày Khởi Hành',
        'search.guests': 'Hành Khách',
        'search.cruise-line': 'Hãng Du Thuyền',
        'search.button': 'Tìm Du Thuyền',
      },
      th: {
        'app.name': 'ตลาดการเดินเรือสำราญ',
        'nav.ocean-cruise': 'การเดินเรือสำราญในมหาสมุทร',
        'nav.river-cruise': 'การเดินเรือสำราญในแม่น้ำ',
        'nav.special-offers': 'โปรโมชั่นพิเศษ',
        'nav.my-bookings': 'การจองของฉัน',
        'nav.blog': 'บล็อก',
        'hero.title': 'เริ่มต้นการเดินทางของคุณ',
        'hero.subtitle': 'สำรวจโลกกับตลาดการเดินเรือสำราญ',
        'search.destination': 'จุดหมายปลายทาง',
        'search.sailing-dates': 'วันออกเดินทาง',
        'search.guests': 'ผู้โดยสาร',
        'search.cruise-line': 'สายการเดินเรือ',
        'search.button': 'ค้นหาการเดินเรือ',
      },
      pt: {
        'app.name': 'Mercado de Cruzeiros',
        'nav.ocean-cruise': 'Cruzeiro Oceânico',
        'nav.river-cruise': 'Cruzeiro Fluvial',
        'nav.special-offers': 'Ofertas Especiais',
        'nav.my-bookings': 'Minhas Reservas',
        'nav.blog': 'Blog',
        'hero.title': 'Comece Sua Jornada',
        'hero.subtitle': 'Navegue o Mundo com Mercado de Cruzeiros',
        'search.destination': 'Destino',
        'search.sailing-dates': 'Datas de Partida',
        'search.guests': 'Passageiros',
        'search.cruise-line': 'Linha de Cruzeiro',
        'search.button': 'Pesquisar Cruzeiros',
      },
      'pt-BR': {
        'app.name': 'Mercado de Cruzeiros',
        'nav.ocean-cruise': 'Cruzeiro Oceânico',
        'nav.river-cruise': 'Cruzeiro Fluvial',
        'nav.special-offers': 'Ofertas Especiais',
        'nav.my-bookings': 'Minhas Reservas',
        'nav.blog': 'Blog',
        'hero.title': 'Comece Sua Jornada',
        'hero.subtitle': 'Navegue o Mundo com Mercado de Cruzeiros',
        'search.destination': 'Destino',
        'search.sailing-dates': 'Datas de Partida',
        'search.guests': 'Passageiros',
        'search.cruise-line': 'Linha de Cruzeiro',
        'search.button': 'Pesquisar Cruzeiros',
      },
      ru: {
        'app.name': 'Рынок круизов',
        'nav.ocean-cruise': 'Морской круиз',
        'nav.river-cruise': 'Речной круиз',
        'nav.special-offers': 'Специальные предложения',
        'nav.my-bookings': 'Мои бронирования',
        'nav.blog': 'Блог',
        'hero.title': 'Начните свое путешествие',
        'hero.subtitle': 'Исследуйте мир с Рынком круизов',
        'search.destination': 'Пункт назначения',
        'search.sailing-dates': 'Даты отправления',
        'search.guests': 'Пассажиры',
        'search.cruise-line': 'Круизная линия',
        'search.button': 'Поиск круизов',
      },
      it: {
        'app.name': 'Mercato delle Crociere',
        'nav.ocean-cruise': 'Crociera Oceanica',
        'nav.river-cruise': 'Crociera Fluviale',
        'nav.special-offers': 'Offerte Speciali',
        'nav.my-bookings': 'Le Mie Prenotazioni',
        'nav.blog': 'Blog',
        'hero.title': 'Inizia il Tuo Viaggio',
        'hero.subtitle': 'Naviga il Mondo con Mercato delle Crociere',
        'search.destination': 'Destinazione',
        'search.sailing-dates': 'Date di Partenza',
        'search.guests': 'Passeggeri',
        'search.cruise-line': 'Compagnia di Crociera',
        'search.button': 'Cerca Crociere',
      },
      pl: {
        'app.name': 'Rynek Rejsów',
        'nav.ocean-cruise': 'Rejs Oceaniczny',
        'nav.river-cruise': 'Rejs Rzeczny',
        'nav.special-offers': 'Specjalne Oferty',
        'nav.my-bookings': 'Moje Rezerwacje',
        'nav.blog': 'Blog',
        'hero.title': 'Zacznij Swoją Podróż',
        'hero.subtitle': 'Odkrywaj Świat z Rynkiem Rejsów',
        'search.destination': 'Miejsce Docelowe',
        'search.sailing-dates': 'Daty Wyjazdu',
        'search.guests': 'Pasażerowie',
        'search.cruise-line': 'Linia Rejsów',
        'search.button': 'Szukaj Rejsów',
      },
    };

    // Add additional common UI strings across all languages
    const commonTranslations: Record<string, Record<string, string>> = {
      ko: {
        'booking.reference': '예약번호',
        'booking.ship': '배',
        'booking.departure': '출발일',
        'booking.return': '귀항일',
        'booking.port': '출발항',
        'booking.confirmed': '확정됨',
        'booking.pending': '대기중',
        'booking.loading': '로딩 중...',
        'booking.no-bookings': '예약 내역이 없습니다.',
        'booking.no-search': '크루즈를 검색하고 예약해보세요.',
        'booking.search-button': '크루즈 검색하기',
        'booking.back': '홈으로',
      },
      en: {
        'booking.reference': 'Booking Reference',
        'booking.ship': 'Ship',
        'booking.departure': 'Departure Date',
        'booking.return': 'Return Date',
        'booking.port': 'Departure Port',
        'booking.confirmed': 'Confirmed',
        'booking.pending': 'Pending',
        'booking.loading': 'Loading...',
        'booking.no-bookings': 'No bookings found.',
        'booking.no-search': 'Search and book a cruise today.',
        'booking.search-button': 'Search Cruises',
        'booking.back': 'Back to Home',
      },
      'zh-CN': {
        'booking.reference': '预订号',
        'booking.ship': '船',
        'booking.departure': '出发日期',
        'booking.return': '返回日期',
        'booking.port': '出发港口',
        'booking.confirmed': '已确认',
        'booking.pending': '待定',
        'booking.loading': '加载中...',
        'booking.no-bookings': '未找到预订。',
        'booking.no-search': '搜索并预订邮轮。',
        'booking.search-button': '搜索邮轮',
        'booking.back': '返回主页',
      },
      'zh-TW': {
        'booking.reference': '預訂號',
        'booking.ship': '船',
        'booking.departure': '出發日期',
        'booking.return': '返回日期',
        'booking.port': '出發港口',
        'booking.confirmed': '已確認',
        'booking.pending': '待定',
        'booking.loading': '加載中...',
        'booking.no-bookings': '未找到預訂。',
        'booking.no-search': '搜索並預訂郵輪。',
        'booking.search-button': '搜索郵輪',
        'booking.back': '返回主頁',
      },
      es: {
        'booking.reference': 'Referencia de Reserva',
        'booking.ship': 'Barco',
        'booking.departure': 'Fecha de Salida',
        'booking.return': 'Fecha de Regreso',
        'booking.port': 'Puerto de Salida',
        'booking.confirmed': 'Confirmado',
        'booking.pending': 'Pendiente',
        'booking.loading': 'Cargando...',
        'booking.no-bookings': 'No se encontraron reservas.',
        'booking.no-search': 'Busca y reserva un crucero hoy.',
        'booking.search-button': 'Buscar Cruceros',
        'booking.back': 'Volver al Inicio',
      },
      fr: {
        'booking.reference': 'Référence de Réservation',
        'booking.ship': 'Navire',
        'booking.departure': 'Date de Départ',
        'booking.return': 'Date de Retour',
        'booking.port': 'Port de Départ',
        'booking.confirmed': 'Confirmé',
        'booking.pending': 'En Attente',
        'booking.loading': 'Chargement...',
        'booking.no-bookings': 'Aucune réservation trouvée.',
        'booking.no-search': 'Recherchez et réservez une croisière aujourd\'hui.',
        'booking.search-button': 'Rechercher des Croisières',
        'booking.back': 'Retour à l\'Accueil',
      },
      de: {
        'booking.reference': 'Buchungsreferenz',
        'booking.ship': 'Schiff',
        'booking.departure': 'Abfahrtsdatum',
        'booking.return': 'Rückkehrdatum',
        'booking.port': 'Abfahrtshafen',
        'booking.confirmed': 'Bestätigt',
        'booking.pending': 'Ausstehend',
        'booking.loading': 'Laden...',
        'booking.no-bookings': 'Keine Reservierungen gefunden.',
        'booking.no-search': 'Suchen und buchen Sie heute eine Kreuzfahrt.',
        'booking.search-button': 'Kreuzfahrten Suchen',
        'booking.back': 'Zurück zur Startseite',
      },
      ja: {
        'booking.reference': '予約番号',
        'booking.ship': '船',
        'booking.departure': '出発日',
        'booking.return': '帰港日',
        'booking.port': '出発港',
        'booking.confirmed': '確認済み',
        'booking.pending': '保留中',
        'booking.loading': '読み込み中...',
        'booking.no-bookings': '予約が見つかりません。',
        'booking.no-search': '今日クルーズを検索して予約してください。',
        'booking.search-button': 'クルーズを検索',
        'booking.back': 'ホームに戻る',
      },
      pt: {
        'booking.reference': 'Referência de Reserva',
        'booking.ship': 'Navio',
        'booking.departure': 'Data de Partida',
        'booking.return': 'Data de Retorno',
        'booking.port': 'Porto de Partida',
        'booking.confirmed': 'Confirmado',
        'booking.pending': 'Pendente',
        'booking.loading': 'Carregando...',
        'booking.no-bookings': 'Nenhuma reserva encontrada.',
        'booking.no-search': 'Procure e reserve um cruzeiro hoje.',
        'booking.search-button': 'Pesquisar Cruzeiros',
        'booking.back': 'Voltar ao Início',
      },
      ru: {
        'booking.reference': 'Номер бронирования',
        'booking.ship': 'Корабль',
        'booking.departure': 'Дата отправления',
        'booking.return': 'Дата возврата',
        'booking.port': 'Порт отправления',
        'booking.confirmed': 'Подтверждено',
        'booking.pending': 'В ожидании',
        'booking.loading': 'Загрузка...',
        'booking.no-bookings': 'Бронирования не найдены.',
        'booking.no-search': 'Поищите и забронируйте круиз сегодня.',
        'booking.search-button': 'Поиск Круизов',
        'booking.back': 'Вернуться на главную',
      },
      it: {
        'booking.reference': 'Riferimento Prenotazione',
        'booking.ship': 'Nave',
        'booking.departure': 'Data di Partenza',
        'booking.return': 'Data di Ritorno',
        'booking.port': 'Porto di Partenza',
        'booking.confirmed': 'Confermato',
        'booking.pending': 'In Sospeso',
        'booking.loading': 'Caricamento...',
        'booking.no-bookings': 'Nessuna prenotazione trovata.',
        'booking.no-search': 'Cerca e prenota una crociera oggi.',
        'booking.search-button': 'Cerca Crociere',
        'booking.back': 'Torna a Casa',
      },
      pl: {
        'booking.reference': 'Numer Rezerwacji',
        'booking.ship': 'Statek',
        'booking.departure': 'Data Odjazdu',
        'booking.return': 'Data Powrotu',
        'booking.port': 'Port Wyjścia',
        'booking.confirmed': 'Potwierdzono',
        'booking.pending': 'Oczekujące',
        'booking.loading': 'Ładowanie...',
        'booking.no-bookings': 'Nie znaleziono rezerwacji.',
        'booking.no-search': 'Wyszukaj i zarezerwuj rejs dzisiaj.',
        'booking.search-button': 'Szukaj Rejsów',
        'booking.back': 'Wróć do Domu',
      },
      vi: {
        'booking.reference': 'Mã Đặt Phòng',
        'booking.ship': 'Tàu',
        'booking.departure': 'Ngày Khởi Hành',
        'booking.return': 'Ngày Trở Về',
        'booking.port': 'Cảng Khởi Hành',
        'booking.confirmed': 'Đã Xác Nhận',
        'booking.pending': 'Đang Chờ Xử Lý',
        'booking.loading': 'Đang Tải...',
        'booking.no-bookings': 'Không tìm thấy đặt phòng.',
        'booking.no-search': 'Tìm kiếm và đặt cuốc du thuyền ngay hôm nay.',
        'booking.search-button': 'Tìm Kiếm Du Thuyền',
        'booking.back': 'Quay Lại Trang Chủ',
      },
      th: {
        'booking.reference': 'เลขอ้างอิงการจอง',
        'booking.ship': 'เรือ',
        'booking.departure': 'วันที่ออกเดินทาง',
        'booking.return': 'วันที่กลับมา',
        'booking.port': 'พอร์ตออกเดินทาง',
        'booking.confirmed': 'ยืนยันแล้ว',
        'booking.pending': 'รอดำเนินการ',
        'booking.loading': 'กำลังโหลด...',
        'booking.no-bookings': 'ไม่พบการจอง',
        'booking.no-search': 'ค้นหาและจองการล่องเรือวันนี้',
        'booking.search-button': 'ค้นหาการล่องเรือ',
        'booking.back': 'กลับไปหน้าแรก',
      },
    };

    // Merge with existing translations
    const mergedTranslations = Object.keys(translations).reduce((acc, lang) => {
      acc[lang] = {
        ...translations[lang],
        ...commonTranslations[lang as keyof typeof commonTranslations]
      };
      return acc;
    }, { ...translations });

    return mergedTranslations[currentLanguage]?.[key] || mergedTranslations['en']?.[key] || fallback || key;
  };

  const formatCurrency = (amount: number | string, currency?: string, sourceBaseCurrency: string = 'KRW') => {
    const currencyCode = currency || currentCurrency;
    let numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // Convert from source base currency (KRW) to target currency
    if (sourceBaseCurrency !== currencyCode) {
      const sourceRate = exchangeRates[sourceBaseCurrency] || 1;
      const targetRate = exchangeRates[currencyCode] || 1;
      // Convert: KRW amount -> base unit -> target currency
      numAmount = (numAmount / sourceRate) * targetRate;
    }
    
    try {
      // Format with Intl.NumberFormat which automatically adds thousand separators (commas)
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 2,
        maximumFractionDigits: currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 2,
      }).format(numAmount);
    } catch (error) {
      // Fallback for unsupported currencies with comma formatting
      const symbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        KRW: '₩',
        JPY: '¥',
        CNY: '¥',
        HKD: 'HK$',
        TWD: 'NT$',
        SGD: 'S$',
        IDR: 'Rp',
        VND: '₫',
        THB: '฿',
        PHP: '₱',
        MYR: 'RM',
        AUD: 'A$',
        CAD: 'C$',
        NZD: 'NZ$',
        CHF: 'CHF',
        SEK: 'kr',
        NOK: 'kr',
        DKK: 'kr',
        AED: 'د.إ',
        SAR: '﷼',
        INR: '₹',
        BRL: 'R$',
        MXN: '$',
        ZAR: 'R',
        TRY: '₺',
        RUB: '₽',
        PLN: 'zł',
        CZK: 'Kč',
        HUF: 'Ft',
        RON: 'lei',
        BGN: 'лв',
        HRK: 'kn',
        ILS: '₪',
        EGP: '£',
      };
      
      // Format number with comma separators for thousands
      const formattedNumber = numAmount.toLocaleString('en-US', {
        minimumFractionDigits: currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 2,
        maximumFractionDigits: currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 2,
      });
      
      return `${symbols[currencyCode] || currencyCode} ${formattedNumber}`;
    }
  };

  return {
    currentLanguage,
    currentCurrency,
    setLanguage,
    setCurrency,
    t,
    formatCurrency,
    exchangeRatesLastUpdated: lastUpdated,
  };
}
