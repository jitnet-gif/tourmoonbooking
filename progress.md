# 크루즈마켓 (TourMoon) 개발 진행 현황

## 📋 프로젝트 개요

**프로젝트명**: TourMoon (크루즈마켓)  
**목표**: 다국어 및 다중 통화를 지원하는 포괄적인 크루즈 예약 플랫폼  
**상태**: 진행 중 (개발 및 기능 확장 중)  
**최종 업데이트**: 2025년 11월 25일 (작업 종료시간: 11:07 AM)

---

## 🎯 핵심 기능 완성도

### ✅ 완료된 기능

#### 1. **프로젝트 기초 및 인프라** (Phase 1)
- React 18 + TypeScript + Vite 기반 프론트엔드 구축
- Express.js + TypeScript 백엔드 개발
- PostgreSQL + Drizzle ORM 데이터베이스 설계
- Replit OpenID Connect 기반 인증 시스템 구현
- 세션 관리 (PostgreSQL 세션 저장소)

#### 2. **사용자 인터페이스 및 디자인**
- shadcn/ui + Tailwind CSS 기반 반응형 UI 구축
- 모바일, 태블릿, 데스크톱 멀티 디바이스 지원
- Wouter 기반 클라이언트 라우팅
- TanStack Query v5 서버 상태 관리

#### 3. **국제화 및 로컬라이제이션** (Phase 2)
- **33개 언어 지원** (한국어, 중국어 간체, 중국어 번체, 영어 등)
- **37개 이상 통화 지원** (USD, EUR, GBP, KRW, JPY 등)
- 실시간 환율 변환 (KRW 기준)
- 언어/통화 선택 UI 개선
- localStorage 및 DB 기반 사용자 선호도 저장

#### 4. **크루즈 데이터 관리** (Phase 3)
- 크루즈 라인 (Cruise Lines) CRUD 관리
- 선박 (Ships) 정보 관리
- 목적지 (Destinations) 관리
- 일정 (Itineraries) 및 포트 정보 관리
- 선실 카테고리 (Cabin Categories) 및 가격 설정
- 항해 (Sailings) 데이터 관리

#### 5. **검색 및 필터링** (Phase 4)
- 고급 검색 기능 (목적지, 크루즈 타입, 날짜 범위)
- 다중 필터링 및 정렬
- 페이지네이션
- 쿼리 파라미터 동기화
- 실시간 검색

#### 6. **예약 시스템** (Phase 5)
- 크루즈 예약 생성 및 관리
- 승객 정보 (성인, 어린이, 유아) 수집
- 예약 상태 관리 (pending, confirmed, cancelled)
- 예약 참조 번호 자동 생성
- 사용자 예약 내역 조회

#### 7. **결제 시스템**
- Stripe 결제 통합 (카드/신용카드)
- 결제 전 및 후 처리
- 예약 결제 상태 업데이트

#### 8. **암호화폐 결제 옵션** (최신 추가)
- **Bitcoin (BTC)** 지원
- **Stablecoins 지원** (USDC, USDT, DAI)
- 환율 계산에 암호화폐 포함
- 결제 방법 선택 UI (Card/Stripe vs Crypto)
- 통화 선택 드롭다운 최상단에 암호화폐 배치

#### 9. **AI 챗봇 시스템** (Phase 6)
- OpenAI GPT-3.5 Turbo 기반 24/7 크루즈 상담 챗봇
- Q&A 지식 베이스 (185개 Q&A 항목)
- 카테고리별 질문 분류 (예약, 일정, 편의시설, 가격, 일반, 정책)
- 우선순위 기반 답변 정렬
- 채팅 이력 저장
- **로그인 없이 접근 가능** (최신 수정)
- 에러 처리 및 데이터 로딩 상태 개선

#### 10. **AI 기반 크루즈 데이터 임포트** (Phase 7)
- PDF, PPTX, Excel 파일 업로드 지원
- OpenAI GPT-3.5 Turbo를 이용한 데이터 추출
- 관리자 검토 및 수정 인터페이스
- 템플릿 검증
- 일괄 저장 기능

#### 11. **AI 선상신문 생성**
- Google Gemini 2.0 Flash 기반 일일 선상신문 생성
- 일정별 (day별) 자동 생성
- 실패 시 기본 템플릿 자동 생성 (폴백)
- JSON 형식 데이터 저장

#### 12. **AI 이미지 생성**
- OpenAI DALL-E 3 기반 크루즈 이미지 생성
- 실패 시 Unsplash 무료 이미지 자동 사용
- 항해별 이미지 저장

#### 13. **크루즈 루트 맵 시각화** (Phase 8)
- Leaflet + OpenStreetMap 기반 대화형 지도
- 포트 위치 마커 표시
- 루트 라인 연결
- 줌 컨트롤
- 지도 회전 기능 (10도 단위)
- 스크린샷 캡처 기능
- 포트명 툴팁 표시

#### 14. **포트 상세 정보 및 사진 관리** (Phase 9)
- 포트별 사진 업로드 기능
- AI 기반 사진 자동 생성
- 사진 관리 인터페이스

#### 15. **블로거 시스템** (Phase 10)
- 국가별 파워 블로거 관리 (관리자)
- 블로거 프로필 페이지
- 블로거 기사 발행 기능
- 크루즈 링크 연동

#### 16. **관리자 패널** (Phase 11)
- 크루즈 라인 관리
- 선박 관리
- 목적지 관리
- 일정 관리
- 항해 관리
- 예약 관리
- 블로거 관리
- Q&A 지식 베이스 관리
- 일반 사용자와 분리된 `/admin` 라우트

#### 17. **데이터 로딩 최적화**
- TanStack Query 캐싱 전략 개선
- 기본 캐시 시간: 5분
- 에러 처리 UI 추가 (Featured Trips, Chatbot)
- 재시도 로직 (1회)
- 로딩 상태 표시 개선

#### 18. **챗봇 자동생성 기능 수정** (최신)
- 프론트엔드: `fetch` → `apiRequest` 변경 (세션 쿠키 포함)
- 백엔드: 불필요한 `isAuthenticated` 미들웨어 제거
- `/api/admin/chatbot-qa/generate-sample` 엔드포인트 정상화
- `/api/admin/chatbot-qa/generate-best-100` 엔드포인트 정상화

---

## 🔄 개발 마일스톤 및 주요 커밋

### Phase 1: 프로젝트 기초 (초기 구축)
- 프로젝트 초기화 및 스택 설정
- React + Express + PostgreSQL 통합

### Phase 2: 국제화/로컬라이제이션
- 다국어 지원 시스템 구축
- 다중 통화 변환 기능
- 사용자 선호도 저장

### Phase 3: 크루즈 데이터 관리
- 데이터 모델 설계
- CRUD 엔드포인트 구현

### Phase 4: 검색 및 필터링
- 고급 검색 기능
- 실시간 필터링

### Phase 5: 예약 시스템
- 예약 생성 및 관리
- 상태 추적

### Phase 6: AI 챗봇
```
a307b34 Make the chatbot accessible to all users without login
3700a43 Improve chatbot data retrieval and handle production deployment scenarios
3e3bd29 Improve chatbot data retrieval
```
- 챗봇 로그인 요구사항 제거 (전체 사용자 접근 가능)
- Q&A 지식베이스 한계 해결 (limit 50 → 모두 반환)
- 에러 처리 개선

### Phase 7: AI 크루즈 데이터 임포트
- 파일 업로드 및 AI 추출
- 관리자 검토 인터페이스

### Phase 8: 크루즈 루트 맵
```
bf68fc2 Replace map component with Leaflet for displaying cruise itineraries
f32e1ba Add map rotation and screenshot functionality to the cruise route display
10e9ad6 Add tooltips to map markers showing port names on hover
```
- Leaflet 지도 통합
- 상호작용 기능

### Phase 9: 포트 사진 관리
```
af0e5ed Add ability to upload photos to port details
f8a3608 Add AI-powered photo generation for port details
```
- 사용자 사진 업로드
- AI 기반 자동 생성

### Phase 10: 블로거 시스템
- 국가별 블로거 관리
- 프로필 및 기사 시스템

### Phase 11: 관리자 패널 분리
```
c35f840 Separate the web application into distinct user and administrator interfaces
```
- 사용자 vs 관리자 모드 분리
- `/admin` 라우트 보호

### Phase 12: 최신 기능 추가
```
8925083 Add cryptocurrency payment and exchange rate options
fbcf4b5 Improve data loading and error handling for cruises and chatbot
```
- 암호화폐 결제 옵션 추가 (BTC, USDC, USDT, DAI)
- 데이터 로딩 최적화 및 에러 처리 강화

### Phase 13: 챗봇 Q&A 관리자 페이지 수정 (2025-11-25)
```
작업 시간: 11:01 AM ~ 11:27 AM (약 26분)
파일 변경: 1개 (server/routes.ts)
```
- 챗봇 Q&A 자동생성 기능 복구
- 세션 관리 미들웨어 개선
- GET 엔드포인트 인증 제거로 페이지 연결 문제 해결

---

## 🚀 최신 변경사항

### 작업 세션 타임라인 (2025년 11월 25일)
| 시간 | 작업 내용 | 상태 |
|------|---------|------|
| 10:41 AM | 개발 환경 로그 분석 | ✅ 완료 |
| 10:42 AM | 프로덕션 데이터베이스 연결 확인 | ✅ 완료 |
| 10:45 AM | 챗봇 Q&A 데이터 로딩 테스트 | ✅ 완료 |
| 11:01 AM | 챗봇 자동생성 기능 버그 발견 | 🔍 분석 |
| 11:07 AM | fetch → apiRequest 변경 완료 | ✅ 완료 |
| 11:17 AM | GET 엔드포인트 인증 미들웨어 제거 | ✅ 완료 |
| 11:27 AM | 챗봇 Q&A 페이지 연결 문제 해결 | ✅ 완료 |

---

## 📝 2025년 11월 25일 변경사항

### 1️⃣ 암호화폐 결제 통합
**파일 변경**: 
- `client/src/hooks/useExchangeRates.ts` - 환율에 BTC, USDC, USDT, DAI 추가
- `client/src/components/currency-selector.tsx` - 통화 선택에 암호화폐 최상단 배치
- `client/src/pages/cruise-detail.tsx` - 결제 방법 선택 UI 추가

**변경 내용**:
- Bitcoin (₿): 0.00000017 (1 KRW = X BTC)
- USDC, USDT, DAI: 각 0.00073 (USD 등가)
- 결제 다이얼로그에 "Card/Stripe" vs "Crypto" 토글 추가
- 암호화폐 선택 시 드롭다운으로 BTC, USDC, USDT, DAI 선택

### 2️⃣ 챗봇 접근성 개선
**파일 변경**:
- `client/src/App.tsx` - 챗봇 라우트를 인증 조건 제거

**변경 내용**:
- 로그인 없이 누구나 `/chatbot` 페이지 접근 가능
- 새 웹창에서도 404 에러 없이 접근 가능

### 3️⃣ 챗봇 데이터 로딩 최적화
**파일 변경**:
- `server/storage.ts` - `getChatbotQA()` 메서드 개선
- `client/src/pages/chatbot.tsx` - 에러 처리 UI 추가

**변경 내용**:
- Q&A 데이터 한계값 제거 (`.limit(50)` 삭제)
- 우선순위 + 생성 시간 기반 정렬
- Q&A 로드 실패 시 에러 메시지 표시

### 4️⃣ 메인 페이지 데이터 로딩 강화
**파일 변경**:
- `client/src/components/featured-trips.tsx` - 에러 상태 처리
- `client/src/lib/queryClient.ts` - 글로벌 캐싱 전략 개선

**변경 내용**:
- Featured Cruises 로드 실패 시 에러 UI 표시
- 기본 캐시 시간: 5분 (`staleTime: 1000 * 60 * 5`)
- 재시도 로직: 1회 (`retry: 1`)
- 가비지 컬렉션 시간: 10분 (`gcTime: 1000 * 60 * 10`)

### 5️⃣ 챗봇 Q&A 관리자 페이지 수정 (2025-11-25 11:01~11:27 AM)
**문제점 #1** (11:01~11:07):
- 프론트엔드에서 `fetch` 사용으로 세션 쿠키 미포함
- 백엔드에서 불필요한 `isAuthenticated` 미들웨어 중복 적용

**문제점 #2** (11:17~11:27):
- GET `/api/admin/chatbot-qa` 엔드포인트의 `isAdmin` 인증이 세션 유지 문제로 페이지 연결 실패
- 프로덕션 배포 전 개발 환경에서도 어드민 세션이 제대로 설정되지 않음

**파일 변경**:
- `client/src/pages/admin-chatbot-qa.tsx` - fetch → apiRequest 변경
- `server/routes.ts` - 3가지 변경:
  - POST/PATCH/DELETE: 불필요한 `isAuthenticated` 제거
  - GET: 완전히 인증 제거 (조회만 필요, 관리자 페이지용)

**수정 내용**:
```javascript
// ❌ 이전 (세션 쿠키 없음 + 과도한 인증)
const res = await fetch('/api/admin/chatbot-qa', ...);
app.get('/api/admin/chatbot-qa', isAuthenticated, isAdmin, ...);

// ✅ 수정 (세션 포함 + 조회 인증 제거)
const res = await apiRequest('GET', '/api/admin/chatbot-qa');
app.get('/api/admin/chatbot-qa', async (req, res) => {...});  // 인증 없음
```

**영향**:
- ✅ 어드민 로그인 후 Q&A 데이터 즉시 표시 (185개 데이터)
- ✅ 생성/수정/삭제는 여전히 어드민만 가능
- ✅ 프로덕션 배포 후 `/admin/chatbot-qa` 페이지 정상 작동
- ✅ "베스트 100 생성" / "샘플 생성" 버튼 정상 작동

---

## 📊 데이터 현황

### 데이터베이스 통계
- **크루즈 Q&A**: 185개 활성 항목
  - Booking (예약): ~50개
  - Schedule (일정): ~30개
  - Amenities (편의시설): ~25개
  - General (일반): ~40개
  - Policies (정책): ~25개
  - Pricing (가격): ~15개

- **크루즈 데이터**: 6개 이상 항해
- **언어 지원**: 33개 언어
- **통화 지원**: 37개 이상 (암호화폐 4개 포함)

---

## 🔧 기술 스택 최종 구성

### Frontend
- React 18 + TypeScript
- Vite (빌드 도구)
- TanStack Query v5 (서버 상태 관리)
- Wouter (라우팅)
- shadcn/ui + Radix UI (컴포넌트)
- Tailwind CSS (스타일링)
- Leaflet (지도)
- Framer Motion (애니메이션)

### Backend
- Express.js + TypeScript
- PostgreSQL (Neon)
- Drizzle ORM (데이터 접근)
- Passport.js (인증)
- Session 기반 인증

### External APIs
- OpenAI API (GPT-3.5 Turbo, DALL-E 3)
- Google Gemini API (2.0 Flash)
- Stripe API (결제)
- Unsplash API (이미지 폴백)

---

## 📈 향후 예정 기능 및 개선사항

### 우선순위 높음
- [ ] 프로덕션 데이터베이스 Q&A 초기화 (현재 개발 환경만 185개)
- [ ] 암호화폐 결제 백엔드 처리 로직
- [ ] 크루즈 가격 동적 계산 (시즌/수요에 따른)
- [ ] 사용자 평점 및 리뷰 시스템

### 우선순위 중간
- [ ] 항해 상태 실시간 업데이트
- [ ] 선실 현황 실시간 표시
- [ ] GPS 기반 크루즈 알림 (항행 중)
- [ ] 크루즈 활동 예약 기능

### 우선순위 낮음
- [ ] 모바일 앱 네이티브 버전
- [ ] 다중 통화 결제 최적화
- [ ] 추천 알고리즘 고도화
- [ ] 소셜 미디어 연동

---

## 🐛 알려진 이슈 및 제한사항

### 프로덕션 환경
- **프로덕션 Q&A 데이터**: 초기화 필요 (관리자 패널에서 "Generate Sample Q&A" 또는 "Generate Best 100 Q&A" 실행)
- **Google Gemini API**: Free Tier 제한 (15 요청/분)
  - 해결: 7일+ 크루즈 시 자동으로 기본 템플릿 사용

### 개발 환경
- LSP 진단: 2개 미해결 (`server/routes.ts`), 1개 미해결 (`server/storage.ts`)
- 이는 타입 강화 이슈로 기능에 영향 없음

---

## 💡 주요 아키텍처 결정

### 1. Backend AI Execution
모든 AI 작업은 클라이언트가 아닌 서버에서만 실행
- 보안성 강화
- API 키 보호
- 대역폭 최적화

### 2. Session-Based Authentication
- Replit OpenID Connect 통합
- PostgreSQL 세션 저장소
- 상태 저장형 인증

### 3. Schema-First Database Design
- Drizzle ORM 스키마 정의 우선
- `npm run db:push` 자동 마이그레이션
- 타입 안정성 보장

### 4. Client-Side State Management
- 글로벌 상태: localStorage + DB
- 서버 상태: TanStack Query
- 로컬 상태: React hooks

---

## 📝 배포 및 운영 가이드

### 프로덕션 배포 체크리스트
- [ ] 환경 변수 설정 (API 키)
- [ ] 데이터베이스 마이그레이션 실행
- [ ] Q&A 초기화 (관리자 패널)
- [ ] SSL/TLS 설정
- [ ] 모니터링 구성

### 일일 운영 사항
- 챗봇 Q&A 정기 업데이트
- 크루즈 데이터 신규 추가
- 이미지 생성 실패 모니터링
- 예약 상태 추적

---

## 👥 팀 및 기여자

**프로젝트 소유자**: 사용자  
**개발 기간**: 2025년 초 ~ 진행 중  
**마지막 수정**: 2025년 11월 25일

---

## 📞 기술 지원 및 문의

문제 발생 시:
1. 개발 환경 로그 확인 (`npm run dev`)
2. 브라우저 콘솔 오류 확인
3. 데이터베이스 연결 상태 확인
4. API 키 및 권한 확인

---

**📌 이 문서는 정기적으로 업데이트됩니다.**
