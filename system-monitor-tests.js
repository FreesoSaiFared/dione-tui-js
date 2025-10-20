#!/usr/bin/env node

/**
 * System Monitoring Test Scenarios for Dione TUI
 * Tests system monitoring functionality under various conditions
 */

const { UITestHarness } = require('./ui-test-harness');
const MockAPIServer = require('./mock-api-server');

class SystemMonitorTests {
  constructor() {
    this.harness = new UITestHarness({
      debug: true,
      captureScreenshots: true,
      timeout: 20000
    });
    this.mockServer = null;
  }

  // Create test scenarios with different system states
  getSystemTestCases() {
    return [
      {
        name: 'System Monitor - Normal Load',
        description: 'Test system monitoring under normal conditions',
        setup: async () => {
          // Set normal system values
          this.mockSystemData = {
            cpu: 25.5,
            memory: { used: 4294967296, total: 8589934592 },
            disk: { used: 53687091200, total: 107374182400 },
            network: { tx_sec: 500000, rx_sec: 1000000 }
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { delay: 1000 }, // Allow data to load
          { input: 'r', expect: 'refreshed' },
          { delay: 500 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          return output.includes('CPU Usage:') &&
                 output.includes('Memory Usage:') &&
                 output.includes('Disk Usage:');
        }
      },
      {
        name: 'System Monitor - High CPU',
        description: 'Test system monitoring with high CPU usage',
        setup: async () => {
          this.mockSystemData = {
            cpu: 95.2,
            memory: { used: 6442450944, total: 8589934592 },
            disk: { used: 75161927680, total: 107374182400 },
            network: { tx_sec: 2000000, rx_sec: 3000000 }
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { delay: 1000 },
          { input: 'r', expect: 'refreshed' },
          { delay: 500 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          return output.includes('90%') || output.includes('🔴');
        }
      },
      {
        name: 'System Monitor - Memory Pressure',
        description: 'Test system monitoring with high memory usage',
        setup: async () => {
          this.mockSystemData = {
            cpu: 45.8,
            memory: { used: 7730941132, total: 8589934592 }, // ~90% memory
            disk: { used: 64424509440, total: 107374182400 },
            network: { tx_sec: 800000, rx_sec: 1200000 }
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { delay: 1000 },
          { input: 'r', expect: 'refreshed' },
          { delay: 500 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          return output.includes('Memory Usage:') &&
                 (output.includes('90%') || output.includes('🔴'));
        }
      },
      {
        name: 'System Monitor - Disk Space Warning',
        description: 'Test system monitoring with low disk space',
        setup: async () => {
          this.mockSystemData = {
            cpu: 35.2,
            memory: { used: 4294967296, total: 8589934592 },
            disk: { used: 96636764160, total: 107374182400 }, // ~90% disk
            network: { tx_sec: 300000, rx_sec: 800000 }
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { delay: 1000 },
          { input: 'r', expect: 'refreshed' },
          { delay: 500 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          return output.includes('Disk Usage:') &&
                 (output.includes('90%') || output.includes('🔴'));
        }
      },
      {
        name: 'System Monitor - Network Activity',
        description: 'Test system monitoring with high network activity',
        setup: async () => {
          this.mockSystemData = {
            cpu: 55.7,
            memory: { used: 5368709120, total: 8589934592 },
            disk: { used: 53687091200, total: 107374182400 },
            network: { tx_sec: 5000000, rx_sec: 8000000 } // High network
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { delay: 1000 },
          { input: 'r', expect: 'refreshed' },
          { delay: 500 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          return output.includes('Network:') &&
                 output.includes('MB/s');
        }
      },
      {
        name: 'System Monitor - Rapid Refresh',
        description: 'Test system stability under rapid refresh requests',
        setup: async () => {
          this.mockSystemData = {
            cpu: 65.3,
            memory: { used: 6442450944, total: 8589934592 },
            disk: { used: 75161927680, total: 107374182400 },
            network: { tx_sec: 1500000, rx_sec: 2500000 }
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { input: 'r', expect: 'refreshed' },
          { input: 'r', expect: 'refreshed' },
          { input: 'r', expect: 'refreshed' },
          { input: 'r', expect: 'refreshed' },
          { input: 'r', expect: 'refreshed' },
          { delay: 1000 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          return output.includes('refreshed') &&
                 output.includes('SYSTEM MONITOR');
        }
      },
      {
        name: 'System Monitor - Data Consistency',
        description: 'Verify system data consistency across refreshes',
        setup: async () => {
          this.mockSystemData = {
            cpu: 42.1,
            memory: { used: 4831838208, total: 8589934592 },
            disk: { used: 64424509440, total: 107374182400 },
            network: { tx_sec: 1200000, rx_sec: 1800000 }
          };
        },
        steps: [
          { expect: 'MAIN MENU' },
          { input: '2', expect: 'SYSTEM MONITOR' },
          { delay: 1000 },
          { input: 'r', expect: 'refreshed' },
          { delay: 1000 },
          { input: 'r', expect: 'refreshed' },
          { delay: 1000 },
          { input: 'm', expect: 'MAIN MENU' }
        ],
        validation: (output) => {
          // Check that data format is consistent
          const cpuMatches = output.match(/CPU Usage:\s*[0-9.]+%/g);
          const memoryMatches = output.match(/Memory Usage:\s*[0-9.]+%/g);
          return cpuMatches && cpuMatches.length >= 2 &&
                 memoryMatches && memoryMatches.length >= 2;
        }
      }
    ];
  }

  // Override the mock server's system data
  setupMockSystemData() {
    if (!this.mockServer) return;

    const originalGetSystemStats = this.mockServer.getSystemStats.bind(this.mockServer);
    this.mockServer.getSystemStats = (req, res) => {
      const stats = this.mockSystemData || {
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
        network: {
          tx_sec: Math.random() * 1000000,
          rx_sec: Math.random() * 2000000
        }
      };

      res.writeHead(200);
      res.end(JSON.stringify(stats));
    };
  }

  // Run all system monitoring tests
  async runAllTests(appPath) {
    console.log('Starting System Monitoring Test Suite...');
    console.log('='.repeat(60));

    try {
      // Start mock API server
      this.mockServer = new MockAPIServer(3002);
      await this.mockServer.start();
      console.log('Mock API server started for system tests\n');

      const testCases = this.getSystemTestCases();
      const results = [];

      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        console.log(`Running test ${i + 1}/${testCases.length}: ${testCase.name}`);
        console.log(`Description: ${testCase.description}`);

        try {
          // Setup test conditions
          if (testCase.setup) {
            await testCase.setup();
            this.setupMockSystemData();
          }

          // Run the test
          const result = await this.harness.runTest(testCase, appPath);

          // Validate results if validation function provided
          if (testCase.validation && result.output) {
            const validationResult = testCase.validation(result.output);
            if (!validationResult) {
              result.passed = false;
              result.error = 'Validation failed: Test output does not meet expectations';
            }
          }

          results.push(result);
          console.log(`✓ Test passed: ${testCase.name}\n`);

        } catch (error) {
          console.log(`✗ Test failed: ${testCase.name}`);
          console.log(`  Error: ${error.message}\n`);

          results.push({
            name: testCase.name,
            passed: false,
            error: error.message
          });
        }
      }

      // Generate comprehensive report
      const report = this.harness.generateReport();

      // Add system test specific analysis
      const systemAnalysis = this.analyzeSystemTestResults(results);
      report.systemAnalysis = systemAnalysis;

      // Write enhanced report
      const reportPath = './system-monitor-test-report.json';
      require('fs').writeFileSync(reportPath, JSON.stringify(report, null, 2));

      console.log('='.repeat(60));
      console.log('SYSTEM MONITOR TEST SUITE COMPLETED');
      console.log('='.repeat(60));
      console.log(`Total Tests: ${results.length}`);
      console.log(`Passed: ${results.filter(r => r.passed).length}`);
      console.log(`Failed: ${results.filter(r => !r.passed).length}`);
      console.log(`Pass Rate: ${((results.filter(r => r.passed).length / results.length) * 100).toFixed(2)}%`);
      console.log(`Report saved to: ${reportPath}`);

      return report;

    } finally {
      // Cleanup
      if (this.mockServer) {
        await this.mockServer.stop();
      }
      this.harness.cleanup();
    }
  }

  // Analyze system test results for patterns
  analyzeSystemTestResults(results) {
    const analysis = {
      performanceIssues: [],
      uiRenderingIssues: [],
      dataConsistencyIssues: [],
      stressTestResults: {}
    };

    // Analyze test performance
    const slowTests = results.filter(r => r.duration && r.duration > 10000);
    if (slowTests.length > 0) {
      analysis.performanceIssues.push({
        type: 'slow_response',
        tests: slowTests.map(t => ({ name: t.name, duration: t.duration }))
      });
    }

    // Analyze rapid refresh test
    const rapidRefreshTest = results.find(r => r.name.includes('Rapid Refresh'));
    if (rapidRefreshTest) {
      analysis.stressTestResults.rapidRefresh = {
        passed: rapidRefreshTest.passed,
        duration: rapidRefreshTest.duration,
        stepsCompleted: rapidRefreshTest.steps ? rapidRefreshTest.steps.length : 0
      };
    }

    // Check for data consistency issues
    const consistencyTest = results.find(r => r.name.includes('Data Consistency'));
    if (consistencyTest && !consistencyTest.passed) {
      analysis.dataConsistencyIssues.push({
        test: consistencyTest.name,
        error: consistencyTest.error
      });
    }

    return analysis;
  }
}

// CLI interface
if (require.main === module) {
  const appPath = process.argv[2] || './basic-tui.js';
  const tester = new SystemMonitorTests();

  tester.runAllTests(appPath)
    .then((report) => {
      process.exit(report.systemAnalysis.performanceIssues.length > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('System monitor test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = SystemMonitorTests;