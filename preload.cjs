const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("sysDesktop", {
  getVersion: () => ipcRenderer.invoke("sys:get-version"),
  checkForUpdates: () => ipcRenderer.invoke("sys:check-updates"),
  installUpdate: () => ipcRenderer.invoke("sys:install-update"),
  onUpdateProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on("sys:update-progress", listener);
    return () => ipcRenderer.removeListener("sys:update-progress", listener);
  }
});
