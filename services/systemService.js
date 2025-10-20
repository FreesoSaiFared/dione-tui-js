const si = require('systeminformation');

// Get system information with fallbacks
export const getSystemInfo = async () => {
  try {
    // Get CPU information
    const cpuData = await si.currentLoad();
    const cpuInfo = await si.cpu();

    // Get memory information
    const memData = await si.mem();

    // Get disk information
    const diskData = await si.fsSize();
    const mainDisk = diskData[0] || { size: 0, used: 0, available: 0 };

    // Get network information
    const networkData = await si.networkStats();
    const networkStats = networkData[0] || { tx_sec: 0, rx_sec: 0 };

    // Get system uptime
    const uptimeData = await si.time();

    return {
      cpu: {
        usage: cpuData.currentLoad || 0,
        cores: cpuInfo.cores || 1
      },
      memory: {
        total: memData.total || 0,
        used: memData.used || 0,
        free: memData.free || 0
      },
      disk: {
        total: mainDisk.size || 0,
        used: mainDisk.used || 0,
        free: mainDisk.available || 0
      },
      network: {
        upload: networkStats.tx_sec || 0,
        download: networkStats.rx_sec || 0
      },
      uptime: uptimeData.uptime || 0
    };
  } catch (error) {
    console.error('Failed to get system information:', error.message);

    // Return mock data if systeminformation fails
    return {
      cpu: {
        usage: Math.random() * 100,
        cores: 4
      },
      memory: {
        total: 8589934592, // 8GB
        used: 4294967296,  // 4GB
        free: 4294967296   // 4GB
      },
      disk: {
        total: 107374182400, // 100GB
        used: 53687091200,   // 50GB
        free: 53687091200    // 50GB
      },
      network: {
        upload: Math.random() * 1000000,
        download: Math.random() * 2000000
      },
      uptime: Math.floor(Date.now() / 1000) - 86400 // 1 day ago
    };
  }
};

// Get process information
export const getProcesses = async (limit = 10) => {
  try {
    const processes = await si.processes();
    return processes.list
      .sort((a, b) => b.pcpu - a.pcpu)
      .slice(0, limit)
      .map(proc => ({
        pid: proc.pid,
        name: proc.name,
        cpu: proc.pcpu,
        memory: proc.pmem,
        command: proc.command
      }));
  } catch (error) {
    console.error('Failed to get process information:', error.message);
    return [];
  }
};

// Get disk usage for all drives
export const getDiskUsage = async () => {
  try {
    const diskData = await si.fsSize();
    return diskData.map(disk => ({
      filesystem: disk.fs,
      mount: disk.mount,
      size: disk.size,
      used: disk.used,
      available: disk.available,
      usage: disk.use
    }));
  } catch (error) {
    console.error('Failed to get disk usage:', error.message);
    return [];
  }
};