#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Automated script to install and uninstall all applications one by one
class AppInstaller {
  constructor() {
    this.apps = [
      { id: 'vscode', name: 'Visual Studio Code', install: '1', details: 'Development tool' },
      { id: 'firefox', name: 'Mozilla Firefox', install: '2', details: 'Web browser' },
      { id: 'vlc', name: 'VLC Media Player', install: '3', details: 'Media player' },
      { id: 'docker', name: 'Docker Desktop', install: '4', details: 'Container platform' },
      { id: 'obsidian', name: 'Obsidian', install: '5', details: 'Note-taking app' },
      { id: 'spotify', name: 'Spotify', install: '6', details: 'Music streaming' },
      { id: 'discord', name: 'Discord', install: '7', details: 'Communication' },
      { id: 'nodejs', name: 'Node.js', install: '8', details: 'JavaScript runtime' }
    ];
    this.currentIndex = 0;
    this.logFile = path.join(__dirname, 'install-uninstall-log.txt');
    this.logStream = fs.createWriteStream(this.logFile, { flags: 'w' });
  }

  log(message) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}`;
    console.log(logEntry);
    this.logStream.write(logEntry + '\n');
  }

  async sendInput(process, input) {
    return new Promise((resolve) => {
      process.stdin.write(input + '\n', () => {
        setTimeout(resolve, 500); // Small delay between inputs
      });
    });
  }

  async runTUICommand(commandSequence, testName) {
    this.log(`\n=== STARTING ${testName.toUpperCase()} ===`);
    this.log(`Command sequence: ${commandSequence.join(' -> ')}`);

    return new Promise((resolve, reject) => {
      const child = spawn('node', ['dione-enhanced-tui.js'], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, FORCE_COLOR: '0' }
      });

      let output = '';
      let inputIndex = 0;

      child.stdout.on('data', (data) => {
        output += data.toString();
        this.log(`TUI Output: ${data.toString().trim().substring(0, 100)}`);

        // Send next input when expected pattern appears
        if (inputIndex < commandSequence.length) {
          const expectedInput = commandSequence[inputIndex];
          if (output.includes('Enter your choice:')) {
            this.log(`Sending input: ${expectedInput}`);
            child.stdin.write(expectedInput + '\n');
            inputIndex++;
          }
        }
      });

      child.stderr.on('data', (data) => {
        this.log(`TUI Error: ${data.toString().trim()}`);
      });

      child.on('close', (code) => {
        this.log(`TUI completed with exit code: ${code}`);
        resolve({ code, output });
      });

      child.on('error', (error) => {
        this.log(`TUI Error: ${error.message}`);
        reject(error);
      });

      // Timeout after 60 seconds
      setTimeout(() => {
        child.kill('SIGTERM');
        reject(new Error('TUI timeout'));
      }, 60000);
    });
  }

  async installApp(app) {
    this.log(`\n🚀 INSTALLING: ${app.name} (${app.details})`);
    this.log(`Package Number: ${app.install}`);

    const commandSequence = [
      '1', // Go to Package Manager
      app.install, // Select the app
      'i', // Install
      '', // Press Enter to continue
      'm', // Back to menu
      'q'  // Quit
    ];

    try {
      const result = await this.runTUICommand(commandSequence, `Install ${app.name}`);
      this.log(`✅ ${app.name} installation completed`);
      return true;
    } catch (error) {
      this.log(`❌ ${app.name} installation failed: ${error.message}`);
      return false;
    }
  }

  async uninstallApp(app) {
    this.log(`\n🗑️ UNINSTALLING: ${app.name} (${app.details})`);
    this.log(`Package Number: ${app.install}`);

    const commandSequence = [
      '1', // Go to Package Manager
      app.install, // Select the app
      'u', // Uninstall
      '', // Press Enter to continue
      'm', // Back to menu
      'q'  // Quit
    ];

    try {
      const result = await this.runTUICommand(commandSequence, `Uninstall ${app.name}`);
      this.log(`✅ ${app.name} uninstallation completed`);
      return true;
    } catch (error) {
      this.log(`❌ ${app.name} uninstallation failed: ${error.message}`);
      return false;
    }
  }

  async installAll() {
    this.log('\n🎯 STARTING COMPLETE INSTALLATION PROCESS');
    this.log(`Installing ${this.apps.length} applications one by one`);

    let successCount = 0;

    for (const app of this.apps) {
      const success = await this.installApp(app);
      if (success) {
        successCount++;
      }

      // Wait between installations
      this.log('⏳ Waiting 2 seconds before next installation...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    this.log(`\n📊 INSTALLATION SUMMARY`);
    this.log(`Total Apps: ${this.apps.length}`);
    this.log(`Successful: ${successCount}`);
    this.log(`Failed: ${this.apps.length - successCount}`);
    this.log(`Success Rate: ${((successCount / this.apps.length) * 100).toFixed(2)}%`);

    return successCount;
  }

  async uninstallAll() {
    this.log('\n🎯 STARTING COMPLETE UNINSTALLATION PROCESS');
    this.log(`Uninstalling ${this.apps.length} applications one by one`);

    let successCount = 0;

    // Uninstall in reverse order
    for (let i = this.apps.length - 1; i >= 0; i--) {
      const app = this.apps[i];
      const success = await this.uninstallApp(app);
      if (success) {
        successCount++;
      }

      // Wait between uninstallations
      this.log('⏳ Waiting 2 seconds before next uninstallation...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    this.log(`\n📊 UNINSTALLATION SUMMARY`);
    this.log(`Total Apps: ${this.apps.length}`);
    this.log(`Successful: ${successCount}`);
    this.log(`Failed: ${this.apps.length - successCount}`);
    this.log(`Success Rate: ${((successCount / this.apps.length) * 100).toFixed(2)}%`);

    return successCount;
  }

  async runFullCycle() {
    this.log('🎮 STARTING COMPLETE INSTALL/UNINSTALL CYCLE');
    this.log('This will install all applications, then uninstall them all.');
    this.log('=========================================');

    // Phase 1: Install all
    this.log('\n📦 PHASE 1: INSTALL ALL APPLICATIONS');
    const installSuccess = await this.installAll();

    // Wait between phases
    this.log('\n⏸️ WAITING 5 SECONDS BEFORE PHASE 2...');
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Phase 2: Uninstall all
    this.log('\n🗑️ PHASE 2: UNINSTALL ALL APPLICATIONS');
    const uninstallSuccess = await this.uninstallAll();

    // Final summary
    this.log('\n🎊 FINAL RESULTS');
    this.log('=========================================');
    this.log(`Install Success Rate: ${((installSuccess / this.apps.length) * 100).toFixed(2)}%`);
    this.log(`Uninstall Success Rate: ${((uninstallSuccess / this.apps.length) * 100).toFixed(2)}%`);
    this.log(`Overall Success Rate: ${(((installSuccess + uninstallSuccess) / (this.apps.length * 2)) * 100).toFixed(2)}%`);

    this.log(`\n📁 Detailed log saved to: ${this.logFile}`);
    this.log('\n🏆 COMPLETE INSTALL/UNINSTALL CYCLE FINISHED!');

    // Close log stream
    this.logStream.end();
  }
}

// Main execution
async function main() {
  console.log('🎮 Dione TUI - Automated Install/Uninstall Script');
  console.log('This will install and uninstall all applications one by one.\n');

  const installer = new AppInstaller();

  try {
    await installer.runFullCycle();
    console.log('\n✅ Script completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Script failed:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n⚠️ Script interrupted by user');
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('\n\n⚠️ Script terminated');
  process.exit(1);
});

if (require.main === module) {
  main();
}