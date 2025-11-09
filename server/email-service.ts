import { MailService } from '@sendgrid/mail';
import { ServerClient } from 'postmark';

// Email service configuration
const EMAIL_SERVICE = process.env.EMAIL_SERVICE || 'postmark'; // Default to Postmark

// SendGrid setup (backup service)
const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

// Postmark setup (primary service)
let postmarkClient: ServerClient | null = null;
if (process.env.POSTMARK_SERVER_TOKEN) {
  postmarkClient = new ServerClient(process.env.POSTMARK_SERVER_TOKEN);
}

export interface EmailParams {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

/**
 * Send an email using Postmark (primary service)
 */
async function sendEmailViaPostmark(params: EmailParams): Promise<boolean> {
  if (!postmarkClient) {
    console.warn('Postmark client not initialized');
    return false;
  }

  try {
    console.log('Postmark email send attempt:', {
      toEmail: params.to,
      fromEmail: 'invites@apriority.ai',
      subject: params.subject,
      hasText: !!params.text,
      hasHtml: !!params.html
    });

    await postmarkClient.sendEmail({
      From: 'invites@apriority.ai',
      To: params.to,
      Subject: params.subject,
      TextBody: params.text,
      HtmlBody: params.html,
    });

    console.log('Postmark API responded successfully');
    return true;
  } catch (error) {
    console.error('Postmark email error:', error);
    return false;
  }
}

/**
 * Send an email using SendGrid (backup service)
 */
async function sendEmailViaSendGrid(params: EmailParams): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.warn('SendGrid API key not available');
    return false;
  }

  try {
    const fromEmail = process.env.FROM_EMAIL;
    if (!fromEmail) {
      console.error('FROM_EMAIL environment variable is not set for SendGrid.');
      return false;
    }

    console.log('SendGrid email send attempt:', {
      toEmail: params.to,
      fromEmail,
      subject: params.subject,
      hasText: !!params.text,
      hasHtml: !!params.html
    });

    await mailService.send({
      to: params.to,
      from: fromEmail,
      subject: params.subject,
      text: params.text || '',
      html: params.html || ('<html><body>' + (params.text || '').replace(/\n/g, '<br>') + '</body></html>'),
    });
    
    console.log('SendGrid API responded successfully');
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

/**
 * Send an email using the configured primary service with automatic fallback
 * @param params Email parameters
 * @returns Promise resolving to true if email was sent successfully, false otherwise
 */
export async function sendEmail(params: EmailParams): Promise<boolean> {
  // Try primary service (Postmark) first
  if (EMAIL_SERVICE === 'postmark') {
    const postmarkSuccess = await sendEmailViaPostmark(params);
    if (postmarkSuccess) {
      return true;
    }
    
    // Fallback to SendGrid if Postmark fails
    console.log('Postmark failed, falling back to SendGrid...');
    return await sendEmailViaSendGrid(params);
  }
  
  // If configured for SendGrid primary, try that first
  if (EMAIL_SERVICE === 'sendgrid') {
    const sendgridSuccess = await sendEmailViaSendGrid(params);
    if (sendgridSuccess) {
      return true;
    }
    
    // Fallback to Postmark if SendGrid fails
    console.log('SendGrid failed, falling back to Postmark...');
    return await sendEmailViaPostmark(params);
  }
  
  // Default: try Postmark first, then SendGrid
  const postmarkSuccess = await sendEmailViaPostmark(params);
  if (postmarkSuccess) {
    return true;
  }
  
  console.log('Postmark failed, falling back to SendGrid...');
  return await sendEmailViaSendGrid(params);
}

/**
 * Send a waitlist acceptance email to a user
 * @param email User's email address
 * @param fullName User's full name
 * @param accessCode Unique access code for the user
 */
export async function sendWaitlistAcceptanceEmail(
  email: string,
  fullName: string,
  accessCode: string
): Promise<boolean> {
  // Handle the special placeholder case for test emails
  // For safety, make sure we handle empty names, null, etc.
  let firstName = "there";
  if (fullName && typeof fullName === 'string') {
    firstName = fullName === "<first name>" ? "there" : fullName.split(' ')[0];
  }
  const subject = "You're In! Welcome to Apriority";
  
  // Plain text version that corresponds to the HTML version
  const text = `
Hey ${firstName}!

🎉 Amazing news - you made it off the waitlist! We're so excited to have you join Apriority.

Your exclusive access code is: FREEACCESS25

Ready to take control? Here's what to do next:
1. Head over to https://app.apriority.com/register
2. Pop in your access code when prompted
3. Set up your account and let's start crushing that debt together!

You're one of our very first users, so your experience really matters to us. We can't wait to hear how it goes!

Cheers,
The Apriority Team
  `;
  
  // ULTRA MINIMAL HTML template with almost no styling for maximum client compatibility
  let htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Apriority</title>
  <style type="text/css">
    @media only screen and (max-width: 600px) {
      .mobile-text { font-size: 17px !important; }
      .mobile-greeting { font-size: 19px !important; }
      .mobile-table { width: 100% !important; max-width: 100% !important; }
      .mobile-padding { padding: 10px !important; }
    }
  </style>
</head>
<body style="font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 0; color: #333333; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table class="mobile-table" width="600" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
          <!-- CONTENT -->
          <tr>
            <td class="mobile-padding" style="padding: 20px;">
              <p class="mobile-greeting" style="font-size: 19px;">Hey ${firstName}! 🎉</p>
              
              <p class="mobile-text" style="font-size: 17px;">Amazing news - you made it off the waitlist! We're so excited to have you join Apriority.</p>
              
              <p class="mobile-text" style="font-size: 17px;">Your exclusive access code is:</p>
              
              <div style="background-color: #f3f4f6; border: 1px solid #d1d5db; padding: 15px; margin: 20px 0; text-align: center; font-size: 24px; font-weight: bold;">
                FREEACCESS25
              </div>
              
              <p class="mobile-text" style="font-size: 17px;">Ready to take control? Here's what to do next:</p>
              <ol class="mobile-text" style="font-size: 17px;">
                <li>Head over to <a href="https://app.apriority.ai/register" style="color: #6366f1;">https://app.apriority.ai/register</a></li>
                <li>Pop in your access code when prompted</li>
                <li>Set up your account and let's start crushing that debt together!</li>
              </ol>
              
              <p class="mobile-text" style="font-size: 17px;">You're one of our very first users, so your experience really matters to us. We can't wait to hear how it goes!</p>
              
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="padding: 20px 0;">
                    <table border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" bgcolor="#6366f1" style="border-radius: 4px;">
                          <a href="https://app.apriority.ai/register" 
                             style="display: inline-block; padding: 12px 24px; color: #ffffff; text-decoration: none; font-weight: bold;">
                             Activate Your Account
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              

              <p class="mobile-text" style="font-size: 17px;">Cheers,<br>The Apriority Team</p>
            </td>
          </tr>
          
          <!-- FOOTER -->
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  
  // Using template literals directly for first name
  
  return sendEmail({
    to: email,
    subject,
    text,
    html: htmlContent // Send both text and HTML versions
  });
}

/**
 * Send a simple text version of the waitlist email with minimal HTML wrapper
 * @param email User's email address
 * @param fullName User's full name
 */
export async function sendSimpleTextWaitlistEmail(
  email: string,
  fullName: string
): Promise<boolean> {
  // Handle the special placeholder case for test emails
  let firstName = "there";
  if (fullName && typeof fullName === 'string') {
    firstName = fullName === "<first name>" ? "there" : fullName.split(' ')[0];
  }
  
  const subject = "You're In! Welcome to Apriority";
  
  // Plain text version
  const text = `Hey ${firstName}!

🎉 Amazing news - you made it off the waitlist! We're so excited to have you join Apriority.

Your exclusive access code is: FREEACCESS25

Ready to take control? Here's what to do next:
1. Head over to https://app.apriority.ai/register
2. Pop in your access code when prompted
3. Set up your account and let's start crushing that debt together!

You're one of our very first users, so your experience really matters to us. We can't wait to hear how it goes!

Cheers,
The Apriority Team`;

  // Minimal HTML wrapper required by SendGrid
  const html = `<html><body style="font-family: Arial, sans-serif; font-size: 17px;">${text.replace(/\n/g, '<br>')}</body></html>`;

  return sendEmail({
    to: email,
    subject,
    text,
    html
  });
}

/**
 * Send a test waitlist acceptance email - optimized for email client compatibility
 * @param email Email address to send the test to
 */
export async function sendTestWaitlistEmail(email: string): Promise<boolean> {
  // Use a full, clear subject line that won't get truncated
  const subject = "You're In! Ready to Take Control of Your Debt?";
  
  // Plain text version for email clients that don't support HTML
  const text = `Hey there!

🎉 Amazing news - you made it off the waitlist! We're so excited to have you join Apriority.

Your exclusive access code is: FREEACCESS25

Ready to take control? Here's what to do next:
1. Head over to https://app.apriority.com/register
2. Pop in your access code when prompted
3. Set up your account and let's start crushing that debt together!

You're one of our very first users, so your experience really matters to us. We can't wait to hear how it goes!

Cheers,
The Apriority Team`;

  // Super simple HTML that's similar to what's actually rendered in the email client
  const html = `
<html>
<body style="font-family: Arial, sans-serif; max-width: 650px; margin: 0; padding: 0;">
  <div style="background-color: #6366f1; padding: 20px; text-align: center; color: white; font-weight: bold; font-size: 24px;">
    Apriority
  </div>
  
  <div style="padding: 20px;">
    <p style="font-size: 18px; margin-top: 0;">Hey there! 🎉</p>
    
    <p>Amazing news - you made it off the waitlist! We're so excited to have you join Apriority.</p>
    
    <p>Your exclusive access code is:</p>
    
    <div style="background-color: #f3f4f6; border: 1px solid #d1d5db; padding: 15px; margin: 20px 0; text-align: center; font-size: 24px; font-weight: bold;">
      FREEACCESS25
    </div>
    
    <p>Ready to take control? Here's what to do next:</p>
    <ol>
      <li>Head over to <a href="https://app.apriority.com/register">https://app.apriority.com/register</a></li>
      <li>Pop in your access code when prompted</li>
      <li>Set up your account and let's start crushing that debt together!</li>
    </ol>
    
    <p>You're one of our very first users, so your experience really matters to us. We can't wait to hear how it goes!</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="https://app.apriority.com/register" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold;">Let's Get Started!</a>
    </div>
    
    <p>Cheers,<br>The Apriority Team</p>
  </div>
</body>
</html>`;

  // Send the test email
  return sendEmail({
    to: email,
    subject,
    text,
    html
  });
}

/**
 * Send waitlist confirmation email to user (for new signups and resubmissions)
 * @param email User's email address
 * @param fullName User's full name
 * @param queuePosition User's position in the queue
 * @param isExisting Whether this is a resubmission
 */
export async function sendWaitlistConfirmationEmail(
  email: string,
  fullName: string,
  queuePosition: number,
  isExisting: boolean = false
): Promise<boolean> {
  const firstName = fullName && typeof fullName === 'string' ? fullName.split(' ')[0] : 'there';
  const actionText = isExisting ? "updated your spot" : "joined the waitlist";
  const subject = isExisting ? "Waitlist Update - Apriority" : "You're on the Waitlist - Apriority";
  
  // Use wait time estimate for resubmissions, queue position for new signups
  const positionInfo = isExisting 
    ? `Your current wait time: ${queuePosition > 5000 ? '< 3 weeks' : queuePosition > 1000 ? '< 2 weeks' : '< 1 week'}`
    : `Your current position: #${queuePosition}`;
  
  const text = `Hey ${firstName}!

Thanks for your interest in Apriority! You've successfully ${actionText}.

${positionInfo}

We're working hard to onboard users and will notify you as soon as a spot opens up. In the meantime, feel free to follow our progress and get tips on debt optimization at: https://apriority.ai/blog

Thanks for your patience!

Cheers,
The Apriority Team`;

  const html = `<html><body style="font-family: Arial, sans-serif; font-size: 16px;">${text.replace(/\n/g, '<br>')}</body></html>`;

  return sendEmail({
    to: email,
    subject,
    text,
    html
  });
}

/**
 * Send admin notification when new user joins waitlist
 * @param userEmail New user's email
 * @param fullName New user's full name  
 * @param queuePosition New user's queue position
 * @param debtTypes Array of debt types selected by user
 * @param totalDebt Total debt amount range selected by user
 * @param isExisting Whether this is a resubmission
 * @param isAutoApproved Whether user was auto-approved with delayed notification
 */
export async function sendAdminWaitlistNotification(
  userEmail: string,
  fullName: string,
  queuePosition: number,
  debtTypes: string[],
  totalDebt: string,
  isExisting: boolean = false,
  isAutoApproved: boolean = false
): Promise<boolean> {
  const adminEmails = ['pete@apriority.ai', 'bret@apriority.ai'];
  const actionText = isExisting ? "updated their waitlist entry" : "joined the waitlist";
  const subject = `Waitlist ${isExisting ? 'Update' : 'Signup'} - ${fullName}`;
  
  // Format debt types for display
  const debtTypesDisplay = debtTypes && debtTypes.length > 0 ? debtTypes.join(', ') : 'Not specified';
  const totalDebtDisplay = totalDebt || 'Not specified';
  
  // Status line for auto-approval
  const statusLine = isAutoApproved ? 'Status: Auto-approved (selection email scheduled for 1 hour)' : 'Status: Awaiting manual selection';
  
  const text = `New waitlist activity:

Name: ${fullName}
Email: ${userEmail}
Action: ${actionText}
Queue Position: #${queuePosition}
Debt Types: ${debtTypesDisplay}
Total Debt Amount: ${totalDebtDisplay}
Time: ${new Date().toISOString()}
${statusLine}`;

  const html = `<html><body style="font-family: Arial, sans-serif;">${text.replace(/\n/g, '<br>')}</body></html>`;

  // Send to both admin emails
  const results = await Promise.allSettled(
    adminEmails.map(adminEmail => 
      sendEmail({
        to: adminEmail,
        subject,
        text,
        html
      })
    )
  );

  // Return true if at least one admin email was sent successfully
  return results.some(result => result.status === 'fulfilled' && result.value === true);
}