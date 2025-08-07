# Built In By For - Furniture Marketplace Platform

## Overview
Built In By For is a full-stack web application connecting customers with local furniture builders and craftspeople. The platform enables users to browse builders, request custom furniture, track orders, and manage communications. It includes capabilities for a secondary marketplace for pre-built furniture, comprehensive messaging with photo uploads, an AI-powered builder rating system, and a robust collaborative project planning feature. The vision is to streamline the custom furniture creation and marketplace experience, offering a comprehensive solution for both buyers and sellers.

## User Preferences
Preferred communication style: Simple, everyday language.
Company name: Built In By For (fully updated throughout platform)
Design preference: Restoration Hardware-inspired sophisticated design with elegant typography
Logo style: "Built in by for" with cursive treatment for "in by for", avoiding heavy color blocks
Typography preference: Classy, refined fonts (Playfair Display + Source Sans Pro)
Color preference: Natural, subtle tones with less bold contrast
UI preference: Condensed, subtle interfaces - not too big or aggressive, centered layouts, accessible but understated buttons
Request: Continue implementing all features systematically before review

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives with shadcn/ui components
- **State Management**: TanStack React Query for server state
- **Forms**: React Hook Form with Zod validation
- **Payments**: Stripe integration

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: OpenID Connect with Replit Auth
- **Session Management**: Express sessions with PostgreSQL storage
- **File Uploads**: Multer for image handling

### Build System
- **Frontend Build**: Vite
- **Backend Build**: esbuild
- **Development**: tsx

### Key Components
- **Authentication System**: Replit OIDC, PostgreSQL-backed sessions, role-based access.
- **Database Schema**: Includes Users, Builders, Orders, Portfolio Items, Messages, Order Updates, Reviews, and Vesting Schedules.
- **Payment Processing**: Full Stripe integration for secure transactions.
- **File Management**: Multer for local disk storage of images (JPEG, PNG, GIF, WebP).
- **Comprehensive Messaging**: Real-time communication with photo upload capabilities and object storage integration.
- **AI-powered Rating System**: Evaluates builders on on-time delivery, price accuracy, and design quality.
- **Vesting Schedule System**: Configurable points vesting (linear, cliff, milestone-based) for builders.
- **Secondary Marketplace**: Functionality for buying/selling pre-built furniture with search, filtering, and inquiry.
- **Collaborative Project Planning**: Features a visual timeline, design board, group decisions, budget tracking, and document management.

### UI/UX Decisions
- **Typography**: Playfair Display for headings, Source Sans Pro for body text.
- **Color Palette**: Natural tones: elegant teal, sage green, warm charcoal, natural bronze.
- **Design Language**: Sophisticated, refined, avoiding heavy color blocks.
- **Layout**: Condensed UI, centered alignments, subtle buttons.
- **Navigation**: Unified header with "Browse Already Built", "Get It Built", "Browse Builders" options.
- **Visuals**: Google Maps integration with builder clustering, image collage displays, sophisticated rating visualizations.

## External Dependencies

### Core Dependencies
- **Database**: `@neondatabase/serverless` (PostgreSQL connection)
- **ORM**: `drizzle-orm` (PostgreSQL dialect)
- **Authentication**: `openid-client` (OIDC flows)
- **Payments**: `@stripe/stripe-js`, `@stripe/react-stripe-js`
- **Forms**: `@hookform/resolvers` with `zod`
- **State Management**: `@tanstack/react-query`
- **UI Framework**: `@radix-ui` components

### Development Dependencies
- **Build Tools**: `vite`, `esbuild`, `tsx`
- **Type Checking**: `TypeScript`
- **Styling**: `tailwindcss`, `autoprefixer`, `postcss`