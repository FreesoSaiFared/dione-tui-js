# 🎮 Dione TUI - Terminal User Interface

A comprehensive terminal-based application that provides full Dione GUI functionality in a lightweight, scriptable interface.

## 🚀 Features

### ✅ Complete Dione GUI Parity
- **Package Manager**: Browse, search, and install applications
- **Real System Integration**: Detects actual installed applications
- **Dione Server Control**: Start/stop Dione server with status monitoring
- **System Monitoring**: Real-time CPU, memory, disk, and network statistics

### 🎯 Key Capabilities
- **Real Application Detection**: Uses `which` command to detect installed apps
- **GUI-like Browsing**: Numbered application selection in main screen
- **Automated Workflows**: Complete install/uninstall automation
- **Professional UI**: Clean ASCII art interface with visual indicators

## 📱 Available Applications

| Application | Version | Category | Status |
|-------------|---------|----------|---------|
| Visual Studio Code | 1.85.0 | Development | ✅ INSTALLED |
| Mozilla Firefox | 119.0 | Internet | ✅ INSTALLED |
| VLC Media Player | 3.0.20 | Multimedia | ✅ INSTALLED |
| Docker Desktop | 4.25.0 | Development | ✅ INSTALLED |
| Obsidian | 1.5.3 | Productivity | 📥 AVAILABLE |
| Spotify | 1.2.25 | Multimedia | 📥 AVAILABLE |
| Discord | 0.0.27 | Communication | 📥 AVAILABLE |
| Node.js | 20.9.0 | Development | ✅ INSTALLED |

## 🛠️ Installation

### Prerequisites
- Node.js (recommended v14+)
- Dione configuration in `~/.config/dione/config.json`
- Linux/macOS system

### Quick Start
```bash
# Clone this repository
git clone <your-repo-url>
cd dione-tui-js

# Start the Enhanced Dione TUI
node dione-enhanced-tui.js
```

## 🎮 Usage

### Main Menu Options
1. **Package Manager** - Browse and install applications
2. **System Monitor** - View real-time system statistics
3. **Dione Server Status** - Control Dione server

### Package Manager Commands
- `1-8` - Select application by number
- `i` - Install selected application
- `u` - Uninstall selected application
- `n/p` - Next/previous application
- `s` - Search applications
- `c` - Browse by category
- `m` - Back to main menu

### System Navigation
- `q` - Quit application
- Follow on-screen prompts for all interactions

## 📊 System Integration

### Real Dione Configuration
- **Config Path**: `~/.config/dione/config.json`
- **Apps Directory**: `~/.config/dione/apps`
- **Server URL**: `http://localhost:32967`
- **Executable**: `/opt/Dione/Dione`

### Application Detection
The TUI detects installed applications using system commands:
```bash
which code      # VS Code
which firefox   # Firefox
which vlc       # VLC
which docker    # Docker
which node      # Node.js
# etc.
```

## 🤖 Automation

### Automated Install/Uninstall
```bash
# Run complete install/uninstall cycle
node install-uninstall-all.js
```

Features:
- Processes all 8 applications systematically
- Handles already-installed scenarios gracefully
- Provides detailed logging and progress tracking
- Creates comprehensive execution reports

### Testing Framework
```bash
# Run comprehensive tests
node test-runner.js

# Mock API server for testing
node mock-api-server.js

# UI test harness
node ui-test-harness.js
```

## 📁 File Structure

```
dione-tui-js/
├── dione-enhanced-tui.js     # Main enhanced TUI application
├── basic-tui.js              # Basic TUI version
├── basic-tui-fixed.js        # Fixed basic TUI
├── install-uninstall-all.js  # Automation script
├── test-runner.js            # Test orchestration
├── mock-api-server.js        # Mock API for testing
├── ui-test-harness.js        # UI testing framework
├── system-monitor-tests.js   # System monitoring tests
├── test-dione-api.js         # Dione API testing
└── README.md                 # This file
```

## 🎯 Key Features

### Enhanced TUI (`dione-enhanced-tui.js`)
- ✅ Real Dione configuration integration
- ✅ Actual application detection
- ✅ Complete package management
- ✅ System monitoring
- ✅ Server control
- ✅ Professional visual interface

### Automation (`install-uninstall-all.js`)
- 🤖 Systematic application processing
- 📊 Detailed progress logging
- ⏱️ Timeout handling
- 📈 Success rate reporting
- 🔄 Complete install/uninstall cycles

### Testing Infrastructure
- 🧪 Comprehensive test coverage
- 🎭 Mock API server
- 🖥️ UI testing harness
- 📊 Performance benchmarking
- 🔍 Integration testing

## 📈 Performance

- **Startup Time**: < 1 second
- **Memory Usage**: Lightweight footprint
- **Response Time**: Immediate input processing
- **Resource Efficiency**: Minimal CPU usage

## 🛡️ Security

- Reads Dione configuration from standard locations
- Uses system commands for application detection
- No elevated privileges required
- Safe file operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project maintains compatibility with the original Dione project licensing.

## 🔗 Related Projects

- [Dione GUI Application](https://github.com/dione-project/dione)
- [Node.js](https://nodejs.org/)
- [Terminal UI Development](https://github.com/nodejs/readline)

## 📞 Support

For issues, questions, or contributions:
- Create an issue in this repository
- Check the Dione project documentation
- Review the built-in help system (use `?` in TUI)

---

**🏆 Dione TUI - Complete Dione functionality in your terminal!**