#!/usr/bin/env node

/**
 * UI Test Harness for Dione TUI Applications
 * Provides advanced testing capabilities for terminal user interfaces
 */

const { spawn } = require('child_process');
const EventEmitter = require('events');
const fs = require('fs');
const path = require('path');

class UITestHarness extends EventEmitter {
  constructor(options = {}) {
    super();
    this.options = {
      timeout: options.timeout || 10000,
      debug: options.debug || false,
      captureScreenshots: options.captureScreenshots || false,
      ...options
    };
    this.testHistory = [];
    this.currentProcess = null;
    this.screenshots = [];
  }

  // Log debug information
  debug(message, data = {}) {
    if (this.options.debug) {
      console.log(`[DEBUG] ${message}`, data);
    }
    this.emit('debug', { message, data });
  }

  // Capture terminal screenshot
  captureScreenshot(output, testName) {
    if (!this.options.captureScreenshots) return;

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshot-${testName}-${timestamp}.txt`;
    const filepath = path.join(__dirname, 'screenshots', filename);

    // Ensure screenshots directory exists
    const screenshotDir = path.dirname(filepath);
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    fs.writeFileSync(filepath, output);
    this.screenshots.push({ filename, testName, timestamp, filepath });
    this.debug(`Screenshot captured: ${filename}`);
  }

  // Send keyboard input to TUI
  async sendInput(process, input) {
    return new Promise((resolve) => {
      this.debug(`Sending input: ${input}`);

      if (typeof input === 'string') {
        process.stdin.write(input + '\n');
      } else if (typeof input === 'object') {
        // Handle special key combinations
        if (input.key === 'ctrl+c') {
          process.kill('SIGINT');
        } else if (input.key === 'enter') {
          process.stdin.write('\n');
        } else if (input.key === 'tab') {
          process.stdin.write('\t');
        } else if (input.sequence) {
          process.stdin.write(input.sequence);
        }
      }

      // Small delay to allow TUI to process input
      setTimeout(resolve, 100);
    });
  }

  // Wait for specific output pattern
  waitForOutput(process, pattern, timeout = 5000) {
    return new Promise((resolve, reject) => {
      let output = '';
      let found = false;

      const timeoutId = setTimeout(() => {
        if (!found) {
          cleanup();
          reject(new Error(`Timeout waiting for pattern: ${pattern}`));
        }
      }, timeout);

      const dataHandler = (data) => {
        output += data.toString();
        this.debug(`Received output:`, { snippet: data.toString().trim().substring(0, 100) });

        if (output.includes(pattern)) {
          found = true;
          cleanup();
          resolve(output);
        }
      };

      const cleanup = () => {
        clearTimeout(timeoutId);
        process.stdout.removeListener('data', dataHandler);
      };

      process.stdout.on('data', dataHandler);
    });
  }

  // Run a single test case
  async runTest(testCase, appPath) {
    this.debug(`Starting test: ${testCase.name}`);
    const startTime = Date.now();

    return new Promise(async (resolve, reject) => {
      const testResult = {
        name: testCase.name,
        startTime,
        steps: [],
        passed: false,
        error: null,
        screenshots: []
      };

      try {
        // Start the TUI application
        const child = spawn('node', [appPath], {
          stdio: ['pipe', 'pipe', 'pipe'],
          env: { ...process.env, FORCE_COLOR: '0', TERM: 'xterm-256color' }
        });

        this.currentProcess = child;
        let output = '';

        // Collect output
        child.stdout.on('data', (data) => {
          output += data.toString();

          // Capture screenshot at each output
          this.captureScreenshot(output, testCase.name);
        });

        child.stderr.on('data', (data) => {
          const error = data.toString();
          this.debug(`STDERR: ${error}`);
          testResult.steps.push({
            action: 'error',
            output: error,
            timestamp: Date.now()
          });
        });

        // Handle process exit
        child.on('close', (code) => {
          const endTime = Date.now();
          testResult.endTime = endTime;
          testResult.duration = endTime - startTime;
          testResult.exitCode = code;

          if (code === 0 && testResult.error === null) {
            testResult.passed = true;
          }

          this.testHistory.push(testResult);
          this.debug(`Test completed: ${testCase.name}`, { passed: testResult.passed, duration: testResult.duration });
          resolve(testResult);
        });

        child.on('error', (error) => {
          testResult.error = error.message;
          this.testHistory.push(testResult);
          reject(error);
        });

        // Set timeout
        const timeout = setTimeout(() => {
          child.kill('SIGTERM');
          testResult.error = `Test timeout after ${this.options.timeout}ms`;
          this.testHistory.push(testResult);
          reject(new Error(testResult.error));
        }, this.options.timeout);

        // Execute test steps
        try {
          for (let i = 0; i < testCase.steps.length; i++) {
            const step = testCase.steps[i];
            this.debug(`Executing step ${i + 1}: ${step.action || step.expect}`);

            const stepResult = {
              action: step.action || step.expect,
              timestamp: Date.now()
            };

            // Wait for expected output if specified
            if (step.expect) {
              try {
                await this.waitForOutput(child, step.expect, step.timeout || 3000);
                stepResult.success = true;
              } catch (error) {
                stepResult.success = false;
                stepResult.error = error.message;
                throw error;
              }
            }

            // Send input if specified
            if (step.input) {
              await this.sendInput(child, step.input);
              stepResult.input = step.input;
            }

            // Add delay if specified
            if (step.delay) {
              await new Promise(resolve => setTimeout(resolve, step.delay));
            }

            testResult.steps.push(stepResult);
          }

          // If all steps completed successfully, send quit command
          if (testCase.quitOnComplete !== false) {
            await this.sendInput(child, testCase.quitCommand || 'q');
          }

        } catch (error) {
          clearTimeout(timeout);
          testResult.error = error.message;
          child.kill('SIGTERM');
          this.testHistory.push(testResult);
          reject(error);
        }

        clearTimeout(timeout);

      } catch (error) {
        testResult.error = error.message;
        this.testHistory.push(testResult);
        reject(error);
      }
    });
  }

  // Run multiple test cases
  async runTests(testCases, appPath) {
    const results = [];

    for (const testCase of testCases) {
      try {
        const result = await this.runTest(testCase, appPath);
        results.push(result);
      } catch (error) {
        results.push({
          name: testCase.name,
          passed: false,
          error: error.message
        });
      }
    }

    return results;
  }

  // Generate comprehensive test report
  generateReport() {
    const totalTests = this.testHistory.length;
    const passedTests = this.testHistory.filter(t => t.passed).length;
    const failedTests = totalTests - passedTests;

    const report = {
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        passRate: totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(2) + '%' : '0%'
      },
      tests: this.testHistory,
      screenshots: this.screenshots,
      timestamp: new Date().toISOString()
    };

    // Write detailed report
    const reportPath = path.join(__dirname, 'ui-test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Write summary report
    const summaryPath = path.join(__dirname, 'ui-test-summary.txt');
    const summary = this.generateSummaryText(report);
    fs.writeFileSync(summaryPath, summary);

    this.debug(`Test reports generated: ${reportPath}, ${summaryPath}`);
    return report;
  }

  // Generate human-readable summary
  generateSummaryText(report) {
    let summary = '';
    summary += '='.repeat(80) + '\n';
    summary += 'DIONE TUI UI TEST REPORT\n';
    summary += '='.repeat(80) + '\n';
    summary += `Generated: ${report.timestamp}\n`;
    summary += `Total Tests: ${report.summary.total}\n`;
    summary += `Passed: ${report.summary.passed}\n`;
    summary += `Failed: ${report.summary.failed}\n`;
    summary += `Pass Rate: ${report.summary.passRate}\n\n`;

    summary += 'TEST DETAILS:\n';
    summary += '-'.repeat(80) + '\n';

    for (const test of report.tests) {
      summary += `Test: ${test.name}\n`;
      summary += `Status: ${test.passed ? 'PASSED' : 'FAILED'}\n`;
      summary += `Duration: ${test.duration}ms\n`;

      if (test.error) {
        summary += `Error: ${test.error}\n`;
      }

      if (test.steps && test.steps.length > 0) {
        summary += `Steps: ${test.steps.length}\n`;
        const failedSteps = test.steps.filter(s => s.success === false);
        if (failedSteps.length > 0) {
          summary += `Failed Steps: ${failedSteps.length}\n`;
        }
      }

      summary += '\n';
    }

    if (report.screenshots.length > 0) {
      summary += 'SCREENSHOTS:\n';
      summary += '-'.repeat(80) + '\n';
      for (const screenshot of report.screenshots) {
        summary += `${screenshot.filename} - ${screenshot.testName}\n`;
      }
    }

    summary += '='.repeat(80) + '\n';

    return summary;
  }

  // Cleanup test artifacts
  cleanup() {
    this.debug('Cleaning up test harness');

    if (this.currentProcess) {
      this.currentProcess.kill('SIGTERM');
      this.currentProcess = null;
    }

    this.testHistory = [];
    this.screenshots = [];
  }
}

// Predefined test cases for Dione TUI applications
const DIONE_TEST_CASES = [
  {
    name: 'Menu Navigation Basic',
    steps: [
      { expect: 'MAIN MENU' },
      { input: '2', expect: 'SYSTEM MONITOR' },
      { input: 'm', expect: 'MAIN MENU' },
      { input: '1', expect: 'PACKAGE MANAGER' },
      { input: 'm', expect: 'MAIN MENU' }
    ],
    quitCommand: 'q'
  },
  {
    name: 'Package Selection and Details',
    steps: [
      { expect: 'MAIN MENU' },
      { input: '1', expect: 'PACKAGE MANAGER' },
      { input: '3', expect: 'Package Details' },
      { input: '', expect: 'Press Enter' }, // Continue from details
      { input: 'm', expect: 'MAIN MENU' }
    ],
    quitCommand: 'q'
  },
  {
    name: 'Package Installation Flow',
    steps: [
      { expect: 'MAIN MENU' },
      { input: '1', expect: 'PACKAGE MANAGER' },
      { input: '2', expect: 'Package Details' }, // Select uninstalled package
      { input: 'i', expect: 'Installing' },
      { delay: 1500 }, // Wait for installation
      { input: 'm', expect: 'MAIN MENU' }
    ],
    quitCommand: 'q'
  },
  {
    name: 'System Monitor Refresh',
    steps: [
      { expect: 'MAIN MENU' },
      { input: '2', expect: 'SYSTEM MONITOR' },
      { input: 'r', expect: 'refreshed' },
      { input: 'r', expect: 'refreshed' }, // Multiple refreshes
      { input: 'm', expect: 'MAIN MENU' }
    ],
    quitCommand: 'q'
  },
  {
    name: 'Keyboard Navigation',
    steps: [
      { expect: 'MAIN MENU' },
      { input: '1', expect: 'PACKAGE MANAGER' },
      { input: 'n', expect: 'dione-cli' }, // Next package
      { input: 'p', expect: 'dione-ui' }, // Previous package
      { input: 'n', expect: 'dione-cli' }, // Next again
      { input: 'm', expect: 'MAIN MENU' }
    ],
    quitCommand: 'q'
  },
  {
    name: 'Error Handling - Invalid Input',
    steps: [
      { expect: 'MAIN MENU' },
      { input: '99', expect: 'MAIN MENU' }, // Invalid menu option
      { input: 'abc', expect: 'MAIN MENU' }, // Invalid input
      { input: '1', expect: 'PACKAGE MANAGER' },
      { input: '99', expect: 'PACKAGE MANAGER' }, // Invalid package number
      { input: 'm', expect: 'MAIN MENU' }
    ],
    quitCommand: 'q'
  }
];

// CLI interface
if (require.main === module) {
  const appPath = process.argv[2] || path.join(__dirname, 'basic-tui.js');
  const debug = process.argv.includes('--debug');
  const captureScreenshots = process.argv.includes('--screenshots');

  const harness = new UITestHarness({
    debug,
    captureScreenshots,
    timeout: 15000
  });

  console.log('Starting Dione TUI UI Test Harness...');
  console.log(`Application: ${appPath}`);
  console.log(`Debug mode: ${debug ? 'ON' : 'OFF'}`);
  console.log(`Screenshots: ${captureScreenshots ? 'ON' : 'OFF'}`);
  console.log('='.repeat(50));

  harness.runTests(DIONE_TEST_CASES, appPath)
    .then((results) => {
      const report = harness.generateReport();

      console.log('\n' + '='.repeat(50));
      console.log('TEST SUITE COMPLETED');
      console.log('='.repeat(50));
      console.log(`Total Tests: ${report.summary.total}`);
      console.log(`Passed: ${report.summary.passed}`);
      console.log(`Failed: ${report.summary.failed}`);
      console.log(`Pass Rate: ${report.summary.passRate}`);
      console.log('='.repeat(50));

      process.exit(report.summary.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Test suite failed:', error.message);
      harness.cleanup();
      process.exit(1);
    });
}

module.exports = { UITestHarness, DIONE_TEST_CASES };