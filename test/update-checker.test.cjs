const assert = require("node:assert/strict");
const test = require("node:test");
const { compareVersions, getUpdateInfo, validateDownloadUrl } = require("../update-checker.cjs");

test("compares numeric version components instead of string order", () => {
  assert.equal(compareVersions("1.0.10", "1.0.9"), 1);
  assert.equal(compareVersions("v1.2.0", "1.2.0"), 0);
  assert.equal(compareVersions("1.1.0", "1.2.0"), -1);
});

test("returns the GitHub-normalized installer when a newer release is available", () => {
  const result = getUpdateInfo(
    {
      tag_name: "v1.0.1",
      draft: false,
      prerelease: false,
      assets: [
        {
          name: "Sys.Setup.1.0.1.exe",
          browser_download_url:
            "https://github.com/dnxyz/Sys/releases/download/v1.0.1/Sys.Setup.1.0.1.exe"
        }
      ]
    },
    "1.0.0"
  );

  assert.equal(result.available, true);
  assert.equal(result.latestVersion, "1.0.1");
  assert.match(result.downloadUrl, /Sys\.Setup\.1\.0\.1\.exe$/);
});

test("continues accepting installer asset names with spaces", () => {
  const result = getUpdateInfo(
    {
      tag_name: "v1.0.1",
      draft: false,
      prerelease: false,
      assets: [
        {
          name: "Sys Setup 1.0.1.exe",
          browser_download_url:
            "https://github.com/dnxyz/Sys/releases/download/v1.0.1/Sys%20Setup%201.0.1.exe"
        }
      ]
    },
    "1.0.0"
  );

  assert.equal(result.available, true);
  assert.match(result.downloadUrl, /Sys%20Setup%201\.0\.1\.exe$/);
});

test("does not offer an installer when the installed version is current", () => {
  const result = getUpdateInfo(
    { tag_name: "v1.0.0", draft: false, prerelease: false, assets: [] },
    "1.0.0"
  );

  assert.equal(result.available, false);
  assert.equal(result.state, "current");
});

test("rejects releases without the expected installer and untrusted download URLs", () => {
  assert.throws(
    () =>
      getUpdateInfo(
        { tag_name: "v1.0.1", draft: false, prerelease: false, assets: [] },
        "1.0.0"
      ),
    /missing its Windows installer/
  );
  assert.throws(
    () => validateDownloadUrl("https://example.com/installer.exe"),
    /not a trusted GitHub release asset/
  );
  assert.throws(
    () =>
      validateDownloadUrl(
        "https://github.com/dnxyz/Sys/releases/download/v1.0.1/other.exe"
      ),
    /not a trusted GitHub release asset/
  );
});
