/**
 * Admin API Key Setup Utility
 * 
 * This script helps generate and set up a secure admin API key for production use.
 * 
 * Usage:
 *   node tools/setup-admin-key.js
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Generate a secure random key
function generateSecureKey() {
  return crypto.randomBytes(32).toString('hex');
}

// Main function
async function setupAdminKey() {
  console.log('=== Apriority Admin Key Setup ===');
  console.log('This utility will help you set up a secure admin API key for production use.\n');
  
  const secureKey = generateSecureKey();
  
  console.log('Generated secure admin key:');
  console.log('\x1b[32m%s\x1b[0m', secureKey);
  console.log('\nTo use this key in production:');
  console.log('1. Set the ADMIN_API_KEY environment variable with this value');
  console.log('2. Remove any hardcoded "dev-admin-key" references\n');
  
  // Create a sample .env file for reference
  const envContent = `# Apriority Production Environment Variables
# Generated on ${new Date().toISOString()}

# Required: Database connection string
DATABASE_URL=${process.env.DATABASE_URL || 'postgresql://username:password@host:port/database'}

# Required: SendGrid API key for email delivery
SENDGRID_API_KEY=${process.env.SENDGRID_API_KEY || 'your_sendgrid_api_key'}

# Required: Verified sender email for SendGrid
FROM_EMAIL=${process.env.FROM_EMAIL || 'verified@yourdomain.com'}

# Required: Secure admin API key (keep this secret!)
ADMIN_API_KEY=${secureKey}

# Required: Set to "production" for production mode
NODE_ENV=production
`;

  const envFilePath = path.join(__dirname, '..', '.env.production.sample');
  fs.writeFileSync(envFilePath, envContent);
  
  console.log(`Created sample environment file: .env.production.sample`);
  console.log('Use this file as a template for your production environment setup.');
  console.log('\n=== Setup Complete ===');
}

// Run the script
setupAdminKey().catch(console.error);