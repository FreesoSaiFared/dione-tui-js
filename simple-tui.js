#!/usr/bin/env node

const readline = require('readline');
const { si } = require('systeminformation');

// Simple TUI implementation without JSX
class SimpleTUI {
  constructor() {
    this.currentView = 'menu';
    this.selectedPackage = 0;
    this.packages = [
      { name: 'dione-core', version: '1.0.0', description: 'Core Dione functionality', installed: true },
      { name: 'dione-ui', version: '2.1.0', description: 'UI components for Dione', installed: false },
      { name: 'dione-cli', version: '1.5.0', description: 'Command line interface', installed: true },
      { name: 'dione-dev', version: '0.9.0', description: 'Development tools', installed: false },
    ];
    this.systemInfo = {};
    this.running = true;
  }

  async init() {
    // Setup readline interface
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });

    // Set raw mode for immediate key detection
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    // Load initial system info
    await this.loadSystemInfo();

    // Setup key listeners
    process.stdin.on('data', (key) => this.handleKey(key));

    // Start the display
    this.render();

    // Setup auto-refresh for system info
    this.systemInterval = setInterval(() => this.loadSystemInfo(), 2000);
  }

  async loadSystemInfo() {
    try {
      const cpu = await si.currentLoad();
      const mem = await si.mem();
      const disk = await si.fsSize();
      const network = await si.networkStats();
      const time = await si.time();

      this.systemInfo = {
        cpu: cpu.currentLoad || 0,
        cpuCores: cpu.cores || 1,
        memory: {
          total: mem.total,
          used: mem.used,
          free: mem.free
        },
        disk: disk[0] || { size: 0, used: 0, available: 0 },
        network: network[0] || { tx_sec: 0, rx_sec: 0 },
        uptime: time.uptime || 0
      };
    } catch (error) {
      // Use mock data if systeminformation fails
      this.systemInfo = {
        cpu: Math.random() * 100,
        cpuCores: 4,
        memory: {
          total: 8589934592,
          used: 4294967296,
          free: 4294967296
        },
        disk: { size: 107374182400, used: 53687091200, available: 53687091200 },
        network: { tx_sec: Math.random() * 1000000, rx_sec: Math.random() * 2000000 },
        uptime: Math.floor(Date.now() / 1000) - 86400
      };
    }
  }

  handleKey(key) {
    if (key === '\u0003' || key === 'q') { // Ctrl+C or q
      this.quit();
      return;
    }

    if (key === '\t') { // Tab
      this.currentView = this.currentView === 'menu' ? 'packages' :
                        this.currentView === 'packages' ? 'system' : 'menu';
      this.render();
      return;
    }

    if (this.currentView === 'packages') {
      if (key === '\u001b[A') { // Up arrow
        this.selectedPackage = Math.max(0, this.selectedPackage - 1);
        this.render();
      } else if (key === '\u001b[B') { // Down arrow
        this.selectedPackage = Math.min(this.packages.length - 1, this.selectedPackage + 1);
        this.render();
      } else if (key === 'i') {
        this.installPackage(this.packages[this.selectedPackage]);
      } else if (key === '1') {
        this.currentView = 'menu';
        this.render();
      }
    }

    if (this.currentView === 'system') {
      if (key === '2') {
        this.currentView = 'menu';
        this.render();
      }
    }

    if (this.currentView === 'menu') {
      if (key === '1') {
        this.currentView = 'packages';
        this.render();
      } else if (key === '2') {
        this.currentView = 'system';
        this.render();
      }
    }
  }

  installPackage(pkg) {
    console.clear();
    console.log(`Installing ${pkg.name}...`);

    // Simulate installation
    setTimeout(() => {
      pkg.installed = true;
      console.log(`✓ ${pkg.name} installed successfully!`);
      setTimeout(() => this.render(), 1500);
    }, 2000);
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  getProgressBar(percentage, width = 20) {
    const filled = Math.round((percentage / 100) * width);
    const empty = width - filled;
    const bar = '█'.repeat(filled) + '░'.repeat(empty);

    let color = '\x1b[37m'; // white
    if (percentage >= 90) color = '\x1b[31m'; // red
    else if (percentage >= 70) color = '\x1b[33m'; // yellow
    else if (percentage >= 50) color = '\x1b[32m'; // green

    return `${color}[${bar}]\x1b[0m ${percentage.toFixed(1)}%`;
  }

  render() {
    console.clear();

    // Header
    console.log('\x1b[1m\x1b[34m' + '='.repeat(80));
    console.log('           DIONE PACKAGE MANAGER - TUI');
    console.log('='.repeat(80) + '\x1b[0m\n');

    if (this.currentView === 'menu') {
      this.renderMenu();
    } else if (this.currentView === 'packages') {
      this.renderPackages();
    } else if (this.currentView === 'system') {
      this.renderSystem();
    }

    // Footer
    console.log('\n' + '-'.repeat(80));
    console.log('Controls: 1=Menu | 2=Packages | 3=System | Tab=Switch View | ↑↓=Navigate | i=Install | q=Quit');
    console.log('='.repeat(80));
  }

  renderMenu() {
    console.log('\x1b[1mMAIN MENU\x1b[0m\n');
    console.log('  \x1b[32m1.\x1b[0m Package Manager');
    console.log('  \x1b[32m2.\x1b[0m System Monitor');
    console.log('\nPress 1 or 2 to select an option, or Tab to cycle through views.');
  }

  renderPackages() {
    console.log('\x1b[1mPACKAGE MANAGER\x1b[0m\n');
    console.log('Package Name           Version   Description                        Status');
    console.log('-'.repeat(80));

    this.packages.forEach((pkg, index) => {
      const arrow = index === this.selectedPackage ? '\x1b[32m►\x1b[0m' : ' ';
      const name = (pkg.installed ? '\x1b[32m' : '\x1b[37m') + pkg.name.padEnd(22) + '\x1b[0m';
      const version = pkg.version.padEnd(9);
      const description = pkg.description.padEnd(35);
      const status = pkg.installed ?
        '\x1b[32mINSTALLED\x1b[0m' :
        '\x1b[33mAVAILABLE\x1b[0m';

      console.log(`${arrow} ${name} ${version} ${description} ${status}`);
    });

    console.log('\n\x1b[2mControls: ↑↓ Navigate | i Install Selected | 1 Menu | q Quit\x1b[0m');
  }

  renderSystem() {
    const info = this.systemInfo;
    const memUsage = info.memory ? (info.memory.used / info.memory.total) * 100 : 0;
    const diskUsage = info.disk ? (info.disk.used / info.disk.size) * 100 : 0;

    console.log('\x1b[1mSYSTEM MONITOR\x1b[0m\n');

    console.log('CPU Usage:      ' + this.getProgressBar(info.cpu));
    console.log('Cores:          ' + info.cpuCores + '\n');

    console.log('Memory Usage:   ' + this.getProgressBar(memUsage));
    if (info.memory) {
      console.log('                ' + this.formatBytes(info.memory.used) + ' / ' +
                  this.formatBytes(info.memory.total) + '\n');
    }

    console.log('Disk Usage:     ' + this.getProgressBar(diskUsage));
    if (info.disk) {
      console.log('                ' + this.formatBytes(info.disk.used) + ' / ' +
                  this.formatBytes(info.disk.size) + '\n');
    }

    console.log('Network:        ↓ ' + this.formatBytes(info.network?.rx_sec || 0) +
                '/s ↑ ' + this.formatBytes(info.network?.tx_sec || 0) + '/s\n');

    console.log('Uptime:         ' + this.formatUptime(info.uptime) + '\n');

    console.log('\x1b[2mAuto-refreshing every 2 seconds...\x1b[0m');
  }

  quit() {
    this.running = false;
    if (this.systemInterval) {
      clearInterval(this.systemInterval);
    }
    if (this.rl) {
      this.rl.close();
    }
    console.clear();
    console.log('\nGoodbye! 👋');
    process.exit(0);
  }
}

// Main execution
async function main() {
  console.log('Starting Dione TUI...');

  const tui = new SimpleTUI();
  await tui.init();
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nGoodbye! 👋');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nGoodbye! 👋');
  process.exit(0);
});

// Start the application
if (require.main === module) {
  main().catch(console.error);
}

module.exports = SimpleTUI;