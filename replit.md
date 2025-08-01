# Built In By For - Furniture Marketplace Platform

## Overview

Built In By For is a full-stack web application that connects customers with local furniture builders and craftspeople. The platform allows users to browse builders, request custom furniture, track orders, and manage communications between buyers and sellers.

## Recent Changes

### February 1, 2025
- **"Collaborate" as 5th Ordering Method**: Added comprehensive collaborative project planning as the fifth option on landing page
- **Complete Collaborative Database Schema**: Implemented full database schema for collaborative projects with phases, tasks, decisions, voting, documents, and activity tracking
- **Wanderlog-Inspired Real-time Collaboration**: Built comprehensive collaborative project planner with visual timeline, design board, group decisions, budget tracking, and document management
- **Fixed Schema Duplicate Types**: Cleaned up TypeScript type duplications and successfully pushed collaborative project schema to database
- **Landing Page Integration**: Added "Collaborate" option with Users icon, feature highlights (timeline, design board, decisions, budget), and direct link to project planner

### January 31, 2025
- **Complete Messaging System**: Implemented comprehensive order messaging with photo upload capabilities using object storage
- **Real-time Order Communication**: Added messaging components with timeline view, automatic polling, and photo attachment support
- **Object Storage Integration**: Full object storage setup with ACL policies for secure photo sharing in messages
- **Metrics-Based Rating System**: Built AI-powered builder rating system evaluating on-time delivery, price accuracy, and design quality
- **Binary Customer Feedback**: Implemented simple yes/no recommendation system alongside automated performance metrics
- **Rating Display Components**: Created sophisticated rating visualizations with detailed breakdowns and progress indicators
- **Message Photo Management**: Added secure photo upload with proper ACL policies and storage bucket integration
- **Timeline Message Interface**: Built chat-style messaging with date dividers, sender identification, and photo previews
- **Authentication Integration**: Ensured messaging system works with Auth0 authentication and proper access controls
- **Demo Integration Page**: Created comprehensive demo page showing messaging and rating component integration patterns
- **Marketplace Inquiry System**: Fixed broken marketplace links by implementing complete inquiry functionality with modal forms
- **Authentication-Protected Inquiries**: Added proper authentication handling for marketplace inquiries with login redirects
- **Sample Marketplace Data**: Populated database with real furniture listings for testing marketplace functionality

### January 30, 2025
- **Comprehensive Vesting Schedule System**: Implemented complete points vesting functionality with configurable schedules
- **Vesting Schedule Configuration**: Added admin interface for creating and managing vesting schedules with cliff periods, duration, and frequency settings
- **Vesting Assignment Management**: Created system for assigning builders to vesting schedules with automated calculation tracking
- **Three Vesting Types Supported**: Linear vesting (gradual over time), cliff vesting (all-or-nothing after period), and milestone-based vesting
- **Automated Vesting Processing**: Built calculation engine that processes all active vesting schedules with proper time calculations
- **Database Schema Enhancements**: Added vesting_schedules and builder_vesting_assignments tables with proper relationships
- **Admin Vesting Interface**: Enhanced admin points page with dedicated vesting schedules tab showing schedules and assignments
- **Sample Vesting Data**: Populated system with example schedules (Bronze, Silver, Gold, Diamond tiers) and sample assignments
- **Vesting API Routes**: Implemented complete REST API for vesting schedule CRUD operations and processing
- **Real-time Vesting Updates**: Added vesting calculation tracking with last update timestamps and progress indicators

### January 19, 2025
- **Complete Marketplace Functionality**: Implemented full secondary marketplace for buying/selling already-built furniture pieces
- **"Your Built Pieces" Section**: Added buyer portal showing completed furniture with estimated resale values and "List for Sale" buttons
- **"Buy Already Built" Landing Section**: Created marketplace discovery section with zip code filtering for browsing nearby listings
- **Marketplace Browse Page**: Built comprehensive browsing interface with search, category filtering, and inquiry functionality
- **Marketplace Listing Creation**: Developed detailed listing forms for users to sell their furniture with pricing and delivery options
- **Unified Header System**: Created consistent header across all pages with streamlined navigation: "Browse Already Built", "Get It Built", "Browse Builders" - same for all users, logo always links to landing page
- **Updated Builder Database**: Refreshed with 52 comprehensive furniture makers from new data list including business details, maturity levels, and founded dates
- **Verification-Based Display Logic**: Implemented business name visibility based on claimed/verified status - unverified builders show only maturity attributes
- **Founded Date Integration**: Added establishment years to builder cards and map displays for credibility indicators
- **Simplified Dashboard Metrics**: Removed "Total Spent" and "Average Order" cards as requested since furniture purchases are typically infrequent
- **Enhanced Review System**: Added comprehensive star rating interface, review forms, and automatic builder rating calculations
- **Airbnb-Style Dashboard**: Implemented sophisticated dashboard with welcome header, quick stats, activity feed, and action items panel following proven marketplace patterns

### January 18, 2025
- **Elegant Typography System**: Updated to Playfair Display for headings/display text and Source Sans Pro for body text
- **Refined Logo Design**: Simplified "Built in by for" logo with elegant cursive treatment for "in by for"
- **Natural Color Palette**: Softened colors to more natural tones - elegant teal, sage green, warm charcoal, and natural bronze
- **Sophisticated Design Language**: Removed heavy color blocks, improved contrast balance, and enhanced overall visual refinement
- **Condensed UI Layout**: Made "What do you need?" section more compact and subtle with centered alignment and outline buttons
- **Repositioned Order Flow**: Moved "What do you need?" section to its own page section below "How it works" with expanded card layouts
- **Removed Dream Furniture Section**: Eliminated the aggressive CTA section as requested
- **Peloton-Style Browse**: Replaced basic categories with advanced filtering system (type, style, price) and image collage display
- **Photo Upload Option**: Added third option "Show me photos" allowing users to upload images of furniture they want replicated or room photos for recommendations
- **Google Maps Integration**: Full Google Maps integration with zoom-based clustering and color-coded builder markers
- **Comprehensive Builder Database**: Populated database with 184+ furniture makers across all US states including Instagram profiles, maturity levels, and regional coverage
- **Seamless Order Continuation**: Implemented continuous order creation workflow that preserves context from landing page through authentication to order completion
- **Streamlined Customer Experience**: Removed search functionality and featured builders from customer home page for cleaner, focused interface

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
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives with shadcn/ui components
- **State Management**: TanStack React Query for server state
- **Forms**: React Hook Form with Zod validation
- **Payments**: Stripe integration for payment processing

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Authentication**: OpenID Connect with Replit Auth
- **Session Management**: Express sessions with PostgreSQL storage
- **File Uploads**: Multer for handling image uploads

### Build System
- **Frontend Build**: Vite for fast development and optimized production builds
- **Backend Build**: esbuild for server-side bundling
- **Development**: tsx for TypeScript execution in development

## Key Components

### Authentication System
- **Provider**: Replit OpenID Connect authentication
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **User Management**: Automatic user creation/updates on login
- **Authorization**: Role-based access (buyers vs builders)

### Database Schema
- **Users**: Core user information with Stripe customer integration
- **Builders**: Extended profiles for furniture makers
- **Orders**: Customer requests and project tracking
- **Portfolio Items**: Builder work showcase
- **Messages**: Order-specific communication
- **Order Updates**: Progress tracking and status updates
- **Reviews**: Customer feedback system

### Payment Processing
- **Stripe Integration**: Full payment flow with webhooks
- **Customer Management**: Automatic Stripe customer creation
- **Order Processing**: Secure checkout with payment confirmation

### File Management
- **Upload Handler**: Multer with disk storage
- **Image Processing**: Support for JPEG, PNG, GIF, WebP
- **File Organization**: Uploads stored in dedicated directory structure

## Data Flow

### User Journey - Buyer
1. **Discovery**: Browse builders by location, specialty, or search
2. **Selection**: View builder profiles and portfolio
3. **Request**: Submit furniture request with specifications
4. **Communication**: Message thread for project discussion
5. **Payment**: Stripe checkout for accepted quotes
6. **Tracking**: Real-time order status updates
7. **Completion**: Review and rating system

### User Journey - Builder
1. **Profile Setup**: Create business profile with portfolio
2. **Order Management**: View and respond to customer requests
3. **Quoting**: Provide estimates and project timelines
4. **Progress Updates**: Update order status throughout build
5. **Communication**: Direct messaging with customers
6. **Completion**: Mark orders complete and receive payment

### API Architecture
- **RESTful Design**: Standard HTTP methods and status codes
- **Route Organization**: Logical grouping of endpoints
- **Error Handling**: Centralized error middleware
- **Logging**: Request/response logging for API calls

## External Dependencies

### Core Dependencies
- **Database**: @neondatabase/serverless for PostgreSQL connection
- **ORM**: drizzle-orm with PostgreSQL dialect
- **Authentication**: openid-client for OIDC flows
- **Payments**: @stripe/stripe-js and @stripe/react-stripe-js
- **Forms**: @hookform/resolvers with zod validation
- **State Management**: @tanstack/react-query
- **UI Framework**: Multiple @radix-ui components

### Development Dependencies
- **Build Tools**: vite, esbuild, tsx
- **Type Checking**: TypeScript with strict configuration
- **Styling**: tailwindcss, autoprefixer, postcss
- **Code Quality**: ESLint configuration (implied)

## Deployment Strategy

### Development Environment
- **Local Development**: tsx for TypeScript execution
- **Hot Reloading**: Vite dev server with HMR
- **Database**: Environment variable for DATABASE_URL
- **Authentication**: Replit-specific OIDC configuration

### Production Build
- **Frontend**: Vite build with static asset optimization
- **Backend**: esbuild bundling for Node.js deployment
- **Database Migrations**: Drizzle push for schema updates
- **Environment**: NODE_ENV-based configuration

### Environment Configuration
- **Required Variables**: DATABASE_URL, STRIPE_SECRET_KEY, SESSION_SECRET
- **Optional Variables**: REPLIT_DOMAINS, ISSUER_URL, REPL_ID
- **Security**: Secure cookies and HTTPS enforcement

### Scalability Considerations
- **Database**: Serverless PostgreSQL for automatic scaling
- **Sessions**: Database-backed sessions for horizontal scaling
- **File Storage**: Local disk storage (could be upgraded to cloud storage)
- **Authentication**: Stateless OIDC tokens with database sessions

The application follows a monorepo structure with shared TypeScript definitions, making it easy to maintain consistency between frontend and backend while enabling rapid development and deployment.