/**
 * Pre-Deployment Check Script
 * 
 * This script validates that the application is ready for production deployment
 * by checking for required environment variables and configuration.
 * 
 * Usage:
 *   NODE_ENV=production node tools/pre-deployment-check.js
 */

const chalk = require('chalk') || {
  green: (text) => `✓ ${text}`,
  red: (text) => `✗ ${text}`,
  yellow: (text) => `⚠ ${text}`,
  blue: (text) => `ℹ ${text}`,
  bold: (text) => text
};

const fs = require('fs');
const path = require('path');
const { Client } = require('@neondatabase/serverless');

// Define required environment variables
const REQUIRED_ENV_VARS = [
  { name: 'DATABASE_URL', description: 'PostgreSQL connection string' },
  { name: 'SENDGRID_API_KEY', description: 'SendGrid API key for email delivery' },
  { name: 'FROM_EMAIL', description: 'Verified sender email for SendGrid' },
  { name: 'ADMIN_API_KEY', description: 'Secure key for accessing admin features' },
  { name: 'NODE_ENV', description: 'Should be set to "production"', expected: 'production' }
];

// Check if we're in production mode
function checkProductionMode() {
  console.log(chalk.bold(`\nChecking Node environment...`));
  
  if (process.env.NODE_ENV !== 'production') {
    console.log(chalk.yellow(`⚠ Warning: NODE_ENV is not set to "production" (current: "${process.env.NODE_ENV || 'not set'}")`));
    console.log('   For accurate results, run this script with: NODE_ENV=production node tools/pre-deployment-check.js');
  } else {
    console.log(chalk.green(`✓ NODE_ENV is correctly set to "production"`));
  }
}

// Check if required env vars are present
async function checkEnvironmentVariables() {
  console.log(chalk.bold(`\nChecking environment variables...`));
  
  let allPresent = true;
  let missingVars = [];
  
  for (const envVar of REQUIRED_ENV_VARS) {
    const value = process.env[envVar.name];
    if (!value) {
      console.log(chalk.red(`✗ Missing ${envVar.name}: ${envVar.description}`));
      allPresent = false;
      missingVars.push(envVar.name);
    } else if (envVar.expected && value !== envVar.expected) {
      console.log(chalk.yellow(`⚠ ${envVar.name} has unexpected value: "${value}" (expected: "${envVar.expected}")`));
    } else {
      // Don't show the actual values for security
      console.log(chalk.green(`✓ ${envVar.name} is set`));
    }
  }
  
  if (!allPresent) {
    console.log(chalk.yellow(`\n⚠ Some required environment variables are missing. Check the .env.production.sample file for reference.`));
  }
  
  return { allPresent, missingVars };
}

// Test database connection
async function testDatabaseConnection() {
  console.log(chalk.bold(`\nTesting database connection...`));
  
  if (!process.env.DATABASE_URL) {
    console.log(chalk.red(`✗ Cannot test database connection: DATABASE_URL is not set`));
    return false;
  }
  
  try {
    const client = new Client(process.env.DATABASE_URL);
    await client.connect();
    const result = await client.query('SELECT NOW()');
    await client.end();
    
    console.log(chalk.green(`✓ Successfully connected to database`));
    console.log(`  DB server time: ${result.rows[0].now}`);
    return true;
  } catch (error) {
    console.log(chalk.red(`✗ Failed to connect to database: ${error.message}`));
    return false;
  }
}

// Check for admin key security
function checkAdminKeySecurity() {
  console.log(chalk.bold(`\nChecking admin key security...`));
  
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    console.log(chalk.red(`✗ ADMIN_API_KEY is not set`));
    return false;
  }
  
  if (adminKey === 'dev-admin-key') {
    console.log(chalk.red(`✗ ADMIN_API_KEY is set to the default development key, which is insecure for production`));
    return false;
  }
  
  if (adminKey.length < 32) {
    console.log(chalk.yellow(`⚠ ADMIN_API_KEY length is less than recommended (${adminKey.length} chars, recommend 32+)`));
  } else {
    console.log(chalk.green(`✓ ADMIN_API_KEY has sufficient length and is not the default development key`));
  }
  
  return true;
}

// Check build script
function checkBuildScript() {
  console.log(chalk.bold(`\nChecking build configuration...`));
  
  try {
    const packageJsonPath = path.join(__dirname, '..', 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    if (!packageJson.scripts || !packageJson.scripts.build) {
      console.log(chalk.red(`✗ No build script found in package.json`));
      return false;
    }
    
    console.log(chalk.green(`✓ Build script found: "${packageJson.scripts.build}"`));
    return true;
  } catch (error) {
    console.log(chalk.red(`✗ Error reading package.json: ${error.message}`));
    return false;
  }
}

// Main function
async function runChecks() {
  console.log(chalk.bold('=== Apriority Pre-Deployment Check ==='));
  console.log(`Running checks at ${new Date().toISOString()}`);
  
  // Run all checks
  checkProductionMode();
  const { allPresent, missingVars } = await checkEnvironmentVariables();
  const dbConnectionOk = await testDatabaseConnection();
  const adminKeySecure = checkAdminKeySecurity();
  const buildScriptOk = checkBuildScript();
  
  // Print summary
  console.log(chalk.bold('\n=== Summary ==='));
  
  if (allPresent && dbConnectionOk && adminKeySecure && buildScriptOk) {
    console.log(chalk.green(`✓ All checks passed! The application is ready for production deployment.`));
  } else {
    console.log(chalk.yellow(`⚠ Some checks failed. Address the issues before deploying to production.`));
    
    if (!allPresent) {
      console.log(chalk.yellow(`  - Missing environment variables: ${missingVars.join(', ')}`));
    }
    
    if (!dbConnectionOk) {
      console.log(chalk.yellow(`  - Database connection failed`));
    }
    
    if (!adminKeySecure) {
      console.log(chalk.yellow(`  - Admin key is not secure for production`));
    }
    
    if (!buildScriptOk) {
      console.log(chalk.yellow(`  - Build script configuration issue`));
    }
  }
  
  // Deployment instructions
  console.log(chalk.bold('\n=== Next Steps ==='));
  console.log(`1. Fix any issues identified above`);
  console.log(`2. Run database migrations with: npm run db:push`);
  console.log(`3. Build the application with: npm run build`);
  console.log(`4. Deploy with: npm run start`);
  console.log(`\nSee docs/DEPLOYMENT.md for detailed deployment instructions.`);
}

// Run the checks
runChecks().catch(console.error);