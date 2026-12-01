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

test("dashboard labels and settings reflect implemented account storage", () => {
  assert.equal((html.match(/>THIS WEEK<\/span>/g) || []).length, 2);
  assert.match(html, /class="status-pill">ACTIVE<\/span>/);
  assert.doesNotMatch(html, /DEVELOPING|WEEK 4|계정 및 데이터 관리 기능은 이후 개발 단계/);
  assert.match(html, /계정별 시간표·과제·학습 기록/);
  assert.match(html, /v1\.0 · ACTIVE/);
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
