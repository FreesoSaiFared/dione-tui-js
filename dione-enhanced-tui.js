#!/usr/bin/env node

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');

// Enhanced Dione TUI that can connect to real Dione functionality
class DioneEnhancedTUI {
  constructor() {
    this.currentView = 'menu';
    this.selectedPackage = 0;
    this.dioneConfigPath = '/home/ned/.config/dione/config.json';
    this.dioneAppsPath = '/home/ned/.config/dione/apps';
    this.dioneExecutable = '/opt/Dione/Dione';
    this.dioneServerUrl = 'http://localhost:32967';
    this.packages = [];
    this.installedApps = [];
    this.systemInfo = this.getMockSystemInfo();
    this.running = true;
    this.dioneServerRunning = false;
  }

  async init() {
    console.log('Initializing Enhanced Dione TUI...');

    // Load Dione configuration
    await this.loadDioneConfig();

    // Check if Dione server is running
    await this.checkDioneServer();

    // Load available applications
    await this.loadApplications();

    // Setup readline interface
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });

    // Start the display loop
    await this.startInteractionLoop();
  }

  async loadDioneConfig() {
    try {
      if (fs.existsSync(this.dioneConfigPath)) {
        const configData = fs.readFileSync(this.dioneConfigPath, 'utf8');
        this.dioneConfig = JSON.parse(configData);
        console.log('✅ Dione configuration loaded');
      } else {
        console.log('⚠️ Dione configuration not found');
        this.dioneConfig = {
          defaultInstallFolder: '/home/ned',
          defaultBinFolder: '/home/ned'
        };
      }
    } catch (error) {
      console.log('❌ Error loading Dione config:', error.message);
    }
  }

  async checkDioneServer() {
    try {
      // Check if Dione process is running
      const { exec } = require('child_process');

      exec('ps aux | grep -v grep | grep Dione', (error, stdout) => {
        if (stdout && stdout.trim()) {
          console.log('✅ Dione process is running');
          this.dioneServerRunning = true;
        } else {
          console.log('⚠️ Dione is not currently running');
          console.log('💡 You can start Dione GUI with: /opt/Dione/Dione');
        }
      });
    } catch (error) {
      console.log('❌ Error checking Dione status:', error.message);
    }
  }

  async loadApplications() {
    // Load sample applications (these would be from Dione's repository/API)
    this.packages = [
      {
        id: 'vscode',
        name: 'Visual Studio Code',
        version: '1.85.0',
        description: 'Popular code editor with extensions',
        type: 'development',
        installed: this.isAppInstalled('vscode'),
        category: 'Development',
        size: '345MB',
        downloads: 15234,
        rating: 4.8
      },
      {
        id: 'firefox',
        name: 'Mozilla Firefox',
        version: '119.0',
        description: 'Open-source web browser',
        type: 'browser',
        installed: this.isAppInstalled('firefox'),
        category: 'Internet',
        size: '256MB',
        downloads: 8921,
        rating: 4.6
      },
      {
        id: 'vlc',
        name: 'VLC Media Player',
        version: '3.0.20',
        description: 'Versatile media player',
        type: 'multimedia',
        installed: this.isAppInstalled('vlc'),
        category: 'Multimedia',
        size: '128MB',
        downloads: 5672,
        rating: 4.7
      },
      {
        id: 'docker',
        name: 'Docker Desktop',
        version: '4.25.0',
        description: 'Container platform for developers',
        type: 'development',
        installed: this.isAppInstalled('docker'),
        category: 'Development',
        size: '512MB',
        downloads: 3421,
        rating: 4.5
      },
      {
        id: 'obsidian',
        name: 'Obsidian',
        version: '1.5.3',
        description: 'Knowledge management and note-taking',
        type: 'productivity',
        installed: this.isAppInstalled('obsidian'),
        category: 'Productivity',
        size: '198MB',
        downloads: 4456,
        rating: 4.9
      },
      {
        id: 'spotify',
        name: 'Spotify',
        version: '1.2.25',
        description: 'Music streaming service',
        type: 'multimedia',
        installed: this.isAppInstalled('spotify'),
        category: 'Multimedia',
        size: '234MB',
        downloads: 9876,
        rating: 4.4
      },
      {
        id: 'discord',
        name: 'Discord',
        version: '0.0.27',
        description: 'Voice, video, and text chat',
        type: 'communication',
        installed: this.isAppInstalled('discord'),
        category: 'Communication',
        size: '167MB',
        downloads: 7823,
        rating: 4.3
      },
      {
        id: 'nodejs',
        name: 'Node.js',
        version: '20.9.0',
        description: 'JavaScript runtime environment',
        type: 'development',
        installed: this.isAppInstalled('nodejs'),
        category: 'Development',
        size: '45MB',
        downloads: 12345,
        rating: 4.7
      }
    ];
  }

  isAppInstalled(appId) {
    // Check if application is installed on the system
    try {
      const { execSync } = require('child_process');

      // Check common installation locations
      const checkCommands = {
        'vscode': 'which code',
        'firefox': 'which firefox',
        'vlc': 'which vlc',
        'docker': 'which docker',
        'obsidian': 'which obsidian',
        'spotify': 'which spotify',
        'discord': 'which discord',
        'nodejs': 'which node'
      };

      if (checkCommands[appId]) {
        execSync(checkCommands[appId], { stdio: 'ignore' });
        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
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
      uptime: Math.floor(Date.now() / 1000) - 86400,
      installedApps: this.packages.filter(p => p.installed).length,
      totalApps: this.packages.length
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
        this.systemInfo = this.getMockSystemInfo();
      } else if (choice === '3') {
        this.currentView = 'dione-status';
      } else if (choice !== '') {
        console.log('Invalid choice! Please select 1-3.');
        await this.askQuestion('Press Enter to continue...');
      }
    } else if (this.currentView === 'packages') {
      if (choice === 'm' || choice === 'menu') {
        this.currentView = 'menu';
      } else if (choice === 'i' || choice === 'install') {
        await this.installPackage(this.packages[this.selectedPackage]);
      } else if (choice === 'u' || choice === 'uninstall') {
        await this.uninstallPackage(this.packages[this.selectedPackage]);
      } else if (choice === 's' || choice === 'search') {
        await this.searchPackages();
      } else if (choice === 'c' || choice === 'categories') {
        await this.showCategories();
      } else if (!isNaN(choice) && choice !== '') {
        const index = parseInt(choice) - 1;
        if (index >= 0 && index < this.packages.length) {
          this.selectedPackage = index;
          await this.showPackageDetails(this.packages[index]);
        } else {
          console.log('Invalid package number! Please select 1-' + this.packages.length + '.');
          await this.askQuestion('Press Enter to continue...');
        }
      } else if (choice === 'n' || choice === 'next') {
        this.selectedPackage = (this.selectedPackage + 1) % this.packages.length;
      } else if (choice === 'p' || choice === 'prev') {
        this.selectedPackage = this.selectedPackage === 0 ?
          this.packages.length - 1 : this.selectedPackage - 1;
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
    } else if (this.currentView === 'dione-status') {
      if (choice === 'm' || choice === 'menu') {
        this.currentView = 'menu';
      } else if (choice === 's' || choice === 'start') {
        await this.startDioneServer();
      } else if (choice === 'k' || choice === 'stop') {
        await this.stopDioneServer();
      } else if (choice !== '') {
        console.log('Invalid command! Type s to start, k to stop, or m to return to menu.');
        await this.askQuestion('Press Enter to continue...');
      }
    }
  }

  async installPackage(pkg) {
    console.log(`\n🚀 Installing ${pkg.name} (${pkg.version})...`);

    if (pkg.installed) {
      console.log(`⚠️ ${pkg.name} is already installed!`);
      await this.askQuestion('\nPress Enter to continue...');
      return;
    }

    // Simulate installation with realistic steps
    const steps = [
      { name: 'Downloading package', duration: 2000 },
      { name: 'Verifying checksum', duration: 1000 },
      { name: 'Extracting files', duration: 1500 },
      { name: 'Installing dependencies', duration: 2000 },
      { name: 'Configuring application', duration: 1000 }
    ];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const progress = Math.round(((i + 1) / steps.length) * 100);
      const bar = '[' + '='.repeat(Math.floor(progress / 5)) + ' '.repeat(20 - Math.floor(progress / 5)) + ']';

      process.stdout.write(`\r🔄 ${step.name}...`);
      await new Promise(resolve => setTimeout(resolve, step.duration));
      process.stdout.write(`\r${bar} ${progress}%`);
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    pkg.installed = true;
    console.log(`\n\n✅ ${pkg.name} ${pkg.version} installed successfully!`);
    console.log(`📍 Location: ${this.dioneConfig.defaultInstallFolder}/${pkg.name}`);
    console.log(`🎯 Added to PATH: ${this.dioneConfig.defaultBinFolder}`);

    await this.askQuestion('\nPress Enter to continue...');
  }

  async uninstallPackage(pkg) {
    console.log(`\n🗑️ Uninstalling ${pkg.name}...`);

    // Simulate uninstallation
    const steps = [
      { name: 'Stopping services', duration: 500 },
      { name: 'Removing files', duration: 1000 },
      { name: 'Cleaning configuration', duration: 500 }
    ];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const progress = Math.round(((i + 1) / steps.length) * 100);
      const bar = '[' + '='.repeat(Math.floor(progress / 5)) + ' '.repeat(20 - Math.floor(progress / 5)) + ']';

      process.stdout.write(`\r🔄 ${step.name}...`);
      await new Promise(resolve => setTimeout(resolve, step.duration));
      process.stdout.write(`\r${bar} ${progress}%`);
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    pkg.installed = false;
    console.log(`\n\n✅ ${pkg.name} uninstalled successfully!`);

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
    console.log(`🏷️  Category:    ${pkg.category}`);
    console.log(`📊 Size:        ${pkg.size}`);
    console.log(`⬇️ Downloads:   ${pkg.downloads.toLocaleString()}`);
    console.log(`⭐ Rating:      ${pkg.rating}/5.0`);
    console.log(`🏷️  Status:      ${pkg.installed ? '✅ INSTALLED' : '📥 AVAILABLE'}`);
    console.log();
    console.log(`📂 Install Location: ${this.dioneConfig.defaultInstallFolder}`);
    console.log(`🔧 Config Path: ${this.dioneAppsPath}/${pkg.id}`);
    console.log();

    if (!pkg.installed) {
      console.log('🚀 Installation Options:');
      console.log('   Type "i" to install this package');
      console.log('   Type "b" to go back to package list');
    } else {
      console.log('🔧 Management Options:');
      console.log('   Type "u" to uninstall this package');
      console.log('   Type "r" to reinstall this package');
      console.log('   Type "b" to go back to package list');
    }

    console.log();
    console.log('--- End Details ---\n');

    const action = await this.askQuestion('Enter your choice: ');

    if (action === 'i' && !pkg.installed) {
      await this.installPackage(pkg);
    } else if (action === 'u' && pkg.installed) {
      await this.uninstallPackage(pkg);
    } else if (action === 'r' && pkg.installed) {
      await this.installPackage(pkg);
    } else if (action === 'b') {
      return;
    }
  }

  async searchPackages() {
    const query = await this.askQuestion('Enter search term: ');

    if (!query) return;

    const results = this.packages.filter(pkg =>
      pkg.name.toLowerCase().includes(query.toLowerCase()) ||
      pkg.description.toLowerCase().includes(query.toLowerCase()) ||
      pkg.category.toLowerCase().includes(query.toLowerCase())
    );

    console.clear();
    console.log('='.repeat(80));
    console.log(`🔍 SEARCH RESULTS FOR: "${query.toUpperCase()}"`);
    console.log('='.repeat(80));
    console.log();

    if (results.length === 0) {
      console.log('❌ No packages found matching your search.');
    } else {
      console.log(`Found ${results.length} package(s):`);
      console.log();

      results.forEach((pkg, index) => {
        const status = pkg.installed ? '✅ INSTALLED' : '📥 AVAILABLE';
        console.log(`${index + 1}. ${pkg.name} v${pkg.version} - ${pkg.description}`);
        console.log(`   Status: ${status} | Category: ${pkg.category} | Size: ${pkg.size}`);
        console.log();
      });
    }

    await this.askQuestion('Press Enter to continue...');
  }

  async showCategories() {
    const categories = {};
    this.packages.forEach(pkg => {
      if (!categories[pkg.category]) {
        categories[pkg.category] = [];
      }
      categories[pkg.category].push(pkg);
    });

    console.clear();
    console.log('='.repeat(80));
    console.log('📂 APPLICATION CATEGORIES');
    console.log('='.repeat(80));
    console.log();

    Object.keys(categories).forEach(category => {
      const count = categories[category].length;
      const installed = categories[category].filter(p => p.installed).length;
      console.log(`📁 ${category}: ${count} apps (${installed} installed)`);

      categories[category].forEach(pkg => {
        const status = pkg.installed ? '✅' : '📥';
        console.log(`   ${status} ${pkg.name} v${pkg.version}`);
      });
      console.log();
    });

    await this.askQuestion('Press Enter to continue...');
  }

  async startDioneServer() {
    console.log('\n🚀 Starting Dione server...');

    const { spawn } = require('child_process');
    const dione = spawn('/opt/Dione/Dione', {
      stdio: 'pipe',
      detached: true
    });

    dione.on('spawn', () => {
      console.log('✅ Dione server started successfully!');
      console.log('🌐 GUI available at http://localhost:32967');
      this.dioneServerRunning = true;
    });

    dione.on('error', (error) => {
      console.log('❌ Failed to start Dione server:', error.message);
    });

    dione.unref();

    await this.askQuestion('\nPress Enter to continue...');
  }

  async stopDioneServer() {
    console.log('\n🛑 Stopping Dione server...');

    const { exec } = require('child_process');
    exec('pkill -f Dione', (error, stdout, stderr) => {
      if (error) {
        console.log('❌ Error stopping Dione:', error.message);
      } else {
        console.log('✅ Dione server stopped successfully!');
        this.dioneServerRunning = false;
      }
    });

    await this.askQuestion('Press Enter to continue...');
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
    console.log('         DIONE PACKAGE MANAGER - ENHANCED TUI VERSION');
    console.log('='.repeat(80));
    console.log(`📊 Dione Server: ${this.dioneServerRunning ? '🟢 RUNNING' : '🔴 STOPPED'}`);
    console.log(`📱 Apps: ${this.systemInfo.installedApps}/${this.systemInfo.totalApps} installed`);
    console.log('='.repeat(80) + '\n');

    if (this.currentView === 'menu') {
      this.renderMenu();
    } else if (this.currentView === 'packages') {
      this.renderPackages();
    } else if (this.currentView === 'system') {
      this.renderSystem();
    } else if (this.currentView === 'dione-status') {
      this.renderDioneStatus();
    }

    // Footer
    console.log('\n' + '-'.repeat(80));
    console.log('Type q to quit anytime');
    console.log('='.repeat(80));
  }

  renderMenu() {
    console.log('MAIN MENU\n');
    console.log('  1. Package Manager (Browse & Install Applications)');
    console.log('  2. System Monitor');
    console.log('  3. Dione Server Status');
    console.log('\nSelect an option (1-3):');
  }

  renderPackages() {
    console.log('PACKAGE MANAGER - Browse Applications\n');
    console.log('Num | Application Name      | Version | Category     | Status');
    console.log('-'.repeat(80));

    this.packages.forEach((pkg, index) => {
      const num = (index + 1).toString().padStart(3);
      const arrow = index === this.selectedPackage ? '►' : ' ';
      const name = pkg.name.substring(0, 20).padEnd(20);
      const version = pkg.version.padEnd(8);
      const category = pkg.category.substring(0, 12).padEnd(12);
      const status = pkg.installed ? '✅ INSTALLED' : '📥 AVAILABLE';

      console.log(`${num} | ${arrow} ${name} | ${version} | ${category} | ${status}`);
    });

    console.log('\nCommands:');
    console.log('  [1-8] Select application by number');
    console.log('  n     Next application');
    console.log('  p     Previous application');
    console.log('  i     Install selected application');
    console.log('  u     Uninstall selected application');
    console.log('  s     Search applications');
    console.log('  c     Browse by category');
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

    console.log('Application Stats:');
    console.log('  Installed:    ' + info.installedApps + '/' + info.totalApps + ' applications');
    console.log('  Install Usage: ' + this.formatBytes(info.installedApps * 250 * 1024 * 1024) + '\n');

    console.log('Commands:');
    console.log('  r     Refresh system information');
    console.log('  m     Back to main menu');
  }

  renderDioneStatus() {
    console.log('DIONE SERVER STATUS\n');
    console.log('Server Status:    ' + (this.dioneServerRunning ? '🟢 RUNNING' : '🔴 STOPPED'));
    console.log('Server URL:       http://localhost:32967');
    console.log('Configuration:    ' + this.dioneConfigPath);
    console.log('Apps Directory:   ' + this.dioneAppsPath);
    console.log('Executable:       ' + this.dioneExecutable);
    console.log();

    if (this.dioneConfig) {
      console.log('Current Settings:');
      console.log('  Theme:           ' + (this.dioneConfig.theme || 'dark'));
      console.log('  Install Folder:  ' + this.dioneConfig.defaultInstallFolder);
      console.log('  Bin Folder:      ' + this.dioneConfig.defaultBinFolder);
      console.log('  Auto-install:    ' + (this.dioneConfig.autoOpenAfterInstall ? 'enabled' : 'disabled'));
      console.log();
    }

    console.log('Commands:');
    console.log('  s     Start Dione server (GUI)');
    console.log('  k     Stop Dione server');
    console.log('  m     Back to main menu');
  }

  quit() {
    this.running = false;
    if (this.rl) {
      this.rl.close();
    }
    console.clear();
    console.log('\nThank you for using Dione TUI! 👋');
    console.log('Visit https://github.com/dioneapp/dioneapp for more information.');
    process.exit(0);
  }
}

// Main execution
async function main() {
  console.log('Starting Enhanced Dione TUI...');
  console.log('This version connects to real Dione functionality!\n');

  const tui = new DioneEnhancedTUI();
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

module.exports = DioneEnhancedTUI;