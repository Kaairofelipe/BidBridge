# RenovateConnect

## Overview

RenovateConnect is a full-stack web application that serves as a marketplace for home renovation projects. The platform connects property owners who need renovation work with qualified contractors who can bid on projects. Property owners can post detailed project requirements, while contractors can browse available projects, submit competitive bids, and showcase their portfolios. The application facilitates the entire project lifecycle from initial posting through contractor selection and project completion.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React and TypeScript, using Vite as the build tool. The UI leverages shadcn/ui components built on top of Radix UI primitives for accessible, customizable components. State management is handled through TanStack Query (React Query) for server state and React hooks for local state. The application uses Wouter for lightweight client-side routing and Tailwind CSS for styling with a custom design system.

### Backend Architecture
The server is built with Express.js and TypeScript, following a RESTful API pattern. The application uses a modular structure separating concerns into routes, storage, and authentication layers. The server handles API endpoints for projects, bids, messages, user profiles, and contractor portfolios. Error handling and logging middleware provide robust request/response management.

### Authentication System
Authentication is integrated with Replit's OpenID Connect (OIDC) system using Passport.js. The system supports session-based authentication with PostgreSQL session storage. User profiles are automatically populated from OIDC claims and can be enhanced with application-specific data like contractor specialties and business information.

### Database Architecture
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes dedicated tables for users, projects, bids, messages, portfolio items, and reviews. Enums are used for status tracking (project status, bid status, user roles). The database supports both property owner and contractor user roles with role-specific fields.

### Data Layer
The storage layer abstracts database operations through a unified interface. It provides methods for user management (required for Replit Auth), project CRUD operations, bid management, messaging systems, and portfolio/review handling. The storage interface supports filtering and querying capabilities for project discovery and contractor search.

### Communication Features
The application includes a messaging system enabling direct communication between property owners and contractors. Messages are linked to specific projects and support real-time conversation threading. The system tracks message status and enables negotiation around project details and pricing.

## External Dependencies

### Core Technologies
- **React** with TypeScript for the frontend framework
- **Express.js** with TypeScript for the backend server
- **Vite** for frontend build tooling and development server
- **Tailwind CSS** for styling and design system

### UI and Component Libraries
- **shadcn/ui** component library with Radix UI primitives
- **Radix UI** for accessible component foundations
- **Lucide React** for icons and visual elements
- **Class Variance Authority** for component variant management

### Database and ORM
- **PostgreSQL** as the primary database (via DATABASE_URL environment variable)
- **Drizzle ORM** for type-safe database operations and migrations
- **Neon Database** serverless PostgreSQL provider

### Authentication and Session Management
- **Replit Authentication** using OpenID Connect protocol
- **Passport.js** for authentication strategy implementation
- **express-session** with PostgreSQL session storage
- **connect-pg-simple** for PostgreSQL session store

### State Management and API
- **TanStack Query (React Query)** for server state management and caching
- **React Hook Form** with Zod resolvers for form handling and validation
- **Zod** for runtime type validation and schema definition

### Development and Build Tools
- **TypeScript** for type safety across the entire stack
- **ESBuild** for server-side bundling in production
- **PostCSS** with Autoprefixer for CSS processing
- **Replit-specific plugins** for development environment integration