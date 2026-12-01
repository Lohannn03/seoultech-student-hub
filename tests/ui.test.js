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
  assert.match(html, /class="nav-link active" href="#dashboard" aria-current="location"/);
  assert.match(html, /id="account-name"/);
  assert.match(html, /id="logout-button"/);
  assert.match(app, /resetDashboardNavigation/);
  assert.match(app, /addEventListener\("scroll", updateNavigationOnScroll/);
  assert.match(app, /setActiveNavigation\("dashboard"\)/);
  assert.doesNotMatch(components, /\.profile-mini/);
});

test("dashboard has full-width campus, live notes and clean footer", () => {
  assert.equal((html.match(/>THIS WEEK<\/span>/g) || []).length, 2);
  assert.doesNotMatch(html, /PROJECT OVERVIEW|DEVELOPING|WEEK 4|settings-note/);
  assert.match(html, /id="note-form"/);
  assert.match(html, /id="note-list"/);
  assert.match(html, /id="note-count">0<\/span>/);
  assert.match(html, /Built for a smarter campus life/);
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
