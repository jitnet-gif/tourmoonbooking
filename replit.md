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