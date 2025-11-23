# Overview

TourMoon is a comprehensive cruise booking platform that enables users to search, browse, and book ocean and river cruises. The application features a modern React-based frontend with a robust Express.js backend, implementing authentication, cruise search functionality, and booking management. The system is designed to handle multiple cruise lines, destinations, and ship configurations while providing a seamless user experience across different languages and currencies.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for the client application
- **Vite** as the build tool and development server
- **Wouter** for client-side routing instead of React Router
- **TanStack Query** for server state management and API caching
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for styling with custom theming matching Polytrips brand colors
- **Component-based architecture** with reusable UI components in `/client/src/components/`

## Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API design** with routes organized in `/server/routes.ts`
- **Session-based authentication** using Replit's OpenID Connect integration
- **PostgreSQL session storage** for scalable session management
- **Modular storage layer** with interface-based design for data operations
- **Request/response logging middleware** for API monitoring

## Database Design
- **Drizzle ORM** with PostgreSQL as the primary database
- **Schema-first approach** with all tables defined in `/shared/schema.ts`
- **Relational data model** supporting:
  - User management with Replit auth integration
  - Cruise lines, ships, and destinations
  - Complex itineraries with multiple ports
  - Cabin categories and pricing
  - Booking management with user relationships
- **Database migrations** handled through Drizzle Kit

## Authentication System
- **Replit OpenID Connect** integration for seamless authentication
- **Passport.js** strategy for OpenID Connect handling
- **Session-based authentication** with PostgreSQL session store
- **User profile management** with automatic user creation/updates
- **Protected route middleware** for authenticated endpoints

## State Management
- **TanStack Query** for server state, caching, and API synchronization
- **Local state** managed with React hooks
- **Global preferences** stored in localStorage (language, currency)
- **Form state** handled with react-hook-form and Zod validation

## Internationalization & Localization
- **Multi-language support** (20+ languages including Korean, English, Chinese Simplified/Traditional, Spanish, French)
- **Multi-currency support** (37+ currencies) with real-time KRW-based conversion
- **Localized UI components** with language/currency selectors
- **Unified translation system** using `translateUI()` for consistent UI translation
- **Custom i18n hooks** for translation and currency management
- **Translation Rules**:
  - Cruise line names: Stay in English
  - Ship names (Korean display): "English (Korean pronunciation)"
  - All other data: Fully translated

## Search & Filtering Architecture
- **Advanced search capabilities** with multiple filter options
- **Real-time search** with query parameter synchronization
- **Sorting and pagination** for large result sets
- **Featured content** system for promotional cruises
- **Region-based filtering** with dynamic region loading

# External Dependencies

## Database & ORM
- **@neondatabase/serverless** - Serverless PostgreSQL connection pooling
- **drizzle-orm** - TypeScript ORM with PostgreSQL support
- **drizzle-kit** - Database migrations and schema management

## Authentication & Session Management
- **openid-client** - OpenID Connect client implementation
- **passport** - Authentication middleware
- **express-session** - Session management
- **connect-pg-simple** - PostgreSQL session store

## Frontend Framework & UI
- **react & react-dom** - Core React framework
- **@tanstack/react-query** - Server state management
- **wouter** - Lightweight client-side routing
- **@radix-ui/** - Headless UI components foundation
- **class-variance-authority** - Component variant management
- **tailwindcss** - Utility-first CSS framework

## Development & Build Tools
- **vite** - Frontend build tool and dev server
- **typescript** - Type safety and development experience
- **tsx** - TypeScript execution for development
- **esbuild** - Fast JavaScript bundler for production builds

## Utility Libraries
- **zod** - Schema validation and type safety
- **date-fns** - Date manipulation and formatting
- **clsx & tailwind-merge** - CSS class management
- **lucide-react** - Icon library
- **openai** - AI-powered data extraction
- **multer** - File upload handling
- **pdf-parse** - PDF text extraction
- **officeparser** - Office document (PPTX) text extraction

# Recent Changes

## November 23, 2025 - Translation System Refactoring

Completed comprehensive migration from individual t() function calls to unified `translateUI()` translation system for consistent UI localization across all components.

### Key Updates

1. **New Translation System**
   - Created `translateUI(koreanText, englishFallback)` function in `useCruiseTranslations.ts`
   - Unified approach for all UI string translations
   - Seamless integration with existing i18n infrastructure

2. **Files Migrated**
   - ✅ `client/src/hooks/useCruiseTranslations.ts` - Added `translateUI()` function
   - ✅ `client/src/pages/home.tsx` - All t() calls replaced with `translateUI()`
   - ✅ `client/src/pages/featured-trips.tsx` - All t() calls replaced
   - ✅ `client/src/pages/my-bookings.tsx` - All t() calls replaced (19 strings)
   - ✅ `client/src/components/header.tsx` - All t() calls replaced (8 strings)
   - ✅ `client/src/components/hero-carousel.tsx` - All t() calls replaced (2 strings)
   - ✅ `client/src/components/search-form.tsx` - All t() calls replaced (30 strings)
   - ✅ `client/src/components/footer.tsx` - All t() calls replaced (17 strings)
   - ✅ `client/src/components/cruise-card.tsx` - All t() calls replaced (7 strings)

3. **Benefits**
   - Consistent translation pattern across entire codebase
   - Reduced reliance on external translation keys
   - Easier maintenance and extension
   - Better type safety with function parameters
   - Seamless fallback to English when needed

### Migration Statistics
- **Total strings migrated**: 84+
- **Files updated**: 9
- **Zero breaking changes** - All functionality preserved
- **Test coverage**: All API endpoints verified working

## November 21, 2025 - AI-Powered Cruise Import Feature

Added comprehensive cruise import functionality that allows administrators to automatically extract and import cruise information from PDF and PPTX files.

### New Features

1. **File Upload and Parsing**
   - Support for PDF and PPTX cruise brochure uploads
   - Automatic text extraction using pdf-parse and officeparser
   - File type validation and error handling

2. **AI-Powered Data Extraction**
   - OpenAI integration for structured data extraction from unstructured text
   - Extracts: cruise name, line, ship, region, ports, dates, pricing
   - Configurable extraction prompts with JSON output

3. **Admin Review Interface**
   - New admin page at `/admin/cruise-import`
   - File upload with drag-and-drop support
   - AI extraction progress indicator
   - Editable form fields for review and correction
   - Port itinerary display with day-by-day breakdown

4. **Database Integration**
   - Transaction-based data persistence for atomicity
   - Automatic creation/reuse of cruise lines, ships, and destinations
   - Validation of required fields and data integrity
   - Support for creating complete cruise records: itinerary, ports, and sailings

### Technical Implementation

**Backend** (`server/`)
- `fileParser.ts` - PDF and PPTX text extraction
- `aiExtractor.ts` - OpenAI-based structured data extraction
- `cruiseImport.ts` - File upload handling with multer
- `storage.ts` - Database transaction logic for cruise import
- `routes.ts` - API endpoints: `/api/admin/cruise/import` and `/api/admin/cruise/save-imported`

**Frontend** (`client/src/pages/`)
- `admin-cruise-import.tsx` - Complete UI for upload, review, and save workflow
- Integrated into admin dashboard with quick access

**Schema Updates** (`shared/schema.ts`)
- Added `InsertItineraryPort` type and schema
- Extended itinerary port insertion support

### Usage Flow

1. Admin navigates to Admin Dashboard → Cruise Auto Import
2. Uploads PDF or PPTX cruise brochure file
3. System parses file and uses AI to extract structured data
4. Admin reviews extracted information in editable form
5. Admin makes corrections if needed
6. System validates and saves to database within a transaction
7. New cruise appears in search results immediately
