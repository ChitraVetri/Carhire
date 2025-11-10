#!/usr/bin/env node

/**
 * Security Validation Script
 * Checks if all critical security configurations are properly implemented
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 Security Configuration Validation\n');

const checks = [];

// Check 1: Database synchronization safety
function checkDatabaseSync() {
  try {
    const appModulePath = path.join(__dirname, '../src/app.module.ts');
    const content = fs.readFileSync(appModulePath, 'utf8');
    
    if (content.includes('synchronize: !isProduction')) {
      checks.push({ name: 'Database Sync Security', status: '✅ PASS', details: 'synchronize disabled in production' });
    } else if (content.includes('synchronize: true')) {
      checks.push({ name: 'Database Sync Security', status: '❌ FAIL', details: 'synchronize still enabled' });
    } else {
      checks.push({ name: 'Database Sync Security', status: '⚠️ UNKNOWN', details: 'Could not determine sync setting' });
    }
  } catch (error) {
    checks.push({ name: 'Database Sync Security', status: '❌ ERROR', details: error.message });
  }
}

// Check 2: JWT Secret configuration
function checkJWTConfig() {
  try {
    const securityConfigPath = path.join(__dirname, '../src/config/security.config.ts');
    const content = fs.readFileSync(securityConfigPath, 'utf8');
    
    if (content.includes('process.env.JWT_SECRET')) {
      checks.push({ name: 'JWT Secret Management', status: '✅ PASS', details: 'JWT secret from environment' });
    } else {
      checks.push({ name: 'JWT Secret Management', status: '❌ FAIL', details: 'JWT secret not from environment' });
    }
  } catch (error) {
    checks.push({ name: 'JWT Secret Management', status: '❌ ERROR', details: error.message });
  }
}

// Check 3: Rate limiting implementation
function checkRateLimiting() {
  try {
    const mainPath = path.join(__dirname, '../src/main.ts');
    const content = fs.readFileSync(mainPath, 'utf8');
    
    if (content.includes('rateLimit') && content.includes('express-rate-limit')) {
      checks.push({ name: 'Rate Limiting', status: '✅ PASS', details: 'Rate limiting middleware configured' });
    } else {
      checks.push({ name: 'Rate Limiting', status: '❌ FAIL', details: 'Rate limiting not found' });
    }
  } catch (error) {
    checks.push({ name: 'Rate Limiting', status: '❌ ERROR', details: error.message });
  }
}

// Check 4: Security headers (Helmet)
function checkSecurityHeaders() {
  try {
    const mainPath = path.join(__dirname, '../src/main.ts');
    const content = fs.readFileSync(mainPath, 'utf8');
    
    if (content.includes('helmet') && content.includes('app.use(helmet')) {
      checks.push({ name: 'Security Headers', status: '✅ PASS', details: 'Helmet security headers configured' });
    } else {
      checks.push({ name: 'Security Headers', status: '❌ FAIL', details: 'Helmet not configured' });
    }
  } catch (error) {
    checks.push({ name: 'Security Headers', status: '❌ ERROR', details: error.message });
  }
}

// Check 5: Input validation
function checkInputValidation() {
  try {
    const dtoPath = path.join(__dirname, '../src/user/dto/create-user.dto.ts');
    const content = fs.readFileSync(dtoPath, 'utf8');
    
    if (content.includes('@Matches') && content.includes('@MaxLength') && content.includes('@MinLength')) {
      checks.push({ name: 'Input Validation', status: '✅ PASS', details: 'Comprehensive DTO validation implemented' });
    } else {
      checks.push({ name: 'Input Validation', status: '⚠️ PARTIAL', details: 'Basic validation found, may need enhancement' });
    }
  } catch (error) {
    checks.push({ name: 'Input Validation', status: '❌ ERROR', details: error.message });
  }
}

// Check 6: CORS configuration
function checkCORS() {
  try {
    const securityConfigPath = path.join(__dirname, '../src/config/security.config.ts');
    const content = fs.readFileSync(securityConfigPath, 'utf8');
    
    if (content.includes('cors:') && content.includes('origin:')) {
      checks.push({ name: 'CORS Configuration', status: '✅ PASS', details: 'CORS properly configured' });
    } else {
      checks.push({ name: 'CORS Configuration', status: '❌ FAIL', details: 'CORS configuration not found' });
    }
  } catch (error) {
    checks.push({ name: 'CORS Configuration', status: '❌ ERROR', details: error.message });
  }
}

// Check 7: Global exception filter
function checkExceptionHandling() {
  try {
    const filterPath = path.join(__dirname, '../src/filters/global-exception.filter.ts');
    if (fs.existsSync(filterPath)) {
      checks.push({ name: 'Exception Handling', status: '✅ PASS', details: 'Global exception filter implemented' });
    } else {
      checks.push({ name: 'Exception Handling', status: '❌ FAIL', details: 'Global exception filter not found' });
    }
  } catch (error) {
    checks.push({ name: 'Exception Handling', status: '❌ ERROR', details: error.message });
  }
}

// Check 8: Security logging
function checkSecurityLogging() {
  try {
    const middlewarePath = path.join(__dirname, '../src/middleware/security-logger.middleware.ts');
    if (fs.existsSync(middlewarePath)) {
      checks.push({ name: 'Security Logging', status: '✅ PASS', details: 'Security logging middleware implemented' });
    } else {
      checks.push({ name: 'Security Logging', status: '❌ FAIL', details: 'Security logging not found' });
    }
  } catch (error) {
    checks.push({ name: 'Security Logging', status: '❌ ERROR', details: error.message });
  }
}

// Run all checks
checkDatabaseSync();
checkJWTConfig();
checkRateLimiting();
checkSecurityHeaders();
checkInputValidation();
checkCORS();
checkExceptionHandling();
checkSecurityLogging();

// Display results
console.log('Security Check Results:');
console.log('='.repeat(50));

let passCount = 0;
let failCount = 0;
let warningCount = 0;

checks.forEach(check => {
  console.log(`${check.status} ${check.name}`);
  console.log(`   ${check.details}\n`);
  
  if (check.status.includes('✅')) passCount++;
  else if (check.status.includes('❌')) failCount++;
  else warningCount++;
});

console.log('='.repeat(50));
console.log(`Summary: ${passCount} passed, ${failCount} failed, ${warningCount} warnings`);

if (failCount === 0) {
  console.log('🎉 All critical security checks passed!');
  process.exit(0);
} else {
  console.log('⚠️ Some security checks failed. Please review and fix.');
  process.exit(1);
}
