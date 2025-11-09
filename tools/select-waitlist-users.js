/**
 * Select Users from Waitlist
 * 
 * This script selects a specified number of users from the waitlist
 * and sends them welcome emails through SendGrid.
 * 
 * Usage:
 *   node tools/select-waitlist-users.js <count>
 * 
 * Example:
 *   node tools/select-waitlist-users.js 5
 */

import fetch from 'node-fetch';

// Base URL for API requests
const BASE_URL = 'http://localhost:5000';

// Admin API key (this is the default for development)
const ADMIN_API_KEY = 'dev-admin-key';

// Get count from command line argument, default to 5
const count = parseInt(process.argv[2]) || 5;

if (isNaN(count) || count < 1) {
  console.error('❌ Error: Invalid count. Please provide a positive number.');
  console.log('');
  console.log('Usage:');
  console.log('  node tools/select-waitlist-users.js <count>');
  process.exit(1);
}

// Main function to select users
async function selectUsers() {
  try {
    console.log(`🧪 Selecting ${count} users from the waitlist...`);
    
    const response = await fetch(`${BASE_URL}/api/admin/select-users`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Admin-Api-Key': ADMIN_API_KEY
      },
      body: JSON.stringify({ count })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      if (response.status === 401) {
        console.error('❌ Error: Unauthorized - Invalid API key');
        console.log('   For development, use X-Admin-Api-Key: dev-admin-key');
      } else {
        console.error('❌ Error selecting waitlist users:', data);
      }
      return;
    }
    
    console.log('✅ Successfully selected users from waitlist');
    console.log(`   Selected ${data.users.length} users`);
    
    if (data.emailResults) {
      // Count successes and failures
      const successes = data.emailResults.filter(r => r.emailSent).length;
      const failures = data.emailResults.filter(r => !r.emailSent).length;
      
      console.log(`   Emails sent: ${successes} success, ${failures} failed`);
      
      // Show details of emails sent
      console.log('');
      console.log('Email Details:');
      data.emailResults.forEach((result, index) => {
        console.log(`   ${index + 1}. ${result.email} - ${result.emailSent ? '✅ Sent' : '❌ Failed'}`);
      });
    }
    
    console.log('');
    console.log('Selected users have been sent welcome emails via SendGrid.');
    console.log('They will receive their unique access codes to join Apriority.');
    
  } catch (error) {
    console.error('❌ Error occurred:', error);
  }
}

// Run the function
selectUsers();