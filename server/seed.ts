import { db } from "./db";
import { 
  cruiseLines, 
  ships, 
  destinations, 
  cruiseItineraries, 
  cruiseSailings, 
  cabinCategories, 
  sailingCabinPrices,
  itineraryPorts 
} from "@shared/schema";

export async function seedDatabase() {
  console.log("한국어 크루즈 데이터 삽입 시작...");

  // 크루즈 라인 추가
  const cruiseLineData = [
    {
      name: "로열 캐리비안",
      code: "RC",
      logo: "/images/cruise-lines/royal-caribbean.png",
      description: "세계 최고의 크루즈 라인으로 혁신적인 시설과 서비스를 제공합니다."
    },
    {
      name: "노르웨이안 크루즈",
      code: "NCL",
      logo: "/images/cruise-lines/norwegian.png",
      description: "자유로운 분위기의 크루즈 라인으로 다양한 연령대가 즐길 수 있습니다."
    },
    {
      name: "MSC 크루즈",
      code: "MSC",
      logo: "/images/cruise-lines/msc.png",
      description: "유럽의 감성과 지중해의 아름다움을 선사하는 크루즈 라인입니다."
    },
    {
      name: "프린세스 크루즈",
      code: "PRINCESS",
      logo: "/images/cruise-lines/princess.png",
      description: "우아하고 세련된 크루즈 경험을 제공하는 프리미엄 크루즈 라인입니다."
    }
  ];

  const insertedCruiseLines = await db.insert(cruiseLines).values(cruiseLineData).returning();
  console.log(`${insertedCruiseLines.length}개 크루즈 라인 추가됨`);

  // 목적지 추가
  const destinationData = [
    {
      name: "방콕",
      code: "BKK",
      region: "동남아시아",
      country: "태국",
      description: "동남아시아의 관문이자 황금 사원의 도시",
      images: ["https://images.unsplash.com/photo-1563492065-c88b0ad30de1"],
      latitude: "13.7563",
      longitude: "100.5018"
    },
    {
      name: "싱가포르",
      code: "SIN",
      region: "동남아시아",
      country: "싱가포르",
      description: "현대적인 도시국가이자 동서양 문화의 만남",
      images: ["https://images.unsplash.com/photo-1525625293386-3f8f99389edd"],
      latitude: "1.3521",
      longitude: "103.8198"
    },
    {
      name: "바르셀로나",
      code: "BCN",
      region: "지중해",
      country: "스페인",
      description: "가우디의 건축과 지중해의 아름다움이 어우러진 도시",
      images: ["https://images.unsplash.com/photo-1511527661048-7fe73d85e9a4"],
      latitude: "41.3851",
      longitude: "2.1734"
    },
    {
      name: "로마 (치비타베키아)",
      code: "ROM",
      region: "지중해",
      country: "이탈리아",
      description: "영원한 도시 로마와 가까운 크루즈 항구",
      images: ["https://images.unsplash.com/photo-1552832230-c0197dd311b5"],
      latitude: "42.0942",
      longitude: "11.7914"
    },
    {
      name: "타히티",
      code: "PPT",
      region: "남태평양",
      country: "프랑스령 폴리네시아",
      description: "남태평양의 진주, 에메랄드빛 바다와 백사장",
      images: ["https://images.unsplash.com/photo-1559827260-dc66d52bef19"],
      latitude: "-17.6509",
      longitude: "-149.4260"
    },
    {
      name: "하와이 (호놀룰루)",
      code: "HNL",
      region: "태평양",
      country: "미국",
      description: "태평양의 낙원, 알로하 정신이 깃든 섬",
      images: ["https://images.unsplash.com/photo-1598135753163-6167c1a1ad65"],
      latitude: "21.3099",
      longitude: "-157.8581"
    }
  ];

  const insertedDestinations = await db.insert(destinations).values(destinationData).returning();
  console.log(`${insertedDestinations.length}개 목적지 추가됨`);

  // 선박 추가
  const shipData = [
    {
      name: "심포니 오브 더 시즈",
      cruiseLineId: insertedCruiseLines[0].id,
      capacity: 5518,
      yearBuilt: 2018,
      description: "세계 최대급 크루즈선으로 혁신적인 시설과 엔터테인먼트를 자랑합니다.",
      images: [
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5"
      ],
      amenities: ["로봇 바텐더", "서핑 시뮬레이터", "아이스 스케이팅 링크", "록 클라이밍", "수상 공원", "극장", "카지노"]
    },
    {
      name: "MSC 벨리시마",
      cruiseLineId: insertedCruiseLines[2].id,
      capacity: 5686,
      yearBuilt: 2019,
      description: "MSC의 최신 플래그십으로 지중해의 우아함을 선사합니다.",
      images: [
        "https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f",
        "https://images.unsplash.com/photo-1566073771259-6a8506099945"
      ],
      amenities: ["MSC 오리키아", "아쿠아 파크", "F1 시뮬레이터", "시르크 뒤 솔레이 쇼", "미슐랭 레스토랑", "쇼핑 프롬나드"]
    }
  ];

  const insertedShips = await db.insert(ships).values(shipData).returning();
  console.log(`${insertedShips.length}개 선박 추가됨`);

  // 크루즈 일정 추가
  const itineraryData = [
    {
      name: "동남아시아 7박 8일 환상의 크루즈",
      shipId: insertedShips[0].id,
      cruiseLineId: insertedCruiseLines[0].id,
      duration: 7,
      region: "동남아시아",
      cruiseType: "Ocean",
      description: "방콕에서 출발하여 동남아시아의 보석 같은 도시들을 탐험하는 특별한 여행입니다. 태국의 전통 문화부터 싱가포르의 현대적 매력까지 한 번에 경험할 수 있습니다.",
      highlights: [
        "방콕 왕궁과 왓 포 사원 탐방",
        "싱가포르 마리나 베이 샌즈와 가든스 바이 더 베이",
        "현지 거리 음식 투어",
        "전통 시장과 쇼핑몰 체험"
      ],
      inclusions: [
        "모든 식사 포함",
        "선내 엔터테인먼트",
        "무료 WiFi",
        "짐 서비스",
        "24시간 룸서비스"
      ],
      tags: ["인기", "가족여행", "문화체험", "미식"],
      images: [
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96",
        "https://images.unsplash.com/photo-1563492065-c88b0ad30de1"
      ]
    },
    {
      name: "지중해 황금 루트 5박 6일",
      shipId: insertedShips[1].id,
      cruiseLineId: insertedCruiseLines[2].id,
      duration: 5,
      region: "지중해",
      cruiseType: "Ocean",
      description: "바르셀로나에서 시작하여 지중해의 가장 아름다운 도시들을 거쳐가는 클래식한 크루즈입니다. 역사와 문화, 그리고 지중해의 푸른 바다를 만끽하세요.",
      highlights: [
        "가우디의 사그라다 파밀리아와 구엘 공원",
        "로마 콜로세움과 바티칸 시국",
        "지중해식 요리 체험",
        "올리브 농장 투어"
      ],
      inclusions: [
        "모든 식사 포함",
        "와인 테이스팅",
        "문화 투어 가이드",
        "무료 WiFi",
        "스파 이용권"
      ],
      tags: ["특가", "로맨틱", "역사", "와인"],
      images: [
        "https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f",
        "https://images.unsplash.com/photo-1511527661048-7fe73d85e9a4"
      ]
    }
  ];

  const insertedItineraries = await db.insert(cruiseItineraries).values(itineraryData).returning();
  console.log(`${insertedItineraries.length}개 크루즈 일정 추가됨`);

  // 항구별 일정 추가
  const portData = [
    // 동남아시아 크루즈 일정
    {
      itineraryId: insertedItineraries[0].id,
      destinationId: insertedDestinations[0].id, // 방콕
      dayNumber: 1,
      arrivalTime: null,
      departureTime: "18:00",
      isSeaDay: false,
      activities: ["승선 및 체크인", "웰컴 디너", "선내 시설 투어"]
    },
    {
      itineraryId: insertedItineraries[0].id,
      destinationId: insertedDestinations[1].id, // 싱가포르
      dayNumber: 3,
      arrivalTime: "08:00",
      departureTime: "20:00",
      isSeaDay: false,
      activities: ["마리나 베이 샌즈 투어", "가든스 바이 더 베이", "호커 센터 음식 투어", "쇼핑"]
    },
    // 지중해 크루즈 일정
    {
      itineraryId: insertedItineraries[1].id,
      destinationId: insertedDestinations[2].id, // 바르셀로나
      dayNumber: 1,
      arrivalTime: null,
      departureTime: "19:00",
      isSeaDay: false,
      activities: ["승선 및 체크인", "사그라다 파밀리아 투어", "고딕 지구 산책"]
    },
    {
      itineraryId: insertedItineraries[1].id,
      destinationId: insertedDestinations[3].id, // 로마
      dayNumber: 3,
      arrivalTime: "07:00",
      departureTime: "19:00",
      isSeaDay: false,
      activities: ["콜로세움 투어", "바티칸 박물관", "로마 시내 관광", "이탈리안 요리 체험"]
    }
  ];

  await db.insert(itineraryPorts).values(portData);
  console.log("항구별 일정 추가됨");

  // 크루즈 출항일 추가
  const sailingData = [
    {
      itineraryId: insertedItineraries[0].id,
      departureDate: "2025-10-14",
      returnDate: "2025-10-21",
      departurePortId: insertedDestinations[0].id,
      basePrice: "648200",
      currency: "KRW",
      availableSlots: 463,
      isSpecialOffer: true,
      discountPercentage: 15
    },
    {
      itineraryId: insertedItineraries[0].id,
      departureDate: "2025-11-18",
      returnDate: "2025-11-25",
      departurePortId: insertedDestinations[0].id,
      basePrice: "648200",
      currency: "KRW",
      availableSlots: 463,
      isSpecialOffer: true,
      discountPercentage: 15
    },
    {
      itineraryId: insertedItineraries[1].id,
      departureDate: "2025-10-17",
      returnDate: "2025-10-22",
      departurePortId: insertedDestinations[2].id,
      basePrice: "676200",
      currency: "KRW",
      availableSlots: 483,
      isSpecialOffer: true,
      discountPercentage: 10
    }
  ];

  const insertedSailings = await db.insert(cruiseSailings).values(sailingData).returning();
  console.log(`${insertedSailings.length}개 크루즈 출항일 추가됨`);

  // 객실 카테고리 추가
  const cabinData = [
    // 동남아시아 크루즈 객실
    {
      shipId: insertedShips[0].id,
      name: "내부 객실",
      code: "IN",
      description: "경제적이면서도 편안한 내부 객실로 크루즈 입문자에게 최적입니다.",
      maxOccupancy: 4,
      amenities: ["개인 욕실", "에어컨", "TV", "미니 냉장고", "금고"],
      images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96"],
      deckLocation: "7-10층",
      sizeSqm: 14
    },
    {
      shipId: insertedShips[0].id,
      name: "바다 조망 객실",
      code: "OV",
      description: "창문을 통해 바다를 감상할 수 있는 객실입니다.",
      maxOccupancy: 4,
      amenities: ["개인 욕실", "에어컨", "TV", "미니 냉장고", "금고", "바다 조망 창문"],
      images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96"],
      deckLocation: "6-9층",
      sizeSqm: 16
    },
    {
      shipId: insertedShips[0].id,
      name: "발코니 객실",
      code: "BL",
      description: "전용 발코니가 있는 프리미엄 객실로 바다를 독점적으로 즐길 수 있습니다.",
      maxOccupancy: 4,
      amenities: ["개인 욕실", "에어컨", "TV", "미니 냉장고", "금고", "전용 발코니", "발코니 가구"],
      images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96"],
      deckLocation: "8-12층",
      sizeSqm: 22
    },
    // 지중해 크루즈 객실
    {
      shipId: insertedShips[1].id,
      name: "내부 객실",
      code: "IN",
      description: "MSC의 편안하고 현대적인 내부 객실입니다.",
      maxOccupancy: 4,
      amenities: ["개인 욕실", "에어컨", "TV", "미니바", "금고", "MSC 어메니티"],
      images: ["https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f"],
      deckLocation: "5-9층",
      sizeSqm: 15
    },
    {
      shipId: insertedShips[1].id,
      name: "발코니 객실",
      code: "BL",
      description: "지중해의 푸른 바다를 감상할 수 있는 발코니 객실입니다.",
      maxOccupancy: 4,
      amenities: ["개인 욕실", "에어컨", "TV", "미니바", "금고", "전용 발코니", "MSC 어메니티"],
      images: ["https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f"],
      deckLocation: "8-14층",
      sizeSqm: 20
    }
  ];

  const insertedCabins = await db.insert(cabinCategories).values(cabinData).returning();
  console.log(`${insertedCabins.length}개 객실 카테고리 추가됨`);

  // 객실 가격 추가
  const priceData = [
    // 동남아시아 크루즈 가격
    { sailingId: insertedSailings[0].id, cabinCategoryId: insertedCabins[0].id, price: "648200", availableCabins: 50 },
    { sailingId: insertedSailings[0].id, cabinCategoryId: insertedCabins[1].id, price: "748200", availableCabins: 30 },
    { sailingId: insertedSailings[0].id, cabinCategoryId: insertedCabins[2].id, price: "948200", availableCabins: 20 },
    { sailingId: insertedSailings[1].id, cabinCategoryId: insertedCabins[0].id, price: "648200", availableCabins: 50 },
    { sailingId: insertedSailings[1].id, cabinCategoryId: insertedCabins[1].id, price: "748200", availableCabins: 30 },
    { sailingId: insertedSailings[1].id, cabinCategoryId: insertedCabins[2].id, price: "948200", availableCabins: 20 },
    // 지중해 크루즈 가격
    { sailingId: insertedSailings[2].id, cabinCategoryId: insertedCabins[3].id, price: "676200", availableCabins: 40 },
    { sailingId: insertedSailings[2].id, cabinCategoryId: insertedCabins[4].id, price: "876200", availableCabins: 25 }
  ];

  await db.insert(sailingCabinPrices).values(priceData);
  console.log("객실 가격 정보 추가됨");

  console.log("한국어 크루즈 데이터 삽입 완료!");
}

// 직접 실행 시
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch(console.error);
}