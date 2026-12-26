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
const appVersion = document.querySelector("#app-version");
const updateStatus = document.querySelector("#update-status");
const checkUpdatesButton = document.querySelector("#check-updates-button");
const updateNotice = document.querySelector("#update-notice");
const updateVersion = document.querySelector("#update-version");
const downloadUpdateButton = document.querySelector("#download-update-button");
const downloadUpdateLabel = document.querySelector("#download-update-label");
const updateProgress = document.querySelector("#update-progress");
const updateProgressBar = document.querySelector("#update-progress-bar");
const dismissUpdateButton = document.querySelector("#dismiss-update-button");
const eyebrow = eyebrowText.closest(".eyebrow");
const visualPanel = document.querySelector(".visual-panel");
let isCheckingForUpdates = false;
let hideUpdateNoticeTimer;
let eyebrowTimer;

function updateEyebrow(label) {
  window.clearTimeout(eyebrowTimer);
  eyebrow.classList.add("is-changing");
  eyebrowTimer = window.setTimeout(() => {
    eyebrowText.textContent = label;
    window.requestAnimationFrame(() => eyebrow.classList.remove("is-changing"));
  }, 110);
}

function showLogin() {
  welcomeView.classList.add("is-leaving");
  loginView.classList.add("is-active");
  welcomeView.setAttribute("aria-hidden", "true");
  loginView.setAttribute("aria-hidden", "false");
  updateEyebrow("SUA CONTA SYS");
  formMessage.textContent = "";
  loginInput.focus();
}

function showWelcome() {
  loginView.classList.remove("is-active");
  welcomeView.classList.remove("is-leaving");
  loginView.setAttribute("aria-hidden", "true");
  welcomeView.setAttribute("aria-hidden", "false");
  updateEyebrow("PLATAFORMA DE JOGOS");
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

visualPanel.addEventListener("pointermove", (event) => {
  const bounds = visualPanel.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;
  visualPanel.style.setProperty("--pointer-x", `${x}%`);
  visualPanel.style.setProperty("--pointer-y", `${y}%`);
});

visualPanel.addEventListener("pointerleave", () => {
  visualPanel.style.setProperty("--pointer-x", "50%");
  visualPanel.style.setProperty("--pointer-y", "50%");
});

function showUpdateNotice(release) {
  updateVersion.textContent = `A versão ${release.latestVersion} já está pronta.`;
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
        result.state === "development"
          ? "Atualizações disponíveis na versão instalada do Sys."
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
  downloadUpdateButton.disabled = true;
  dismissUpdateButton.disabled = true;
  downloadUpdateLabel.textContent = "Baixando atualização...";
  updateProgress.hidden = false;
  updateProgressBar.style.width = "0%";
  updateProgress.setAttribute("aria-valuenow", "0");
  updateStatus.textContent = "Baixando a atualização...";

  try {
    await window.sysDesktop.installUpdate();
    downloadUpdateLabel.textContent = "Instalando e reiniciando...";
    updateStatus.textContent = "Instalando a atualização e reiniciando o Sys...";
  } catch (error) {
    console.error("Não foi possível instalar a atualização do Sys:", error);
    downloadUpdateButton.disabled = false;
    dismissUpdateButton.disabled = false;
    downloadUpdateLabel.textContent = "Tentar novamente";
    updateProgress.hidden = true;
    updateStatus.textContent = "Falha ao atualizar. Verifique a conexão e tente novamente.";
  }
});

window.sysDesktop?.onUpdateProgress((progress) => {
  const percent = Math.max(0, Math.min(100, Math.round(progress.percent)));
  updateProgressBar.style.width = `${percent}%`;
  updateProgress.setAttribute("aria-valuenow", String(percent));
  downloadUpdateLabel.textContent = `Baixando atualização... ${percent}%`;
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
