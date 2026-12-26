function createUpdateService({ app, autoUpdater }) {
  let updateAvailable = false;

  return {
    async checkForUpdates() {
      const currentVersion = app.getVersion();
      if (!app.isPackaged) {
        return {
          available: false,
          state: "development",
          currentVersion,
          latestVersion: null
        };
      }

      const result = await autoUpdater.checkForUpdates();
      updateAvailable = Boolean(result?.isUpdateAvailable);

      return {
        available: updateAvailable,
        state: updateAvailable ? "available" : "current",
        currentVersion,
        latestVersion: result?.updateInfo.version ?? currentVersion
      };
    },

    async installUpdate() {
      if (!app.isPackaged) {
        throw new Error("Sys updates can only be installed from the packaged app.");
      }
      if (!updateAvailable) {
        throw new Error("No Sys update is available to install.");
      }

      await autoUpdater.downloadUpdate();
      autoUpdater.quitAndInstall(true, true);
      return { state: "installing" };
    }
  };
}

module.exports = { createUpdateService };
