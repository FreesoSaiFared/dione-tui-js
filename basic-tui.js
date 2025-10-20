#!/usr/bin/env node

const readline = require('readline');

// Basic TUI implementation using readline - FIXED VERSION
class BasicTUI {
  constructor() {
    this.currentView = 'menu';
    this.selectedPackage = 0;
    this.packages = [
      { name: 'dione-core', version: '1.0.0', description: 'Core Dione functionality', type: 'core', installed: true },
      { name: 'dione-ui', version: '2.1.0', description: 'UI components for Dione', type: 'ui', installed: false },
      { name: 'dione-cli', version: '1.5.0', description: 'Command line interface', type: 'cli', installed: true },
      { name: 'dione-dev', version: '0.9.0', description: 'Development tools', type: 'dev', installed: false },
      { name: 'dione-database', version: '1.2.3', description: 'Database integration', type: 'database', installed: false },
    ];
    this.systemInfo = this.getMockSystemInfo();
    this.running = true;
  }

  async init() {
    // Setup readline interface
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });

    // Start the display loop
    await this.startInteractionLoop();
  }

  getMockSystemInfo() {
    return {
      cpu: Math.random() * 100,
      cpuCores: 4,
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
      },
      uptime: Math.floor(Date.now() / 1000) - 86400
    };
  }

  async askQuestion(question) {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => {
        resolve(answer.trim());
      });
    });
  }

  async startInteractionLoop() {
    while (this.running) {
      this.render();
      const choice = await this.askQuestion('\nEnter your choice: ');
      await this.handleInput(choice.trim());
    }
  }

  async handleInput(choice) {
    if (choice === 'q' || choice === 'quit') {
      this.quit();
      return;
    }

    if (this.currentView === 'menu') {
      if (choice === '1') {
        this.currentView = 'packages';
      } else if (choice === '2') {
        this.currentView = 'system';
        this.systemInfo = this.getMockSystemInfo(); // Refresh system info
      } else if (choice !== '') {
        console.log('Invalid choice! Please select 1 or 2.');
        await this.askQuestion('Press Enter to continue...');
      }
    } else if (this.currentView === 'packages') {
      if (choice === 'm' || choice === 'menu') {
        this.currentView = 'menu';
      } else if (choice === 'i' || choice === 'install') {
        await this.installPackage(this.packages[this.selectedPackage]);
      } else if (choice === 'r' || choice === 'refresh') {
        console.log('Packages refreshed!');
        await this.askQuestion('Press Enter to continue...');
      } else if (!isNaN(choice) && choice !== '') {
        const index = parseInt(choice) - 1;
        if (index >= 0 && index < this.packages.length) {
          this.selectedPackage = index;
          await this.showPackageDetails(this.packages[index]);
        } else {
          console.log('Invalid package number! Please select 1-5.');
          await this.askQuestion('Press Enter to continue...');
        }
      } else if (choice === 'n' || choice === 'next') {
        this.selectedPackage = (this.selectedPackage + 1) % this.packages.length;
        console.log(`Selected: ${this.packages[this.selectedPackage].name}`);
      } else if (choice === 'p' || choice === 'prev') {
        this.selectedPackage = this.selectedPackage === 0 ?
          this.packages.length - 1 : this.selectedPackage - 1;
        console.log(`Selected: ${this.packages[this.selectedPackage].name}`);
      } else if (choice !== '') {
        console.log('Invalid command! Type h for help.');
        await this.askQuestion('Press Enter to continue...');
      }
    } else if (this.currentView === 'system') {
      if (choice === 'm' || choice === 'menu') {
        this.currentView = 'menu';
      } else if (choice === 'r' || choice === 'refresh') {
        this.systemInfo = this.getMockSystemInfo();
        console.log('System information refreshed!');
        await this.askQuestion('Press Enter to continue...');
      } else if (choice !== '') {
        console.log('Invalid command! Type r to refresh or m to return to menu.');
        await this.askQuestion('Press Enter to continue...');
      }
    }
  }

  async installPackage(pkg) {
    console.log(`\nInstalling ${pkg.name}...`);

    if (pkg.installed) {
      console.log(`${pkg.name} is already installed!`);
      await this.askQuestion('\nPress Enter to continue...');
      return;
    }

    // Simulate installation with progress
    const steps = 5;
    for (let i = 1; i <= steps; i++) {
      const progress = Math.round((i / steps) * 100);
      const bar = '[' + '='.repeat(Math.floor(progress / 5)) + ' '.repeat(20 - Math.floor(progress / 5)) + ']';
      process.stdout.write(`\rProgress: ${bar} ${progress}%`);
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    pkg.installed = true;
    console.log(`\n✓ ${pkg.name} installed successfully!`);
    await this.askQuestion('\nPress Enter to continue...');
  }

  async showPackageDetails(pkg) {
    console.clear();
    console.log('='.repeat(80));
    console.log(`                    PACKAGE DETAILS - ${pkg.name.toUpperCase()}`);
    console.log('='.repeat(80));
    console.log();
    console.log(`📦 Name:        ${pkg.name}`);
    console.log(`📋 Version:     ${pkg.version}`);
    console.log(`📝 Description: ${pkg.description}`);
    console.log(`🏷️  Status:      ${pkg.installed ? '✅ INSTALLED' : '📥 AVAILABLE'}`);
    console.log(`📊 Type:        ${pkg.type || 'package'}`);
    console.log(`👤 Maintainer:  Dione Team`);
    console.log(`📅 Released:    ${new Date().toLocaleDateString()}`);
    console.log();

    if (!pkg.installed) {
      console.log('🚀 Installation Options:');
      console.log('   Type "i" to install this package');
      console.log('   Type "b" to go back to package list');
    } else {
      console.log('🔧 Management Options:');
      console.log('   Type "u" to uninstall this package');
      console.log('   Type "b" to go back to package list');
    }

    console.log();
    console.log('--- End Details ---\n');

    // Wait for user to continue
    const action = await this.askQuestion('Enter your choice: ');

    if (action === 'i' && !pkg.installed) {
      await this.installPackage(pkg);
    } else if (action === 'u' && pkg.installed) {
      await this.uninstallPackage(pkg);
    } else if (action === 'b') {
      return; // Go back to package list
    }
  }

  async uninstallPackage(pkg) {
    console.log(`\nUninstalling ${pkg.name}...`);

    // Simulate uninstallation
    const steps = 3;
    for (let i = 1; i <= steps; i++) {
      const progress = Math.round((i / steps) * 100);
      const bar = '[' + '='.repeat(Math.floor(progress / 5)) + ' '.repeat(20 - Math.floor(progress / 5)) + ']';
      process.stdout.write(`\rProgress: ${bar} ${progress}%`);
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    pkg.installed = false;
    console.log(`\n✓ ${pkg.name} uninstalled successfully!`);
    await this.askQuestion('\nPress Enter to continue...');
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

    let color = '';
    if (percentage >= 90) color = '🔴';
    else if (percentage >= 70) color = '🟡';
    else if (percentage >= 50) color = '🟢';

    return `${color}[${bar}] ${percentage.toFixed(1)}%`;
  }

  render() {
    console.clear();

    // Header
    console.log('='.repeat(80));
    console.log('           DIONE PACKAGE MANAGER - TUI (Fixed Version)');
    console.log('='.repeat(80) + '\n');

    if (this.currentView === 'menu') {
      this.renderMenu();
    } else if (this.currentView === 'packages') {
      this.renderPackages();
    } else if (this.currentView === 'system') {
      this.renderSystem();
    }

    // Footer
    console.log('\n' + '-'.repeat(80));
    console.log('Type q to quit anytime');
    console.log('='.repeat(80));
  }

  renderMenu() {
    console.log('MAIN MENU\n');
    console.log('  1. Package Manager');
    console.log('  2. System Monitor');
    console.log('\nSelect an option (1-2):');
  }

  renderPackages() {
    console.log('PACKAGE MANAGER\n');
    console.log('Num | Package Name         | Version | Description           | Status');
    console.log('-'.repeat(80));

    this.packages.forEach((pkg, index) => {
      const num = (index + 1).toString().padStart(3);
      const arrow = index === this.selectedPackage ? '►' : ' ';
      const name = pkg.name.padEnd(20);
      const version = pkg.version.padEnd(8);
      const description = pkg.description.substring(0, 20).padEnd(21);
      const status = pkg.installed ? 'INSTALLED ✓' : 'AVAILABLE';

      console.log(`${num} | ${arrow} ${name} | ${version} | ${description} | ${status}`);
    });

    console.log('\nCommands:');
    console.log('  [1-5] Select package by number');
    console.log('  n     Next package');
    console.log('  p     Previous package');
    console.log('  i     Install selected package');
    console.log('  r     Refresh package list');
    console.log('  m     Back to main menu');
    console.log('\nCurrently selected: ' + this.packages[this.selectedPackage].name);
  }

  renderSystem() {
    const info = this.systemInfo;
    const memUsage = info.memory ? (info.memory.used / info.memory.total) * 100 : 0;
    const diskUsage = info.disk ? (info.disk.used / info.disk.size) * 100 : 0;

    console.log('SYSTEM MONITOR\n');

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

    console.log('Commands:');
    console.log('  r     Refresh system information');
    console.log('  m     Back to main menu');
  }

  quit() {
    this.running = false;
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
  console.log('Starting Dione TUI (Fixed Version)...');

  const tui = new BasicTUI();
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

module.exports = BasicTUI;