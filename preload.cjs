const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("sysDesktop", {
  minimize: () => ipcRenderer.send("sys:minimize"),
  close: () => ipcRenderer.send("sys:close"),
  getVersion: () => ipcRenderer.invoke("sys:get-version"),
  checkForUpdates: () => ipcRenderer.invoke("sys:check-updates"),
  openUpdate: (downloadUrl) => ipcRenderer.invoke("sys:open-update", downloadUrl)
});
