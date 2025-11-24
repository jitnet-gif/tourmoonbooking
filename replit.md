# Overview

TourMoon is a comprehensive cruise booking platform designed to facilitate the search, browsing, and booking of ocean and river cruises. It features a modern React frontend and a robust Express.js backend. The platform supports user authentication, advanced search functionalities, and comprehensive booking management across various cruise lines, destinations, and ship configurations. Key capabilities include multi-language and multi-currency support, AI-powered cruise data import, integration with country-specific power bloggers, and a 24/7 AI chatbot for cruise consultation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
-   **React 18** with TypeScript, utilizing **Vite** for building.
-   **Wouter** for routing and **TanStack Query** for server state management.
-   **shadcn/ui** (built on Radix UI) and **Tailwind CSS** for UI components and styling.
-   A component-based architecture ensures reusability.
-   A floating chatbot button is fixed on the right-middle of the screen, visible on all authenticated pages.
-   Responsive design for mobile, tablet, and desktop, using a mobile-first approach.

## Backend
-   **Express.js** with TypeScript, adhering to a RESTful API design.
-   Session-based authentication integrated with Replit's OpenID Connect.
-   PostgreSQL for session storage.
-   Modular storage layer and request/response logging middleware.

## Database
-   **PostgreSQL** managed with **Drizzle ORM** and **Drizzle Kit** for migrations, following a schema-first approach.
-   Supports user management, cruise details (lines, ships, destinations, itineraries), cabin categories, pricing, and bookings.

## Authentication
-   Integrates **Replit OpenID Connect** via **Passport.js** for session-based authentication with a PostgreSQL store.
-   Features automatic user profile management and protected route middleware.

## Blogger & Blog System
-   Admin panel for managing country-specific power bloggers.
-   Bloggers can publish cruise-related articles with images and links to cruises.

## AI Chatbot
-   A 24/7 cruise consultation chatbot powered by OpenAI GPT-3.5.
-   Maintains chat history, provides context-aware recommendations, and performs automatic cruise schedule searches.
-   Integrates a Q&A knowledge base with keyword matching and falls back gracefully if the API is unavailable.
-   An admin interface (`/admin/chatbot-qa`) allows for managing Q&A pairs with categories, priorities, and keywords.

## State Management
-   **TanStack Query** for server state and caching.
-   React hooks for local state and localStorage for global preferences.
-   **react-hook-form** and **Zod** for form state and validation.

## Internationalization & Localization
-   Supports 33 languages with full translations for major languages and graceful fallbacks.
-   Multi-currency support (37+ currencies) with real-time KRW-based conversion.
-   User language and currency preferences are persisted in the database and localStorage.
-   A unified translation system and custom i18n hooks are implemented.
-   Specific translation rules: Cruise line names in English, ship names with Korean pronunciation, all other data translated.

## Search & Filtering
-   Advanced search capabilities with multiple filters, sorting, and pagination.
-   Features real-time search with query parameter synchronization, a featured content system, and dynamic region-based filtering.

## AI-Powered Cruise Import & Generation
-   Administrators can upload PDF, PPTX, and Excel files for cruise data extraction using **OpenAI** GPT-3.5 Turbo.
-   Supports automatic parsing of cruise data from spreadsheets with template validation.
-   Includes built-in sample templates and an Excel export feature for cruise data.
-   An admin review interface allows for corrections before saving data.
-   **AI Ship Newspaper Generation**: Uses Google Gemini 2.0 Flash to generate daily ship newspapers.
-   **AI Image Generation**: Employs OpenAI DALL-E 3 for automatic cruise image creation, with Unsplash as a fallback.

## AI Execution
-   All AI functionalities (cruise data extraction, ship newspaper generation, image generation, and chatbot) are processed on the backend.
-   The client-side handles UI and server communication, without directly running AI models.

## AI 작동 위치 (Backend vs Frontend)

### 🔧 **서버쪽 AI (Backend - 서버에서만 실행)**
모든 AI 기능은 서버에서 처리되며, 클라이언트는 결과를 받기만 합니다:

1. **크루즈 데이터 AI 추출** (파일 업로드)
   - 위치: `/api/admin/cruise/import` (POST 요청)
   - AI 모델: OpenAI GPT-3.5 Turbo
   - 작동: 관리자가 PDF/PPTX/Excel 파일 업로드 → 서버에서 AI가 파일 분석 → 크루즈 데이터 추출
   - 결과: 추출된 데이터가 UI에 표시되어 관리자가 검토 후 저장

2. **AI 선상신문 생성** (Ship Newspaper)
   - 위치: `/api/admin/sailings/:sailingId/generate-newspapers` (POST 요청)
   - AI 모델: Google Gemini 2.0 Flash
   - 작동: 관리자가 "AI 선상신문 생성" 버튼 클릭 → 서버에서 각 day별로 Gemini AI 호출 → JSON 형식의 선상신문 생성 → 데이터베이스에 저장
   - 폴백: API 할당량 초과 시 기본 템플릿 데이터로 자동 생성

3. **이미지 AI 생성** (DALL-E)
   - 위치: `/api/admin/itineraries/:id/generate-images` (POST 요청)
   - AI 모델: OpenAI DALL-E 3
   - 작동: 관리자가 "이미지 생성" 버튼 클릭 → 서버에서 DALL-E 호출 → 3개 이미지 생성 → 데이터베이스에 저장
   - 폴백: 생성 실패 시 Unsplash URL 사용

4. **24/7 AI 챗봇** (Cruise Consultation)
   - 위치: `/api/chatbot/message` (POST 요청)
   - AI 모델: OpenAI GPT-3.5 Turbo
   - 작동: 사용자가 메시지 전송 → 서버에서 OpenAI API 호출 → AI 응답 생성 → 데이터베이스에 저장 및 UI에 표시
   - 기능: 크루즈 질문에 대한 자동 응답, Q&A 기반 지식베이스 통합

### 📱 **클라이언트쪽 (Frontend - 핸드폰/터미널/브라우저에서 실행)**
클라이언트는 AI 모델을 직접 실행하지 않습니다. 오직 UI와 서버 통신만 담당:

1. **관리자 UI**
   - 파일 업로드 폼 (PDF/PPTX/Excel)
   - "AI 선상신문 생성" 버튼
   - "이미지 생성" 버튼
   - 결과 검토 및 저장 인터페이스

2. **사용자 UI**
   - 챗봇 메시지 입력 창
   - 메시지 전송 → 서버 API 호출 → 서버에서 AI 응답 받기
   - 선상신문 조회 및 읽기

### 📊 **실행 흐름 예시**
```
클라이언트 (핸드폰/브라우저)
    ↓
사용자 액션 (버튼 클릭, 파일 업로드, 메시지 전송)
    ↓
HTTP 요청 전송
    ↓
서버 (Backend)
    ↓
AI API 호출 (OpenAI, Google Gemini)
    ↓
데이터 처리 및 데이터베이스 저장
    ↓
결과 반환
    ↓
클라이언트에서 결과 표시
```

# External Dependencies

## Database & ORM
-   **@neondatabase/serverless**: Serverless PostgreSQL connection pooling.
-   **drizzle-orm**: TypeScript ORM.
-   **drizzle-kit**: Database migrations.

## Authentication & Session Management
-   **openid-client**: OpenID Connect client.
-   **passport**: Authentication middleware.
-   **express-session**: Session management.
-   **connect-pg-simple**: PostgreSQL session store.

## Frontend Framework & UI
-   **react**, **react-dom**: Core React.
-   **@tanstack/react-query**: Server state management.
-   **wouter**: Client-side routing.
-   **@radix-ui/**: Headless UI components.
-   **tailwindcss**: CSS framework.

## Development & Build Tools
-   **vite**: Frontend build tool.
-   **typescript**: Type safety.
-   **tsx**: TypeScript execution.
-   **esbuild**: JavaScript bundler.

## Utility Libraries
-   **zod**: Schema validation.
-   **date-fns**: Date manipulation.
-   **clsx**, **tailwind-merge**: CSS class utilities.
-   **lucide-react**: Icon library.
-   **multer**: File upload handling.
-   **pdf-parse**: PDF text extraction.
-   **officeparser**: Office document (PPTX) text extraction.
-   **xlsx**: Excel file parsing and generation for import/export.

## External APIs
-   **OpenAI API**: Used for chatbot responses (GPT-3.5 Turbo), cruise data extraction (GPT-3.5 Turbo), and image generation (DALL-E 3).
-   **Google Gemini API**: Used for ship newspaper content generation (Gemini 2.0 Flash).
-   **Stripe API**: For payment processing during cruise bookings.
-   **Unsplash API**: Serves as a fallback for image generation when DALL-E fails.

# External API 사용 현황

## 📊 사용 중인 외부 API

### 1. **OpenAI API** 💰
| 기능 | 모델 | 용도 | 부하수(Rate Limit) | 가격 |
|------|------|------|-------------------|------|
| 챗봇 응답 | GPT-3.5 Turbo | 사용자 크루즈 질문 응답 | 3,500 요청/분 (Free Tier) | $0.0005 / 1K input tokens, $0.0015 / 1K output tokens |
| 데이터 추출 | GPT-3.5 Turbo | PDF/PPTX/Excel 파일에서 크루즈 데이터 추출 | 3,500 요청/분 (Free Tier) | 동일 |
| 이미지 생성 | DALL-E 3 | 크루즈 선실/외부 이미지 생성 | 50 요청/분 (Free Tier) | $0.080 / 이미지 (1024x1024) |

### 2. **Google Gemini API** 🎨
| 기능 | 모델 | 용도 | 부하수(Rate Limit) | 가격 |
|------|------|------|-------------------|------|
| 선상신문 생성 | Gemini 2.0 Flash | 일정별 선상신문 콘텐츠 생성 | **15 요청/분 (Free Tier)** ⚠️ | Free Tier: 제한있음, Pro: $0.075 / 1M input tokens |
| - | - | 각 크루즈당 day별로 호출 | 폴백: 할당량 초과 시 기본 템플릿 사용 | - |

### 3. **Stripe API** 💳
| 기능 | 용도 | 부하수(Rate Limit) | 가격 |
|------|------|-------------------|------|
| 결제 처리 | 크루즈 예약 결제 | 100 요청/초 | 2.9% + $0.30 / 거래 |

### 4. **Unsplash API** (폴백) 🖼️
| 기능 | 용도 | 부하수(Rate Limit) | 가격 |
|------|------|-------------------|------|
| 이미지 폴백 | DALL-E 실패 시 사용 | 50 요청/시간 | 무료 |

## ⚠️ 주요 주의사항

### API 할당량 관리
1. **Google Gemini Free Tier 한계**
   - **현재 상태**: 15 요청/분 제한으로 인해 긴 크루즈(7일+)에서 할당량 초과 발생
   - **해결방법**: 
     - 폴백 로직: API 실패 시 기본 템플릿 데이터로 자동 생성
     - Pro 플랜 업그레이드 시 할당량 대폭 증가

2. **OpenAI API 비용**
   - 챗봇 사용자 1명당 월 약 $1-5 추정
   - 이미지 생성 1회당 $0.08 (할당량 제한 없음)
   - 데이터 추출 1회당 약 $0.01-0.02

### 비용 최적화 팁
- **Gemini API**: 할당량 초과 시 자동으로 기본 템플릿 사용 (비용 0)
- **DALL-E**: 이미지 생성 실패 시 Unsplash 무료 이미지 자동 사용
- **OpenAI**: 사전에 usage limits 설정 가능

## 🔄 API 호출 흐름 (상세)

```
크루즈마켓 앱
├─ 챗봇 메시지 전송
│  └─ OpenAI GPT-3.5 Turbo API 호출
│     └─ AI 응답 생성 → 데이터베이스 저장
│
├─ 파일 업로드 (PDF/PPTX/Excel)
│  └─ OpenAI GPT-3.5 Turbo API 호출
│     └─ 크루즈 데이터 추출 → 관리자 검토 → 저장
│
├─ 선상신문 생성 (관리자)
│  └─ Google Gemini 2.0 Flash API 호출 (day별)
│     ├─ 성공: AI 생성 데이터 → 저장
│     └─ 실패: 기본 템플릿 → 저장
│
├─ 이미지 생성 (관리자)
│  └─ OpenAI DALL-E 3 API 호출
│     ├─ 성공: 3개 이미지 생성 → 저장
│     └─ 실패: Unsplash 이미지 사용
│
└─ 결제 (사용자)
   └─ Stripe API 호출
      └─ 결제 처리 → 예약 확정
```
