import { useI18n } from "./useI18n";

// Cruise data translations for different languages
const cruiseTranslations: Record<string, Record<string, string>> = {
  en: {
    // Cruise Lines
    'Royal Caribbean': 'Royal Caribbean',
    '로열 캐리비안': 'Royal Caribbean',
    '皇家加勒比': 'Royal Caribbean',
    '繁體中文皇家': 'Royal Caribbean',
    'Carnival Cruise Line': 'Carnival Cruise Line',
    '카니발': 'Carnival Cruise Line',
    'Disney Cruise Line': 'Disney Cruise Line',
    'Norwegian Cruise Line': 'Norwegian Cruise Line',
    
    // Ships
    'Harmony of the Seas': 'Harmony of the Seas',
    '하모니 오브 더 씨즈': 'Harmony of the Seas',
    'Wonder of the Seas': 'Wonder of the Seas',
    'Icon of the Seas': 'Icon of the Seas',
    'Mariner of the Seas': 'Mariner of the Seas',
    'Oasis of the Seas': 'Oasis of the Seas',
    'Symphony of the Seas': 'Symphony of the Seas',
    
    // Regions & Destinations
    '동남아시아': 'Southeast Asia',
    '동유럽': 'Eastern Europe',
    '알래스카': 'Alaska',
    '카리브해': 'Caribbean',
    '지중해': 'Mediterranean',
    '북유럽': 'Northern Europe',
    '아일랜드': 'Ireland',
    '영국': 'United Kingdom',
    '그리스': 'Greece',
    '크로아티아': 'Croatia',
    '이탈리아': 'Italy',
    '스페인': 'Spain',
    '프랑스': 'France',
    '노르웨이': 'Norway',
    '스웨덴': 'Sweden',
    '핀란드': 'Finland',
    
    // Generic terms
    '7박 크루즈': '7-Night Cruise',
    '14박 크루즈': '14-Night Cruise',
    '특가': 'Special Offer',
    'Ocean Cruise': 'Ocean Cruise',
    'River Cruise': 'River Cruise',
  },
  ko: {
    'Royal Caribbean': '로열 캐리비안',
    'Carnival Cruise Line': '카니발 크루즈 라인',
    'Disney Cruise Line': '디즈니 크루즈 라인',
    'Norwegian Cruise Line': '노르웨이 크루즈 라인',
    'Harmony of the Seas': '하모니 오브 더 씨즈',
    'Wonder of the Seas': '원더 오브 더 씨즈',
    'Icon of the Seas': '아이콘 오브 더 씨즈',
    'Mariner of the Seas': '마리너 오브 더 씨즈',
    'Oasis of the Seas': '오아시스 오브 더 씨즈',
    'Symphony of the Seas': '심포니 오브 더 씨즈',
    'Southeast Asia': '동남아시아',
    'Eastern Europe': '동유럽',
    'Alaska': '알래스카',
    'Caribbean': '카리브해',
    'Mediterranean': '지중해',
    'Northern Europe': '북유럽',
    'Ireland': '아일랜드',
    'United Kingdom': '영국',
    'Greece': '그리스',
    'Croatia': '크로아티아',
    'Italy': '이탈리아',
    'Spain': '스페인',
    'France': '프랑스',
    'Norway': '노르웨이',
    'Sweden': '스웨덴',
    'Finland': '핀란드',
    '7-Night Cruise': '7박 크루즈',
    '14-Night Cruise': '14박 크루즈',
    'Special Offer': '특가',
    'Ocean Cruise': 'Ocean 크루즈',
    'River Cruise': 'River 크루즈',
  },
  'zh-CN': {
    'Royal Caribbean': '皇家加勒比',
    'Carnival Cruise Line': '嘉年华邮轮',
    'Disney Cruise Line': '迪士尼邮轮',
    'Norwegian Cruise Line': '挪威邮轮',
    'Harmony of the Seas': '海洋和谐号',
    'Wonder of the Seas': '海洋奇迹号',
    'Icon of the Seas': '海洋图标号',
    'Mariner of the Seas': '海洋水手号',
    'Oasis of the Seas': '海洋绿洲号',
    'Symphony of the Seas': '海洋交响号',
    'Southeast Asia': '东南亚',
    'Eastern Europe': '东欧',
    'Alaska': '阿拉斯加',
    'Caribbean': '加勒比海',
    'Mediterranean': '地中海',
    'Northern Europe': '北欧',
    'Ireland': '爱尔兰',
    'United Kingdom': '英国',
    'Greece': '希腊',
    'Croatia': '克罗地亚',
    'Italy': '意大利',
    'Spain': '西班牙',
    'France': '法国',
    'Norway': '挪威',
    'Sweden': '瑞典',
    'Finland': '芬兰',
    '7-Night Cruise': '7晚邮轮',
    '14-Night Cruise': '14晚邮轮',
    'Special Offer': '特价优惠',
    'Ocean Cruise': '大洋邮轮',
    'River Cruise': '河轮邮轮',
  },
  'zh-TW': {
    'Royal Caribbean': '皇家加勒比',
    'Carnival Cruise Line': '嘉年華郵輪',
    'Disney Cruise Line': '迪士尼郵輪',
    'Norwegian Cruise Line': '挪威郵輪',
    'Harmony of the Seas': '海洋和諧號',
    'Wonder of the Seas': '海洋奇蹟號',
    'Icon of the Seas': '海洋圖標號',
    'Mariner of the Seas': '海洋水手號',
    'Oasis of the Seas': '海洋綠洲號',
    'Symphony of the Seas': '海洋交響號',
    'Southeast Asia': '東南亞',
    'Eastern Europe': '東歐',
    'Alaska': '阿拉斯加',
    'Caribbean': '加勒比海',
    'Mediterranean': '地中海',
    'Northern Europe': '北歐',
    'Ireland': '愛爾蘭',
    'United Kingdom': '英國',
    'Greece': '希臘',
    'Croatia': '克羅埃西亞',
    'Italy': '義大利',
    'Spain': '西班牙',
    'France': '法國',
    'Norway': '挪威',
    'Sweden': '瑞典',
    'Finland': '芬蘭',
    '7-Night Cruise': '7晚郵輪',
    '14-Night Cruise': '14晚郵輪',
    'Special Offer': '特價優惠',
    'Ocean Cruise': '大洋郵輪',
    'River Cruise': '河輪郵輪',
  },
  es: {
    'Royal Caribbean': 'Royal Caribbean',
    'Harmony of the Seas': 'Armonía de los Mares',
    'Wonder of the Seas': 'Maravilla de los Mares',
    'Icon of the Seas': 'Ícono de los Mares',
    'Southeast Asia': 'Sudeste Asiático',
    'Eastern Europe': 'Europa Oriental',
    'Alaska': 'Alaska',
    'Caribbean': 'Caribe',
    'Mediterranean': 'Mediterráneo',
    'Northern Europe': 'Europa del Norte',
    'Ocean Cruise': 'Crucero Oceánico',
    'River Cruise': 'Crucero Fluvial',
    'Special Offer': 'Oferta Especial',
  },
  fr: {
    'Royal Caribbean': 'Royal Caribbean',
    'Harmony of the Seas': 'Harmonie des Mers',
    'Wonder of the Seas': 'Merveille des Mers',
    'Icon of the Seas': 'Icône des Mers',
    'Southeast Asia': 'Asie du Sud-Est',
    'Eastern Europe': 'Europe de l\'Est',
    'Alaska': 'Alaska',
    'Caribbean': 'Caraïbes',
    'Mediterranean': 'Méditerranée',
    'Northern Europe': 'Europe du Nord',
    'Ocean Cruise': 'Croisière Océanique',
    'River Cruise': 'Croisière Fluviale',
    'Special Offer': 'Offre Spéciale',
  },
  de: {
    'Royal Caribbean': 'Royal Caribbean',
    'Harmony of the Seas': 'Harmony of the Seas',
    'Wonder of the Seas': 'Wonder of the Seas',
    'Icon of the Seas': 'Icon of the Seas',
    'Southeast Asia': 'Südostasien',
    'Eastern Europe': 'Osteuropa',
    'Alaska': 'Alaska',
    'Caribbean': 'Karibik',
    'Mediterranean': 'Mittelmeer',
    'Northern Europe': 'Nordeuropa',
    'Ocean Cruise': 'Ozeankreuzfahrt',
    'River Cruise': 'Flusskreuzfahrt',
    'Special Offer': 'Spezialangebot',
  },
  ja: {
    'Royal Caribbean': 'ロイヤル・カリビアン',
    'Harmony of the Seas': 'ハーモニー・オブ・ザ・シーズ',
    'Wonder of the Seas': 'ワンダー・オブ・ザ・シーズ',
    'Icon of the Seas': 'アイコン・オブ・ザ・シーズ',
    'Southeast Asia': '東南アジア',
    'Eastern Europe': '東ヨーロッパ',
    'Alaska': 'アラスカ',
    'Caribbean': 'カリブ海',
    'Mediterranean': '地中海',
    'Northern Europe': '北ヨーロッパ',
    'Ocean Cruise': 'オーシャンクルーズ',
    'River Cruise': 'リバークルーズ',
    'Special Offer': 'スペシャルオファー',
  },
  pt: {
    'Royal Caribbean': 'Royal Caribbean',
    'Southeast Asia': 'Sudeste Asiático',
    'Eastern Europe': 'Leste Europeu',
    'Alaska': 'Alasca',
    'Caribbean': 'Caribe',
    'Mediterranean': 'Mediterrâneo',
    'Northern Europe': 'Norte da Europa',
    'Ocean Cruise': 'Cruzeiro Oceânico',
    'River Cruise': 'Cruzeiro Fluvial',
    'Special Offer': 'Oferta Especial',
  },
  ru: {
    'Royal Caribbean': 'Королевская Карибская',
    'Southeast Asia': 'Юго-Восточная Азия',
    'Eastern Europe': 'Восточная Европа',
    'Alaska': 'Аляска',
    'Caribbean': 'Карибский бассейн',
    'Mediterranean': 'Средиземное море',
    'Northern Europe': 'Северная Европа',
    'Ocean Cruise': 'Морской круиз',
    'River Cruise': 'Речной круиз',
    'Special Offer': 'Специальное предложение',
  },
};

export function useCruiseTranslations() {
  const { currentLanguage } = useI18n();

  // Ship names that should always show English + Korean pronunciation
  const shipNames = ['Harmony of the Seas', 'Wonder of the Seas', 'Icon of the Seas', 'Mariner of the Seas', 'Oasis of the Seas', 'Symphony of the Seas'];

  const translateCruiseData = (text: string | undefined): string => {
    if (!text) return '';
    
    // For ship names: Always show English, add Korean pronunciation for Korean language
    if (shipNames.includes(text)) {
      if (currentLanguage === 'ko') {
        const langTranslations = cruiseTranslations[currentLanguage] || cruiseTranslations['en'];
        const koreanName = langTranslations[text] || text;
        return `${text} (${koreanName})`;
      }
      return text;
    }
    
    // Get translations for current language
    const langTranslations = cruiseTranslations[currentLanguage] || cruiseTranslations['en'];
    
    // Return translated text or original if not found
    return langTranslations[text] || text;
  };

  const translateCruise = (cruise: any) => {
    return {
      ...cruise,
      name: translateCruiseData(cruise.name),
      ship: cruise.ship ? { ...cruise.ship, name: translateCruiseData(cruise.ship.name) } : cruise.ship,
      region: translateCruiseData(cruise.region),
      cruiseLine: cruise.cruiseLine ? { ...cruise.cruiseLine, name: translateCruiseData(cruise.cruiseLine.name) } : cruise.cruiseLine,
    };
  };

  return { translateCruiseData, translateCruise };
}
