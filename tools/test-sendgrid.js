/**
 * Test SendGrid Email Integration
 * 
 * This script sends a simple test email using SendGrid to verify the API key is working.
 * 
 * Usage:
 *   node tools/test-sendgrid.js recipient@example.com sender@yourdomain.com
 */

import { MailService } from '@sendgrid/mail';

// Get recipient email from command line arguments and use FROM_EMAIL from environment
const recipientEmail = process.argv[2];
const senderEmail = process.env.FROM_EMAIL;

if (!recipientEmail) {
  console.error('❌ Error: No recipient email address provided');
  console.log('');
  console.log('Usage:');
  console.log('  node tools/test-sendgrid.js recipient@example.com');
  console.log('');
  console.log('Note: Using the FROM_EMAIL environment variable as the sender');
  process.exit(1);
}

if (!senderEmail) {
  console.error('❌ Error: FROM_EMAIL environment variable is not set');
  console.log('');
  console.log('Please set the FROM_EMAIL environment variable to a verified sender in your SendGrid account');
  process.exit(1);
}

// Initialize SendGrid with API key from environment variable
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;

if (!SENDGRID_API_KEY) {
  console.error('❌ Error: SENDGRID_API_KEY environment variable is not set');
  console.log('   Make sure the API key is properly configured');
  process.exit(1);
}

const mailService = new MailService();
mailService.setApiKey(SENDGRID_API_KEY);

async function sendTestEmail() {
  try {
    console.log(`🧪 Sending test email to ${recipientEmail}...`);
    
    const msg = {
      to: recipientEmail,
      from: senderEmail,
      subject: 'Apriority - SendGrid Test',
      text: 'This is a test email sent from Apriority using SendGrid.',
      html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: #6366f1;
      padding: 20px;
      text-align: center;
      color: white;
    }
    .content {
      padding: 20px;
      border: 1px solid #ddd;
      border-top: none;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Apriority</h1>
  </div>
  <div class="content">
    <h2>SendGrid Test Email</h2>
    <p>This is a test email sent from Apriority using SendGrid.</p>
    <p>If you're seeing this, the SendGrid integration is working correctly!</p>
    <p>Time sent: ${new Date().toLocaleString()}</p>
  </div>
</body>
</html>
      `
    };
    
    await mailService.send(msg);
    console.log('✅ Test email sent successfully!');
    console.log(`   From: ${senderEmail}`);
    console.log(`   To: ${recipientEmail}`);
    console.log('   Check your inbox (and spam folder) to confirm delivery');
    
  } catch (error) {
    console.error('❌ Error sending email:', error);
    
    if (error.response) {
      console.error('   SendGrid API Error:');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Body: ${JSON.stringify(error.response.body, null, 2)}`);
      
      if (error.response.status === 403) {
        console.log('');
        console.log('💡 Possible issues:');
        console.log('   - Your SendGrid account might not be fully set up or verified');
        console.log('   - The sender email address might not be verified in SendGrid');
      }
    }
  }
}

// Run the test
sendTestEmail();