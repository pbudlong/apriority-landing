/**
 * Direct SendGrid API Test
 * 
 * This script directly tests the SendGrid API without using the application code
 * to help isolate any issues.
 */

import { MailService } from '@sendgrid/mail';

// Create new mail service instance
const mailService = new MailService();

// Set API key from environment
const apiKey = process.env.SENDGRID_API_KEY;
if (!apiKey) {
  console.error('SENDGRID_API_KEY environment variable is not set.');
  process.exit(1);
}

// Set the API key
mailService.setApiKey(apiKey);

// Get the FROM_EMAIL from environment
const fromEmail = process.env.FROM_EMAIL;
if (!fromEmail) {
  console.error('FROM_EMAIL environment variable is not set.');
  process.exit(1);
}

// Email to send to (commandline argument or default)
const toEmail = process.argv[2] || 'test@example.com';

console.log('======== SENDGRID DIRECT TEST ========');
console.log(`From: ${fromEmail}`);
console.log(`To: ${toEmail}`);
console.log(`API Key (first 5 chars): ${apiKey.substring(0, 5)}...`);
console.log('======================================');

// Function to send test email
async function sendTestEmail() {
  try {
    console.log('Sending test email...');
    
    // Prepare the email message
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'SendGrid API Direct Test',
      text: 'This is a test email sent directly through the SendGrid API.',
      html: '<p>This is a test email sent directly through the SendGrid API.</p>',
    };

    // Log the full message (without sensitive info)
    console.log('Message:', {
      to: msg.to,
      from: msg.from,
      subject: msg.subject,
      textLength: msg.text.length,
      htmlLength: msg.html.length
    });
    
    // Send the email
    console.log('Calling SendGrid API...');
    const response = await mailService.send(msg);
    
    console.log('SendGrid API Response:', response);
    console.log('Email sent successfully!');
    
    return true;
  } catch (error) {
    console.error('Error sending email:');
    console.error(error);
    
    // Try to extract more details if available
    if (error.response) {
      console.error('API Response Status Code:', error.response.statusCode);
      console.error('API Response Body:', error.response.body);
      console.error('API Response Headers:', error.response.headers);
    }
    
    return false;
  }
}

// Run the test
sendTestEmail()
  .then(success => {
    console.log('Test completed with', success ? 'success' : 'failure');
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });