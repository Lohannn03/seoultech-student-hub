"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = file => readFileSync(path.join(__dirname, "..", file), "utf8");
const html = source("index.html");
const auth = source("js/auth.js");

test("all HTML tags match and study, notes, campus remain inside padded Dashboard", () => {
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr",
    "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  const stack = [];
  const ancestry = {};
  const regex = /<\s*(\/?)\s*([a-zA-Z][\w-]*)(?=[\s/>])[^>]*>/g;
  let match;
  while ((match = regex.exec(html))) {
    const tag = match[2].toLowerCase();
    if (voidTags.has(tag)) continue;
    if (match[1] === "/") {
      const opening = stack.pop();
      assert.ok(opening, "Unexpected closing tag </" + tag + "> at " + match.index);
      assert.equal(opening.tag, tag, "Mismatched closing </" + tag + "> at " + match.index);
      continue;
    }
    if (match[0].endsWith("/>")) continue;
    const id = match[0].match(/\bid="([^"]+)"/)?.[1];
    const classes = match[0].match(/\bclass="([^"]+)"/)?.[1]?.split(/\s+/) || [];
    const node = { tag, id: id || null, classes };
    if (id) ancestry[id] = [...stack, node];
    if (classes.includes("focus-running-hint")) ancestry["focus-running-hint"] = [...stack, node];
    stack.push(node);
  }
  assert.deepEqual(stack, [], "Unclosed HTML elements remain");

  const hasId = (key, ancestor) => ancestry[key]?.some(item => item.id === ancestor);
  const hasClass = (key, ancestor) => ancestry[key]?.some(item => item.classes.includes(ancestor));

  for (const key of ["focus-form", "focus-feedback", "study-form", "week-bars", "study-list", "focus-running-hint"]) {
    assert.ok(hasId(key, "study"), key + " must be within the study panel");
    assert.ok(hasId(key, "dashboard"), key + " must be within main-content");
    assert.ok(hasClass(key, "study-panel"), key + " must be inside its own panel");
  }
  assert.equal(hasId("focus-running-hint", "focus-form"), false,
    "Focus running hint must follow, not be inside, the form");
  for (const key of ["notes", "note-form", "note-list"]) {
    assert.ok(hasId(key, "dashboard"), key + " must remain inside main");
    assert.ok(hasClass(key, "content-grid"), key + " must remain in the two-column grid");
  }
  for (const key of ["campus", "weather-value"]) {
    assert.ok(hasId(key, "dashboard"), key + " must remain inside main");
    assert.ok(hasClass(key, "bottom-grid"), key + " must remain in the campus row");
  }
  assert.ok(ancestry["focus-active"].some(item => item.tag === "body"));
  assert.equal(hasClass("focus-active", "app-shell"), false,
    "Focus overlay must be outside app-shell");
  assert.match(html, /id="focus-active" class="focus-active focus-overlay" hidden/);
  const layout = source("css/layout.css");
  assert.match(layout, /\.main-content\s*\{[^}]*padding: 0 42px/);
  assert.match(layout, /\.content-grid\s*\{[^}]*grid-template-columns: minmax\(0, 1\.2fr\) minmax\(300px, \.8fr\)/);
});

test("header account-name remains readable on desktop and mobile", () => {
  const layout = source("css/layout.css");
  const authStyle = source("css/auth.css");
  assert.match(layout, /#account-name\s*\{[^}]*min-width: max-content; max-width: 280px/);
  assert.match(authStyle, /#account-name\s*\{[^}]*max-width: min\(42vw, 180px\)/);
  assert.doesNotMatch(authStyle, /#account-name\s*\{\s*max-width:\s*100px/);
  assert.match(html, /id="account-name"/);
});

function mockAuthPage(store = new Map(), options = {}) {
  const events = {};
  const nodes = {};
  for (const key of [
    "#auth-screen", ".app-shell", "#auth-error", "#auth-title", "#auth-submit",
    "#auth-switch-label", "#auth-switch-button", "#register-name-field",
    "#auth-name", "#auth-password", "#register-password-confirm-field",
    "#auth-password-confirm", "#auth-form", "#logout-button"
  ]) nodes[key] = {
    hidden: false, disabled: false, textContent: "", value: "", required: false,
    addEventListener(type, handler) { events[key + ":" + type] = handler; },
    reset() {},
    focus() {}
  };
  const form = nodes["#auth-form"];
  form.values = { email: "demo@example.test", password: "explicit-login-password" };
  const requests = [];
  const fakeFetch = async (url, args) => {
    requests.push({ url, args });
    let response;
    if (url === "/api/auth/me") {
      response = options.meUnauthorized
        ? { ok: false, status: 401, body: { error: "로그인이 필요합니다." } }
        : { ok: true, status: 200, body: { user: { id: 1, name: "데모 학생" } } };
    } else if (url === "/api/auth/login") {
      response = { ok: true, status: 200, body: { user: { id: 1, name: "데모 학생" } } };
    } else if (url === "/api/auth/logout") {
      response = { ok: true, status: 200, body: { ok: true } };
    } else throw Error("Unexpected request " + url);
    return { ok: response.ok, status: response.status, json: async () => response.body };
  };
  const documentMock = { querySelector: selector => {
    assert.ok(nodes[selector], "Unknown selector " + selector);
    return nodes[selector];
  }};
  const windowMock = { sessionStorage: {
    getItem(key) { return store.get(key) || null; },
    setItem(key, value) { store.set(key, value); },
    removeItem(key) { store.delete(key); }
  }};
  class MockFormData {
    constructor(target) { this.values = target.values; }
    get(key) { return this.values[key]; }
  }
  vm.runInNewContext(auth, {
    document: documentMock, window: windowMock, fetch: fakeFetch,
    FormData: MockFormData, alert() {}
  });
  const calls = { login: 0, logout: 0 };
  return { store, events, nodes, requests, form, calls,
    async start() {
      await windowMock.StudentAuth.initialize({
        onLogin: async () => { calls.login++; },
        onLogout: () => { calls.logout++; }
      });
    }
  };
}

test("new or incognito tab shows login until manually authenticated", async () => {
  const store = new Map();
  const first = mockAuthPage(store);
  await first.start();
  assert.equal(first.nodes["#auth-screen"].hidden, false);
  assert.equal(first.nodes[".app-shell"].hidden, true);
  assert.equal(first.requests.some(call => call.url === "/api/auth/me"), false);

  await first.events["#auth-form:submit"]({ preventDefault() {}, currentTarget: first.form });
  assert.equal(first.requests.filter(call => call.url === "/api/auth/login").length, 1);
  assert.equal(first.nodes["#auth-screen"].hidden, true);
  assert.equal(store.get("studenthub.auth.manually-signed-in"), "true");

  // A reload in the *same explicitly signed-in tab* can validate the session.
  const refreshed = mockAuthPage(store);
  await refreshed.start();
  assert.equal(refreshed.requests.filter(call => call.url === "/api/auth/me").length, 1);
  assert.equal(refreshed.nodes[".app-shell"].hidden, false);

  await refreshed.events["#logout-button:click"]();
  assert.equal(store.has("studenthub.auth.manually-signed-in"), false);
  assert.equal(refreshed.nodes["#auth-screen"].hidden, false);
  assert.equal(refreshed.nodes[".app-shell"].hidden, true);

  const afterLogout = mockAuthPage(store);
  await afterLogout.start();
  assert.equal(afterLogout.nodes["#auth-screen"].hidden, false);
  assert.equal(afterLogout.requests.some(call => call.url === "/api/auth/me"), false);

  const incognito = mockAuthPage();
  await incognito.start();
  assert.equal(incognito.nodes["#auth-screen"].hidden, false);
  assert.equal(incognito.calls.login, 0);
});

test("expired server session cannot sign in even if the local tab was previously authenticated", async () => {
  const store = new Map([["studenthub.auth.manually-signed-in", "true"]]);
  const page = mockAuthPage(store, { meUnauthorized: true });
  await page.start();
  assert.equal(page.requests.filter(call => call.url === "/api/auth/me").length, 1);
  assert.equal(store.has("studenthub.auth.manually-signed-in"), false);
  assert.equal(page.nodes["#auth-screen"].hidden, false);
  assert.equal(page.nodes[".app-shell"].hidden, true);
});
