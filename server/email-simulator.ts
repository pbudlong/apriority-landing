/**
 * Email Simulator for Development
 * 
 * This service simulates sending emails by logging their content.
 * Use this for development and testing when a real email service like SendGrid is not available.
 */

import fs from 'fs';
import path from 'path';

// Directory to store simulated emails
const EMAIL_LOGS_DIR = path.join(process.cwd(), 'email-logs');

// Create the directory if it doesn't exist
if (!fs.existsSync(EMAIL_LOGS_DIR)) {
  try {
    fs.mkdirSync(EMAIL_LOGS_DIR, { recursive: true });
    console.log(`Created email logs directory: ${EMAIL_LOGS_DIR}`);
  } catch (error) {
    console.error('Failed to create email logs directory:', error);
  }
}

export interface SimulatedEmailParams {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

/**
 * Simulates sending an email by logging its content to a file
 * @param params Email parameters
 * @returns Promise resolving to true if the email was "sent" successfully
 */
export async function simulateSendEmail(params: SimulatedEmailParams): Promise<boolean> {
  try {
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    const recipient = params.to.replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${timestamp}_${recipient}.html`;
    const filePath = path.join(EMAIL_LOGS_DIR, fileName);
    
    // Create a formatted email log
    const emailContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Simulated Email: ${params.subject}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
    .email-container { max-width: 800px; margin: 0 auto; border: 1px solid #ddd; border-radius: 5px; overflow: hidden; }
    .email-header { background: #f5f5f5; padding: 15px; border-bottom: 1px solid #ddd; }
    .email-body { padding: 20px; }
    .email-metadata { margin-bottom: 20px; font-size: 14px; color: #666; }
    .email-content { border-top: 1px solid #eee; padding-top: 20px; }
    .text-version { background: #f9f9f9; padding: 15px; margin-top: 30px; white-space: pre-wrap; font-family: monospace; }
    .label { font-weight: bold; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">
      <h2>Simulated Email</h2>
    </div>
    <div class="email-body">
      <div class="email-metadata">
        <p><span class="label">To:</span> ${params.to}</p>
        <p><span class="label">Subject:</span> ${params.subject}</p>
        <p><span class="label">Date:</span> ${new Date().toLocaleString()}</p>
      </div>
      
      <div class="email-content">
        <h3>HTML Version:</h3>
        ${params.html || '<p><em>No HTML content provided</em></p>'}
        
        <div class="text-version">
          <h3>Text Version:</h3>
          ${params.text ? params.text.replace(/\n/g, '<br>') : '<em>No text content provided</em>'}
        </div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
    
    // Write the email content to a file
    fs.writeFileSync(filePath, emailContent);
    
    console.log(`📧 Simulated email sent to ${params.to}`);
    console.log(`📁 Email saved to: ${filePath}`);
    
    return true;
  } catch (error) {
    console.error('Error simulating email send:', error);
    return false;
  }
}

/**
 * Similar interface to sendWaitlistAcceptanceEmail but uses the simulator
 */
export async function simulateWaitlistAcceptanceEmail(
  email: string,
  fullName: string,
  accessCode: string
): Promise<boolean> {
  const subject = "Welcome to Apriority - You've Been Selected!";
  
  // Plain text version
  const text = `
Hello ${fullName},

Great news! You've been selected from our waitlist to join Apriority.

Your exclusive access code is: ${accessCode}

Simply visit https://app.apriority.com/activate and enter this code to start optimizing your debt right away.

Remember, you're among the first to access our service, so we'd love to hear your feedback.

The Apriority Team
  `;
  
  // HTML version with styling
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: #6366f1;
      padding: 20px;
      text-align: center;
    }
    .header h1 {
      color: white;
      margin: 0;
    }
    .content {
      padding: 20px;
    }
    .code-box {
      background-color: #f3f4f6;
      border: 1px solid #d1d5db;
      padding: 15px;
      margin: 20px 0;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
      letter-spacing: 2px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #6366f1;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-weight: bold;
    }
    .footer {
      margin-top: 30px;
      text-align: center;
      color: #6b7280;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Apriority</h1>
    </div>
    <div class="content">
      <h2>Welcome to Apriority, ${fullName}!</h2>
      
      <p>Great news! You've been selected from our waitlist to join Apriority's exclusive early access program.</p>
      
      <p>Your exclusive access code is:</p>
      
      <div class="code-box">
        ${accessCode}
      </div>
      
      <p>To activate your account:</p>
      <ol>
        <li>Visit <a href="https://app.apriority.com/activate">app.apriority.com/activate</a></li>
        <li>Enter your access code when prompted</li>
        <li>Set up your account and start optimizing your debt</li>
      </ol>
      
      <p>You're among the first to experience our patented debt optimization technology that can help you save thousands on interest payments and pay off debt faster without those annoying sales calls.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://app.apriority.com/activate" class="button">Activate Your Account</a>
      </div>
      
      <p>We're excited to have you on board!</p>
      <p>The Apriority Team</p>
    </div>
    
    <div class="footer">
      <p>© 2025 Apriority. All rights reserved.</p>
      <p>123 Financial Street, San Francisco, CA 94103</p>
    </div>
  </div>
</body>
</html>
  `;
  
  return simulateSendEmail({
    to: email,
    subject,
    text,
    html
  });
}