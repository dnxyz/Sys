const { app, BrowserWindow, ipcMain, net, shell } = require("electron");
const path = require("node:path");
const { getUpdateInfo, validateDownloadUrl } = require("./update-checker.cjs");

const REPOSITORY_API_URL = "https://api.github.com/repos/dnxyz/Sys";
const LATEST_RELEASE_API_URL = `${REPOSITORY_API_URL}/releases/latest`;
const GITHUB_HEADERS = {
  Accept: "application/vnd.github+json",
  "User-Agent": "Sys-Desktop",
  "X-GitHub-Api-Version": "2022-11-28"
};

async function checkForUpdates() {
  const currentVersion = app.getVersion();
  const response = await net.fetch(LATEST_RELEASE_API_URL, {
    headers: GITHUB_HEADERS
  });

  if (response.status === 404) {
    const repositoryResponse = await net.fetch(REPOSITORY_API_URL, {
      headers: GITHUB_HEADERS
    });

    if (!repositoryResponse.ok) {
      throw new Error(
        `GitHub returned ${repositoryResponse.status} while checking the Sys repository.`
      );
    }

    return {
      available: false,
      state: "unpublished",
      currentVersion,
      latestVersion: null
    };
  }

  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status} while checking for updates.`);
  }

  const release = await response.json();
  return getUpdateInfo(release, currentVersion);
}

function createWindow() {
  const window = new BrowserWindow({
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

  window.loadFile("index.html");
}

app.whenReady().then(() => {
  ipcMain.handle("sys:get-version", () => app.getVersion());
  ipcMain.handle("sys:check-updates", checkForUpdates);
  ipcMain.handle("sys:open-update", async (_event, downloadUrl) => {
    await shell.openExternal(validateDownloadUrl(downloadUrl));
  });

  ipcMain.on("sys:minimize", (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
  });

  ipcMain.on("sys:close", (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close();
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
