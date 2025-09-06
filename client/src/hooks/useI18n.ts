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

  // Translation function - for now returns the key, can be extended with actual translations
  const t = (key: string, fallback?: string) => {
    // This is a simple implementation - in a real app, you'd load translation files
    const translations: Record<string, Record<string, string>> = {
      en: {
        'nav.ocean-cruise': 'Ocean Cruise',
        'nav.river-cruise': 'River Cruise',
        'nav.special-offers': 'Special Offers',
        'nav.my-bookings': 'My Bookings',
        'nav.blog': 'Blog',
        'hero.title': 'Start Your Journey',
        'hero.subtitle': 'Cruise Your World with TourMoon',
        'search.destination': 'Destination',
        'search.sailing-dates': 'Sailing Dates',
        'search.guests': 'Guests',
        'search.cruise-line': 'Cruise Line',
        'search.button': 'Search Cruises',
      },
      ko: {
        'nav.ocean-cruise': '오션 크루즈',
        'nav.river-cruise': '리버 크루즈',
        'nav.special-offers': '특가 상품',
        'nav.my-bookings': '내 예약',
        'nav.blog': '블로그',
        'hero.title': '여행을 시작하세요',
        'hero.subtitle': '투어문과 함께 세상을 항해하세요',
        'search.destination': '목적지',
        'search.sailing-dates': '출항일',
        'search.guests': '승객',
        'search.cruise-line': '크루즈 라인',
        'search.button': '크루즈 검색',
      },
    };

    return translations[currentLanguage]?.[key] || fallback || key;
  };

  const formatCurrency = (amount: number | string, currency?: string) => {
    const currencyCode = currency || currentCurrency;
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(numAmount);
    } catch (error) {
      // Fallback for unsupported currencies
      const symbols: Record<string, string> = {
        USD: '$',
        KRW: '₩',
        EUR: '€',
        GBP: '£',
        HKD: 'HK$',
        TWD: 'NT$',
        SGD: 'S$',
        IDR: 'Rp',
      };
      
      return `${symbols[currencyCode] || currencyCode} ${numAmount.toLocaleString()}`;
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
