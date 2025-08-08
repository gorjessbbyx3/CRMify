# CRM Builder Platform

## Overview

A comprehensive CRM (Customer Relationship Management) platform that allows users to build and customize their own CRM systems using pre-built templates. The application features a template-driven architecture where users can select from various CRM components (appointments, contacts, deals, inventory) and assemble them into personalized CRM systems. Built with a modern full-stack architecture using React, Node.js/Express, and PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for fast development and optimized builds
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API with consistent error handling
- **Development**: Hot module replacement with Vite integration

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless driver
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Core Tables**:
  - Users and sessions (for authentication)
  - CRM templates (reusable components)
  - CRM systems (user-created instances)
  - CRM sections (template instances within systems)
  - Business entities (contacts, deals, appointments, inventory)
- **Relationships**: Foreign key constraints with proper cascading
- **Data Types**: JSONB for flexible configuration storage

### Template System Architecture
- **Template Categories**: Appointments, Contacts, Deals, Inventory
- **Configuration**: JSON-based template configurations for flexibility
- **Extensibility**: Template system designed for easy addition of new component types
- **Preview System**: Template preview functionality with mock data

### Authentication & Authorization
- **Provider**: Replit Authentication with OAuth 2.0/OpenID Connect
- **Session Storage**: PostgreSQL-backed session store with TTL
- **Security**: HTTP-only cookies, CSRF protection, secure session handling
- **User Management**: Automatic user creation and profile management

### File Structure
- **Monorepo Structure**: Shared schema between client and server
- **Client**: React application in `/client` directory
- **Server**: Express API in `/server` directory  
- **Shared**: Common TypeScript types and Zod schemas in `/shared`
- **Build Output**: Optimized builds to `/dist` directory

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database URL**: Environment-based configuration for different deployment environments

### Authentication Services  
- **Replit Auth**: Integrated authentication service for user management
- **OpenID Connect**: Standards-based authentication flow
- **Session Management**: PostgreSQL session storage with connect-pg-simple

### Development Tools
- **Replit Platform**: Development environment integration
- **Cartographer Plugin**: Development-time code mapping and debugging
- **Error Overlay**: Runtime error handling in development

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI components
- **Tailwind CSS**: Utility-first CSS framework with custom theme
- **Lucide Icons**: Icon library for consistent iconography
- **Inter Font**: Google Fonts integration for typography

### Build and Development
- **TypeScript**: Type checking and development tooling
- **ESBuild**: Fast JavaScript bundling for production
- **PostCSS**: CSS processing pipeline
- **Vite Plugins**: Development experience enhancements

### Form and Validation
- **React Hook Form**: Performant form library with validation
- **Zod**: TypeScript-first schema validation
- **Hookform Resolvers**: Integration between forms and validation schemas

### Data Fetching and Caching
- **TanStack Query**: Server state management with intelligent caching
- **Fetch API**: Modern HTTP client for API requests
- **Optimistic Updates**: Client-side state updates for better UX