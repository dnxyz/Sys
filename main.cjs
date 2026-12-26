const { app, BrowserWindow, ipcMain } = require("electron");
const { autoUpdater } = require("electron-updater");
const path = require("node:path");
const { createUpdateService } = require("./update-service.cjs");

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;
autoUpdater.allowPrerelease = false;
if (process.platform === "win32") {
  autoUpdater.installDirectory = path.dirname(process.execPath);
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 760,
    minWidth: 820,
    minHeight: 640,
    backgroundColor: "#f4f4f2",
    autoHideMenuBar: true,
    title: "Sys",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile("index.html");
}

app.whenReady().then(() => {
  const updateService = createUpdateService({ app, autoUpdater });
  ipcMain.handle("sys:get-version", () => app.getVersion());
  ipcMain.handle("sys:check-updates", () => updateService.checkForUpdates());
  ipcMain.handle("sys:install-update", () => updateService.installUpdate());

  autoUpdater.on("download-progress", (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("sys:update-progress", {
        percent: progress.percent
      });
    }
  });

  autoUpdater.on("error", (error) => {
    console.error("Não foi possível atualizar o Sys:", error);
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
