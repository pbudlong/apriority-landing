/**
 * Custom Email Sender
 * 
 * This script sends a custom email directly through SendGrid API
 * bypassing any application templates.
 * 
 * Usage:
 *   node tools/send-custom-email.js recipient@example.com "Subject Line" "Email content"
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

// Get parameters from command line
const toEmail = process.argv[2];
const subject = process.argv[3] || 'Custom Email from Apriority';
const content = process.argv[4] || 'This is a custom email sent directly from the command line.';

if (!toEmail) {
  console.error('Usage: node tools/send-custom-email.js recipient@example.com "Subject Line" "Email content"');
  process.exit(1);
}

console.log('======== CUSTOM EMAIL SENDER ========');
console.log(`From: ${fromEmail}`);
console.log(`To: ${toEmail}`);
console.log(`Subject: ${subject}`);
console.log(`Content: ${content.substring(0, 30)}...`);
console.log('======================================');

// Function to send email
async function sendEmail() {
  try {
    console.log('Sending custom email...');
    
    // Prepare the email message
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: subject,
      text: content,
      html: `<p>${content}</p>`,
    };
    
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

// Run the script
sendEmail()
  .then(success => {
    console.log('Email sending completed with', success ? 'success' : 'failure');
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });