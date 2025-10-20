const React = require('react');
const { useState, useEffect, useCallback } = React;
const { Box, Text, useInput } = require('ink');
const { getPackages, searchPackages } = require('../services/dioneApi.js');

const PackageManager = ({ selectedPackage, installingPackage, onPackageSelect, onPackageInstall }) => {
  const [packages, setPackages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('list'); // 'list' or 'details'

  // Load packages on component mount
  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    setLoading(true);
    try {
      const packageList = await getPackages();
      setPackages(packageList);
    } catch (error) {
      console.error('Failed to load packages:', error.message);
      // Use mock data if API fails
      setPackages([
        { name: 'dione-core', version: '1.0.0', description: 'Core Dione functionality', installed: true },
        { name: 'dione-ui', version: '2.1.0', description: 'UI components for Dione', installed: false },
        { name: 'dione-cli', version: '1.5.0', description: 'Command line interface', installed: true },
        { name: 'dione-dev', version: '0.9.0', description: 'Development tools', installed: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadPackages();
      return;
    }

    setLoading(true);
    try {
      const results = await searchPackages(searchTerm);
      setPackages(results);
    } catch (error) {
      console.error('Search failed:', error.message);
      // Filter local packages as fallback
      const filtered = packages.filter(pkg =>
        pkg.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setPackages(filtered);
    } finally {
      setLoading(false);
    }
  };

  const handlePackageAction = useCallback(() => {
    const pkg = packages[selectedIndex];
    if (!pkg) return;

    if (view === 'list') {
      onPackageSelect(pkg);
      setView('details');
    } else if (view === 'details' && !pkg.installed) {
      onPackageInstall(pkg);
    }
  }, [selectedIndex, packages, view, onPackageSelect, onPackageInstall]);

  // Keyboard navigation
  useInput((input, key) => {
    if (key.return) {
      handlePackageAction();
      return;
    }

    if (key.escape || key.ctrl && input === 'l') {
      setView('list');
      return;
    }

    if (key.upArrow) {
      setSelectedIndex(prev => Math.max(0, prev - 1));
    } else if (key.downArrow) {
      setSelectedIndex(prev => Math.min(packages.length - 1, prev + 1));
    }

    if (input === '/') {
      // Search mode - simplified, just show a prompt
      setSearchTerm(prompt('Search for packages: ') || '');
    }

    if (input === 'r') {
      loadPackages();
    }

    if (input === 'i' && selectedPackage && !selectedPackage.installed) {
      onPackageInstall(selectedPackage);
    }
  });

  const renderPackageList = () => {
    if (loading) {
      return <Text dimColor>Loading packages...</Text>;
    }

    if (packages.length === 0) {
      return <Text dimColor>No packages found</Text>;
    }

    return (
      <Box flexDirection="column">
        {packages.map((pkg, index) => (
          <Box key={pkg.name}>
            <Box width={4}>
              <Text color={index === selectedIndex ? 'green' : 'white'}>
                {index === selectedIndex ? '►' : ' '}
              </Text>
            </Box>
            <Box width={20}>
              <Text color={pkg.installed ? 'green' : 'white'}>
                {pkg.name}
              </Text>
            </Box>
            <Box width={10}>
              <Text dimColor>{pkg.version}</Text>
            </Box>
            <Box flexGrow={1}>
              <Text dimColor>{pkg.description}</Text>
            </Box>
            <Box width={12}>
              <Text color={pkg.installed ? 'green' : 'yellow'}>
                {pkg.installed ? 'INSTALLED' : 'AVAILABLE'}
              </Text>
            </Box>
          </Box>
        ))}
      </Box>
    );
  };

  const renderPackageDetails = () => {
    if (!selectedPackage) {
      return <Text dimColor>No package selected</Text>;
    }

    return (
      <Box flexDirection="column">
        <Box marginBottom={1}>
          <Text bold>{selectedPackage.name}</Text>
        </Box>

        <Box marginBottom={1}>
          <Text dimColor>Version: {selectedPackage.version}</Text>
        </Box>

        <Box marginBottom={1}>
          <Text dimColor>Description: {selectedPackage.description}</Text>
        </Box>

        <Box marginBottom={1}>
          <Text dimColor>Status: </Text>
          <Text color={selectedPackage.installed ? 'green' : 'yellow'}>
            {selectedPackage.installed ? 'Installed' : 'Not Installed'}
          </Text>
        </Box>

        {installingPackage === selectedPackage.name && (
          <Box marginBottom={1}>
            <Text color="yellow">Installing {selectedPackage.name}...</Text>
          </Box>
        )}

        {!selectedPackage.installed && installingPackage !== selectedPackage.name && (
          <Box>
            <Text dimColor>Press 'i' to install, or Escape to go back</Text>
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box borderStyle="single" padding={1} marginBottom={1}>
        <Text bold>Package Manager</Text>
      </Box>

      <Box flexGrow={1}>
        {view === 'list' && renderPackageList()}
        {view === 'details' && renderPackageDetails()}
      </Box>

      <Box borderStyle="single" padding={1}>
        <Text dimColor>
          ↑↓ Navigate | Enter Select | i Install | r Refresh | / Search | Esc Back
        </Text>
      </Box>
    </Box>
  );
};

module.exports = PackageManager;