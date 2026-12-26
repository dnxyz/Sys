const assert = require("node:assert/strict");
const test = require("node:test");
const { createUpdateService } = require("../update-service.cjs");

function createService({ packaged = true, available = true } = {}) {
  const calls = [];
  const app = {
    isPackaged: packaged,
    getVersion: () => "1.0.2"
  };
  const autoUpdater = {
    checkForUpdates: async () => {
      calls.push("check");
      return {
        isUpdateAvailable: available,
        updateInfo: { version: available ? "1.0.3" : "1.0.2" }
      };
    },
    downloadUpdate: async () => {
      calls.push("download");
    },
    quitAndInstall: (...args) => {
      calls.push(["install", ...args]);
    }
  };

  return { calls, service: createUpdateService({ app, autoUpdater }) };
}

test("checks update availability using Electron's updater", async () => {
  const { calls, service } = createService();

  assert.deepEqual(await service.checkForUpdates(), {
    available: true,
    state: "available",
    currentVersion: "1.0.2",
    latestVersion: "1.0.3"
  });
  assert.deepEqual(calls, ["check"]);
});

test("does not check for online updates in an unpackaged development run", async () => {
  const { calls, service } = createService({ packaged: false });

  assert.deepEqual(await service.checkForUpdates(), {
    available: false,
    state: "development",
    currentVersion: "1.0.2",
    latestVersion: null
  });
  assert.deepEqual(calls, []);
});

test("reports the installed version when no release is newer", async () => {
  const { calls, service } = createService({ available: false });

  assert.deepEqual(await service.checkForUpdates(), {
    available: false,
    state: "current",
    currentVersion: "1.0.2",
    latestVersion: "1.0.2"
  });
  assert.deepEqual(calls, ["check"]);
});

test("downloads the update and silently restarts into the installer", async () => {
  const { calls, service } = createService();
  await service.checkForUpdates();

  assert.deepEqual(await service.installUpdate(), { state: "installing" });
  assert.deepEqual(calls, ["check", "download", ["install", true, true]]);
});

test("does not start an update unless the packaged app found a release", async () => {
  const { calls, service } = createService({ available: false });
  await service.checkForUpdates();

  await assert.rejects(service.installUpdate(), /No Sys update is available/);
  assert.deepEqual(calls, ["check"]);
});

test("does not restart the app when downloading the update fails", async () => {
  const calls = [];
  const autoUpdater = {
    checkForUpdates: async () => ({
      isUpdateAvailable: true,
      updateInfo: { version: "1.0.3" }
    }),
    downloadUpdate: async () => {
      calls.push("download");
      throw new Error("Network unavailable");
    },
    quitAndInstall: () => calls.push("install")
  };
  const service = createUpdateService({
    app: { isPackaged: true, getVersion: () => "1.0.2" },
    autoUpdater
  });
  await service.checkForUpdates();

  await assert.rejects(service.installUpdate(), /Network unavailable/);
  assert.deepEqual(calls, ["download"]);
});
