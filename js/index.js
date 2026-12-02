const themeButtons = document.querySelectorAll("[data-theme-choice]");
const themeColor = document.querySelector('meta[name="theme-color"]');
const accountSection = document.querySelector("#conta");
const accountDescription = document.querySelector("#account-description");
const breadcrumbDivider = document.querySelector("#breadcrumb-divider");
const breadcrumbCurrent = document.querySelector("#breadcrumb-current");
const breadcrumbHome = document.querySelector("#breadcrumb-home");
const createPartyLabel = document.querySelector("#create-party-label");
const topbarAccountLabel = document.querySelector("#topbar-account-label");
const topbarAccountLink = document.querySelector("#topbar-account-link");
const testLoginButton = document.querySelector("[data-test-login]");
const testLoginFeedback = document.querySelector("[data-test-login-feedback]");
const authPlatformNote = document.querySelector("#auth-platform-note");
const authViews = document.querySelectorAll("[data-auth-view]");
const loggedInView = document.querySelector("[data-logged-in-view]");
const loggedInUsername = document.querySelector("[data-logged-in-username]");
const loggedInSubtitle = document.querySelector("[data-logged-in-subtitle]");
const loggedInPlatformPicker = document.querySelector("[data-logged-in-platform-picker]");
const partyFootnote = document.querySelector("[data-party-footnote]");
const authFootnote = document.querySelector("[data-auth-footnote]");
const sidebar = document.querySelector("#sidebar");
const sidebarBrand = sidebar.querySelector(".brand");
const menuToggle = document.querySelector("#menu-toggle");
const menuBackdrop = document.querySelector("[data-menu-close]");
const menuCloseButtons = document.querySelectorAll("[data-menu-close]");
const profileMenuButton = document.querySelector("#profile-menu-button");
const profileDropdown = document.querySelector("#profile-dropdown");
const profileMenuFeedback = document.querySelector(".profile-menu-feedback");
const backToTopButton = document.querySelector("[data-back-to-top]");
const signupForm = document.querySelector('[data-auth-form="signup"]');
const usernameForm = document.querySelector('[data-auth-form="username"]');
const netflixRoom = document.querySelector("#sala-netflix");
const netflixLinkForm = document.querySelector("#netflix-link-form");
const netflixUrlInput = document.querySelector("#netflix-url");
const netflixInviteButton = document.querySelector("#netflix-invite-button");
const netflixInviteFeedback = document.querySelector("#netflix-invite-feedback");
const partyForm = document.querySelector("[data-party-form]");
const profileName = document.querySelector("[data-profile-name]");
const profileStatus = document.querySelector("[data-profile-status]");
const profileAvatar = document.querySelector("[data-profile-avatar]");
const accountCreatedDialog = document.querySelector("#account-created-dialog");
const createdUsername = document.querySelector("[data-created-username]");
const createdEmail = document.querySelector("[data-created-email]");
const accountSettingsDialog = document.querySelector("#account-settings-dialog");
const accountProfileForm = document.querySelector("[data-account-profile-form]");
const accountPasswordForm = document.querySelector("[data-account-password-form]");
const platformNavButtons = new Map(
  Array.from(document.querySelectorAll("#sidebar [data-theme-choice]"), (button) => [
    button.dataset.themeChoice,
    button,
  ]),
);
let pendingSignup = null;
let accountSettingsEmail = "";
const testAccount = {
  email: "teste@teste.com",
  password: "12345678",
  username: "teste",
};
let backToTopAnimationFrame = 0;
let scrollBehaviorBeforeBackToTop = "";

function updateBackToTopVisibility() {
  backToTopButton.hidden = window.scrollY < 300;
}

function cancelBackToTopAnimation() {
  if (!backToTopAnimationFrame) {
    return;
  }

  window.cancelAnimationFrame(backToTopAnimationFrame);
  backToTopAnimationFrame = 0;
  document.documentElement.style.scrollBehavior = scrollBehaviorBeforeBackToTop;
}

window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
updateBackToTopVisibility();

backToTopButton.addEventListener("click", () => {
  cancelBackToTopAnimation();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  const startY = window.scrollY;
  const duration = Math.min(800, Math.max(400, startY * 0.2));
  const startTime = performance.now();
  scrollBehaviorBeforeBackToTop = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";

  function animateToTop(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress = progress < 0.5
      ? 4 * progress ** 3
      : 1 - ((-2 * progress + 2) ** 3) / 2;

    window.scrollTo(0, startY * (1 - easedProgress));

    if (progress < 1) {
      backToTopAnimationFrame = window.requestAnimationFrame(animateToTop);
      return;
    }

    backToTopAnimationFrame = 0;
    document.documentElement.style.scrollBehavior = scrollBehaviorBeforeBackToTop;
  }

  backToTopAnimationFrame = window.requestAnimationFrame(animateToTop);
});

window.addEventListener("wheel", cancelBackToTopAnimation, { passive: true });
window.addEventListener("touchstart", cancelBackToTopAnimation, { passive: true });
window.addEventListener("keydown", (event) => {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
    cancelBackToTopAnimation();
  }
});

function setLoggedIn(isLoggedIn) {
  document.body.dataset.authenticated = String(isLoggedIn);
  topbarAccountLabel.textContent = isLoggedIn ? "Minha conta" : "Log In/Sign up";
  testLoginButton.textContent = isLoggedIn ? "Sair" : "Teste login";
  testLoginButton.setAttribute(
    "aria-label",
    isLoggedIn ? "Sair da conta atual" : "Entrar com a conta de teste",
  );
  document.querySelectorAll("[data-guest-auth]").forEach((button) => {
    button.hidden = isLoggedIn;
  });
  document.querySelectorAll("[data-account-action]").forEach((button) => {
    button.hidden = !isLoggedIn;
  });
  if (isLoggedIn) {
    topbarAccountLink.setAttribute("aria-haspopup", "dialog");
  } else {
    topbarAccountLink.removeAttribute("aria-haspopup");
  }
}

function renderProfile(user) {
  profileName.textContent = user ? user.username : "Visitante";
  profileStatus.textContent = user ? user.email : "Que bom ter você aqui";
  profileAvatar.textContent = user ? user.username.charAt(0).toUpperCase() : "V";
  loggedInView.hidden = !user;
  authViews.forEach((view) => {
    view.hidden = Boolean(user) || view.dataset.authView !== "login";
  });
  authFootnote.hidden = Boolean(user);
  loggedInUsername.textContent = user ? user.username : "";
  setLoggedIn(Boolean(user));
  updateLoggedInPlatformView(Boolean(user));
}

function updateLoggedInPlatformView(isLoggedIn) {
  const isHome = document.body.dataset.theme === "home";
  loggedInPlatformPicker.hidden = !isLoggedIn || !isHome;
  partyForm.hidden = !isLoggedIn || isHome;
  partyFootnote.hidden = !isLoggedIn || isHome;
  loggedInSubtitle.textContent = isHome
    ? "Escolha uma plataforma para começar sua watch party."
    : "Cole o link do conteúdo para começar sua watch party.";
  accountDescription.textContent = isLoggedIn
    ? isHome
      ? "Escolha onde quer curtir com sua galera: YouTube, Spotify ou Netflix."
      : "Cole o link do conteúdo para começar sua watch party."
    : "Entre ou crie sua conta para começar uma watch party. Escolha um serviço no menu e a gente prepara o clima.";
}

renderProfile(UserStore.getCurrentUser());

function setMenuOpen(isOpen) {
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  sidebar.setAttribute("aria-hidden", String(!isOpen));
  sidebar.toggleAttribute("inert", !isOpen);
  menuBackdrop.hidden = !isOpen;

  if (!isOpen) {
    profileDropdown.hidden = true;
    profileMenuButton.setAttribute("aria-expanded", "false");
  }
}

function setAuthView(viewName, focusFirstInput) {
  authViews.forEach((view) => {
    view.hidden = view.dataset.authView !== viewName;
  });

  const activeView = document.querySelector(`[data-auth-view="${viewName}"]`);
  const firstInput = activeView ? activeView.querySelector("input") : null;
  if (focusFirstInput && firstInput) {
    firstInput.focus({ preventScroll: true });
  }
}

function resetHome() {
  document.body.dataset.theme = "home";
  netflixRoom.hidden = true;
  themeButtons.forEach((button) => {
    button.classList.remove("active");
    button.setAttribute("aria-pressed", "false");
  });
  authPlatformNote.textContent = "";
  createPartyLabel.textContent = "Começar uma watch party";
  updateLoggedInPlatformView(document.body.dataset.authenticated === "true");
  breadcrumbDivider.hidden = true;
  breadcrumbCurrent.textContent = "";
  breadcrumbCurrent.hidden = true;
  themeColor.setAttribute("content", "#f4f1fa");
}

function validateField(input) {
  let message = "";

  if (input.required && input.value.length === 0) {
    message = "Este campo é obrigatório.";
  } else if (input.validity.typeMismatch) {
    message = input.type === "email" ? "Informe um e-mail válido." : "Informe um link válido.";
  } else if (input.minLength > 0 && input.value.length > 0 && input.value.length < input.minLength) {
    message = `Informe pelo menos ${input.minLength} caracteres.`;
  } else if (input.validity.patternMismatch) {
    message = input.title || "O formato informado não é válido.";
  } else if (
    input.dataset.confirmFor
    && input.value !== input.form.elements.namedItem(input.dataset.confirmFor).value
  ) {
    message = "As senhas precisam ser iguais.";
  }

  const error = input.closest(".form-field").querySelector("[data-field-error]");
  error.textContent = message;
  error.hidden = !message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

function validateForm(form) {
  const inputs = Array.from(form.querySelectorAll("input[required]"));
  const isValid = inputs.map(validateField).every(Boolean);
  if (!isValid) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    firstInvalid.focus();
  }
  return isValid;
}

document.querySelectorAll(".auth-form input, .account-settings-form input, .account-password-form input").forEach((input) => {
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") {
      validateField(input);
    }

    input.form.querySelectorAll("[data-confirm-for]").forEach((confirmationInput) => {
      if (
        confirmationInput.dataset.confirmFor === input.name
        && confirmationInput.getAttribute("aria-invalid") === "true"
      ) {
        validateField(confirmationInput);
      }
    });
  });
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  setMenuOpen(isOpen);
  if (isOpen) {
    sidebar.querySelector("[data-theme-choice]").focus();
  }
});

sidebarBrand.addEventListener("click", () => {
  resetHome();
  setMenuOpen(false);
  menuToggle.focus({ preventScroll: true });
});

breadcrumbHome.addEventListener("click", resetHome);

menuCloseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (accountSettingsDialog.open) {
    event.preventDefault();
    accountSettingsDialog.close();
  } else if (profileDropdown.hidden === false) {
    profileDropdown.hidden = true;
    profileMenuButton.setAttribute("aria-expanded", "false");
    profileMenuButton.focus({ preventScroll: true });
  } else if (document.body.classList.contains("menu-open")) {
    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
  }
});

profileMenuButton.addEventListener("click", () => {
  const isOpen = profileMenuButton.getAttribute("aria-expanded") !== "true";
  profileDropdown.hidden = !isOpen;
  profileMenuButton.setAttribute("aria-expanded", String(isOpen));
  profileMenuFeedback.textContent = "";
});

document.querySelectorAll("[data-guest-auth]").forEach((button) => {
  button.addEventListener("click", () => {
    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
    setAuthView(button.dataset.guestAuth, true);
    accountSection.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  });
});

function clearFormState(form) {
  form.reset();
  form.querySelectorAll("[data-field-error]").forEach((error) => {
    error.textContent = "";
    error.hidden = true;
  });
  form.querySelectorAll("input").forEach((input) => {
    input.removeAttribute("aria-invalid");
  });
  form.querySelector("[data-form-feedback]").textContent = "";
}

function openAccountSettings() {
  clearFormState(accountProfileForm);
  clearFormState(accountPasswordForm);

  let user;
  try {
    user = UserStore.getCurrentUser();
  } catch {
    accountProfileForm.querySelector("[data-form-feedback]").textContent =
      "Não foi possível carregar os dados da conta neste navegador.";
    accountSettingsDialog.showModal();
    return;
  }

  if (!user) {
    renderProfile(null);
    setAuthView("login", false);
    return;
  }

  accountSettingsEmail = user.email;
  accountProfileForm.elements.namedItem("email").value = user.email;
  accountProfileForm.elements.namedItem("username").value = user.username;
  accountSettingsDialog.showModal();
}

topbarAccountLink.addEventListener("click", (event) => {
  if (document.body.dataset.authenticated !== "true") {
    return;
  }

  event.preventDefault();
  openAccountSettings();
});

testLoginButton.addEventListener("click", async () => {
  testLoginFeedback.hidden = true;
  testLoginFeedback.textContent = "";
  testLoginButton.disabled = true;

  if (document.body.dataset.authenticated === "true") {
    try {
      UserStore.signOut();
    } catch {
      testLoginFeedback.textContent = "Não foi possível sair da conta neste navegador. Tente novamente.";
      testLoginFeedback.hidden = false;
      testLoginButton.disabled = false;
      return;
    }

    window.location.reload();
    return;
  }

  try {
    const user = await UserStore.authenticate(testAccount.email, testAccount.password);
    if (!user) {
      await UserStore.createAccount(
        testAccount.email,
        testAccount.username,
        testAccount.password,
      );
    }

    window.location.reload();
  } catch (error) {
    testLoginFeedback.textContent = error instanceof Error && error.message === "EMAIL_ALREADY_REGISTERED"
      ? "Já existe uma conta com este e-mail e outra senha neste navegador. O login de teste não foi realizado."
      : "Não foi possível acessar as contas salvas neste navegador. Tente novamente.";
    testLoginFeedback.hidden = false;
    testLoginButton.disabled = false;
  }
});

document.querySelector("[data-close-account-settings]").addEventListener("click", () => {
  accountSettingsDialog.close();
});

accountSettingsDialog.addEventListener("close", () => {
  clearFormState(accountProfileForm);
  clearFormState(accountPasswordForm);
  accountSettingsEmail = "";
});

document.querySelector("[data-close-account-created]").addEventListener("click", () => {
  accountCreatedDialog.close();
});

accountCreatedDialog.addEventListener("close", () => {
  window.location.reload();
});

partyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm(partyForm)) {
    return;
  }

  const input = partyForm.elements.namedItem("party-link");
  const error = partyForm.querySelector("[data-field-error]");
  const feedback = partyForm.querySelector("[data-party-feedback]");
  const url = new URL(input.value.trim());
  const supportedHosts = [
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
    "open.spotify.com",
    "netflix.com",
    "www.netflix.com",
    "m.netflix.com",
  ];

  if (url.protocol !== "https:" || !supportedHosts.includes(url.hostname)) {
    error.textContent = "Use um link HTTPS válido do YouTube, Spotify ou Netflix.";
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.focus();
    feedback.textContent = "";
    return;
  }

  error.textContent = "";
  error.hidden = true;
  input.setAttribute("aria-invalid", "false");
  window.open(url.href, "_blank", "noopener,noreferrer");
  feedback.textContent =
    "O link foi aberto em outra aba. Para assistir ou ouvir em sincronia com convidados, é necessária uma integração com servidor.";
});

function accountErrorMessage(error) {
  const messages = {
    EMAIL_ALREADY_REGISTERED: "Este e-mail já está associado a outra conta.",
    INVALID_EMAIL: "Informe um e-mail válido.",
    INVALID_USERNAME: "Use um nome de usuário com 3 a 20 letras, números, pontos ou sublinhados.",
    INVALID_PASSWORD: "A senha atual está incorreta.",
    PASSWORD_TOO_SHORT: "A nova senha precisa ter pelo menos 8 caracteres.",
    USER_NOT_FOUND: "A conta não foi encontrada. Entre novamente para continuar.",
  };
  return messages[error.message] || "Não foi possível salvar as alterações. Tente novamente.";
}

accountProfileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm(accountProfileForm)) {
    return;
  }

  const feedback = accountProfileForm.querySelector("[data-form-feedback]");
  try {
    const user = await UserStore.updateProfile(
      accountSettingsEmail,
      accountProfileForm.elements.namedItem("current-password").value,
      accountProfileForm.elements.namedItem("email").value,
      accountProfileForm.elements.namedItem("username").value,
    );
    accountSettingsEmail = user.email;
    renderProfile(user);
    accountProfileForm.elements.namedItem("current-password").value = "";
    feedback.textContent = "E-mail e nome de usuário atualizados.";
  } catch (error) {
    feedback.textContent = accountErrorMessage(error);
  }
});

accountPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm(accountPasswordForm)) {
    return;
  }

  const feedback = accountPasswordForm.querySelector("[data-form-feedback]");
  try {
    await UserStore.changePassword(
      accountSettingsEmail,
      accountPasswordForm.elements.namedItem("current-password").value,
      accountPasswordForm.elements.namedItem("new-password").value,
    );
    clearFormState(accountPasswordForm);
    feedback.textContent = "Sua senha foi alterada.";
  } catch (error) {
    feedback.textContent = accountErrorMessage(error);
  }
});

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const theme = button.dataset.themeChoice;

    const platformOptions = {
      youtube: { name: "YouTube", color: "#f1f3f5" },
      spotify: { name: "Spotify", color: "#edf5ef" },
      netflix: { name: "Netflix", color: "#141414" },
    };
    const platform = platformOptions[theme];

    document.body.dataset.theme = theme;
    netflixRoom.hidden = theme !== "netflix";
    themeButtons.forEach((option) => {
      const isSelected = option === button;
      option.classList.toggle("active", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
    });

    authPlatformNote.textContent = `Pronto para criar sua sala no ${platform.name}.`;
    createPartyLabel.textContent = `Começar uma watch party no ${platform.name}`;
    breadcrumbDivider.hidden = false;
    breadcrumbCurrent.textContent = platform.name;
    breadcrumbCurrent.hidden = false;
    themeColor.setAttribute("content", platform.color);
    updateLoggedInPlatformView(document.body.dataset.authenticated === "true");

    setMenuOpen(false);
    if (button.closest("#sidebar")) {
      menuToggle.focus({ preventScroll: true });
    }
  });
});

document.querySelectorAll("[data-platform-select]").forEach((button) => {
  button.addEventListener("click", () => {
    const platformButton = platformNavButtons.get(button.dataset.platformSelect);
    if (platformButton) {
      platformButton.click();
    }
  });
});
/* ========================================
   FUNCIONALIDADE: ABRIR NETFLIX
======================================== */

netflixLinkForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const link = netflixUrlInput.value.trim();

  let contentUrl;

  try {
    contentUrl = new URL(link);
  } catch {
    alert("Digite um link válido da Netflix.");
    return;
  }

  const isNetflix =
    contentUrl.protocol === "https:" &&
    ["netflix.com", "www.netflix.com"].includes(
      contentUrl.hostname
    );

  if (!isNetflix) {
    alert("Digite um endereço oficial da Netflix.");
    return;
  }

  window.open(contentUrl.href, "_blank", "noopener,noreferrer");
});
/* ========================================
   FUNCIONALIDADE: COPIAR CONVITE
======================================== */

netflixInviteButton.addEventListener("click", async () => {
  const inviteUrl = new URL(window.location.href);

  inviteUrl.searchParams.set("plataforma", "netflix");
  inviteUrl.hash = "sala-netflix";

  const invitation =
    `Vamos assistir juntos pelo JUNTO!\n\n` +
    `Acesse nossa sala Netflix:\n${inviteUrl.href}`;

  try {
    await navigator.clipboard.writeText(invitation);

    netflixInviteFeedback.textContent =
      "Convite copiado! Agora é só compartilhar com seus amigos.";
  } catch {
    netflixInviteFeedback.textContent =
      "Não foi possível copiar automaticamente. Verifique a permissão do navegador.";
  }
});

document.querySelectorAll("[data-auth-open]").forEach((button) => {
  button.addEventListener("click", () => {
    setAuthView(button.dataset.authOpen, true);
  });
});

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm(signupForm)) {
    return;
  }

  pendingSignup = {
    email: signupForm.elements.namedItem("email").value.trim(),
    password: signupForm.elements.namedItem("password").value,
  };
  signupForm.reset();
  setAuthView("username", true);
});

usernameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm(usernameForm) || !pendingSignup) {
    return;
  }

  const username = usernameForm.elements.namedItem("username").value.trim();
  const feedback = usernameForm.querySelector("[data-form-feedback]");
  try {
    const user = await UserStore.createAccount(
      pendingSignup.email,
      username,
      pendingSignup.password,
    );
    pendingSignup = null;
    usernameForm.reset();
    renderProfile(user);
    feedback.textContent = "Conta criada e salva neste navegador. Você entrou na sua conta.";
    createdUsername.textContent = user.username;
    createdEmail.textContent = user.email;
    accountCreatedDialog.showModal();
  } catch (error) {
    feedback.textContent = error.message === "EMAIL_ALREADY_REGISTERED"
      ? "Já existe uma conta com este e-mail. Entre ou use outro endereço."
      : "Não foi possível salvar a conta neste navegador. Tente novamente.";
  }
});

document.querySelector('[data-auth-form="login"]').addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!validateForm(form)) {
    return;
  }

  const feedback = form.querySelector("[data-form-feedback]");
  try {
    const user = await UserStore.authenticate(
      form.elements.namedItem("email").value,
      form.elements.namedItem("password").value,
    );
    if (!user) {
      feedback.textContent = "E-mail ou senha incorretos. Confira seus dados ou crie uma conta neste navegador.";
      return;
    }

    window.location.reload();
  } catch {
    feedback.textContent = "Não foi possível acessar as contas salvas neste navegador. Tente novamente.";
  }
});

document.querySelector('[data-auth-form="reset"]').addEventListener("submit", (event) => {
  const form = event.currentTarget;
  event.preventDefault();
  if (!validateForm(form)) {
    return;
  }

  form.querySelector("[data-form-feedback]").textContent =
    "A recuperação de senha precisa de um servidor de e-mail e não está disponível nesta versão local.";
});

document.querySelectorAll("[data-account-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.accountAction;
    const messages = {
      privacy: "As opções de privacidade estarão disponíveis após a integração com o servidor.",
      notifications: "As preferências de notificação estarão disponíveis em breve.",
    };

    if (action === "settings") {
      setMenuOpen(false);
      openAccountSettings();
      return;
    }

    if (action !== "signout") {
      profileMenuFeedback.textContent = messages[action];
      return;
    }

    try {
      UserStore.signOut();
    } catch {
      profileMenuFeedback.textContent = "Não foi possível sair da conta neste navegador. Tente novamente.";
      return;
    }

    window.location.reload();
  });
});
/* ========================================
   ABRIR SALA NETFLIX PELO CONVITE
======================================== */

const inviteParams = new URLSearchParams(window.location.search);

if (inviteParams.get("plataforma") === "netflix") {
  const netflixButton = document.querySelector(
    '[data-theme-choice="netflix"]'
  );

  if (netflixButton) {
    netflixButton.click();
  }
}