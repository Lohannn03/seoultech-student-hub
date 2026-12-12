"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const app = readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
const html = readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const css = readFileSync(path.join(__dirname, "..", "css", "dashboard.css"), "utf8");
const components = readFileSync(path.join(__dirname, "..", "css", "components.css"), "utf8");

function section(startMark, endMark) {
  const start = app.indexOf(startMark);
  const end = app.indexOf(endMark, start);
  assert.ok(start >= 0 && end > start, "Missing code section: " + startMark);
  return app.slice(start, end);
}

function fakeNode() {
  const listeners = {};
  const attrs = {};
  const classes = new Set();
  return {
    textContent: "", value: "", hidden: false, style: {}, dataset: {},
    listeners, attrs, children: [],
    classList: {
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      },
      contains(name) { return classes.has(name); }
    },
    addEventListener(name, callback) { listeners[name] = callback; },
    setAttribute(name, value) { attrs[name] = value; },
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; }
  };
}

test("timer UI has presets, running controls, progress, mini controls and sound-free assets", () => {
  for (const id of [
    "focus-form", "focus-active", "focus-mini-timer", "focus-clock",
    "focus-progress-fill", "focus-toggle", "focus-finish", "focus-cancel",
    "focus-mini-toggle", "focus-mini-finish", "focus-duration"
  ]) assert.ok(html.includes('id="' + id + '"'), "Missing " + id);
  for (const count of [25, 45, 60]) assert.ok(html.includes('data-focus-minutes="' + count + '"'));
  assert.match(css, /\.focus-mini-timer\s*\{[^}]*position: fixed/);
  assert.match(css, /@keyframes focus-pulse/);
  assert.match(app, /window\.AudioContext \|\| window\.webkitAudioContext/);
  assert.match(app, /Date\.now\(\) \+ durationMs/);
});

test("D-Day computes calendar days and correct urgency labels", () => {
  const src = section("  // Compare calendar dates", "  // Refresh D-Day");
  const tasks = [];
  const count = fakeNode();
  const list = fakeNode();
  const make = (tag, classes, text) => {
    const node = fakeNode();
    node.tagName = tag; node.className = classes; node.textContent = text || "";
    return node;
  };
  const work = new Function("tasks", "taskCount", "taskList", "make", "emptyList", "actionButton", "formatDue",
    src + "\nreturn { daysUntilDue, makeDeadlineBadge, renderTasks };")(
    tasks, count, list, make, () => {}, (label, action, id) => make("button", action, String(id)),
    date => date
  );
  const today = new Date(2026, 11, 1);
  for (const [due, expected] of [
    ["2026-11-30", -1], ["2026-12-01", 0], ["2026-12-02", 1],
    ["2026-12-04", 3], ["2026-12-05", 4]
  ]) assert.equal(work.daysUntilDue(due, today), expected);
  const originalDate = Date;
  // makeDeadlineBadge uses today's real date; just verify its text/variant relative to today.
  const now = new Date();
  const day = offset => {
    const d = new originalDate(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  };
  for (const [offset, label, style] of [
    [-1, "기한 초과", "overdue"], [0, "오늘 마감", "today"], [1, "D-1", "soon"],
    [3, "D-3", "soon"], [5, "D-5", "upcoming"]
  ]) {
    const badge = work.makeDeadlineBadge(day(offset));
    assert.equal(badge.textContent, label);
    assert.match(badge.className, new RegExp("deadline-" + style));
  }
});

test("unfinished assignments are sorted by earliest deadline and only they receive badges", () => {
  const src = section("  // Compare calendar dates", "  // Refresh D-Day");
  const tasks = [
    { id: 1, title: "Later", subject: "B", due: "2026-12-09", done: false },
    { id: 2, title: "Completed", subject: "B", due: "2026-12-01", done: true },
    { id: 3, title: "Earlier", subject: "A", due: "2026-12-02", done: false }
  ];
  const list = fakeNode();
  const make = (tag, classes, text) => {
    const item = fakeNode();
    item.tagName = tag; item.className = classes; item.textContent = text || "";
    return item;
  };
  const work = new Function("tasks", "taskCount", "taskList", "make", "emptyList", "actionButton", "formatDue",
    src + "\nreturn { renderTasks };")(
    tasks, fakeNode(), list, make, () => {}, (label, action, id) => make("button", action, String(id)),
    date => date
  );
  work.renderTasks();
  const rows = list.children;
  assert.deepEqual(rows.map(row => row.children[0].children[0].children[0].textContent),
    ["Earlier", "Later", "Completed"]);
  assert.equal(rows[0].children[0].children[0].children.length, 2);
  assert.equal(rows[1].children[0].children[0].children.length, 2);
  assert.equal(rows[2].children[0].children[0].children.length, 1);
});

test("focus timer pauses, resumes, saves rounded minutes, cancels and auto-finishes once", () => {
  const src = section("  // Focus timer uses wall-clock deadlines", "  // Public weather data:");
  const selectors = [
    "#focus-form", "#focus-duration", "#focus-active", "#focus-mini-timer",
    "#focus-feedback", "#focus-toggle", "#focus-mini-toggle", "#focus-clock",
    "#focus-mini-clock", "#focus-progress-fill", "#focus-progress",
    "#focus-subject", "#focus-mini-subject", "#focus-state-label",
    "#focus-finish", "#focus-mini-finish", "#focus-cancel",
    "#focus-minimize", "#focus-mini-expand"
  ];
  const nodes = Object.fromEntries(selectors.map(selector => [selector, fakeNode()]));
  nodes["#focus-active"].hidden = true;
  nodes["#focus-mini-timer"].hidden = true;
  const presets = [25, 45, 60].map(number => {
    const item = fakeNode(); item.dataset.focusMinutes = String(number); return item;
  });
  const bodyClasses = new Set();
  const doc = {
    title: "SeoulTech Student Hub", hidden: false,
    body: { classList: {
      toggle(name, enabled) { if (enabled) bodyClasses.add(name); else bodyClasses.delete(name); },
      remove(name) { bodyClasses.delete(name); }
    }},
    events: {},
    querySelector(selector) {
      assert.ok(nodes[selector], "Missing mock: " + selector);
      return nodes[selector];
    },
    querySelectorAll(selector) {
      assert.equal(selector, "[data-focus-minutes]");
      return presets;
    },
    addEventListener(name, listener) { this.events[name] = listener; }
  };
  let time = new Date(2026, 11, 1, 12, 0, 0).getTime();
  class FakeDate extends Date {
    constructor(...args) { super(...(args.length ? args : [time])); }
    static now() { return time; }
  }
  const sessions = [];
  let renderCalls = 0, saves = 0, sounds = 0, timerCallback = null, nextId = 1;
  class FakeAudioContext {
    constructor() { this.state = "running"; this.currentTime = 1; this.destination = {}; }
    createOscillator() {
      return { type: "", frequency: { setValueAtTime() {} },
        connect() {}, start() { sounds++; }, stop() {} };
    }
    createGain() {
      return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
    }
  }
  const win = {
    AudioContext: FakeAudioContext,
    setInterval(fn) { timerCallback = fn; return 1; },
    clearInterval() { timerCallback = null; }
  };
  const MockFormData = class {
    constructor(form) { this.form = form; }
    get(name) { return this.form.values[name]; }
  };
  const controls = new Function("document", "window", "FormData", "Date", "sessions",
    "newId", "localDateString", "renderStudies", "saveState", "renderTasks",
    src + "\nreturn { resetFocusTimer, renderFocusTimer, formatCountdown };")(
    doc, win, MockFormData, FakeDate, sessions, () => nextId++,
    () => "2026-12-01", () => { renderCalls++; }, () => { saves++; },
    () => {}
  );
  const form = nodes["#focus-form"];
  form.values = { subject: "웹프로그래밍", duration: "2" };
  const submit = () => form.listeners.submit({ preventDefault() {} });

  presets[1].listeners.click();
  assert.equal(nodes["#focus-duration"].value, "45");
  assert.equal(presets[1].attrs["aria-pressed"], "true");
  nodes["#focus-duration"].value = "2";
  nodes["#focus-duration"].listeners.input();
  assert.equal(presets[1].attrs["aria-pressed"], "false");

  submit();
  assert.equal(nodes["#focus-active"].hidden, false);
  assert.equal(nodes["#focus-mini-timer"].hidden, true);
  assert.equal(bodyClasses.has("focus-overlay-open"), true);
  assert.equal(nodes["#focus-clock"].textContent, "02:00");
  assert.match(doc.title, /^\(02:00\)/);
  time += 20000;
  timerCallback();
  assert.equal(nodes["#focus-clock"].textContent, "01:40");
  nodes["#focus-minimize"].listeners.click();
  assert.equal(nodes["#focus-active"].hidden, true);
  assert.equal(nodes["#focus-mini-timer"].hidden, false);
  assert.equal(bodyClasses.has("focus-overlay-open"), false);
  nodes["#focus-mini-toggle"].listeners.click();
  assert.equal(nodes["#focus-toggle"].textContent, "계속");
  time += 60000;
  timerCallback();
  assert.equal(nodes["#focus-clock"].textContent, "01:40");
  nodes["#focus-mini-toggle"].listeners.click();
  assert.equal(nodes["#focus-toggle"].textContent, "일시정지");
  nodes["#focus-mini-expand"].listeners.click();
  assert.equal(nodes["#focus-active"].hidden, false);
  assert.equal(nodes["#focus-mini-timer"].hidden, true);
  assert.equal(bodyClasses.has("focus-overlay-open"), true);
  time += 30000;
  timerCallback();
  assert.equal(nodes["#focus-clock"].textContent, "01:10");
  nodes["#focus-minimize"].listeners.click();
  nodes["#focus-mini-finish"].listeners.click();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].minutes, 1); // ceil(50 sec / 60)
  assert.equal(sessions[0].date, "2026-12-01");
  assert.equal(saves, 1);
  assert.equal(renderCalls, 1);
  assert.equal(doc.title, "SeoulTech Student Hub");
  assert.equal(nodes["#focus-mini-timer"].hidden, true);
  assert.equal(nodes["#focus-active"].hidden, true);
  assert.equal(bodyClasses.has("focus-overlay-open"), false);

  submit();
  assert.equal(nodes["#focus-active"].hidden, false);
  let escapePrevented = false;
  doc.events.keydown({ key: "Escape", preventDefault() { escapePrevented = true; } });
  assert.equal(escapePrevented, true);
  assert.equal(nodes["#focus-active"].hidden, true);
  assert.equal(nodes["#focus-mini-timer"].hidden, false);
  nodes["#focus-mini-expand"].listeners.click();
  nodes["#focus-cancel"].listeners.click();
  assert.equal(sessions.length, 1);
  assert.equal(saves, 1);
  assert.equal(nodes["#focus-active"].hidden, true);
  assert.equal(nodes["#focus-mini-timer"].hidden, true);
  assert.equal(doc.title, "SeoulTech Student Hub");

  form.values.duration = "1";
  submit();
  time += 61000;
  timerCallback();
  assert.equal(sessions.length, 2);
  assert.equal(sessions[1].minutes, 1);
  assert.equal(saves, 2);
  assert.equal(sounds, 1);
  assert.equal(timerCallback, null);
  assert.equal(doc.title, "SeoulTech Student Hub");

  form.values.duration = "5";
  submit();
  time += 1000;
  nodes["#focus-finish"].listeners.click();
  assert.equal(sessions.length, 3);
  assert.equal(sessions[2].minutes, 1); // minimum one minute
  assert.equal(saves, 3);
  controls.resetFocusTimer();
});

test("focus overlay is modal, immersive and has an accessible dashboard return", () => {
  assert.match(html, /id="focus-active" class="focus-active focus-overlay" hidden/);
  assert.match(html, /role="dialog" aria-modal="true" aria-labelledby="focus-overlay-title"/);
  assert.match(html, /id="focus-minimize"[\s\S]*?대시보드 보기 \(축소\)/);
  assert.match(html, /id="focus-mini-expand"[^>]*>전체화면<\/button>/);
  assert.match(html, /지금 이 순간의 집중이 목표를 만듭니다\./);
  assert.match(components, /\.focus-active\.focus-overlay:not\(\[hidden\]\)\s*\{[^}]*position: fixed; inset: 0; top: 0; left: 0;[^}]*z-index: 9999/);
  assert.match(components, /#0f172a/);
  assert.match(components, /font-size: clamp\(4rem, 10vw, 6\.5rem\)/);
  assert.match(components, /font-variant-numeric: tabular-nums/);
  assert.match(css, /#focus-mini-expand\s*\{/);
  assert.match(app, /setFocusView\(true\)/);
  assert.match(app, /setFocusView\(false\)/);
  assert.match(app, /document\.body\?\.classList\?\.remove\("focus-overlay-open"\)/);
});

test("focus and mini-timer are body-level layers, hidden by default and outside the dashboard", () => {
  const mainEnd = html.indexOf("</main>");
  const shellEnd = html.indexOf("  </div>", mainEnd);
  const miniStart = html.indexOf('<aside id="focus-mini-timer"');
  const overlayStart = html.indexOf('<section id="focus-active"');
  const bodyEnd = html.indexOf("</body>");
  assert.ok(mainEnd >= 0 && shellEnd > mainEnd, "Dashboard shell must close");
  assert.ok(miniStart > shellEnd && overlayStart > miniStart && bodyEnd > overlayStart,
    "Mini-timer and overlay must be outside main and app-shell");
  assert.match(html.slice(mainEnd, miniStart), /<\/main>\s*<\/div>\s*$/);
  assert.match(html.slice(overlayStart, bodyEnd), /<\/section>\s*$/);
  assert.match(html, /id="focus-active" class="focus-active focus-overlay" hidden/);
  assert.match(html, /id="focus-mini-timer" class="focus-mini-timer" hidden/);
  assert.match(components, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.match(components, /\.focus-active\.focus-overlay:not\(\[hidden\]\)\s*\{[^}]*display: flex; flex-direction: column/);
  assert.match(components, /\.focus-active\.focus-overlay:not\(\[hidden\]\)\s*\{[^}]*width: 100vw; height: 100vh/);
  assert.doesNotMatch(components, /\.focus-active\.focus-overlay\s*\{[^}]*display:\s*flex/);
});

test("desktop layout keeps its two-column grid and clips accidental horizontal overflow", () => {
  const layout = readFileSync(path.join(__dirname, "..", "css", "layout.css"), "utf8");
  assert.match(layout, /\.main-content\s*\{[^}]*min-width: 0; max-width: 100%;[^}]*overflow-x: hidden/);
  assert.match(layout, /\.content-grid\s*\{\s*display: grid; grid-template-columns: minmax\(0, 1\.2fr\) minmax\(300px, \.8fr\)/);
  assert.match(layout, /\.dashboard-grid, \.stats-grid, \.content-grid, \.bottom-grid\s*\{[^}]*min-width: 0; max-width: 100%;[^}]*overflow-x: hidden/);
  const responsive = readFileSync(path.join(__dirname, "..", "css", "responsive.css"), "utf8");
  const mediumBreakpoint = responsive.split("@media (max-width: 1150px) {")[1]
    .split("@media (max-width: 820px) {")[0];
  assert.match(mediumBreakpoint, /\.content-grid \{ grid-template-columns: minmax\(0, 1fr\)/);
  const dashboard = readFileSync(path.join(__dirname, "..", "css", "dashboard.css"), "utf8");
  assert.match(dashboard, /\.content-grid \.panel, \.bottom-grid \.panel/);
  assert.match(html, /css\/layout\.css\?v=20261213-html-auth-fix/);
  assert.match(html, /css\/components\.css\?v=20261213-html-auth-fix/);
});
