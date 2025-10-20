#!/usr/bin/env node

const http = require('http');
const https = require('https');

// Test Dione API connectivity
async function testDioneAPI() {
  console.log('Testing Dione API connectivity...');

  const options = {
    hostname: 'localhost',
    port: 32967,
    path: '/api/apps',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    },
    timeout: 5000
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`Status: ${res.statusCode}`);
        console.log('Response:', data);
        resolve({ status: res.statusCode, data });
      });
    });

    req.on('error', (err) => {
      console.log('API Error:', err.message);
      reject(err);
    });

    req.on('timeout', () => {
      console.log('Request timeout');
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

// Test different endpoints
async function testEndpoints() {
  const endpoints = [
    '/api/apps',
    '/api/apps/installed',
    '/api/apps/available',
    '/api',
    '/'
  ];

  for (const endpoint of endpoints) {
    console.log(`\n--- Testing ${endpoint} ---`);
    try {
      const result = await testDioneAPI();
      console.log(`✅ ${endpoint} - Status: ${result.status}`);
    } catch (error) {
      console.log(`❌ ${endpoint} - Error: ${error.message}`);
    }
  }
}

// Try to start Dione if not running
async function checkDioneStatus() {
  console.log('Checking if Dione is running...');

  try {
    await testDioneAPI();
    console.log('✅ Dione API is accessible');
    return true;
  } catch (error) {
    console.log('❌ Dione API is not accessible');
    console.log('Starting Dione GUI application...');

    // Try to start Dione
    const { spawn } = require('child_process');

    return new Promise((resolve) => {
      const dione = spawn('/opt/Dione/Dione', {
        stdio: 'pipe',
        detached: true
      });

      console.log('Dione started, waiting for API to be ready...');

      // Wait a bit for Dione to start
      setTimeout(async () => {
        try {
          await testDioneAPI();
          console.log('✅ Dione API is now accessible');
          resolve(true);
        } catch (error) {
          console.log('❌ Dione API still not accessible');
          resolve(false);
        }
      }, 10000); // Wait 10 seconds

      dione.unref();
    });
  }
}

// Main execution
async function main() {
  const isRunning = await checkDioneStatus();

  if (isRunning) {
    console.log('\n--- Testing Dione API endpoints ---');
    await testEndpoints();
  }

  console.log('\nAPI testing complete.');
}

main().catch(console.error);