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
