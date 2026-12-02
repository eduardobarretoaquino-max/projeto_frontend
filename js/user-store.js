(() => {
  const USERS_KEY = "junto.users";
  const CURRENT_USER_KEY = "junto.currentUser";
  const PBKDF2_ITERATIONS = 310000;
  const encoder = new TextEncoder();

  function readUsers() {
    const storedUsers = localStorage.getItem(USERS_KEY);
    if (storedUsers === null) {
      return [];
    }

    const users = JSON.parse(storedUsers);
    if (!Array.isArray(users)) {
      throw new Error("Os dados de contas salvos no navegador são inválidos.");
    }
    return users;
  }

  function toHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const hash = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: "SHA-256",
      },
      key,
      256,
    );
    return new Uint8Array(hash);
  }

  function publicProfile(user) {
    return {
      email: user.email,
      username: user.username,
      createdAt: user.createdAt,
    };
  }

  async function passwordMatches(user, password) {
    if (
      typeof user.salt !== "string"
      || !/^[\da-f]{32}$/i.test(user.salt)
      || typeof user.passwordHash !== "string"
      || !/^[\da-f]{64}$/i.test(user.passwordHash)
    ) {
      return false;
    }

    const salt = Uint8Array.from(
      user.salt.match(/.{2}/g),
      (byte) => Number.parseInt(byte, 16),
    );
    const passwordHash = await hashPassword(password, salt);
    return toHex(passwordHash) === user.passwordHash;
  }

  async function createAccount(email, username, password) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    if (users.some((user) => user.email === normalizedEmail)) {
      throw new Error("EMAIL_ALREADY_REGISTERED");
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordHash = await hashPassword(password, salt);
    const user = {
      email: normalizedEmail,
      username: username.trim(),
      salt: toHex(salt),
      passwordHash: toHex(passwordHash),
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, normalizedEmail);
    return publicProfile(user);
  }

  async function authenticate(email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = readUsers().find((account) => account.email === normalizedEmail);
    if (!user || !(await passwordMatches(user, password))) {
      return null;
    }

    localStorage.setItem(CURRENT_USER_KEY, normalizedEmail);
    return publicProfile(user);
  }

  async function updateProfile(email, password, nextEmail, nextUsername) {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedNextEmail = nextEmail.trim().toLowerCase();
    const username = nextUsername.trim();
    const users = readUsers();
    const userIndex = users.findIndex((account) => account.email === normalizedEmail);
    const user = users[userIndex];

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }
    if (!(await passwordMatches(user, password))) {
      throw new Error("INVALID_PASSWORD");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedNextEmail)) {
      throw new Error("INVALID_EMAIL");
    }
    if (!/^[A-Za-z0-9._]{3,20}$/.test(username)) {
      throw new Error("INVALID_USERNAME");
    }
    if (
      users.some((account) => (
        account.email === normalizedNextEmail && account.email !== normalizedEmail
      ))
    ) {
      throw new Error("EMAIL_ALREADY_REGISTERED");
    }

    const updatedUser = { ...user, email: normalizedNextEmail, username };
    users[userIndex] = updatedUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    if (normalizedNextEmail !== normalizedEmail) {
      localStorage.setItem(CURRENT_USER_KEY, normalizedNextEmail);
    }
    return publicProfile(updatedUser);
  }

  async function changePassword(email, currentPassword, nextPassword) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    const userIndex = users.findIndex((account) => account.email === normalizedEmail);
    const user = users[userIndex];

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }
    if (!(await passwordMatches(user, currentPassword))) {
      throw new Error("INVALID_PASSWORD");
    }
    if (nextPassword.length < 8) {
      throw new Error("PASSWORD_TOO_SHORT");
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordHash = await hashPassword(nextPassword, salt);
    users[userIndex] = {
      ...user,
      salt: toHex(salt),
      passwordHash: toHex(passwordHash),
    };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return publicProfile(users[userIndex]);
  }

  function getCurrentUser() {
    const email = localStorage.getItem(CURRENT_USER_KEY);
    if (email === null) {
      return null;
    }

    const user = readUsers().find((account) => account.email === email);
    return user ? publicProfile(user) : null;
  }

  function signOut() {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  window.UserStore = Object.freeze({
    createAccount,
    authenticate,
    updateProfile,
    changePassword,
    getCurrentUser,
    signOut,
  });
})();
