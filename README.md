# EatIt - Food Delivery Platform

## Overview

EatIt is a full-stack food delivery web application built as an MVP with two distinct user roles: restaurant owners and customers. Restaurant owners can manage their food categories and menu items, while customers can browse restaurants, add items to their cart, and place orders with delivery information. The application features a modern React frontend with a Node.js/Express backend, using PostgreSQL for data persistence and session-based authentication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React SPA**: Built with React 18 using TypeScript for type safety
- **Routing**: Client-side routing implemented with Wouter for lightweight navigation
- **UI Framework**: Radix UI components with shadcn/ui design system for consistent, accessible interface
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Authentication**: Passport.js with local strategy using bcrypt-like password hashing
- **Session Management**: Express sessions with PostgreSQL session store for persistent login state
- **API Design**: RESTful endpoints with role-based access control (RBAC)
- **Request Handling**: Express middleware for logging, JSON parsing, and error handling

### Database Design
- **Primary Database**: PostgreSQL with connection pooling via Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema Structure**: 
  - Users table with role differentiation (customer/owner)
  - Categories and food items with hierarchical relationship
  - Orders system with order items for cart functionality
  - UUID primary keys for all entities
- **Migrations**: Drizzle Kit for database schema versioning and deployment

### Authentication & Authorization
- **Session-Based Auth**: Server-side sessions with secure cookie storage
- **Password Security**: Scrypt-based password hashing with random salt generation
- **Role-Based Access**: Middleware protection for owner-only endpoints (categories, food items)
- **Route Protection**: Client-side protected routes with authentication state management

### Development Setup
- **Monorepo Structure**: Shared TypeScript types between client and server
- **Development Server**: Vite dev server with Express API proxy
- **Code Quality**: TypeScript strict mode with path mapping for clean imports
- **Environment**: Development/production environment configuration with Replit integration

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database URL**: Environment-based connection string configuration

### Authentication Services
- **Express Session**: Server-side session management
- **connect-pg-simple**: PostgreSQL session store for persistent sessions

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessibility and keyboard navigation
- **Lucide React**: Icon library for consistent iconography
- **Embla Carousel**: Touch-friendly carousel component for food item display

### Development Tools
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer
- **ESBuild**: Fast bundling for production server builds

### Form & Validation
- **React Hook Form**: Performance-focused form state management
- **Zod**: Runtime type validation and schema definition
- **@hookform/resolvers**: Integration between React Hook Form and Zod validation