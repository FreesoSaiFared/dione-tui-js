const React = require('react');
const { useState, useEffect, useCallback } = React;
const { Box, Text, useInput, useApp } = require('ink');
const PackageManager = require('./components/PackageManager.js');
const SystemMonitor = require('./components/SystemMonitor.js');
const Header = require('./components/Header.js');

const App = () => {
  const { exit } = useApp();
  const [activeTab, setActiveTab] = useState('packages');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [installingPackage, setInstallingPackage] = useState(null);

  // Handle keyboard navigation
  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      exit();
    }

    // Tab switching
    if (key.tab) {
      setActiveTab(prev => prev === 'packages' ? 'system' : 'packages');
    }

    // Number keys for quick navigation
    if (input === '1') setActiveTab('packages');
    if (input === '2') setActiveTab('system');
    if (input === 'q') exit();
  });

  const handlePackageSelect = useCallback((pkg) => {
    setSelectedPackage(pkg);
  }, []);

  const handlePackageInstall = useCallback(async (pkg) => {
    setInstallingPackage(pkg.name);
    try {
      // This would integrate with the Dione API
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`Package ${pkg.name} installed successfully`);
    } catch (error) {
      console.error(`Failed to install ${pkg.name}:`, error.message);
    } finally {
      setInstallingPackage(null);
    }
  }, []);

  return (
    <Box flexDirection="column" height="100%">
      <Header activeTab={activeTab} />

      <Box flexGrow={1} flexDirection="column">
        {activeTab === 'packages' && (
          <PackageManager
            selectedPackage={selectedPackage}
            installingPackage={installingPackage}
            onPackageSelect={handlePackageSelect}
            onPackageInstall={handlePackageInstall}
          />
        )}

        {activeTab === 'system' && (
          <SystemMonitor />
        )}
      </Box>

      <Box borderStyle="single" padding={1}>
        <Text dimColor>
          Press 1 for Packages | 2 for System | Tab to switch | Q to Quit | Ctrl+C to Exit
        </Text>
      </Box>
    </Box>
  );
};

module.exports = App;