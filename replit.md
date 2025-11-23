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
  - Falls back gracefully if API unavailable
- **Chat Persistence**: All messages stored in database for conversation continuity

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
- Enables administrators to upload PDF and PPTX files for cruise data extraction.
- Uses **OpenAI** for structured data extraction (cruise name, line, ship, region, dates, pricing).
- Admin review interface for corrections before saving to the database.

# Recent Changes (November 23, 2025)

## New Features
1. **Blogger Integration System**
   - New `bloggers`, `blogs` database tables
   - Admin page `/admin/bloggers` for managing power bloggers by country
   - Full CRUD operations for bloggers and blog posts
   
2. **AI Chatbot System**
   - New `chatMessages` database table for storing conversation history
   - Chatbot page at `/chatbot` (authenticated users only)
   - OpenAI GPT-3.5 integration for cruise consultation
   - Real-time message streaming and history tracking
   
3. **New API Routes**
   - `POST/GET/PATCH/DELETE /api/bloggers` - Blogger management
   - `GET /api/bloggers/country/:country` - Filter bloggers by country
   - `POST/GET/PATCH/DELETE /api/blogs` - Blog management
   - `POST/GET /api/chat` - Chat message handling
   - `GET /api/chat/history` - Retrieve conversation history

4. **Frontend Pages**
   - `/chatbot` - Main chatbot interface with message history
   - `/admin/bloggers` - Blogger management interface
   - `blogger-profile.tsx` - Blogger profile display page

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
- **openai**: AI-powered data extraction.
- **multer**: File upload handling.
- **pdf-parse**: PDF text extraction.
- **officeparser**: Office document (PPTX) text extraction.