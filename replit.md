# Overview

TourMoon is a comprehensive cruise booking platform enabling users to search, browse, and book ocean and river cruises. It features a modern React frontend and a robust Express.js backend, supporting authentication, advanced search, and booking management across multiple cruise lines, destinations, and ship configurations. The platform includes multi-language and multi-currency support, AI-powered cruise import, country-specific power blogger integration, and a 24/7 AI chatbot for cruise consultation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
- **React 18** with TypeScript, using **Vite** for building.
- **Wouter** for routing and **TanStack Query** for server state management.
- **shadcn/ui** (built on Radix UI) and **Tailwind CSS** for UI components and styling.
- Component-based architecture for reusability.
- **Floating Chatbot Button** - Fixed on right-middle of screen, visible on all authenticated pages

## Backend
- **Express.js** with TypeScript, following a RESTful API design.
- Session-based authentication integrated with Replit's OpenID Connect.
- PostgreSQL for session storage.
- Modular storage layer and request/response logging middleware.

## Database
- **PostgreSQL** managed with **Drizzle ORM** and **Drizzle Kit** for migrations.
- Schema-first approach, supporting user management, cruise details (lines, ships, destinations, itineraries), cabin categories, pricing, and bookings.

## Authentication
- Integrates **Replit OpenID Connect** via **Passport.js**.
- Session-based authentication with PostgreSQL store.
- Automatic user profile management and protected route middleware.

## Blogger Integration & AI Chatbot
- **Blogger Management**: Admin panel to add/manage country-specific power bloggers
- **Blog System**: Bloggers can publish cruise-related articles with images and cruise links
- **AI Chatbot**: 24/7 cruise consultation powered by OpenAI GPT-3.5
  - Maintains chat history per user
  - Provides context-aware cruise recommendations
  - Automatic cruise schedule search for schedule/departure queries
  - Q&A knowledge base integration with keyword-based matching
  - Falls back gracefully if API unavailable
- **Floating Button**: Fixed position (right-middle) that persists across all pages
- **Chat Persistence**: All messages stored in database for conversation continuity
- **Admin Q&A Management**: `/admin/chatbot-qa` page for creating/editing Q&A pairs with categories, priorities, and keywords

## State Management
- **TanStack Query** for server state and caching.
- React hooks for local state; localStorage for global preferences (language, currency).
- **react-hook-form** and **Zod** for form state and validation.

## Internationalization & Localization
- Supports 33 languages with full translations for major languages and graceful fallbacks.
- Multi-currency support (37+ currencies) with real-time KRW-based conversion.
- User language and currency preferences are persisted in the database and localStorage.
- Unified translation system (`t()` function) and custom i18n hooks.
- Specific translation rules: Cruise line names in English, ship names with Korean pronunciation, all other data translated.

## Search & Filtering
- Advanced search capabilities with multiple filters, sorting, and pagination.
- Real-time search with query parameter synchronization.
- Featured content system and dynamic region-based filtering.

## AI-Powered Cruise Import
- Enables administrators to upload PDF, PPTX, and **Excel** files for cruise data extraction.
- Uses **OpenAI** for structured data extraction (cruise name, line, ship, region, dates, pricing).
- **Excel Support**: Automatic parsing of cruise data from spreadsheets with template validation.
- **File Format Templates**: Built-in sample templates for Excel and PPT files with detailed column specifications.
- **Excel Export**: Download all current cruise data to Excel format for backup/analysis.
- Admin review interface for corrections before saving to the database.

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

# Recent Changes (November 23, 2025)

## Latest Update: Responsive Web App Optimization ✅

### Responsive Design Implementation (November 23, 2025)
- **Mobile-First Approach**: All components optimized for mobile, tablet, and desktop screens
- **Header Component**: 
  - Responsive padding (px-3 sm:px-4 md:px-6)
  - Mobile hamburger menu with sheet navigation
  - Flexible logo sizing (w-7 h-7 sm:w-8 sm:h-8)
  - Language/currency selectors hidden on mobile, available in menu
- **Floating Chatbot Buttons**: 
  - Vertical layout on mobile (bottom), horizontal on desktop (right side)
  - Adaptive sizing and positioning based on screen size
  - Mobile positioning: fixed bottom-24 for keyboard compatibility
- **CruiseSearch Page**:
  - Grid responsive layout (grid-cols-1 sm:grid-cols-2 lg:grid-cols-5)
  - Search filters collapsible on mobile via sheet/drawer
  - Results display optimized for all screen sizes
- **Footer Component**:
  - Responsive grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-4)
  - Mobile-optimized copyright section with line breaks
  - Flexible spacing and text sizing
- **Home Page**:
  - Responsive welcome banner and booking cards
  - Flexible button layouts (full-width on mobile, auto on desktop)
  - Adaptive grid for booking display

### Technical Details:
- **Tailwind Breakpoints Used**: 
  - Mobile: default (< 640px)
  - Small: `sm:` (≥ 640px)
  - Medium: `md:` (≥ 768px)
  - Large: `lg:` (≥ 1024px)
  - 2XL: `2xl:` (≥ 1536px)
- **Responsive Patterns**:
  - Flexible spacing: `gap-2 sm:gap-3 md:gap-4`
  - Conditional display: `hidden sm:inline`, `hidden lg:flex`
  - Responsive text: `text-xs sm:text-sm md:text-base lg:text-lg`
  - Adaptive padding: `px-3 sm:px-4 md:px-6`

## Completed Features (All Tasks Finished!)

### 1. **Blogger Management & Integration** ✅
   - Admin panel at `/admin/bloggers` for managing country-specific power bloggers
   - Public blogger profile pages at `/blogger/:id` with social links and bio
   - Displays all published blog articles from each blogger
   - Full CRUD operations for blogger management

### 2. **Blog System** ✅
   - Bloggers can publish cruise-related articles with images and descriptions
   - Articles linked to specific cruises for recommendations
   - Excerpt support for blog preview cards
   - Image gallery support within blog posts

### 3. **24/7 AI Chatbot with Knowledge Base** ✅
   - **Floating Chatbot Button**: Fixed position (right-middle) on all authenticated pages
   - **Chat History**: Persistent conversation storage per user
   - **Smart Responses**:
     - Automatic cruise schedule search when user queries about dates/schedules
     - Q&A knowledge base integration with keyword-based matching
     - OpenAI GPT-3.5 integration with contextual system prompts
     - Graceful fallback if API unavailable
   - **Admin Q&A Management**: `/admin/chatbot-qa` for creating/editing Q&A pairs with:
     - Categories: booking, schedule, amenities, pricing, general, policies
     - Priority system (0-10) for ranking answers
     - Keyword support for smart search
     - Full CRUD: Create, Read, Update, Delete

### 4. **AI-Powered Cruise Image Generation** ✅
   - OpenAI DALL-E integration for automatic cruise image creation
   - Generates 3 diverse images per cruise (exterior, cabin, destination)
   - Admin interface with real-time image preview
   - Fallback to Unsplash if image generation fails
   - Images stored in database and displayed on cruise cards
   - Endpoint: `POST /api/admin/itineraries/:id/generate-images`

### 5. **All API Routes** ✅
   - Blogger management: CRUD operations
   - Blog management: CRUD operations
   - Chat endpoints: message history and new messages
   - Chatbot Q&A: Full CRUD with search
   - Image generation: DALL-E integration
   - Payment processing: `/api/process-payment`

### 6. **Excel 파일 지원 (신규)** ✅
   - Excel 파일 업로드 및 AI 기반 자동 데이터 추출
   - 크루즈 데이터 Excel로 다운로드/내보내기
   - 샘플 템플릿 다운로드 (3개 샘플 크루즈 포함)
   - 파일 양식 안내 Popover UI 추가
   - 엔드포인트: `/api/admin/cruise/sample/excel`, `/api/admin/cruise/export/excel`

### 7. **파일 처리 개선** ✅
   - PDF, PPTX, Excel (.xlsx, .xls) 모두 지원
   - fileParser.ts에 parseExcel() 함수 추가
   - 각 파일 형식별 최적화된 텍스트 추출

### 8. **Bug Fixes** ✅
   - Fixed MyBookings page translation errors
   - All LSP diagnostics resolved
   - Image rendering issues resolved with optimized CSS positioning
   - Badge visibility on cruise cards fixed

# External Dependencies

## Database & ORM
- **@neondatabase/serverless**: Serverless PostgreSQL connection pooling.
- **drizzle-orm**: TypeScript ORM.
- **drizzle-kit**: Database migrations.

## Authentication & Session Management
- **openid-client**: OpenID Connect client.
- **passport**: Authentication middleware.
- **express-session**: Session management.
- **connect-pg-simple**: PostgreSQL session store.

## Frontend Framework & UI
- **react**, **react-dom**: Core React.
- **@tanstack/react-query**: Server state management.
- **wouter**: Client-side routing.
- **@radix-ui/**: Headless UI components.
- **tailwindcss**: CSS framework.

## Development & Build Tools
- **vite**: Frontend build tool.
- **typescript**: Type safety.
- **tsx**: TypeScript execution.
- **esbuild**: JavaScript bundler.

## Utility Libraries
- **zod**: Schema validation.
- **date-fns**: Date manipulation.
- **clsx**, **tailwind-merge**: CSS class utilities.
- **lucide-react**: Icon library.
- **openai**: AI-powered data extraction and chatbot.
- **multer**: File upload handling.
- **pdf-parse**: PDF text extraction.
- **officeparser**: Office document (PPTX) text extraction.
- **xlsx**: Excel file parsing and generation for import/export.
