# Deployment Guide for Apriority Waitlist

This document provides step-by-step instructions for deploying the Apriority waitlist application to production.

## Pre-Deployment Checklist

### 1. Database Setup

The application uses a PostgreSQL database with a schema defined in `shared/schema.ts`. Before deployment, ensure the database is properly migrated:

```bash
# Run the database migration
npm run db:push
```

This command will apply any schema changes to your production database.

### 2. Environment Variables

The following environment variables must be set in your production environment:

| Environment Variable | Description | Status |
|---------------------|-------------|--------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `SENDGRID_API_KEY` | SendGrid API key for email delivery | Required |
| `FROM_EMAIL` | Verified sender email for SendGrid | Required |
| `ADMIN_API_KEY` | Secure key for accessing admin features | Required |
| `NODE_ENV` | Set to "production" for production mode | Required |

### 3. Admin Access Security

In development, a default admin key is used (`dev-admin-key`). For production, generate a secure key:

```bash
# Generate a secure admin key
node -e "console.log('Secure admin key:', require('crypto').randomBytes(32).toString('hex'))"
```

Set this generated key as the `ADMIN_API_KEY` environment variable in your production environment.

### 4. SendGrid Configuration

Ensure your SendGrid account is properly configured:

1. Verify your sender domain to improve email deliverability
2. Set up proper SPF and DKIM records
3. Monitor email delivery using the SendGrid dashboard
4. Consider using a dedicated IP if sending high volumes of email

## Deployment Process

1. Run the pre-deployment check script to validate your setup:
   ```bash
   NODE_ENV=production node tools/pre-deployment-check.js
   ```

2. Generate a secure admin key (if you haven't already):
   ```bash
   node tools/setup-admin-key.js
   ```

3. Set the admin key in your environment:
   ```bash
   export ADMIN_API_KEY=your_generated_secure_key
   ```

4. Apply database migrations:
   ```bash
   npm run db:push
   ```

5. Build the application for production:
   ```bash
   npm run build
   ```

6. Start the application in production mode:
   ```bash
   NODE_ENV=production node dist/index.js
   ```

## Post-Deployment Verification

After deployment, verify that:

1. The waitlist registration form works correctly
2. Admin access is secured with the production API key
3. Email delivery is functioning properly

## Troubleshooting

### Email Delivery Issues

- New sending domains may initially be filtered to spam folders
- Check SendGrid logs for any delivery issues
- Verify SPF and DKIM records are properly configured

### Database Connectivity

- Ensure the database connection string is correct
- Verify network access to the database is properly configured

### Admin Access

- If admin access fails, check that the correct API key is being used
- Verify the `ADMIN_API_KEY` environment variable is properly set