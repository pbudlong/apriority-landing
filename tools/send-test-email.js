/**
 * Send Test Email to Waitlist User
 * 
 * This script sends a test email to a specified waitlist user.
 * 
 * Usage:
 *   node tools/send-test-email.js test@example.com
 */

import fetch from 'node-fetch';

// Base URL for API requests
const BASE_URL = 'http://localhost:5000';

// Admin API key (this is the default for development)
const ADMIN_API_KEY = 'dev-admin-key';

// Get email from command line argument
const email = process.argv[2];

if (!email) {
  console.error('❌ Error: No email address provided');
  console.log('');
  console.log('Usage:');
  console.log('  node tools/send-test-email.js test@example.com');
  process.exit(1);
}

// Main function to send test email
async function sendTestEmail() {
  try {
    console.log(`🧪 Sending test email to ${email}...`);
    console.log('=================================\n');
    
    const response = await fetch(`${BASE_URL}/api/admin/send-test-email`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Admin-Api-Key': ADMIN_API_KEY
      },
      body: JSON.stringify({ email })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      if (response.status === 404) {
        console.error(`❌ Error: User with email '${email}' not found`);
        console.log('   Make sure the user is registered on the waitlist');
      } else if (response.status === 401) {
        console.error('❌ Error: Unauthorized - Invalid API key');
        console.log('   For development, use X-Admin-Api-Key: dev-admin-key');
      } else {
        console.error('❌ Error sending test email:', data);
      }
      return;
    }
    
    console.log('✅ Test email sent successfully');
    
    if (data.user) {
      console.log('   User details:');
      console.log(`   - Name: ${data.user.fullName}`);
      console.log(`   - Email: ${data.user.email}`);
      console.log(`   - Queue position: #${data.user.queuePosition}`);
    }
    
    console.log('');
    console.log('💡 Email should be delivered through SendGrid.');
    console.log('   Check the recipient\'s inbox (and spam folder) to confirm delivery.');
    console.log('   Check the SendGrid dashboard for email activity and analytics.');
    
  } catch (error) {
    console.error('❌ Error occurred:', error);
  }
}

// Run the function
sendTestEmail();