const React = require('react');
const { useState, useEffect } = React;
const { Box, Text, useInput } = require('ink');
const { getSystemInfo } = require('../services/systemService.js');

const SystemMonitor = () => {
  const [systemInfo, setSystemInfo] = useState({
    cpu: { usage: 0, cores: 0 },
    memory: { total: 0, used: 0, free: 0 },
    disk: { total: 0, used: 0, free: 0 },
    network: { upload: 0, download: 0 },
    uptime: 0
  });
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const loadSystemInfo = async () => {
      try {
        const info = await getSystemInfo();
        setSystemInfo(info);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load system info:', error.message);
        setLoading(false);
      }
    };

    loadSystemInfo();

    if (autoRefresh) {
      const interval = setInterval(loadSystemInfo, 2000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  useInput((input, key) => {
    if (input === 'r') {
      setLoading(true);
      getSystemInfo()
        .then(setSystemInfo)
        .catch(console.error)
        .finally(() => setLoading(false));
    }

    if (input === ' ') {
      setAutoRefresh(prev => !prev);
    }
  });

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const getProgressBar = (percentage, width = 20) => {
    const filled = Math.round((percentage / 100) * width);
    const empty = width - filled;
    const bar = '█'.repeat(filled) + '░'.repeat(empty);

    let color = 'white';
    if (percentage >= 90) color = 'red';
    else if (percentage >= 70) color = 'yellow';
    else if (percentage >= 50) color = 'green';

    return (
      <Text color={color}>
        [{bar}] {percentage.toFixed(1)}%
      </Text>
    );
  };

  const memoryUsage = systemInfo.memory.total > 0
    ? (systemInfo.memory.used / systemInfo.memory.total) * 100
    : 0;

  const diskUsage = systemInfo.disk.total > 0
    ? (systemInfo.disk.used / systemInfo.disk.total) * 100
    : 0;

  if (loading) {
    return (
      <Box flexDirection="column" flexGrow={1}>
        <Box borderStyle="single" padding={1} marginBottom={1}>
          <Text bold>System Monitor</Text>
        </Box>
        <Box justifyContent="center" flexGrow={1}>
          <Text dimColor>Loading system information...</Text>
        </Box>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" flexGrow={1}>
      <Box borderStyle="single" padding={1} marginBottom={1}>
        <Text bold>System Monitor</Text>
      </Box>

      <Box flexDirection="column" flexGrow={1}>
        {/* CPU Section */}
        <Box marginBottom={1}>
          <Box width={15}>
            <Text bold>CPU:</Text>
          </Box>
          <Box flexGrow={1}>
            {getProgressBar(systemInfo.cpu.usage)}
          </Box>
          <Box width={20}>
            <Text dimColor> ({systemInfo.cpu.cores} cores)</Text>
          </Box>
        </Box>

        {/* Memory Section */}
        <Box marginBottom={1}>
          <Box width={15}>
            <Text bold>Memory:</Text>
          </Box>
          <Box flexGrow={1}>
            {getProgressBar(memoryUsage)}
          </Box>
          <Box width={30}>
            <Text dimColor>
              {formatBytes(systemInfo.memory.used)} / {formatBytes(systemInfo.memory.total)}
            </Text>
          </Box>
        </Box>

        {/* Disk Section */}
        <Box marginBottom={1}>
          <Box width={15}>
            <Text bold>Disk:</Text>
          </Box>
          <Box flexGrow={1}>
            {getProgressBar(diskUsage)}
          </Box>
          <Box width={30}>
            <Text dimColor>
              {formatBytes(systemInfo.disk.used)} / {formatBytes(systemInfo.disk.total)}
            </Text>
          </Box>
        </Box>

        {/* Network Section */}
        <Box marginBottom={1}>
          <Box width={15}>
            <Text bold>Network:</Text>
          </Box>
          <Box flexGrow={1}>
            <Text dimColor>
              ↓ {formatBytes(systemInfo.network.download)}/s ↑ {formatBytes(systemInfo.network.upload)}/s
            </Text>
          </Box>
        </Box>

        {/* Uptime Section */}
        <Box marginBottom={1}>
          <Box width={15}>
            <Text bold>Uptime:</Text>
          </Box>
          <Box flexGrow={1}>
            <Text dimColor>{formatUptime(systemInfo.uptime)}</Text>
          </Box>
        </Box>

        {/* Auto-refresh status */}
        <Box marginTop={2}>
          <Text color={autoRefresh ? 'green' : 'yellow'}>
            Auto-refresh: {autoRefresh ? 'ON' : 'OFF'}
          </Text>
        </Box>
      </Box>

      <Box borderStyle="single" padding={1}>
        <Text dimColor>
          r Refresh | Space Toggle Auto-refresh (2s interval)
        </Text>
      </Box>
    </Box>
  );
};

module.exports = SystemMonitor;