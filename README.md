# 🤖 Android Process Viewer

A web-based tool to monitor and manage Android device processes via ADB (Android Debug Bridge). This tool provides a user-friendly interface to view running processes, check memory usage, and kill unnecessary apps on your Android device.

## ✨ Features

- **Device Selection**: Choose from multiple connected Android devices
- **Real-time Process Monitoring**: View running processes with detailed information
- **Memory Usage Analysis**: Monitor RAM consumption per process
- **Process Management**: Kill/Force-stop applications safely
- **App Name Recognition**: Displays friendly names for popular apps
- **Auto-refresh**: Continuous monitoring with configurable intervals
- **Filtering & Search**: Find specific processes quickly
- **Statistics Dashboard**: Overview of system resource usage

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **ADB (Android Debug Bridge)** - Must be accessible from command line
- **Android device** with USB debugging enabled
- **Web browser** for the interface

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/Android-Process-Viewer.git
   cd Android-Process-Viewer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Ensure ADB is working**
   ```bash
   adb devices
   ```
   Make sure your Android device appears in the list.

## 🚀 Usage

1. **Start the server**
   ```bash
   npm start
   ```

2. **Open your browser**
   Navigate to `http://localhost:3000`

3. **Select your device**
   Choose your Android device from the dropdown menu

4. **Monitor processes**
   Click "แสดง Process" to view running processes

## 📱 Setting up Android Device

1. **Enable Developer Options**
   - Go to Settings > About Phone
   - Tap "Build Number" 7 times

2. **Enable USB Debugging**
   - Go to Settings > Developer Options
   - Enable "USB Debugging"

3. **Connect via USB**
   - Connect your device to computer
   - Allow USB debugging when prompted

## 🎯 Interface Guide

### Main Features
- **Device Selector**: Choose which connected device to monitor
- **Process List**: View all running processes with details:
  - **App Name**: Friendly name of the application
  - **User**: Process owner (system, user apps)
  - **PID**: Process ID
  - **Memory**: RAM usage in MB
  - **Package Name**: Full package identifier

### Actions
- **Kill Button**: Force-stop applications (uses `am force-stop` for safety)
- **Auto-refresh**: Automatically update process list every 5 seconds
- **Filter**: Search processes by name or package

### Statistics
- **Total Processes**: Number of running processes
- **User Apps**: Count of user-installed apps
- **System Apps**: Count of system processes
- **Total Memory**: Combined RAM usage

## ⚡ API Endpoints

- `GET /api/devices` - List connected Android devices
- `GET /api/processes/:deviceId` - Get processes for specific device
- `POST /api/kill/:deviceId/:target` - Kill process by PID or package name
- `GET /api/device-info/:deviceId` - Get device information

## 🛡️ Security Features

- Uses `am force-stop` instead of direct `kill` for safer process termination
- Automatically detects package names from PIDs
- Fallback mechanisms for different Android versions
- No root access required

## 🔍 Troubleshooting

### ADB not found
```bash
# Add ADB to PATH or use full path
export PATH="$HOME/Android/Sdk/platform-tools:$PATH"
```

### Device not detected
```bash
# Check USB debugging
adb devices

# Restart ADB server
adb kill-server
adb start-server
```

### Permission denied when killing processes
- The tool automatically uses `am force-stop` which doesn't require root
- Some system processes cannot be killed without root access

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## ⚠️ Disclaimer

This tool is for monitoring and managing processes on your own Android devices. Use responsibly and ensure you have proper permissions for any devices you monitor.