import { http } from "./http";
import { authStorage } from "./authStorage";

function normalizePermissions(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

export async function loadPermissions() {
  const res = await http("/api/auth/Auth/list-functions", { method: "GET" });
  const permissions = normalizePermissions(res);
  authStorage.setPermissions(permissions);
  return permissions;
}

export async function login({ userName, password, rememberMe = false }) {
  const res = await http("/api/auth/Auth/login", {
    method: "POST",
    body: { userName, password, rememberMe },
    auth: false,
  });

  const { accessToken, user } = res?.data || {};

  if (accessToken) authStorage.setToken(accessToken);
  if (user) authStorage.setUser(user);

  try {
    await loadPermissions();
  } catch {
    authStorage.setPermissions([]);
  }

  return res;
}

export function logout() {
  authStorage.clearAll();
}

export async function register({ username, email, password }) {
  return http("/api/auth/Auth/register", {
    method: "POST",
    body: {
      username,
      email,
      password,
    },
    auth: false,
  });
}

export async function activateAccount({ email, token }) {
  return http("/api/auth/Auth/activate-account", {
    method: "POST",
    body: {
      email,
      token,
    },
    auth: false,
  });
}

export async function resendActivation({ email }) {
  return http("/api/auth/Auth/resend-activation", {
    method: "POST",
    body: {
      email,
    },
    auth: false,
  });
}

export async function requestNewActivationCode({ email }) {
  return http("/api/auth/Auth/resend-activation", {
    method: "POST",
    body: {
      email,
    },
    auth: false,
  });
}
