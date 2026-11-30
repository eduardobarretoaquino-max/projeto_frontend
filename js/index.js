const themeButtons = document.querySelectorAll("[data-theme-choice]");
const themeColor = document.querySelector('meta[name="theme-color"]');
const accountSection = document.querySelector("#conta");
const breadcrumbDivider = document.querySelector("#breadcrumb-divider");
const breadcrumbCurrent = document.querySelector("#breadcrumb-current");
const breadcrumbHome = document.querySelector("#breadcrumb-home");
const createPartyLabel = document.querySelector("#create-party-label");
const topbarAccountLabel = document.querySelector("#topbar-account-label");
const authPlatformNote = document.querySelector("#auth-platform-note");
const authViews = document.querySelectorAll("[data-auth-view]");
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
  const duration = Math.min(2400, Math.max(900, startY * 0.5));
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
}

setLoggedIn(document.body.dataset.authenticated === "true");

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
  breadcrumbDivider.hidden = true;
  breadcrumbCurrent.textContent = "";
  breadcrumbCurrent.hidden = true;
  themeColor.setAttribute("content", "#f4f1fa");
}

function validateField(input) {
  let message = "";

  if (input.required && input.value.length === 0) {
    message = "Este campo é obrigatório.";
  } else if (input.type === "email" && input.validity.typeMismatch) {
    message = "Informe um e-mail válido.";
  } else if (input.minLength > 0 && input.value.length > 0 && input.value.length < input.minLength) {
    message = `Informe pelo menos ${input.minLength} caracteres.`;
  } else if (input.validity.patternMismatch) {
    message = input.title || "O formato informado não é válido.";
  } else if (
    input.name === "password-confirm"
    && input.value !== signupForm.elements.namedItem("password").value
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

document.querySelectorAll(".auth-form input").forEach((input) => {
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") {
      validateField(input);
    }

    if (
      input.form === signupForm
      && input.name === "password"
      && signupForm.elements.namedItem("password-confirm").getAttribute("aria-invalid") === "true"
    ) {
      validateField(signupForm.elements.namedItem("password-confirm"));
    }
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

  if (profileDropdown.hidden === false) {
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

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const theme = button.dataset.themeChoice;

const platform = {
  youtube: "YouTube",
  spotify: "Spotify",
  netflix: "Netflix"
}[theme];

    document.body.dataset.theme = theme;
    netflixRoom.hidden = theme !== "netflix";
    themeButtons.forEach((option) => {
      const isSelected = option === button;
      option.classList.toggle("active", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
    });

    authPlatformNote.textContent = `Pronto para criar sua sala no ${platform}.`;
    createPartyLabel.textContent = `Começar uma watch party no ${platform}`;
    breadcrumbDivider.hidden = false;
    breadcrumbCurrent.textContent = platform;
    breadcrumbCurrent.hidden = false;
    themeColor.setAttribute("content", "#f4f1fa");

    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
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

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm(signupForm)) {
    return;
  }

  signupForm.reset();
  setAuthView("username", true);
});

usernameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm(usernameForm)) {
    return;
  }

  const username = usernameForm.elements.namedItem("username").value.trim();
  const feedback = usernameForm.querySelector("[data-form-feedback]");
  const profileName = document.querySelector("[data-profile-name]");
  const profileStatus = document.querySelector("[data-profile-status]");
  const profileAvatar = document.querySelector("[data-profile-avatar]");

  profileName.textContent = username;
  profileStatus.textContent = "Prévia local — não conectado";
  profileAvatar.textContent = username.charAt(0).toUpperCase();
  feedback.textContent =
    "Nome escolhido nesta prévia. Nenhum dado foi enviado ou salvo: a conta depende da integração com o servidor.";
});

document.querySelectorAll('[data-auth-form="login"], [data-auth-form="reset"]').forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(form)) {
      return;
    }

    const feedback = form.querySelector("[data-form-feedback]");

    feedback.textContent =
      form.dataset.authForm === "reset"
        ? "A recuperação de senha ainda não está conectada ao servidor. Nenhum e-mail foi enviado."
        : "A autenticação ainda não está conectada ao servidor. Nenhum dado foi enviado.";
  });
});

document.querySelectorAll("[data-account-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.accountAction;
    const messages = {
      settings: "As configurações da conta estarão disponíveis após a integração com o servidor.",
      privacy: "As opções de privacidade estarão disponíveis após a integração com o servidor.",
      notifications: "As preferências de notificação estarão disponíveis em breve.",
    };

    if (action !== "signout") {
      profileMenuFeedback.textContent = messages[action];
      return;
    }

    document.querySelector("[data-profile-name]").textContent = "Visitante";
    document.querySelector("[data-profile-status]").textContent = "Que bom ter você aqui";
    document.querySelector("[data-profile-avatar]").textContent = "V";
    setLoggedIn(false);
    profileMenuFeedback.textContent = "";
    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
    setAuthView("login", false);

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    accountSection.scrollIntoView({ behavior, block: "start" });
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