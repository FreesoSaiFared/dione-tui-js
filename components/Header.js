const React = require('react');
const { Box, Text, Color } = require('ink');

const Header = ({ activeTab }) => {
  return (
    <Box borderStyle="double" flexDirection="column" marginBottom={1}>
      <Box justifyContent="center" marginBottom={1}>
        <Color bold brightBlue>
          DIONE PACKAGE MANAGER - TUI
        </Color>
      </Box>

      <Box justifyContent="space-around">
        <Box>
          {activeTab === 'packages' ? (
            <Color bold brightGreen>
              [1] Packages
            </Color>
          ) : (
            <Color dimColor>
              [1] Packages
            </Color>
          )}
        </Box>

        <Box>
          {activeTab === 'system' ? (
            <Color bold brightGreen>
              [2] System Monitor
            </Color>
          ) : (
            <Color dimColor>
              [2] System Monitor
            </Color>
          )}
        </Box>
      </Box>
    </Box>
  );
};

module.exports = Header;