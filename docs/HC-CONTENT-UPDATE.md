# HC Content Update Method

## Overview
The "HC Content Update" (Hard-Coded Content Update) method is the reliable way to update email content for the send/resend waitlist functionality. This method bypasses template systems and directly modifies the hard-coded email content in the server code.

## When to Use
- When you need to update email subject lines
- When you need to modify email content/body text
- When the template system is not working reliably
- For production-ready email content changes

## How to Update Email Content

### Step 1: Locate the Email Service File
Navigate to: `server/email-service.ts`

### Step 2: Update Email Functions
There are two main email functions to update:

#### Function 1: `sendWaitlistAcceptanceEmail()`
- **Purpose**: Sends rich HTML emails to selected waitlist users
- **Location**: Around line 99-215 in email-service.ts
- **Current Subject**: "You're In! Ready to Take Control of Your Debt?"
- **Current Content**: Friendly & personal tone with emojis

#### Function 2: `sendSimpleTextWaitlistEmail()`
- **Purpose**: Sends simple text emails (for better email client compatibility)
- **Location**: Around line 221-260 in email-service.ts
- **Current Subject**: "You're In! Ready to Take Control of Your Debt?"
- **Current Content**: Friendly & personal tone with emojis

### Step 3: Make Changes
1. Find the subject line in each function (look for `subject:` property)
2. Find the email content (look for `text:` and `html:` properties)
3. Update the content directly in the code
4. Make sure both functions have consistent content

### Step 4: Restart Server
After making changes, restart the server for changes to take effect:
- The workflow will automatically restart when you save the file
- Or manually restart the "Start application" workflow

## Example Update

### Before:
```javascript
subject: "Mutual Default Test",
text: `Welcome Home\n\nHello ${fullName}...`
```

### After:
```javascript
subject: "Welcome to Apriority!",
text: `Welcome to Apriority!\n\nHello ${fullName}...`
```

## Important Notes
- Always update all three functions to maintain consistency
- Server restart is required for changes to take effect
- This method bypasses any admin dashboard template editors
- Changes are persistent and production-ready
- Test the changes using the admin dashboard after updating

## Why This Method Works
- Direct code changes are reliable and don't depend on localStorage or database storage
- No template system complexity or compatibility issues
- Changes persist through server restarts
- Works consistently across all email sending scenarios