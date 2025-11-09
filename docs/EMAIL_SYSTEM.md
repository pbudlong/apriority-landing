# Waitlist Email System

This document explains how to use the waitlist email system for Apriority.

## Overview

The email system allows you to:
1. Automatically send emails to users when they are selected from the waitlist
2. Use real SendGrid emails in production or simulated emails in development
3. Manage the selection process through secure admin API endpoints

## Configuration

### Current Configuration: Production Mode with SendGrid

The system is configured to use SendGrid for sending real emails to selected waitlist users. 

With the current configuration:
- All emails are sent using SendGrid's API
- The SENDGRID_API_KEY environment variable is set
- Emails will be delivered to real recipients

### Configuration Details

The following environment variables are used:
- `SENDGRID_API_KEY`: Your SendGrid API key (already configured)
- `FROM_EMAIL`: Your verified sender email address in SendGrid (already configured)

Both environment variables are now set up and ready to use. All emails will be sent from the address specified in FROM_EMAIL.

## Admin API Endpoints

All admin endpoints require authentication with an API key passed in the `X-Admin-Api-Key` header.

### In Development

A default API key is provided: `dev-admin-key`

Example:
```
curl -H "X-Admin-Api-Key: dev-admin-key" http://localhost:5000/api/admin/waitlist-stats
```

### In Production

Set the `ADMIN_API_KEY` environment variable to a secure value of your choice.

## Available Admin Endpoints

### 1. Select Users from Waitlist

```
POST /api/admin/select-users
```

Body:
```json
{
  "count": 5  // Number of users to select (default: 5)
}
```

This endpoint:
- Selects the specified number of users from the waitlist
- Generates access codes for each user
- Sends welcome emails to the selected users
- Returns information about the selected users and email status

### 2. Send Test Email

```
POST /api/admin/send-test-email
```

Body:
```json
{
  "email": "user@example.com"  // Email of an existing waitlist user
}
```

This endpoint:
- Sends a test welcome email to a specific waitlist user
- Can be used to test email templates and delivery
- Returns information about the email status

### 3. Email Activity Tracking

Since the system is using real SendGrid emails, email delivery and activity can be tracked directly through the SendGrid dashboard:

1. Log into your SendGrid account
2. Navigate to "Activity" in the left sidebar
3. View detailed information about sent emails, including:
   - Delivery status
   - Open rates
   - Click tracking
   - Bounces and blocks

The email log endpoints previously used in development mode are now disabled.

### 5. Get Waitlist Statistics

```
GET /api/admin/waitlist-stats
```

This endpoint:
- Returns statistics about the waitlist
- Includes total users, selected users, and breakdowns by debt type and size

## Testing Tools

Two helper scripts are provided in the `tools` directory:

### 1. Test Complete Email Flow

```
node tools/test-emails.js
```

This script:
- Registers a random test user on the waitlist
- Selects the user from the waitlist (triggering an email)
- Displays information about the email log

### 2. Send Individual Test Email

```
node tools/send-test-email.js user@example.com
```

This script:
- Sends a test email to a specific waitlist user
- Displays information about the email status

## Email Templates

The email templates are defined in:
- `server/email-service.ts` (SendGrid implementation)
- `server/email-simulator.ts` (Development simulator)

To modify email content or styling, edit these files.