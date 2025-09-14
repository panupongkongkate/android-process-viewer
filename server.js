const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const app = express();
const PORT = 3000;

// Map of package names to app names
const appNames = {
    'com.facebook.katana': 'Facebook',
    'com.facebook.services': 'Facebook Services',
    'com.instagram.android': 'Instagram',
    'com.ss.android.ugc.trill': 'TikTok',
    'com.vkontakte.android': 'VK',
    'jp.naver.line.android': 'LINE',
    'com.google.android.gms': 'Google Play Services',
    'com.google.android.gms.ui': 'Google Play Services UI',
    'com.google.android.gms.persistent': 'Google Play Services (Persistent)',
    'com.google.android.gms.unstable': 'Google Play Services (Unstable)',
    'com.google.android.googlequicksearchbox': 'Google Search',
    'com.google.android.inputmethod.latin': 'Gboard',
    'com.google.android.apps.messaging': 'Messages',
    'com.google.android.apps.photos': 'Google Photos',
    'com.google.android.calendar': 'Google Calendar',
    'com.google.android.videos': 'Google TV',
    'com.google.android.apps.turbo': 'Device Health Services',
    'com.google.android.apps.nbu.files': 'Files by Google',
    'com.google.android.webview': 'Android System WebView',
    'com.android.systemui': 'System UI',
    'com.android.settings': 'Settings',
    'com.android.phone': 'Phone',
    'com.android.bluetooth': 'Bluetooth',
    'com.android.vending': 'Google Play Store',
    'com.android.providers.calendar': 'Calendar Storage',
    'com.termux': 'Termux',
    'com.transsion.XOSLauncher.upgrade': 'XOS Launcher',
    'com.transsion.camera': 'Camera',
    'com.transsion.phonemaster': 'Phone Master',
    'com.transsion.phonemanager': 'Phone Manager',
    'com.transsion.smartpanel': 'Smart Panel',
    'com.transsion.trancare': 'TranCare',
    'com.transsion.sk': 'Smart Key',
    'com.transsion.dtsaudio': 'DTS Audio',
    'com.transsion.batterylab': 'Battery Lab',
    'com.gallery20': 'Gallery',
    'com.mediatek.ims': 'IMS Service',
    'com.google.android.ims': 'Carrier Services',
    'com.google.android.ext.services': 'Android Services Library',
    'com.google.process.gapps': 'Google Apps',
    'com.google.process.gservices': 'Google Services',
    'android.process.media': 'Media Storage',
    'android.process.acore': 'Contacts Storage',
    'com.google.android.providers.media.module': 'Media Provider',
    'com.hoffnung.mobile.service': 'Hoffnung Service',
    'com.hoffnung:remote': 'Hoffnung Remote',
    'com.skyroam.silverhelper': 'Skyroam Helper',
    'com.rlk.weathers': 'Weather',
    'com.transsnet.store': 'App Store',
    'com.google.android.projection.gearhead:car': 'Android Auto',
    'com.transsion.plat.appupdate': 'App Update',
    'com.transsion.kolun.assistant': 'Assistant',
    'com.transsion.uxdetector': 'UX Detector',
    'com.transsion.bluetooth': 'Bluetooth Manager',
    'com.transsion.videocallenhancer': 'Video Call Enhancer',
    'com.transsion.android.os.fw': 'System Framework',
    'com.transsion.tabe': 'Tabe Service',
    'com.transsion.ossettingsext': 'Settings Extension',
    'com.transsion.statisticalsales': 'Statistical Sales',
    'com.transsion.tranengine': 'Tran Engine',
    'com.mediatek.simprocessor': 'SIM Processor',
    'com.mediatek.voicecommand': 'Voice Command',
    'com.android.networkstack.process': 'Network Stack',
    'com.android.se': 'Secure Element',
    '.adservices': 'Ad Services'
};

// Helper function to extract app name from package name
function getAppNameFromPackage(packageName) {
    // If it's a known app, return from map
    if (appNames[packageName]) {
        return appNames[packageName];
    }

    // Try to extract meaningful name from package
    if (packageName.includes(':')) {
        // Handle service processes like com.app:service
        const baseName = packageName.split(':')[0];
        if (appNames[baseName]) {
            const serviceName = packageName.split(':')[1];
            return `${appNames[baseName]} (${serviceName})`;
        }
        return formatPackageName(baseName) + ' (' + packageName.split(':')[1] + ')';
    }

    return formatPackageName(packageName);
}

// Format package name to be more readable
function formatPackageName(packageName) {
    if (!packageName.includes('.')) {
        return packageName;
    }

    const parts = packageName.split('.');
    const lastPart = parts[parts.length - 1];

    // Capitalize first letter and replace underscores
    const formatted = lastPart.replace(/_/g, ' ');
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

// Serve static files
app.use(express.static(__dirname));

// CORS headers
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

// API endpoint to get connected devices
app.get('/api/devices', (req, res) => {
    exec('adb devices', (error, stdout, stderr) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }

        const lines = stdout.split('\n').filter(line => line.trim());
        const devices = [];

        for (let i = 1; i < lines.length; i++) {
            const parts = lines[i].split('\t');
            if (parts.length === 2) {
                devices.push({
                    id: parts[0].trim(),
                    status: parts[1].trim()
                });
            }
        }

        res.json(devices);
    });
});

// API endpoint to get processes from specific device
app.get('/api/processes/:deviceId', (req, res) => {
    const deviceId = req.params.deviceId;
    const command = `adb -s ${deviceId} shell "ps -A"`;

    exec(command, { maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }

        const lines = stdout.split('\n');
        const processes = [];

        // Skip header line
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Parse process line
            const parts = line.split(/\s+/);
            if (parts.length >= 9) {
                const processName = parts.slice(8).join(' ');
                const process = {
                    user: parts[0],
                    pid: parseInt(parts[1]),
                    ppid: parseInt(parts[2]),
                    vsz: parseInt(parts[3]),
                    rss: parseInt(parts[4]),
                    wchan: parts[5],
                    addr: parts[6],
                    status: parts[7],
                    name: processName,
                    appName: getAppNameFromPackage(processName)
                };

                // Filter to show only user apps and important system processes
                if (process.user.startsWith('u0_a') ||
                    process.name.includes('com.') ||
                    process.user === 'system' ||
                    process.user === 'radio' ||
                    process.user === 'bluetooth') {
                    processes.push(process);
                }
            }
        }

        // Sort by RSS (memory usage) descending
        processes.sort((a, b) => b.rss - a.rss);

        res.json(processes);
    });
});

// API endpoint to kill a process - now also accepts package name
app.post('/api/kill/:deviceId/:target', (req, res) => {
    const { deviceId, target } = req.params;

    // First get the process info to determine if it's a package name
    const checkCommand = `adb -s ${deviceId} shell "ps -A | grep ${target}"`;

    exec(checkCommand, (checkError, checkStdout) => {
        let killCommand;
        let appPackage = null;

        // Check if target is a PID (all digits) or contains dots (package name)
        if (/^\d+$/.test(target)) {
            // It's a PID - try to find the package name
            const lines = checkStdout.split('\n').filter(line => line.includes(target));
            if (lines.length > 0) {
                const parts = lines[0].split(/\s+/);
                if (parts.length >= 9) {
                    const processName = parts.slice(8).join(' ');
                    if (processName.includes('.')) {
                        appPackage = processName.split(':')[0]; // Remove :service suffix if exists
                    }
                }
            }
        } else if (target.includes('.')) {
            // It's already a package name
            appPackage = target.split(':')[0]; // Remove :service suffix if exists
        }

        // Use force-stop if we have a package name, otherwise try kill with sudo
        if (appPackage) {
            killCommand = `adb -s ${deviceId} shell "am force-stop ${appPackage}"`;
        } else {
            // Fallback to kill (might fail without root)
            killCommand = `adb -s ${deviceId} shell "kill ${target}"`;
        }

        exec(killCommand, (error, stdout, stderr) => {
            if (error && !appPackage) {
                // If kill failed, try to extract package name and use force-stop
                const fallbackCommand = `adb -s ${deviceId} shell "ps -A | grep ${target} | head -1"`;
                exec(fallbackCommand, (fbError, fbStdout) => {
                    if (!fbError && fbStdout) {
                        const parts = fbStdout.split(/\s+/);
                        if (parts.length >= 9) {
                            const processName = parts.slice(8).join(' ');
                            if (processName.includes('.')) {
                                const packageName = processName.split(':')[0];
                                const forceStopCommand = `adb -s ${deviceId} shell "am force-stop ${packageName}"`;

                                exec(forceStopCommand, (fsError) => {
                                    if (fsError) {
                                        return res.status(500).json({
                                            error: 'Cannot kill process. Need root access or use force-stop manually.'
                                        });
                                    }
                                    res.json({
                                        success: true,
                                        message: `Force stopped ${packageName}`,
                                        method: 'force-stop'
                                    });
                                });
                                return;
                            }
                        }
                    }
                    return res.status(500).json({ error: error.message });
                });
            } else {
                res.json({
                    success: true,
                    message: appPackage ? `Force stopped ${appPackage}` : `Process ${target} killed`,
                    method: appPackage ? 'force-stop' : 'kill'
                });
            }
        });
    });
});

// API endpoint to get device info
app.get('/api/device-info/:deviceId', (req, res) => {
    const deviceId = req.params.deviceId;
    const commands = {
        model: `adb -s ${deviceId} shell "getprop ro.product.model"`,
        android: `adb -s ${deviceId} shell "getprop ro.build.version.release"`,
        sdk: `adb -s ${deviceId} shell "getprop ro.build.version.sdk"`,
        manufacturer: `adb -s ${deviceId} shell "getprop ro.product.manufacturer"`
    };

    const deviceInfo = {};
    let completed = 0;
    const total = Object.keys(commands).length;

    Object.entries(commands).forEach(([key, cmd]) => {
        exec(cmd, (error, stdout) => {
            deviceInfo[key] = error ? 'N/A' : stdout.trim();
            completed++;

            if (completed === total) {
                res.json(deviceInfo);
            }
        });
    });
});

// Serve the HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'android_process_viewer.html'));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});