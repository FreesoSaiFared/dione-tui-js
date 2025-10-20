#!/usr/bin/env node

/**
 * Dione TUI Testing Framework
 * Comprehensive automated testing for both dione-tui-js and dione-tui applications
 */

const { spawn, exec } = require('child_process');
const net = require('net');
const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');

class DioneTUITester extends EventEmitter {
  constructor() {
    super();
    this.testResults = [];
    this.currentTest = null;
    this.servers = [];
    this.timeouts = [];
  }

  // Logger for test results
  log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = { timestamp, level, message, data };
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`);
    if (Object.keys(data).length > 0) {
      console.log('  Data:', JSON.stringify(data, null, 2));
    }
    this.emit('log', logEntry);
  }

  // Execute a command with promise wrapper
  async executeCommand(command, args = [], options = {}) {
    return new Promise((resolve, reject) => {
      this.log('info', `Executing command: ${command} ${args.join(' ')}`);

      const child = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        ...options
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
        this.log('debug', `Command stdout:`, { output: data.toString().trim() });
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
        this.log('debug', `Command stderr:`, { output: data.toString().trim() });
      });

      child.on('close', (code) => {
        this.log('info', `Command completed with exit code: ${code}`);
        resolve({ code, stdout, stderr });
      });

      child.on('error', (error) => {
        this.log('error', `Command failed:`, { error: error.message });
        reject(error);
      });

      // Set timeout
      const timeout = setTimeout(() => {
        child.kill('SIGTERM');
        reject(new Error(`Command timeout after ${options.timeout || 30000}ms`));
      }, options.timeout || 30000);

      child.on('close', () => clearTimeout(timeout));
    });
  }

  // Check if port is available
  async isPortAvailable(port) {
    return new Promise((resolve) => {
      const server = net.createServer();

      server.listen(port, () => {
        server.close(() => resolve(true));
      });

      server.on('error', () => resolve(false));
    });
  }

  // Find available port
  async findAvailablePort(startPort = 3000) {
    let port = startPort;
    while (!(await this.isPortAvailable(port))) {
      port++;
    }
    return port;
  }

  // Mock API Server for testing
  createMockAPIServer(port = 3001) {
    const http = require('http');

    const mockPackages = [
      { id: 1, name: 'dione-core', version: '1.0.0', description: 'Core Dione functionality', type: 'core', installed: true },
      { id: 2, name: 'dione-ui', version: '2.1.0', description: 'UI components for Dione', type: 'ui', installed: false },
      { id: 3, name: 'dione-cli', version: '1.5.0', description: 'Command line interface', type: 'cli', installed: true },
      { id: 4, name: 'dione-dev', version: '0.9.0', description: 'Development tools', type: 'dev', installed: false },
      { id: 5, name: 'dione-database', version: '1.2.3', description: 'Database integration', type: 'database', installed: false },
    ];

    const server = http.createServer((req, res) => {
      const url = new URL(req.url, `http://localhost:${port}`);

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

      if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
      }

      try {
        if (url.pathname === '/api/packages' && req.method === 'GET') {
          res.writeHead(200);
          res.end(JSON.stringify(mockPackages));
        } else if (url.pathname.startsWith('/api/packages/search') && req.method === 'GET') {
          const query = url.searchParams.get('q') || '';
          const filtered = mockPackages.filter(p =>
            p.name.includes(query) || p.description.includes(query)
          );
          res.writeHead(200);
          res.end(JSON.stringify(filtered));
        } else if (url.pathname.match(/\/api\/packages\/\w+/) && req.method === 'GET') {
          const packageName = url.pathname.split('/').pop();
          const pkg = mockPackages.find(p => p.name === packageName);
          if (pkg) {
            res.writeHead(200);
            res.end(JSON.stringify(pkg));
          } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Package not found' }));
          }
        } else if (url.pathname.match(/\/api\/packages\/\w+\/install/) && req.method === 'POST') {
          const packageName = url.pathname.split('/')[3];
          const pkg = mockPackages.find(p => p.name === packageName);
          if (pkg) {
            setTimeout(() => {
              pkg.installed = true;
            }, 100);
            res.writeHead(200);
            res.end(JSON.stringify({ message: `Installing ${packageName}...` }));
          } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Package not found' }));
          }
        } else if (url.pathname === '/api/system/status' && req.method === 'GET') {
          res.writeHead(200);
          res.end(JSON.stringify({
            cpu: Math.random() * 100,
            memory: {
              total: 8589934592,
              used: 4294967296 + Math.random() * 1000000000,
              free: 4294967296 - Math.random() * 1000000000
            },
            disk: {
              size: 107374182400,
              used: 53687091200 + Math.random() * 10000000000,
              available: 53687091200 - Math.random() * 10000000000
            },
            uptime: Math.floor(Date.now() / 1000) - 86400
          }));
        } else {
          res.writeHead(404);
          res.end(JSON.stringify({ error: 'Endpoint not found' }));
        }
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Internal server error' }));
      }
    });

    return new Promise((resolve, reject) => {
      server.listen(port, (err) => {
        if (err) reject(err);
        else {
          this.log('info', `Mock API server started on port ${port}`);
          this.servers.push(server);
          resolve(server);
        }
      });
    });
  }

  // Interactive TUI testing
  async testTUIInteraction(appPath, testName, inputs = [], timeoutMs = 10000) {
    this.log('info', `Starting TUI test: ${testName}`);

    return new Promise((resolve, reject) => {
      const child = spawn('node', [appPath], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, FORCE_COLOR: '0' } // Disable colors for consistent output
      });

      let output = '';
      let currentInput = 0;
      let testPassed = false;
      let completed = false;

      const timeout = setTimeout(() => {
        if (!completed) {
          child.kill('SIGTERM');
          reject(new Error(`Test timeout after ${timeoutMs}ms`));
        }
      }, timeoutMs);

      // Collect output
      child.stdout.on('data', (data) => {
        output += data.toString();
        this.log('debug', `TUI output:`, { snippet: data.toString().trim().substring(0, 100) });

        // Send next input if available
        if (currentInput < inputs.length && output.includes(inputs[currentInput].expect)) {
          const input = inputs[currentInput];
          this.log('info', `Sending input: ${input.action}`);

          child.stdin.write(input.action + '\n');
          currentInput++;

          if (currentInput >= inputs.length) {
            testPassed = true;
          }
        }
      });

      child.stderr.on('data', (data) => {
        this.log('error', `TUI error:`, { error: data.toString().trim() });
      });

      child.on('close', (code) => {
        completed = true;
        clearTimeout(timeout);

        const result = {
          testName,
          passed: testPassed && code === 0,
          exitCode: code,
          output,
          inputsSent: inputs.length,
          actualInputs: currentInput
        };

        this.testResults.push(result);
        this.log('info', `Test ${testName} completed:`, result);
        resolve(result);
      });

      child.on('error', (error) => {
        completed = true;
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  // Test dione-tui-js basic functionality
  async testDioneTUIJS() {
    this.log('info', 'Testing dione-tui-js application');

    const appPath = path.join(__dirname, 'basic-tui.js');

    if (!fs.existsSync(appPath)) {
      throw new Error(`Application not found: ${appPath}`);
    }

    const tests = [
      {
        name: 'Menu Navigation',
        inputs: [
          { expect: 'MAIN MENU', action: '2' }, // Go to system monitor
          { expect: 'SYSTEM MONITOR', action: 'm' }, // Back to menu
          { expect: 'MAIN MENU', action: 'q' } // Quit
        ]
      },
      {
        name: 'Package Management',
        inputs: [
          { expect: 'MAIN MENU', action: '1' }, // Go to packages
          { expect: 'PACKAGE MANAGER', action: '2' }, // Select package 2
          { expect: 'Package Details', action: 'i' }, // Install
          { expect: 'Installing', action: 'm' }, // Back to menu
          { expect: 'MAIN MENU', action: 'q' } // Quit
        ]
      },
      {
        name: 'System Monitor',
        inputs: [
          { expect: 'MAIN MENU', action: '2' }, // Go to system monitor
          { expect: 'SYSTEM MONITOR', action: 'r' }, // Refresh
          { expect: 'refreshed', action: 'm' }, // Back to menu
          { expect: 'MAIN MENU', action: 'q' } // Quit
        ]
      }
    ];

    const results = [];
    for (const test of tests) {
      try {
        const result = await this.testTUIInteraction(appPath, test.name, test.inputs);
        results.push(result);
      } catch (error) {
        this.log('error', `Test failed: ${test.name}`, { error: error.message });
        results.push({
          testName: test.name,
          passed: false,
          error: error.message
        });
      }
    }

    return results;
  }

  // Test dione-tui (TypeScript version)
  async testDioneTUI() {
    this.log('info', 'Testing dione-tui application');

    const appPath = path.join(__dirname, '..', 'dione-tui', 'dist', 'cli.js');

    // Build if not exists
    if (!fs.existsSync(appPath)) {
      this.log('info', 'Building dione-tui application');
      await this.executeCommand('npm', ['run', 'build'], {
        cwd: path.join(__dirname, '..', 'dione-tui')
      });
    }

    if (!fs.existsSync(appPath)) {
      this.log('warn', 'dione-tui cli.js not found, skipping tests');
      return [];
    }

    const tests = [
      {
        name: 'Basic Start',
        inputs: [
          { expect: 'DIONE', action: 'q' } // Just start and quit
        ]
      }
    ];

    const results = [];
    for (const test of tests) {
      try {
        const result = await this.testTUIInteraction(appPath, test.name, test.inputs, 15000);
        results.push(result);
      } catch (error) {
        this.log('error', `Test failed: ${test.name}`, { error: error.message });
        results.push({
          testName: test.name,
          passed: false,
          error: error.message
        });
      }
    }

    return results;
  }

  // Performance testing
  async testPerformance(appPath, testName = 'Performance') {
    this.log('info', `Running performance test: ${testName}`);

    const startTime = Date.now();

    try {
      await this.executeCommand('node', [appPath], {
        timeout: 5000
      });

      const endTime = Date.now();
      const duration = endTime - startTime;

      const result = {
        testName,
        performance: {
          startupTime: duration,
          withinThreshold: duration < 3000 // Should start within 3 seconds
        }
      };

      this.testResults.push(result);
      return result;
    } catch (error) {
      const result = {
        testName,
        performance: {
          startupTime: -1,
          error: error.message
        }
      };

      this.testResults.push(result);
      return result;
    }
  }

  // Generate test report
  generateReport() {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;

    const report = {
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        passRate: totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(2) + '%' : '0%'
      },
      results: this.testResults,
      timestamp: new Date().toISOString()
    };

    // Write report to file
    const reportPath = path.join(__dirname, 'test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    this.log('info', `Test report generated: ${reportPath}`);
    this.log('info', `Summary: ${passedTests}/${totalTests} tests passed (${report.summary.passRate})`);

    return report;
  }

  // Cleanup resources
  async cleanup() {
    this.log('info', 'Cleaning up test resources');

    // Close all servers
    for (const server of this.servers) {
      server.close();
    }

    // Clear all timeouts
    for (const timeout of this.timeouts) {
      clearTimeout(timeout);
    }

    this.servers = [];
    this.timeouts = [];
  }

  // Run all tests
  async runAllTests() {
    try {
      this.log('info', 'Starting Dione TUI Test Suite');

      // Find available port and start mock API server
      const port = await this.findAvailablePort(3001);
      const mockServer = await this.createMockAPIServer(port);

      // Test both applications
      const results1 = await this.testDioneTUIJS();
      const results2 = await this.testDioneTUI();

      // Performance tests
      const perfResult1 = await this.testPerformance(
        path.join(__dirname, 'basic-tui.js'),
        'dione-tui-js-startup'
      );

      const distPath = path.join(__dirname, '..', 'dione-tui', 'dist', 'cli.js');
      if (fs.existsSync(distPath)) {
        const perfResult2 = await this.testPerformance(
          distPath,
          'dione-tui-startup'
        );
      }

      // Generate and return report
      const report = this.generateReport();
      return report;

    } catch (error) {
      this.log('error', 'Test suite failed:', { error: error.message });
      throw error;
    } finally {
      await this.cleanup();
    }
  }
}

// CLI interface
if (require.main === module) {
  const tester = new DioneTUITester();

  tester.runAllTests()
    .then((report) => {
      console.log('\n' + '='.repeat(80));
      console.log('TEST SUITE COMPLETED');
      console.log('='.repeat(80));
      console.log(`Total Tests: ${report.summary.total}`);
      console.log(`Passed: ${report.summary.passed}`);
      console.log(`Failed: ${report.summary.failed}`);
      console.log(`Pass Rate: ${report.summary.passRate}`);
      console.log('='.repeat(80));

      process.exit(report.summary.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = DioneTUITester;