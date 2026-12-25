const GITHUB_RELEASE_PATH = "/dnxyz/Sys/releases/download/";
const TRUSTED_INSTALLER_PATH =
  /^\/dnxyz\/Sys\/releases\/download\/v?(\d+\.\d+\.\d+)\/Sys(?:%20Setup%20|\.Setup\.)\1\.exe$/;

function parseVersion(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) {
    throw new Error(`Invalid Sys release version: ${version}`);
  }

  return match.slice(1).map(Number);
}

function compareVersions(leftVersion, rightVersion) {
  const left = parseVersion(leftVersion);
  const right = parseVersion(rightVersion);

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return left[index] > right[index] ? 1 : -1;
    }
  }

  return 0;
}

function getUpdateInfo(release, currentVersion) {
  if (!release || release.draft || release.prerelease) {
    throw new Error("GitHub did not return a published stable Sys release.");
  }

  const latestVersion = parseVersion(release.tag_name).join(".");
  if (compareVersions(latestVersion, currentVersion) <= 0) {
    return {
      available: false,
      state: "current",
      currentVersion,
      latestVersion
    };
  }

  const installerNames = [
    `Sys.Setup.${latestVersion}.exe`,
    `Sys Setup ${latestVersion}.exe`
  ];
  const installer = release.assets?.find((asset) => installerNames.includes(asset.name));
  if (!installer) {
    throw new Error(`The release is missing its Windows installer: ${installerNames.join(" or ")}`);
  }

  return {
    available: true,
    state: "available",
    currentVersion,
    latestVersion,
    downloadUrl: validateDownloadUrl(
      installer.browser_download_url,
      release.tag_name,
      installer.name
    )
  };
}

function validateDownloadUrl(downloadUrl, releaseTag, installerName) {
  let url;
  try {
    url = new URL(downloadUrl);
  } catch {
    throw new Error("The Sys release contains an invalid installer URL.");
  }

  if (releaseTag && installerName) {
    const expectedPath =
      `${GITHUB_RELEASE_PATH}${encodeURIComponent(releaseTag)}/` +
      encodeURIComponent(installerName);
    if (url.pathname !== expectedPath) {
      throw new Error("The installer URL does not match the Sys GitHub release.");
    }
  }

  if (
    url.protocol !== "https:" ||
    url.hostname !== "github.com" ||
    url.port ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !TRUSTED_INSTALLER_PATH.test(url.pathname)
  ) {
    throw new Error("The Sys installer URL is not a trusted GitHub release asset.");
  }

  return url.toString();
}

module.exports = {
  compareVersions,
  getUpdateInfo,
  validateDownloadUrl
};
