const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("sysDesktop", {
  getVersion: () => ipcRenderer.invoke("sys:get-version"),
  checkForUpdates: () => ipcRenderer.invoke("sys:check-updates"),
  openUpdate: (downloadUrl) => ipcRenderer.invoke("sys:open-update", downloadUrl)
});
