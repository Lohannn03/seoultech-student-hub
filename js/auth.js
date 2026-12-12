"use strict";

// Account screen and session lifecycle. Passwords never go into localStorage.
window.StudentAuth = (() => {
  let callbacks = {};
  const authScreen = () => document.querySelector("#auth-screen");
  const app = () => document.querySelector(".app-shell");
  const errorElement = () => document.querySelector("#auth-error");
  let mode = "login";
  let initialized = false;
  // Restore a session only after the user has explicitly signed in on this tab.
  // This flag does not grant access: the server still verifies the HttpOnly cookie.
  const manualLoginKey = "studenthub.auth.manually-signed-in";
  function hasManualLogin() {
    try { return window.sessionStorage?.getItem(manualLoginKey) === "true"; }
    catch { return false; }
  }
  function setManualLogin(enabled) {
    try {
      if (enabled) window.sessionStorage?.setItem(manualLoginKey, "true");
      else window.sessionStorage?.removeItem(manualLoginKey);
    } catch {
      // Restricted storage: ask for manual login again on the next page load.
    }
  }

  async function request(url, options = {}) {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) }
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.error || "요청을 완료하지 못했습니다.");
      error.status = response.status;
      throw error;
    }
    return result;
  }
  function showScreen() {
    app().hidden = true;
    authScreen().hidden = false;
  }
  function showApp() {
    authScreen().hidden = true;
    app().hidden = false;
  }
  function setMode(next) {
    mode = next;
    const registering = mode === "register";
    document.querySelector("#auth-title").textContent = registering ? "회원가입" : "로그인";
    document.querySelector("#auth-submit").textContent = registering ? "계정 만들기" : "로그인";
    document.querySelector("#auth-switch-label").textContent = registering ? "이미 계정이 있으신가요?" : "계정이 없으신가요?";
    document.querySelector("#auth-switch-button").textContent = registering ? "로그인" : "회원가입";
    document.querySelector("#register-name-field").hidden = !registering;
    document.querySelector("#auth-name").required = registering;
    const confirmField = document.querySelector("#register-password-confirm-field");
    const confirmInput = document.querySelector("#auth-password-confirm");
    confirmField.hidden = !registering;
    confirmInput.required = registering;
    confirmInput.value = "";
    document.querySelector("#auth-password").autocomplete = registering ? "new-password" : "current-password";
    errorElement().textContent = "";
  }
  async function completeLogin(user) {
    await callbacks.onLogin(user);
    document.querySelector("#auth-form").reset();
    errorElement().textContent = "";
    setManualLogin(true);
    showApp();
    if (callbacks.afterLogin) callbacks.afterLogin(user);
  }
  async function initialize(handlers) {
    callbacks = handlers;
    initialized = true;
    document.querySelector("#auth-switch-button").addEventListener("click", () => {
      setMode(mode === "login" ? "register" : "login");
    });
    document.querySelector("#auth-form").addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const button = document.querySelector("#auth-submit");
      const info = new FormData(form);
      const payload = {
        email: String(info.get("email") || "").trim(),
        password: String(info.get("password") || "")
      };
      if (mode === "register") {
        payload.name = String(info.get("name") || "").trim();
        const confirmation = String(info.get("passwordConfirm") || "");
        if (payload.password !== confirmation) {
          errorElement().textContent = "비밀번호가 일치하지 않습니다.";
          document.querySelector("#auth-password-confirm").focus();
          return;
        }
      }
      button.disabled = true;
      errorElement().textContent = "";
      try {
        const url = mode === "register" ? "/api/auth/register" : "/api/auth/login";
        const result = await request(url, { method: "POST", body: JSON.stringify(payload) });
        await completeLogin(result.user);
      } catch (error) {
        errorElement().textContent = error.message;
      } finally {
        button.disabled = false;
      }
    });
    document.querySelector("#logout-button").addEventListener("click", async () => {
      const button = document.querySelector("#logout-button");
      button.disabled = true;
      try {
        if (callbacks.beforeLogout) await callbacks.beforeLogout();
        await request("/api/auth/logout", { method: "POST", body: "{}" });
        setManualLogin(false);
        callbacks.onLogout();
        setMode("login");
        showScreen();
      } catch (error) {
        alert("로그아웃 중 오류가 발생했습니다: " + error.message);
      } finally {
        button.disabled = false;
      }
    });
    showScreen();
    // A new/anonymous tab shows login even when another tab has an active cookie.
    // Previously authenticated tabs may restore only after server validation.
    if (!hasManualLogin()) return;
    try {
      const current = await request("/api/auth/me");
      await completeLogin(current.user);
    } catch (error) {
      setManualLogin(false);
      if (error.status !== 401) errorElement().textContent = "서버 연결을 확인해 주세요.";
    }
  }
  return { request, initialize, isReady: () => initialized };
})();

// Protect credentials even if the dashboard script fails before registering login.
// JavaScript handles authentication via POST /api/auth/login instead of native form navigation.
document.addEventListener?.("DOMContentLoaded", () => {
  document.querySelector("#auth-form")?.addEventListener("submit", event => {
    event.preventDefault();
    if (!window.StudentAuth.isReady()) {
      const feedback = document.querySelector("#auth-error");
      if (feedback) feedback.textContent = "페이지를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.";
    }
  });
});
