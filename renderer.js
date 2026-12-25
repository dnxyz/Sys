const enterButton = document.querySelector("#enter-button");
const welcomeView = document.querySelector("#welcome-view");
const loginView = document.querySelector("#login-view");
const loginInput = document.querySelector("#login-input");
const passwordInput = document.querySelector("#password-input");
const passwordToggle = document.querySelector("#password-toggle");
const backButton = document.querySelector("#back-button");
const loginForm = document.querySelector("#login-form");
const formMessage = document.querySelector("#form-message");
const eyebrowText = document.querySelector("#eyebrow-text");
const minimizeButton = document.querySelector(".window-control.minimize");
const closeButton = document.querySelector(".window-control.close");
const appVersion = document.querySelector("#app-version");
const updateStatus = document.querySelector("#update-status");
const checkUpdatesButton = document.querySelector("#check-updates-button");
const updateNotice = document.querySelector("#update-notice");
const updateVersion = document.querySelector("#update-version");
const downloadUpdateButton = document.querySelector("#download-update-button");
const dismissUpdateButton = document.querySelector("#dismiss-update-button");
let isCheckingForUpdates = false;
let hideUpdateNoticeTimer;

function showLogin() {
  welcomeView.classList.add("is-leaving");
  loginView.classList.add("is-active");
  welcomeView.setAttribute("aria-hidden", "true");
  loginView.setAttribute("aria-hidden", "false");
  eyebrowText.textContent = "SUA CONTA SYS";
  formMessage.textContent = "";
  loginInput.focus();
}

function showWelcome() {
  loginView.classList.remove("is-active");
  welcomeView.classList.remove("is-leaving");
  loginView.setAttribute("aria-hidden", "true");
  welcomeView.setAttribute("aria-hidden", "false");
  eyebrowText.textContent = "UM BOM COMEÇO";
  formMessage.textContent = "";
  passwordInput.value = "";
  enterButton.focus();
}

enterButton.addEventListener("click", showLogin);
backButton.addEventListener("click", showWelcome);

passwordToggle.addEventListener("click", () => {
  const isPasswordHidden = passwordInput.type === "password";
  passwordInput.type = isPasswordHidden ? "text" : "password";
  passwordToggle.setAttribute(
    "aria-label",
    isPasswordHidden ? "Ocultar senha" : "Mostrar senha"
  );
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent =
    "A conexão com o serviço de autenticação ainda não foi configurada.";
});

minimizeButton.addEventListener("click", () => {
  window.sysDesktop?.minimize();
});

closeButton.addEventListener("click", () => {
  window.sysDesktop?.close();
});

function showUpdateNotice(release) {
  updateVersion.textContent = `A versão ${release.latestVersion} já está pronta.`;
  updateNotice.dataset.downloadUrl = release.downloadUrl;
  updateNotice.hidden = false;
  window.requestAnimationFrame(() => updateNotice.classList.add("is-visible"));
}

function hideUpdateNotice() {
  window.clearTimeout(hideUpdateNoticeTimer);
  updateNotice.classList.remove("is-visible");
  hideUpdateNoticeTimer = window.setTimeout(() => {
    updateNotice.hidden = true;
  }, 250);
}

async function checkForUpdates(quiet = false) {
  if (isCheckingForUpdates) {
    return;
  }

  if (!window.sysDesktop?.checkForUpdates) {
    if (!quiet) {
      updateStatus.textContent = "Abra o aplicativo Sys para verificar atualizações.";
    }
    return;
  }

  isCheckingForUpdates = true;
  checkUpdatesButton.disabled = true;
  if (!quiet) {
    updateStatus.textContent = "Verificando atualizações...";
  }

  try {
    const result = await window.sysDesktop.checkForUpdates();
    if (result.available) {
      showUpdateNotice(result);
      updateStatus.textContent = `Nova versão disponível: v${result.latestVersion}`;
    } else if (!quiet) {
      updateStatus.textContent =
        result.state === "unpublished"
          ? "Ainda não há versões publicadas no GitHub."
          : `Você está na versão mais recente (v${result.latestVersion}).`;
    }
  } catch (error) {
    console.error("Não foi possível verificar as atualizações do Sys:", error);
    if (!quiet) {
      updateStatus.textContent = "Não foi possível verificar. Clique para tentar novamente.";
    }
  } finally {
    isCheckingForUpdates = false;
    checkUpdatesButton.disabled = false;
  }
}

checkUpdatesButton.addEventListener("click", () => {
  void checkForUpdates();
});

downloadUpdateButton.addEventListener("click", async () => {
  try {
    await window.sysDesktop.openUpdate(updateNotice.dataset.downloadUrl);
  } catch (error) {
    console.error("Não foi possível abrir o instalador do Sys:", error);
    updateStatus.textContent = "Não foi possível abrir o instalador. Tente novamente.";
  }
});

dismissUpdateButton.addEventListener("click", hideUpdateNotice);

if (window.sysDesktop?.getVersion) {
  window.sysDesktop
    .getVersion()
    .then((version) => {
      appVersion.textContent = `SYS · V${version}`;
    })
    .catch((error) => {
      console.error("Não foi possível ler a versão do Sys:", error);
    });
}

window.setTimeout(() => {
  void checkForUpdates(true);
  window.setInterval(() => {
    void checkForUpdates(true);
  }, 4 * 60 * 60 * 1000);
}, 1700);
