const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false // For simplicity in this setup, allows node in renderer if needed
        },
        icon: path.join(__dirname, '../public/vite.svg') // Set icon if available
    });

    // Check if we are in development mode
    const isDev = !app.isPackaged;

    if (isDev) {
        win.loadURL('http://localhost:5174');
        // Open the DevTools.
        // win.webContents.openDevTools();
    } else {
        // In production, load the built index.html
        win.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
