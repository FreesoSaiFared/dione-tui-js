const axios = require('axios');

// Base URL for Dione API - adjust as needed
const DIONE_API_BASE = 'http://localhost:3000/api';

// Mock data for development when API is not available
const mockPackages = [
  {
    name: 'dione-core',
    version: '1.0.0',
    description: 'Core Dione functionality including basic package management',
    installed: true,
    dependencies: ['node', 'npm'],
    size: '2.5MB',
    author: 'Dione Team'
  },
  {
    name: 'dione-ui',
    version: '2.1.0',
    description: 'UI components and themes for Dione applications',
    installed: false,
    dependencies: ['dione-core', 'react'],
    size: '5.1MB',
    author: 'Dione Team'
  },
  {
    name: 'dione-cli',
    version: '1.5.0',
    description: 'Command line interface tools for Dione',
    installed: true,
    dependencies: ['dione-core'],
    size: '1.2MB',
    author: 'Dione Team'
  },
  {
    name: 'dione-dev',
    version: '0.9.0',
    description: 'Development tools and utilities for Dione package development',
    installed: false,
    dependencies: ['dione-core', 'dione-cli'],
    size: '3.7MB',
    author: 'Dione Team'
  },
  {
    name: 'dione-database',
    version: '1.2.3',
    description: 'Database integration and ORM for Dione applications',
    installed: false,
    dependencies: ['dione-core'],
    size: '4.8MB',
    author: 'Dione Team'
  },
  {
    name: 'dione-auth',
    version: '2.0.1',
    description: 'Authentication and authorization system',
    installed: true,
    dependencies: ['dione-core', 'dione-database'],
    size: '2.9MB',
    author: 'Dione Team'
  }
];

const api = axios.create({
  baseURL: DIONE_API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Package management functions
export const getPackages = async () => {
  try {
    const response = await api.get('/packages');
    return response.data;
  } catch (error) {
    console.warn('API not available, using mock data');
    return mockPackages;
  }
};

export const searchPackages = async (query) => {
  try {
    const response = await api.get(`/packages/search?q=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.warn('Search API not available, using local filter');
    return mockPackages.filter(pkg =>
      pkg.name.toLowerCase().includes(query.toLowerCase()) ||
      pkg.description.toLowerCase().includes(query.toLowerCase())
    );
  }
};

export const getPackageDetails = async (packageName) => {
  try {
    const response = await api.get(`/packages/${encodeURIComponent(packageName)}`);
    return response.data;
  } catch (error) {
    console.warn('Package details API not available, using mock data');
    const pkg = mockPackages.find(p => p.name === packageName);
    if (!pkg) throw new Error(`Package ${packageName} not found`);
    return pkg;
  }
};

export const installPackage = async (packageName) => {
  try {
    const response = await api.post(`/packages/${encodeURIComponent(packageName)}/install`);
    return response.data;
  } catch (error) {
    console.warn('Install API not available, simulating installation');
    // Simulate installation delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Update mock data to mark as installed
    const pkg = mockPackages.find(p => p.name === packageName);
    if (pkg) {
      pkg.installed = true;
    }

    return {
      success: true,
      message: `Package ${packageName} installed successfully`,
      package: pkg
    };
  }
};

export const uninstallPackage = async (packageName) => {
  try {
    const response = await api.delete(`/packages/${encodeURIComponent(packageName)}`);
    return response.data;
  } catch (error) {
    console.warn('Uninstall API not available, simulating uninstallation');
    // Simulate uninstallation delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update mock data to mark as not installed
    const pkg = mockPackages.find(p => p.name === packageName);
    if (pkg) {
      pkg.installed = false;
    }

    return {
      success: true,
      message: `Package ${packageName} uninstalled successfully`,
      package: pkg
    };
  }
};

export const updatePackage = async (packageName) => {
  try {
    const response = await api.put(`/packages/${encodeURIComponent(packageName)}/update`);
    return response.data;
  } catch (error) {
    console.warn('Update API not available, simulating update');
    // Simulate update delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const pkg = mockPackages.find(p => p.name === packageName);
    if (pkg) {
      // Increment version to simulate update
      const versionParts = pkg.version.split('.');
      versionParts[2] = (parseInt(versionParts[2]) + 1).toString();
      pkg.version = versionParts.join('.');
    }

    return {
      success: true,
      message: `Package ${packageName} updated to version ${pkg?.version}`,
      package: pkg
    };
  }
};

// System functions
export const getSystemStatus = async () => {
  try {
    const response = await api.get('/system/status');
    return response.data;
  } catch (error) {
    console.warn('System status API not available');
    return {
      status: 'running',
      version: '1.0.0',
      uptime: Date.now() / 1000
    };
  }
};