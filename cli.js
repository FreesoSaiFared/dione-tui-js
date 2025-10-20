#!/usr/bin/env node

const React = require('react');
const { render } = require('ink');
const App = require('./App.js');

// Handle process signals for graceful shutdown
process.on('SIGINT', () => {
  process.exit(0);
});

process.on('SIGTERM', () => {
  process.exit(0);
});

// Check if we're in a terminal that supports the TUI
if (!process.stdout.isTTY) {
  console.error('Dione TUI requires a terminal with TTY support');
  process.exit(1);
}

// Start the application
try {
  render(<App />);
} catch (error) {
  console.error('Failed to start Dione TUI:', error.message);
  process.exit(1);
}