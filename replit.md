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
- **Multi-language support** (English, Korean, Chinese Traditional/Simplified)
- **Multi-currency support** with client-side preference storage
- **Localized UI components** with language/currency selectors
- **Custom i18n hook** for translation management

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