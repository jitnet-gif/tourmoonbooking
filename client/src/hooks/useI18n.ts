import { useState, useEffect } from "react";

const DEFAULT_LANGUAGE = 'en';
const DEFAULT_CURRENCY = 'USD';

export function useI18n() {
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

  // Exchange rates relative to KRW (1 KRW = X foreign currency)
  // Base: 1 KRW = rates[currency]
  const exchangeRates: Record<string, number> = {
    KRW: 1,
    USD: 0.00073,
    EUR: 0.00067,
    GBP: 0.00058,
    JPY: 0.11,
    CNY: 0.0053,
    HKD: 0.0057,
    TWD: 0.023,
    SGD: 0.00098,
    IDR: 11.5,
    VND: 18.5,
    THB: 0.025,
    PHP: 0.042,
    MYR: 0.0031,
    AUD: 0.0011,
    CAD: 0.0010,
    NZD: 0.0013,
    CHF: 0.00065,
    SEK: 0.0077,
    NOK: 0.0078,
    DKK: 0.0050,
    AED: 0.0027,
    SAR: 0.0027,
    INR: 0.061,
    BRL: 0.0043,
    MXN: 0.013,
    ZAR: 0.013,
    TRY: 0.024,
    RUB: 0.073,
    PLN: 0.0029,
    CZK: 0.017,
    HUF: 0.28,
    RON: 0.0032,
    BGN: 0.0013,
    HRK: 0.0050,
    ILS: 0.0027,
    EGP: 0.036,
  };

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

    return translations[currentLanguage]?.[key] || translations['en']?.[key] || fallback || key;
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
  };
}
