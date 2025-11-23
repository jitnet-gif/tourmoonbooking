# Overview

TourMoon is a comprehensive cruise booking platform enabling users to search, browse, and book ocean and river cruises. It features a modern React frontend and a robust Express.js backend, supporting authentication, advanced search, and booking management across multiple cruise lines, destinations, and ship configurations. The platform is designed for a seamless user experience, including multi-language and multi-currency support, and aims to provide advanced features like AI-powered cruise import for administrators.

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