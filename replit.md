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
- **Authentication System**: Replit OIDC, PostgreSQL-backed sessions, comprehensive role-based access control with granular permissions.
- **Database Schema**: Includes Users, Builders, Orders, Portfolio Items, Messages, Order Updates, Reviews, Vesting Schedules, and complete security infrastructure.
- **Security Infrastructure**: Enterprise-grade audit logging, Two-Factor Authentication (2FA), session management, security incident tracking, and role-based permissions.
- **Performance Monitoring**: Real-time performance metrics, caching system, rate limiting, and comprehensive security headers.
- **Payment Processing**: Full Stripe integration for secure transactions.
- **File Management**: Multer for local disk storage of images (JPEG, PNG, GIF, WebP).
- **Real-time Infrastructure**: WebSocket server with room-based messaging, live order tracking, and collaboration features.
- **AI-Powered Features**: OpenAI-integrated builder matching system and visual search capabilities with image recognition.
- **Mobile PWA Experience**: Complete Progressive Web App with offline mode, service worker, touch gestures, and app-like functionality.
- **Notification System**: Real-time push notifications and in-app notification center.
- **Offline Capabilities**: Service worker-based caching, offline data storage, and background sync.
- **Secondary Marketplace**: Functionality for buying/selling pre-built furniture with search, filtering, and inquiry.
- **Collaborative Project Planning**: Features a visual timeline, design board, group decisions, budget tracking, and document management.
- **Admin Analytics**: Complete business intelligence dashboard with user management, order tracking, builder verification, and comprehensive security monitoring.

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
- **Security**: `otplib` (2FA), `qrcode` (QR code generation)
- **Payments**: `@stripe/stripe-js`, `@stripe/react-stripe-js`
- **Forms**: `@hookform/resolvers` with `zod`
- **State Management**: `@tanstack/react-query`
- **UI Framework**: `@radix-ui` components

### Development Dependencies
- **Build Tools**: `vite`, `esbuild`, `tsx`
- **Type Checking**: `TypeScript`
- **Styling**: `tailwindcss`, `autoprefixer`, `postcss`

### Security & Performance Dependencies
- **Audit & Security**: Enterprise-grade audit logging, security incident tracking, session management
- **Two-Factor Authentication**: Complete TOTP and backup code system with QR code setup
- **Performance Monitoring**: Request tracking, response time monitoring, cache management
- **Rate Limiting**: API protection with configurable limits and abuse detection

## Recent Changes
### Complete System Debugging (January 2025)
✓ Fixed performance_metrics table schema mismatch issue
✓ Resolved HTTP headers conflict in performance middleware 
✓ Added proper error handling to prevent response header after send errors
✓ Updated database tables to match current schema requirements
✓ Fixed TypeScript errors in schema (adminAccounts, materialCategories circular references)
✓ Fixed Stripe API version compatibility issue (updated to 2025-06-30.basil)
✓ Server running successfully on port 5000 with functional APIs
✓ Database operational (242 users, 54 builders confirmed via regression test)
✓ Temporarily disabled Content Security Policy for frontend debugging

### Current Status (January 8, 2025)
- **Backend**: ✓ Fully functional - Health endpoint working, APIs responding, database connected
- **Frontend**: ⚠️ React application not rendering - JavaScript execution blocked
- **Root Cause**: Investigating why React components don't mount despite Vite server working correctly
- **Debugging Progress**: CSP headers disabled, security middleware modified, basic HTML test successful

### Technical Issues Resolved
- **Database Schema**: Fixed column name mismatch and circular reference issues
- **Performance Middleware**: Implemented proper response handling to prevent header conflicts
- **Error Prevention**: Added hasEnded flag to prevent duplicate response calls
- **API Compatibility**: Updated Stripe API version and fixed route TypeScript errors
- **Security Headers**: Temporarily disabled CSP to isolate frontend rendering issue