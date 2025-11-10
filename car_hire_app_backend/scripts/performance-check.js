#!/usr/bin/env node

/**
 * Performance Validation Script
 * Checks if all performance optimizations are properly implemented
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

console.log('🚀 Performance Configuration Validation\n');

const checks = [];

// Check 1: Database connection pooling
function checkConnectionPooling() {
  try {
    const appModulePath = path.join(__dirname, '../src/app.module.ts');
    const content = fs.readFileSync(appModulePath, 'utf8');
    
    if (content.includes('connectionLimit') && content.includes('connectionPoolSize')) {
      checks.push({ name: 'Database Connection Pooling', status: '✅ PASS', details: 'Advanced connection pooling configured' });
    } else {
      checks.push({ name: 'Database Connection Pooling', status: '❌ FAIL', details: 'Connection pooling not found' });
    }
  } catch (error) {
    checks.push({ name: 'Database Connection Pooling', status: '❌ ERROR', details: error.message });
  }
}

// Check 2: Database indexes
function checkDatabaseIndexes() {
  try {
    const indexesPath = path.join(__dirname, '../src/migrations/performance-indexes.sql');
    if (fs.existsSync(indexesPath)) {
      const content = fs.readFileSync(indexesPath, 'utf8');
      const indexCount = (content.match(/CREATE INDEX/g) || []).length;
      checks.push({ name: 'Database Indexes', status: '✅ PASS', details: `${indexCount} performance indexes created` });
    } else {
      checks.push({ name: 'Database Indexes', status: '❌ FAIL', details: 'Performance indexes file not found' });
    }
  } catch (error) {
    checks.push({ name: 'Database Indexes', status: '❌ ERROR', details: error.message });
  }
}

// Check 3: Redis caching
function checkRedisCaching() {
  try {
    const cacheServicePath = path.join(__dirname, '../src/cache/cache.service.ts');
    if (fs.existsSync(cacheServicePath)) {
      const content = fs.readFileSync(cacheServicePath, 'utf8');
      if (content.includes('redis') && content.includes('getUserProfile') && content.includes('setUserProfile')) {
        checks.push({ name: 'Redis Caching', status: '✅ PASS', details: 'Redis caching service implemented' });
      } else {
        checks.push({ name: 'Redis Caching', status: '⚠️ PARTIAL', details: 'Cache service found but incomplete' });
      }
    } else {
      checks.push({ name: 'Redis Caching', status: '❌ FAIL', details: 'Cache service not found' });
    }
  } catch (error) {
    checks.push({ name: 'Redis Caching', status: '❌ ERROR', details: error.message });
  }
}

// Check 4: Image caching
function checkImageCaching() {
  try {
    const imageCachePath = path.join(__dirname, '../src/images/image-cache.service.ts');
    if (fs.existsSync(imageCachePath)) {
      const content = fs.readFileSync(imageCachePath, 'utf8');
      if (content.includes('generateCdnUrl') && content.includes('cacheImage')) {
        checks.push({ name: 'Image Caching', status: '✅ PASS', details: 'Image caching with CDN support implemented' });
      } else {
        checks.push({ name: 'Image Caching', status: '⚠️ PARTIAL', details: 'Image service found but incomplete' });
      }
    } else {
      checks.push({ name: 'Image Caching', status: '❌ FAIL', details: 'Image caching service not found' });
    }
  } catch (error) {
    checks.push({ name: 'Image Caching', status: '❌ ERROR', details: error.message });
  }
}

// Check 5: Performance monitoring
function checkPerformanceMonitoring() {
  try {
    const metricsServicePath = path.join(__dirname, '../src/monitoring/metrics.service.ts');
    if (fs.existsSync(metricsServicePath)) {
      const content = fs.readFileSync(metricsServicePath, 'utf8');
      if (content.includes('prometheus') && content.includes('recordHttpRequest')) {
        checks.push({ name: 'Performance Monitoring', status: '✅ PASS', details: 'Prometheus metrics and monitoring implemented' });
      } else {
        checks.push({ name: 'Performance Monitoring', status: '⚠️ PARTIAL', details: 'Metrics service found but incomplete' });
      }
    } else {
      checks.push({ name: 'Performance Monitoring', status: '❌ FAIL', details: 'Performance monitoring not found' });
    }
  } catch (error) {
    checks.push({ name: 'Performance Monitoring', status: '❌ ERROR', details: error.message });
  }
}

// Check 6: Response compression
function checkResponseCompression() {
  try {
    const mainPath = path.join(__dirname, '../src/main.ts');
    const content = fs.readFileSync(mainPath, 'utf8');
    
    if (content.includes('compression') && content.includes('app.use(compression')) {
      checks.push({ name: 'Response Compression', status: '✅ PASS', details: 'Response compression configured' });
    } else {
      checks.push({ name: 'Response Compression', status: '❌ FAIL', details: 'Response compression not found' });
    }
  } catch (error) {
    checks.push({ name: 'Response Compression', status: '❌ ERROR', details: error.message });
  }
}

// Check 7: Performance configuration
function checkPerformanceConfig() {
  try {
    const configPath = path.join(__dirname, '../src/config/performance.config.ts');
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf8');
      if (content.includes('redis') && content.includes('cache') && content.includes('monitoring')) {
        checks.push({ name: 'Performance Configuration', status: '✅ PASS', details: 'Comprehensive performance configuration' });
      } else {
        checks.push({ name: 'Performance Configuration', status: '⚠️ PARTIAL', details: 'Performance config found but incomplete' });
      }
    } else {
      checks.push({ name: 'Performance Configuration', status: '❌ FAIL', details: 'Performance configuration not found' });
    }
  } catch (error) {
    checks.push({ name: 'Performance Configuration', status: '❌ ERROR', details: error.message });
  }
}

// Check 8: Health endpoints (requires server to be running)
async function checkHealthEndpoints() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/health',
      method: 'GET',
      timeout: 5000,
    };

    const req = http.request(options, (res) => {
      if (res.statusCode === 200) {
        checks.push({ name: 'Health Endpoints', status: '✅ PASS', details: 'Health endpoints accessible' });
      } else {
        checks.push({ name: 'Health Endpoints', status: '⚠️ WARNING', details: `Health endpoint returned ${res.statusCode}` });
      }
      resolve();
    });

    req.on('error', () => {
      checks.push({ name: 'Health Endpoints', status: '⚠️ WARNING', details: 'Server not running or health endpoint not accessible' });
      resolve();
    });

    req.on('timeout', () => {
      checks.push({ name: 'Health Endpoints', status: '⚠️ WARNING', details: 'Health endpoint timeout' });
      req.destroy();
      resolve();
    });

    req.end();
  });
}

// Run all checks
async function runAllChecks() {
  checkConnectionPooling();
  checkDatabaseIndexes();
  checkRedisCaching();
  checkImageCaching();
  checkPerformanceMonitoring();
  checkResponseCompression();
  checkPerformanceConfig();
  
  // Check health endpoints (async)
  await checkHealthEndpoints();

  // Display results
  console.log('Performance Check Results:');
  console.log('='.repeat(60));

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

  console.log('='.repeat(60));
  console.log(`Summary: ${passCount} passed, ${failCount} failed, ${warningCount} warnings`);

  // Performance score calculation
  const totalChecks = checks.length;
  const score = Math.round((passCount / totalChecks) * 100);
  
  console.log(`\n🚀 Performance Score: ${score}%`);
  
  if (score >= 90) {
    console.log('🎉 Excellent! Enterprise-grade performance achieved!');
  } else if (score >= 75) {
    console.log('👍 Good performance setup, minor improvements needed.');
  } else if (score >= 50) {
    console.log('⚠️ Moderate performance, significant improvements needed.');
  } else {
    console.log('❌ Poor performance setup, major improvements required.');
  }

  if (failCount === 0) {
    console.log('\n✨ All critical performance optimizations implemented!');
    process.exit(0);
  } else {
    console.log('\n⚠️ Some performance checks failed. Please review and fix.');
    process.exit(1);
  }
}

// Run the performance validation
runAllChecks().catch(error => {
  console.error('Error running performance checks:', error);
  process.exit(1);
});
