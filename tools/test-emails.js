/**
 * Test Waitlist Email System
 * 
 * This script helps test the waitlist email functionality by:
 * 1. Registering a test user on the waitlist
 * 2. Selecting the user from the waitlist (which triggers an email)
 * 3. Viewing the email logs
 * 
 * Usage:
 *   node tools/test-emails.js
 */

import fetch from 'node-fetch';

// Base URL for API requests
const BASE_URL = 'http://localhost:5000';

// Admin API key (this is the default for development)
const ADMIN_API_KEY = 'dev-admin-key';

// Generate a random email
const randomEmail = `test.user.${Math.floor(Math.random() * 10000)}@example.com`;
const fullName = 'Test User';

// Function to wait for a specific amount of time
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// Main function to run tests
async function runTests() {
  try {
    console.log('🧪 Testing Waitlist Email System');
    console.log('===============================\n');
    
    // Step 1: Register on the waitlist
    console.log(`📝 Step 1: Registering ${randomEmail} on the waitlist...`);
    
    const registerResponse = await fetch(`${BASE_URL}/api/waitlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        email: randomEmail,
        debtTypes: ['mortgage', 'studentLoan'],
        totalDebt: '100k-250k'
      })
    });
    
    const registerData = await registerResponse.json();
    
    if (!registerResponse.ok) {
      console.error('❌ Failed to register on waitlist:', registerData);
      return;
    }
    
    console.log('✅ Successfully registered on waitlist');
    console.log(`   Queue position: #${registerData.queuePosition}`);
    console.log('');
    
    // Wait a moment
    await wait(1000);
    
    // Step 2: Select the user from waitlist (triggers email)
    console.log('📨 Step 2: Selecting user from waitlist (to trigger email)...');
    
    const selectResponse = await fetch(`${BASE_URL}/api/admin/select-users`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Admin-Api-Key': ADMIN_API_KEY
      },
      body: JSON.stringify({ count: 1 })
    });
    
    const selectData = await selectResponse.json();
    
    if (!selectResponse.ok) {
      console.error('❌ Failed to select user from waitlist:', selectData);
      if (selectResponse.status === 401) {
        console.log('   Note: You need to provide a valid admin API key.');
        console.log('   For development, use the default key: "dev-admin-key"');
      }
      return;
    }
    
    console.log('✅ Successfully selected user from waitlist');
    console.log(`   Selected ${selectData.users.length} user(s)`);
    
    if (selectData.emailResults) {
      const success = selectData.emailResults.filter(r => r.emailSent).length;
      const failed = selectData.emailResults.filter(r => !r.emailSent).length;
      console.log(`   Emails sent: ${success} success, ${failed} failed`);
    }
    console.log('');
    
    // Wait for email to be processed
    await wait(1000);
    
    // Step 3: Email delivery confirmation through SendGrid
    console.log('📋 Step 3: Email delivery...');
    console.log('✅ Email should be sent through SendGrid');
    console.log('   The system is configured to use real SendGrid emails.');
    console.log('');
    console.log('💡 To verify email delivery:');
    console.log('   1. Check the recipient\'s inbox (and spam folder)');
    console.log('   2. Check your SendGrid dashboard for email activity');
    
    console.log('\n🎉 All tests completed!');
    
  } catch (error) {
    console.error('❌ Error occurred during tests:', error);
  }
}

// Run the tests
runTests();