"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const app = read("js/app.js");
const html = read("index.html");
const layout = read("css/layout.css");
const components = read("css/components.css");
const dashboard = read("css/dashboard.css");
const responsive = read("css/responsive.css");
const authCss = read("css/auth.css");
const variables = read("css/variables.css");

function getSection(first, last) {
  const i = app.indexOf(first);
  const j = app.indexOf(last, i);
  assert.ok(i >= 0 && j > i, "Missing source section: " + first);
  return app.slice(i, j);
}
function fakeNode() {
  const children = [];
  return {
    textContent: "", children, style: {}, title: "",
    append(...values) { children.push(...values); },
    replaceChildren(...values) { children.splice(0, children.length, ...values); }
  };
}
const make = (tag, className, text) => Object.assign(fakeNode(), { tag, className, textContent: text || "" });
const emptyList = (list, text) => list.append(make("li", "list-empty", text));
const actionButton = label => make("button", "action-button", label);
const counter = description => ({
  textContent: "",
  closest() { return { querySelector: () => description }; }
});

test("typography is readable on a large display and inputs are at least 16px", () => {
  assert.match(layout, /body\s*\{[^}]*font-size: var\(--font-size-base\); line-height: 1\.55/);
  assert.match(variables, /--font-size-base: 16px/);
  assert.match(components, /\.nav-link\s*\{[^}]*font-size: 15px/);
  assert.match(dashboard, /\.entry-form input, \.entry-form select, \.entry-form textarea\s*\{[^}]*font-size: 16px/);
  assert.match(dashboard, /\.stat-card p\s*\{[^}]*font-size: 14px/);
  assert.match(dashboard, /\.item-detail small\s*\{[^}]*font-size: 14px/);
  assert.match(dashboard, /\.note-content\s*\{[^}]*font-size: 14px/);
  assert.match(dashboard, /\.action-button\s*\{[^}]*font-size: var\(--font-size-control\)/);
  assert.match(dashboard, /\.campus-chips a\s*\{[^}]*font-size: var\(--font-size-control\)/);
  assert.match(authCss, /\.auth-form input\s*\{[^}]*font-size: 16px/);
});

test("sidebar has six titled links, a toggle and a desktop 72px collapsed layout", () => {
  for (const [id, label] of [
    ["dashboard", "대시보드"], ["timetable", "시간표 관리"], ["assignments", "과제 관리"],
    ["study", "학습 기록"], ["notes", "강의 노트"], ["campus", "캠퍼스 정보"]
  ]) {
    assert.ok(html.includes('href="#' + id + '" title="' + label + '"'));
  }
  assert.match(html, /id="sidebar-toggle"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(layout, /\.app-shell\.sidebar-collapsed\s*\{\s*--sidebar-width: 72px;/);
  assert.match(layout, /\.app-shell\.sidebar-collapsed \.nav-link > span:not\(\.nav-icon\)/);
  assert.match(layout, /\.sidebar\s*\{[^}]*transition: width \.2s ease/);
  assert.match(layout, /\.main-content\s*\{[^}]*transition: margin-left \.2s ease/);
  assert.match(responsive, /@media \(max-width: 820px\)/);
  assert.match(responsive, /\.sidebar-toggle \{ display: none; \}/);
});

test("sidebar preference persists across reloads and handles blocked localStorage", () => {
  const source = getSection("  // Sidebar preference is strictly local UI state;", "  // Keep the sidebar selection in sync");
  const saved = new Map();
  function mount(storageWorks = true) {
    const classNames = new Set();
    const button = {
      textContent: "", title: "", attrs: {}, listeners: {},
      setAttribute(name, value) { this.attrs[name] = value; },
      addEventListener(name, cb) { this.listeners[name] = cb; }
    };
    const shell = { classList: {
      toggle(name, enable) { if (enable) classNames.add(name); else classNames.delete(name); },
      contains(name) { return classNames.has(name); }
    }};
    const doc = { querySelector(selector) {
      if (selector === ".app-shell") return shell;
      if (selector === "#sidebar-toggle") return button;
      throw new Error(selector);
    }};
    const win = { localStorage: {
      getItem(key) { if (!storageWorks) throw new Error("blocked"); return saved.get(key) ?? null; },
      setItem(key, value) { if (!storageWorks) throw new Error("blocked"); saved.set(key, value); }
    }};
    new Function("document", "window", source)(doc, win);
    return { shell, button };
  }
  const first = mount();
  assert.equal(first.shell.classList.contains("sidebar-collapsed"), false);
  first.button.listeners.click();
  assert.equal(first.shell.classList.contains("sidebar-collapsed"), true);
  assert.equal(first.button.attrs["aria-expanded"], "false");
  assert.equal(first.button.attrs["aria-label"], "사이드바 펼치기");
  assert.equal(saved.get("studenthub.sidebar-collapsed"), "true");
  const reloaded = mount();
  assert.equal(reloaded.shell.classList.contains("sidebar-collapsed"), true);
  reloaded.button.listeners.click();
  assert.equal(reloaded.shell.classList.contains("sidebar-collapsed"), false);
  assert.equal(saved.get("studenthub.sidebar-collapsed"), "false");
  const blocked = mount(false);
  blocked.button.listeners.click();
  assert.equal(blocked.shell.classList.contains("sidebar-collapsed"), true);
});

test("Korean greeting never doubles the 님 suffix", () => {
  assert.match(html, /id="welcome-honorific">님<\/span>/);
  const source = getSection("    const displayName = typeof user.name", "    renderClasses();");
  const elements = {};
  const doc = { querySelector(selector) { return elements[selector] ||= { textContent: "" }; } };
  const render = new Function("user", "document", source);
  render({ name: "김민수님" }, doc);
  assert.equal(elements["#welcome-username"].textContent + elements["#welcome-honorific"].textContent, "김민수님");
  render({ name: "이재한" }, doc);
  assert.equal(elements["#welcome-username"].textContent + elements["#welcome-honorific"].textContent, "이재한님");
  render({ name: "  서연님  " }, doc);
  assert.equal(elements["#welcome-username"].textContent + elements["#welcome-honorific"].textContent, "서연님");
});

test("class, assignment and resource descriptions reflect their actual counts", () => {
  const classes = [];
  const classDescription = fakeNode(), classCount = counter(classDescription), classList = fakeNode();
  const renderClasses = new Function("classes", "classCount", "classList", "emptyList", "make", "weekday", "actionButton",
    getSection("  function renderClasses() {", "  function formatDue(") + "\nreturn renderClasses;")(
      classes, classCount, classList, emptyList, make, ["일","월","화","수","목","금","토"], actionButton
    );
  renderClasses();
  assert.equal(classDescription.textContent, "시간표 등록 후 확인할 수 있습니다.");
  classes.push({ id: 1, subject: "웹프로그래밍", day: 1, start: "09:00", end: "10:50" });
  renderClasses();
  assert.equal(classDescription.textContent, "이번 주 등록된 정규 수업");

  const tasks = [];
  const taskDescription = fakeNode(), taskCount = counter(taskDescription), taskList = fakeNode();
  const renderTasks = new Function("tasks", "taskCount", "taskList", "emptyList", "make", "makeDeadlineBadge", "actionButton", "formatDue",
    getSection("  function renderTasks() {", "  // Refresh D-Day labels") + "\nreturn renderTasks;")(
      tasks, taskCount, taskList, emptyList, make, () => make("span", "deadline-badge", "D-1"), actionButton, value => value
    );
  renderTasks();
  assert.equal(taskDescription.textContent, "과제를 등록하면 여기에 표시됩니다.");
  tasks.push({ id: 2, title: "과제", subject: "웹프로그래밍", due: "2026-12-13", done: false });
  renderTasks();
  assert.equal(taskDescription.textContent, "마감 전 완료해야 할 과제");
  tasks[0].done = true;
  renderTasks();
  assert.equal(taskDescription.textContent, "모든 과제를 완료했습니다!");

  const notes = [];
  const noteDescription = fakeNode(), noteCount = counter(noteDescription), noteList = fakeNode();
  const renderNotes = new Function("notes", "noteCount", "noteList", "emptyList", "make", "actionButton", "URL",
    getSection("  function renderNotes() {", "  noteForm.addEventListener(") + "\nreturn renderNotes;")(
      notes, noteCount, noteList, emptyList, make, actionButton, URL
    );
  renderNotes();
  assert.equal(noteDescription.textContent, "노트와 자료를 모아 관리할 수 있습니다.");
  notes.push({ id: 3, title: "정리", content: "오늘 강의 정리" });
  renderNotes();
  assert.equal(noteDescription.textContent, "저장된 강의 노트 및 링크");
});

test("weekly study description changes only when this week's minutes are positive", () => {
  const sessions = [];
  const desc = fakeNode();
  const studyList = fakeNode();
  const hours = fakeNode(), weeklyStudy = fakeNode();
  const weekBars = Array.from({length:7}, () => fakeNode());
  const doc = {
    querySelector(selector) {
      return { "#study-hours": hours, "#study-description": desc, "#weekly-study": weeklyStudy }[selector];
    },
    createTextNode(value) { return { textContent: value }; },
    querySelectorAll(selector) { assert.equal(selector, "#week-bars span"); return weekBars; }
  };
  const localDateString = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  const weekStart = date => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d;
  };
  const renderStudies = new Function("sessions", "studyList", "emptyList", "make", "actionButton", "document", "weekStart", "localDateString",
    getSection("  function renderStudies() {", "  studyForm?.addEventListener(") + "\nreturn renderStudies;")(
      sessions, studyList, emptyList, make, actionButton, doc, weekStart, localDateString
    );
  renderStudies();
  assert.equal(desc.textContent, "학습 기록을 시작해 보세요.");
  sessions.push({ id: 8, subject: "웹프로그래밍", date: localDateString(new Date()), minutes: 45 });
  renderStudies();
  assert.equal(desc.textContent, "이번 주 누적 집중 학습 시간");
  assert.equal(hours.textContent, "0.8");
});

test("five official SeoulTech links open safely in new tabs", () => {
  const items = [
    ["학교 공지", "https://www.seoultech.ac.kr/service/info/notice/"],
    ["학사 일정", "https://www.seoultech.ac.kr/life/sch/"],
    ["캠퍼스 안내", "https://www.seoultech.ac.kr/intro/map/"],
    ["e-Class", "https://eclass.seoultech.ac.kr/"],
    ["통합정보시스템", "https://portal.seoultech.ac.kr/"]
  ];
  for (const [label, url] of items) {
    assert.ok(html.includes('href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>'));
  }
});
