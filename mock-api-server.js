#!/usr/bin/env node

/**
 * Standalone Mock API Server for Dione TUI Testing
 * Simulates the Dione backend API for comprehensive testing
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

class MockAPIServer {
  constructor(port = 3001) {
    this.port = port;
    this.packages = [
      { id: 1, name: 'dione-core', version: '1.0.0', description: 'Core Dione functionality', type: 'core', installed: true, dependencies: [] },
      { id: 2, name: 'dione-ui', version: '2.1.0', description: 'UI components for Dione', type: 'ui', installed: false, dependencies: ['dione-core'] },
      { id: 3, name: 'dione-cli', version: '1.5.0', description: 'Command line interface', type: 'cli', installed: true, dependencies: ['dione-core'] },
      { id: 4, name: 'dione-dev', version: '0.9.0', description: 'Development tools', type: 'dev', installed: false, dependencies: ['dione-cli', 'dione-core'] },
      { id: 5, name: 'dione-database', version: '1.2.3', description: 'Database integration', type: 'database', installed: false, dependencies: ['dione-core'] },
      { id: 6, 'name': 'dione-testing', version: '1.0.5', description: 'Testing framework and utilities', type: 'dev', installed: false, dependencies: ['dione-core'] },
      { id: 7, 'name': 'dione-logging', version: '2.0.1', description: 'Advanced logging system', type: 'core', installed: true, dependencies: ['dione-core'] },
    ];
    this.installQueue = [];
    this.server = null;
  }

  // Initialize the server
  start() {
    this.server = http.createServer((req, res) => {
      this.handleRequest(req, res);
    });

    return new Promise((resolve, reject) => {
      this.server.listen(this.port, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log(`Mock API server running on http://localhost:${this.port}`);
          console.log('Available endpoints:');
          console.log('  GET    /api/packages - List all packages');
          console.log('  GET    /api/packages/search?q=<query> - Search packages');
          console.log('  GET    /api/packages/<name> - Get package details');
          console.log('  POST   /api/packages/<name>/install - Install package');
          console.log('  DELETE /api/packages/<name> - Uninstall package');
          console.log('  PUT    /api/packages/<name>/update - Update package');
          console.log('  GET    /api/system/status - Get system status');
          console.log('  GET    /api/system/stats - Get system statistics');
          console.log('  GET    /api/installations - Get installation queue');
          resolve();
        }
      });
    });
  }

  // Handle incoming requests
  handleRequest(req, res) {
    const url = new URL(req.url, `http://localhost:${this.port}`);
    const method = req.method;
    const pathname = url.pathname;

    // Set CORS headers
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Handle preflight requests
    if (method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    console.log(`${method} ${pathname}`);

    try {
      // Route the request
      if (pathname === '/api/packages' && method === 'GET') {
        this.getPackages(req, res);
      } else if (pathname === '/api/packages/search' && method === 'GET') {
        this.searchPackages(req, res, url);
      } else if (pathname.startsWith('/api/packages/') && method === 'GET') {
        this.getPackage(req, res, pathname);
      } else if (pathname.endsWith('/install') && method === 'POST') {
        this.installPackage(req, res, pathname);
      } else if (pathname.endsWith('/uninstall') && method === 'DELETE') {
        this.uninstallPackage(req, res, pathname);
      } else if (pathname.endsWith('/update') && method === 'PUT') {
        this.updatePackage(req, res, pathname);
      } else if (pathname === '/api/system/status' && method === 'GET') {
        this.getSystemStatus(req, res);
      } else if (pathname === '/api/system/stats' && method === 'GET') {
        this.getSystemStats(req, res);
      } else if (pathname === '/api/installations' && method === 'GET') {
        this.getInstallations(req, res);
      } else {
        this.send404(res, 'Endpoint not found');
      }
    } catch (error) {
      this.send500(res, error.message);
    }
  }

  // Package endpoints
  getPackages(req, res) {
    res.writeHead(200);
    res.end(JSON.stringify(this.packages));
  }

  searchPackages(req, res, url) {
    const query = url.searchParams.get('q') || '';
    const type = url.searchParams.get('type');
    const installed = url.searchParams.get('installed');

    let filtered = this.packages;

    if (query) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase())
      );
    }

    if (type) {
      filtered = filtered.filter(p => p.type === type);
    }

    if (installed !== null) {
      const isInstalled = installed === 'true';
      filtered = filtered.filter(p => p.installed === isInstalled);
    }

    res.writeHead(200);
    res.end(JSON.stringify(filtered));
  }

  getPackage(req, res, pathname) {
    const packageName = pathname.split('/')[3];
    const pkg = this.packages.find(p => p.name === packageName);

    if (pkg) {
      res.writeHead(200);
      res.end(JSON.stringify(pkg));
    } else {
      this.send404(res, 'Package not found');
    }
  }

  installPackage(req, res, pathname) {
    const packageName = pathname.split('/')[3];
    const pkg = this.packages.find(p => p.name === packageName);

    if (!pkg) {
      this.send404(res, 'Package not found');
      return;
    }

    // Add to installation queue
    const installation = {
      id: Date.now(),
      package: pkg,
      status: 'pending',
      startTime: new Date().toISOString(),
      progress: 0
    };

    this.installQueue.push(installation);

    // Simulate installation process
    this.simulateInstallation(installation);

    res.writeHead(200);
    res.end(JSON.stringify({
      message: `Installation started for ${packageName}`,
      installationId: installation.id
    }));
  }

  uninstallPackage(req, res, pathname) {
    const packageName = pathname.split('/')[3];
    const pkg = this.packages.find(p => p.name === packageName);

    if (!pkg) {
      this.send404(res, 'Package not found');
      return;
    }

    if (!pkg.installed) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: 'Package is not installed' }));
      return;
    }

    // Simulate uninstallation
    setTimeout(() => {
      pkg.installed = false;
    }, 500);

    res.writeHead(200);
    res.end(JSON.stringify({ message: `Uninstalling ${packageName}...` }));
  }

  updatePackage(req, res, pathname) {
    const packageName = pathname.split('/')[3];
    const pkg = this.packages.find(p => p.name === packageName);

    if (!pkg) {
      this.send404(res, 'Package not found');
      return;
    }

    if (!pkg.installed) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: 'Package is not installed' }));
      return;
    }

    // Simulate update (increment version)
    const versionParts = pkg.version.split('.');
    versionParts[2] = (parseInt(versionParts[2]) + 1).toString();
    pkg.version = versionParts.join('.');

    res.writeHead(200);
    res.end(JSON.stringify({
      message: `Updating ${packageName}...`,
      newVersion: pkg.version
    }));
  }

  // System endpoints
  getSystemStatus(req, res) {
    const status = {
      status: 'healthy',
      version: '1.0.0',
      uptime: Math.floor(Date.now() / 1000) - 86400,
      packages: {
        total: this.packages.length,
        installed: this.packages.filter(p => p.installed).length
      }
    };

    res.writeHead(200);
    res.end(JSON.stringify(status));
  }

  getSystemStats(req, res) {
    const stats = {
      cpu: {
        usage: Math.random() * 100,
        cores: 4,
        model: 'Intel Core i7-9700K'
      },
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
  }

  getInstallations(req, res) {
    res.writeHead(200);
    res.end(JSON.stringify(this.installQueue));
  }

  // Simulation helpers
  simulateInstallation(installation) {
    const duration = 2000 + Math.random() * 3000; // 2-5 seconds
    const steps = 10;
    const stepDuration = duration / steps;

    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      installation.progress = (currentStep / steps) * 100;

      if (currentStep >= steps) {
        clearInterval(interval);
        installation.status = 'completed';
        installation.endTime = new Date().toISOString();
        installation.package.installed = true;

        // Remove from queue after completion
        setTimeout(() => {
          const index = this.installQueue.indexOf(installation);
          if (index > -1) {
            this.installQueue.splice(index, 1);
          }
        }, 1000);
      }
    }, stepDuration);
  }

  // Response helpers
  send404(res, message) {
    res.writeHead(404);
    res.end(JSON.stringify({ error: message }));
  }

  send500(res, message) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Internal server error', details: message }));
  }

  // Stop the server
  stop() {
    if (this.server) {
      return new Promise((resolve) => {
        this.server.close(() => {
          console.log('Mock API server stopped');
          resolve();
        });
      });
    }
  }
}

// CLI interface
if (require.main === module) {
  const port = process.argv[2] ? parseInt(process.argv[2]) : 3001;
  const server = new MockAPIServer(port);

  server.start()
    .then(() => {
      console.log('Press Ctrl+C to stop the server');

      process.on('SIGINT', async () => {
        console.log('\nShutting down server...');
        await server.stop();
        process.exit(0);
      });

      process.on('SIGTERM', async () => {
        console.log('\nShutting down server...');
        await server.stop();
        process.exit(0);
      });
    })
    .catch((error) => {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    });
}

module.exports = MockAPIServer;