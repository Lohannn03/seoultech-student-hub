"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const source = name => readFileSync(path.join(__dirname, "..", name), "utf8");
const html = source("index.html");
const app = source("js/app.js");
const auth = source("js/auth.js");
const variables = source("css/variables.css");
const dashboard = source("css/dashboard.css");
const components = source("css/components.css");

test("greeting is bound to logged-in account and reset on logout", () => {
  assert.match(html, /id="welcome-username">학생<\/span>/);
  assert.match(app, /#welcome-username"\)\.textContent = displayName/);
  assert.match(app, /#welcome-username"\)\.textContent = "학생"/);
  assert.match(auth, /request\("\/api\/auth\/me"\)/);
  assert.match(auth, /callbacks\.afterLogin\(user\)/);
});

test("sidebar has no duplicate account card and returns to dashboard", () => {
  assert.doesNotMatch(html, /profile-mini|sidebar-username|sidebar-email/);
  assert.match(html, /class="nav-link active" href="#dashboard" title="대시보드" aria-current="location"/);
  assert.match(html, /id="account-name"/);
  assert.match(html, /id="logout-button"/);
  assert.match(app, /resetDashboardNavigation/);
  assert.match(app, /addEventListener\("scroll", updateNavigationOnScroll/);
  assert.match(app, /setActiveNavigation\("dashboard"\)/);
  assert.doesNotMatch(components, /\.profile-mini/);
});

test("dashboard has full-width campus, live notes and clean footer", () => {
  assert.equal((html.match(/>이번 주<\/span>/g) || []).length, 2);
  assert.doesNotMatch(html, /PROJECT OVERVIEW|DEVELOPING|WEEK 4|settings-note/);
  assert.match(html, /id="note-form"/);
  assert.match(html, /id="note-list"/);
  assert.match(html, /id="note-count">0<\/span>/);
  assert.match(html, /더 스마트한 대학생활을 위한 학습 관리 플랫폼/);
  assert.doesNotMatch(html, /v1\.0 · ACTIVE/);
  const layout = source("css/layout.css");
  assert.match(layout, /\.bottom-grid\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(app, /function renderNotes\(/);
  assert.match(app, /classes, tasks, sessions, notes/);
});

test("campus shortcuts open official links securely", () => {
  for (const url of [
    "https://www.seoultech.ac.kr/service/info/notice/",
    "https://www.seoultech.ac.kr/life/sch/",
    "https://www.seoultech.ac.kr/intro/map/"
  ]) {
    assert.ok(html.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`));
  }
});

test("sidebar uses one active item and non-active hover does not look selected", () => {
  assert.match(app, /link\.classList\.remove\("active"\)/);
  assert.match(app, /activeLink\.classList\.add\("active"\)/);
  assert.match(components, /\.nav-link:hover:not\(\.active\)/);
  assert.match(components, /\.nav-link\.active\s*\{/);
  assert.doesNotMatch(html, /href="#settings"/);
});

test("weather time drops ISO T separator without altering API data", () => {
  assert.match(app, /current\.time\.replace\("T", " "\)/);
  assert.match(app, /current\.relative_humidity_2m/);
});

test("readable secondary colors and placeholders are configured", () => {
  assert.match(variables, /--color-muted: #526071/);
  assert.match(variables, /--color-muted-soft: #64748b/);
  assert.match(dashboard, /\.entry-form input::placeholder/);
  assert.match(dashboard, /\.stat-card p \{[^}]*var\(--color-muted\)/);
});

test("sidebar has exactly one active link on click, scroll and return to dashboard", () => {
  const start = app.indexOf("  // Keep the sidebar selection");
  const end = app.indexOf("  function emptyList(", start);
  assert.ok(start >= 0 && end > start);
  const ids = ["dashboard", "timetable", "assignments", "study", "notes", "campus"];
  const tops = { dashboard: 0, timetable: 500, assignments: 500, study: 1200, notes: 1200, campus: 1600 };
  const scheduled = [];

  const links = ids.map(id => {
    const classes = new Set(id === "dashboard" ? ["nav-link", "active"] : ["nav-link"]);
    const attributes = { href: "#" + id };
    return {
      id,
      classList: {
        add: value => classes.add(value),
        remove: value => classes.delete(value),
        contains: value => classes.has(value)
      },
      getAttribute: name => attributes[name] || null,
      setAttribute: (name, value) => { attributes[name] = value; },
      removeAttribute: name => { delete attributes[name]; },
      addEventListener(name, cb) { this[name] = cb; }
    };
  });

  const mockWindow = {
    scrollY: 0,
    innerHeight: 800,
    location: { hash: "#settings", pathname: "/", search: "" },
    history: { replaceState() { mockWindow.location.hash = ""; } },
    clearTimeout() {},
    setTimeout(callback) { scheduled.push(callback); return scheduled.length; },
    scrollTo({ top }) { mockWindow.scrollY = top; },
    requestAnimationFrame(callback) { callback(); },
    addEventListener(name, callback) { this[name] = callback; }
  };
  const mockDocument = {
    documentElement: { scrollHeight: 2700 },
    querySelectorAll: selector => selector === ".main-nav .nav-link" ? links : [],
    getElementById: id => tops[id] === undefined ? null : {
      getBoundingClientRect: () => ({ top: tops[id] - mockWindow.scrollY })
    }
  };
  const nav = new Function("document", "window", app.slice(start, end) +
    "\nreturn { resetDashboardNavigation };\n")(mockDocument, mockWindow);
  const selected = () => links.filter(link => link.classList.contains("active")).map(link => link.id);
  const expectSingle = id => assert.deepEqual(selected(), [id]);

  expectSingle("dashboard");
  nav.resetDashboardNavigation();
  expectSingle("dashboard");
  assert.equal(mockWindow.location.hash, "");

  mockWindow.scrollY = 650;
  mockWindow.scroll();
  expectSingle("timetable");

  links.find(link => link.id === "assignments").click();
  expectSingle("assignments");
  for (const callback of scheduled.splice(0)) callback();
  mockWindow.scroll();
  expectSingle("assignments");

  mockWindow.scrollY = 2000;
  mockWindow.scroll();
  expectSingle("campus");

  mockWindow.scrollY = 0;
  mockWindow.scroll();
  expectSingle("dashboard");
});

test("registration has a confirmation field and no technical hosting notice", () => {
  assert.match(html, /id="register-password-confirm-field" hidden>비밀번호 확인/);
  assert.match(html, /id="auth-password-confirm" name="passwordConfirm" autocomplete="new-password"/);
  assert.match(html, /placeholder="비밀번호 다시 입력"/);
  assert.doesNotMatch(html, /이 기능은 Express 서버가 필요합니다|GitHub Pages의 정적 버전/);
  assert.match(auth, /confirmField\.hidden = !registering/);
  assert.match(auth, /confirmInput\.required = registering/);
  assert.match(auth, /비밀번호가 일치하지 않습니다\./);
});

test("requested UI captions and navigation labels are Korean", () => {
  const korean = [
    "서울과학기술대학교 학생 포털", "학습 공간", "캠퍼스",
    "학습 공간 <span>/</span> <strong>대시보드</strong>",
    "오늘의 캠퍼스 루틴", "학업 요약", "나의 대학생활",
    "수업 일정", "이번 주", "과제 관리", "학습 관리",
    "주간 통계", "학습 자료", "내 노트", "캠퍼스 생활",
    "오늘의 다짐", "더 스마트한 대학생활을 위한 학습 관리 플랫폼",
    "학교 주요 공지, 학사 일정 및 서울 날씨 정보를 한곳에서 확인하세요."
  ];
  for (const label of korean) assert.ok(html.includes(label), "Missing UI label: " + label);
  const obsolete = [
    "YOUR CAMPUS, YOUR ACCOUNT", "WORKSPACE", "CAMPUS LIFE",
    "Workspace <span>/</span> <strong>Dashboard</strong>",
    "YOUR CAMPUS, YOUR ROUTINE", "ACADEMIC DASHBOARD",
    "My Student Life", "CLASS SCHEDULE", "THIS WEEK",
    "TASK MANAGEMENT", "STUDY TRACKER", "WEEKLY",
    "MY RESOURCES", "MY NOTES", "Stay organized",
    "Built for a smarter campus life"
  ];
  for (const label of obsolete) assert.ok(!html.includes(label), "Outdated UI label: " + label);
});

test("signup mismatch never reaches the server; matching passwords can register", async () => {
  const vm = require("node:vm");
  const events = {};
  const elements = {};
  for (const key of [
    "#auth-screen", ".app-shell", "#auth-error", "#auth-title", "#auth-submit",
    "#auth-switch-label", "#auth-switch-button", "#register-name-field",
    "#auth-name", "#auth-password", "#register-password-confirm-field",
    "#auth-password-confirm", "#auth-form", "#logout-button"
  ]) {
    elements[key] = {
      hidden: false, required: false, textContent: "", value: "",
      disabled: false, autocomplete: "", 
      addEventListener(name, fn) { events[key + ":" + name] = fn; },
      focus() { this.focused = true; },
      reset() { this.resetCalled = true; }
    };
  }
  const form = elements["#auth-form"];
  form.values = { email: "test@example.com", password: "password-is-long", passwordConfirm: "other-password", name: "학생" };
  const calls = [];
  const fetchMock = async (url, options) => {
    calls.push({ url, options });
    if (url === "/api/auth/me") {
      return { ok: false, status: 401, json: async () => ({ error: "로그인이 필요합니다." }) };
    }
    if (url === "/api/auth/register" || url === "/api/auth/login") {
      return { ok: true, status: 200, json: async () => ({ user: { id: 1, name: "학생", email: "test@example.com" } }) };
    }
    throw new Error("Unexpected API request: " + url);
  };
  const documentMock = { querySelector: selector => {
    assert.ok(elements[selector], "Unknown selector: " + selector);
    return elements[selector];
  }};
  const windowMock = {};
  class MockFormData {
    constructor(element) { this.values = element.values; }
    get(key) { return this.values[key]; }
  }
  vm.runInNewContext(auth, { document: documentMock, window: windowMock, fetch: fetchMock, FormData: MockFormData, alert: () => {} });
  let loggedIn = 0;
  await windowMock.StudentAuth.initialize({ onLogin: async () => { loggedIn++; } });
  events["#auth-switch-button:click"]();
  assert.equal(elements["#register-password-confirm-field"].hidden, false);
  assert.equal(elements["#auth-password-confirm"].required, true);
  const submit = events["#auth-form:submit"];
  await submit({ preventDefault() {}, currentTarget: form });
  assert.equal(elements["#auth-error"].textContent, "비밀번호가 일치하지 않습니다.");
  assert.equal(calls.filter(x => x.url === "/api/auth/register").length, 0);
  assert.equal(elements["#auth-password-confirm"].focused, true);
  form.values.passwordConfirm = form.values.password;
  await submit({ preventDefault() {}, currentTarget: form });
  assert.equal(calls.filter(x => x.url === "/api/auth/register").length, 1);
  assert.equal(loggedIn, 1);
  assert.equal(elements[".app-shell"].hidden, false);
  assert.equal(elements["#auth-screen"].hidden, true);
  events["#auth-switch-button:click"]();
  assert.equal(elements["#register-password-confirm-field"].hidden, true);
  assert.equal(elements["#auth-password-confirm"].required, false);
  form.values.passwordConfirm = "different-password";
  await submit({ preventDefault() {}, currentTarget: form });
  assert.equal(calls.filter(x => x.url === "/api/auth/login").length, 1);
  assert.equal(loggedIn, 2);
});

test("login cannot fall back to a GET URL when frontend initialization fails", () => {
  assert.match(html, /id="auth-form" class="auth-form" method="post"/);
  assert.match(html, /js\/auth\.js\?v=20261212-login-recovery-2/);
  assert.match(html, /js\/app\.js\?v=20261212-login-recovery-2/);
  assert.match(auth, /event\.preventDefault\(\);\s*if \(!window\.StudentAuth\.isReady\(\)\)/);
  assert.match(auth, /initialized = true/);
  assert.match(app, /focusMinimize\?\.addEventListener/);
  assert.match(app, /focusMiniExpand\?\.addEventListener/);
  assert.match(app, /focusMinimize\?\.focus\?\.\(\)/);
});

test("missing old study form does not abort app startup before authentication", () => {
  const marker = app.indexOf('  const studyForm = document.querySelector("#study-form");');
  const fn = app.indexOf("  function localDateString(", marker);
  assert.ok(marker >= 0 && fn > marker);
  const partial = app.slice(marker, fn);
  const mock = { querySelector(selector) { return null; } };
  const result = new Function("document", partial + "\nreturn { studyForm, studyList, dateInput };")(mock);
  assert.equal(result.studyForm, null);
  assert.equal(result.studyList, null);
  assert.equal(result.dateInput, null);
  assert.match(app, /studyForm\?\.addEventListener\("submit"/);
  assert.match(app, /studyList\?\.addEventListener\("click"/);
  assert.match(app, /if \(!studyList\) return;/);
  assert.match(app, /focusForm\?\.addEventListener\("submit"/);
  assert.match(app, /focusDuration\?\.addEventListener\("input"/);
  assert.match(app, /const wasFullScreen = Boolean\(focusActive && !focusActive\.hidden\)/);
  const server = source("server.js");
  assert.match(server, /Cache-Control", "no-store"/);
});
