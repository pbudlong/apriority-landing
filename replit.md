# Apriority.ai Waitlist Application

## Overview

This is a full-stack waitlist application for Apriority.ai, a debt optimization service. The application allows users to join a waitlist for early access to the service and provides an admin interface for managing waitlist selections and email communications.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM
- **Database**: PostgreSQL (configured for Neon)
- **Email Service**: SendGrid with backup simulation mode
- **Authentication**: API key-based for admin routes

### Deployment Strategy
- **Platform**: Replit with autoscale deployment
- **Development**: Hot reload with Vite dev server
- **Production**: Built static frontend served by Express
- **Database**: PostgreSQL via environment variable

## Key Components

### Database Schema
- **waitlist_users**: Main table storing user information, queue positions, selection status
- **users**: Basic user authentication table (legacy)

### Email System
- **Primary Service**: SendGrid for production email delivery
- **Backup Service**: Email simulation with file logging for development
- **Email Types**: Waitlist confirmation, selection notifications, test emails

### Admin Interface
- **Authentication**: API key-based access with rate limiting
- **Features**: User selection, email sending, waitlist management, analytics
- **Security**: Constant-time comparison, session timeout, activity logging

### Waitlist Management
- **Queue System**: First-come-first-served with position tracking
- **Selection Process**: Bulk selection with email notifications
- **User Experience**: Real-time feedback, success modals, position display

## Data Flow

1. **User Registration**: Users submit waitlist form → Data validated → Queue position assigned → Confirmation email sent
2. **Admin Selection**: Admin selects users → Users marked as selected → Access codes generated → Selection emails sent
3. **Email Delivery**: SendGrid API → Email delivery → Status logging
4. **Admin Monitoring**: Real-time stats → User management → Activity tracking

## External Dependencies

### Required Services
- **Neon Database**: PostgreSQL hosting (DATABASE_URL)
- **SendGrid**: Email delivery service (SENDGRID_API_KEY, FROM_EMAIL)

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SENDGRID_API_KEY`: SendGrid API key for email delivery
- `FROM_EMAIL`: Verified sender email for SendGrid
- `ADMIN_API_KEY`: Secure key for admin access
- `NODE_ENV`: Environment mode (development/production)

### Development Tools
- **Drizzle Kit**: Database migrations and schema management
- **TSX**: TypeScript execution for development
- **ESBuild**: Production bundling

## Deployment Strategy

### Development Mode
- Vite dev server with hot reload
- Email simulation mode
- Default admin API key
- In-memory rate limiting

### Production Mode
- Static frontend build served by Express
- Real SendGrid email delivery
- Secure admin API key required
- Enhanced security measures

### Build Process
1. Frontend: `vite build` → Static files to `dist/public`
2. Backend: `esbuild` → Bundled server to `dist/index.js`
3. Database: `drizzle-kit push` → Schema migrations

## Security Issues Resolved

### Database Credentials Exposure (Resolved)
**Status**: ✅ Fixed  
**Issue**: Static security scan detected username and password in URI in `.deployment-config.json`
- Database credentials were written to configuration files by deployment scripts
- Additional sensitive data (SendGrid API keys) also exposed in config files

**Root Cause**: Deployment helper scripts wrote environment variables including credentials to JSON files

**Resolution Applied**: 
- Removed `.deployment-config.json` and `deploy-with-correct-db.sh` containing credentials
- Updated `tools/fix-deployment-database.js` to create instruction templates without credentials
- Updated `tools/sync-deployment-env.js` to prevent writing credentials to `.replit` file
- Added security warnings and best practices to deployment scripts

## Known Issues

### Database Connection Mismatch (Active Issue)
**Status**: Unresolved
**Issue**: Deployed environment uses different DATABASE_URL than development
- Development admin: Shows 7 users
- Deployed admin: Shows 5 users  
- Deployed website: Correctly saves to development database (7 users)

**Root Cause**: Replit deployment has separate secrets that aren't synced with development environment

**Resolution Required**: Manually configure DATABASE_URL in Replit deployment secrets (never in config files)

## Changelog
```
Changelog:
- July 21, 2025. Added Betabound badge to hero section with optimized spacing, completed cosmetic updates for beta launch
- July 2, 2025. Fixed Vite security vulnerability CVE-2025-30208 by upgrading from v5.4.14 to v5.4.19
- June 27, 2025. Added enhanced logging for waitlist submissions, fixed vertical spacing, configured Reddit pixel
- June 25, 2025. Initial setup
```

## User Preferences
```
Preferred communication style: Simple, everyday language.
```