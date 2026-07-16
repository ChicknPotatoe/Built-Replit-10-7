# Built In By For - Furniture Marketplace Platform

## Overview
Built In By For is a comprehensive furniture marketplace platform connecting customers with local furniture builders and craftspeople. The platform features real-time WebSocket infrastructure, advanced AI-powered search capabilities (builder matching and visual search), and full mobile PWA functionality. Users can browse builders, request custom furniture, track orders in real-time, and access the platform offline. The vision is to provide a sophisticated, Uber/Airbnb-style marketplace experience for custom furniture creation with cutting-edge technology integration.

## User Preferences
Preferred communication style: Simple, everyday language.
Company name: Built In By For (fully updated throughout platform)
Design preference: Restoration Hardware-inspired sophisticated design with elegant typography
Logo style: "Built in by for" with cursive treatment for "in by for", avoiding heavy color blocks
Typography preference: Classy, refined fonts (Playfair Display + Source Sans Pro)
Color preference: Natural, subtle tones with less bold contrast
UI preference: Condensed, subtle interfaces - not too big or aggressive, centered layouts, accessible but understated buttons
Navigation policy: NEVER add navigation items unless specifically told to do so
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
- **Authentication**: Auth0 as primary system (consolidated from 4 systems)
- **Session Management**: Express sessions with PostgreSQL storage
- **File Uploads**: Multer for image handling with voice message support

### Build System
- **Frontend Build**: Vite
- **Backend Build**: esbuild
- **Development**: tsx

### Key Components
- **Authentication System**: Auth0 OAuth-based authentication with role-based access and admin claims.
- **Database Schema**: Enhanced with isAdmin and claims properties for comprehensive user management.
- **Payment Processing**: Full Stripe integration for secure transactions.
- **File Management**: Multer for images plus audio file handling for voice messages.
- **Real-time Infrastructure**: WebSocket server with room-based messaging, live order tracking, and collaboration features.
- **AI-Powered Features**: Claude (Anthropic)-powered builder matching system, visual search with image recognition, and admin row enrichment.
- **Mobile PWA Experience**: Complete Progressive Web App with offline mode, service worker, touch gestures, and app-like functionality.
- **Enhanced Communication Suite**: Video calls, voice messages, file sharing, auto-quote generation, smart scheduling.
- **Advanced Analytics**: Business intelligence dashboard with revenue tracking and performance metrics.
- **Builder Business Tools**: Financial dashboard, performance insights, marketing tools, and inventory management.
- **Builder Profitability Calculator**: Database-first pricing with ZIP-based predictions for accurate cost analysis.
- **Design Plans & Build Tracking**: AI-powered step generation with time tracking, photo uploads, and dynamic progress monitoring.
- **Historical Time Tracking Estimation**: Uses past Design Plans data to predict project timelines and costs with builder rate card integration.
- **Makerspace System**: Full integration allowing builders to associate with existing makerspaces, including cost line items and search functionality.
- **US Makerspaces Database**: 65+ verified facilities for builder associations with comprehensive facility details and equipment listings.
- **Social Sharing & Voting System**: Complete social media integration with platform-specific sharing (Instagram, TikTok, Facebook, Twitter, Pinterest), bi-directional voting functionality, and community engagement metrics integrated into admin testing suite.
- **Data Consistency Fix**: Unified builder map data source - both home page and builders page now use the same database-backed map component, eliminating count discrepancies caused by mock data fallbacks.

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