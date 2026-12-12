"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../server");

async function withServer(run) {
  // Use an isolated in-memory database for every test.
  const server = createApp({ databasePath: ":memory:", cookieSecure: false, demoAccount: null }).listen(0, "127.0.0.1");
  try {
    await new Promise(resolve => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    await run(base);
  } finally {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  }
}
async function jsonRequest(base, method, endpoint, body, sessionCookie) {
  const response = await fetch(base + endpoint, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(sessionCookie ? { Cookie: sessionCookie } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { response, data: await response.json(), cookie: response.headers.get("set-cookie")?.split(";")[0] };
}

test("GET / serves Korean HTML and account form", () => withServer(async base => {
  const response = await fetch(base + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /SeoulTech Student Hub/);
  assert.match(html, /auth-form/);
}));

test("GET /css and /js serve public assets", () => withServer(async base => {
  for (const [endpoint, marker] of [
    ["/css/auth.css", ".auth-screen"],
    ["/css/dashboard.css", ".stat-card"],
    ["/js/auth.js", "StudentAuth"],
    ["/js/app.js", "DOMContentLoaded"]
  ]) {
    const response = await fetch(base + endpoint);
    assert.equal(response.status, 200);
    assert.ok((await response.text()).includes(marker));
  }
}));

test("GET /api/health returns JSON", () => withServer(async base => {
  const { response, data } = await jsonRequest(base, "GET", "/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(data, { status: "ok", service: "SeoulTech Student Hub", server: "Express" });
}));

test("invalid API and nonpublic files return 404", () => withServer(async base => {
  assert.equal((await jsonRequest(base, "GET", "/api/unknown")).response.status, 404);
  for (const endpoint of ["/server.js", "/package.json", "/README.md", "/data/studenthub.sqlite"]) {
    assert.equal((await fetch(base + endpoint)).status, 404);
  }
}));

test("registration, login, logout, and account isolation", () => withServer(async base => {
  const password = "correct-horse-battery";
  const studentA = await jsonRequest(base, "POST", "/api/auth/register", {
    name: "Student A", email: "student-a@example.com", password
  });
  assert.equal(studentA.response.status, 201);
  assert.equal(studentA.data.user.email, "student-a@example.com");
  assert.match(studentA.response.headers.get("set-cookie"), /HttpOnly; SameSite=Strict/);
  const cookieA = studentA.cookie;
  assert.equal((await jsonRequest(base, "GET", "/api/auth/me", undefined, cookieA)).response.status, 200);
  assert.equal((await jsonRequest(base, "GET", "/api/data")).response.status, 401);

  const recordsA = {
    classes: [{ id: 1, subject: "웹프로그래밍", day: 2, start: "09:00", end: "11:00" }],
    tasks: [{ id: 2, subject: "웹프로그래밍", title: "과제 A", due: "2026-12-01", done: false }],
    sessions: [{ id: 3, subject: "웹프로그래밍", date: "2026-11-30", minutes: 60 }],
    notes: [{ id: 4, title: "웹프로그래밍 6주차 정리", content: "https://www.notion.so/example" }]
  };
  assert.equal((await jsonRequest(base, "PUT", "/api/data", recordsA, cookieA)).response.status, 200);
  const studentB = await jsonRequest(base, "POST", "/api/auth/register", {
    name: "Student B", email: "student-b@example.com", password
  });
  assert.equal(studentB.response.status, 201);
  assert.deepEqual((await jsonRequest(base, "GET", "/api/data", undefined, studentB.cookie)).data,
    { classes: [], tasks: [], sessions: [], notes: [] });
  assert.deepEqual((await jsonRequest(base, "GET", "/api/data", undefined, cookieA)).data, recordsA);

  // Legacy clients omit notes when saving. Their writes must not delete new notes.
  const legacySave = { classes: recordsA.classes, tasks: recordsA.tasks, sessions: recordsA.sessions };
  assert.equal((await jsonRequest(base, "PUT", "/api/data", legacySave, cookieA)).response.status, 200);
  assert.deepEqual((await jsonRequest(base, "GET", "/api/data", undefined, cookieA)).data, recordsA);

  assert.equal((await jsonRequest(base, "POST", "/api/auth/logout", {}, cookieA)).response.status, 200);
  assert.equal((await jsonRequest(base, "GET", "/api/data", undefined, cookieA)).response.status, 401);
  assert.equal((await jsonRequest(base, "POST", "/api/auth/login", {
    email: "student-a@example.com", password: "wrong"
  })).response.status, 401);
  const relogin = await jsonRequest(base, "POST", "/api/auth/login", {
    email: "student-a@example.com", password
  });
  assert.equal(relogin.response.status, 200);
  assert.deepEqual((await jsonRequest(base, "GET", "/api/data", undefined, relogin.cookie)).data, recordsA);
}));

test("rejects bad registration and invalid data", () => withServer(async base => {
  assert.equal((await jsonRequest(base, "POST", "/api/auth/register", {
    name: "A", email: "bad", password: "123"
  })).response.status, 400);
  const a = await jsonRequest(base, "POST", "/api/auth/register", {
    name: "Student", email: "student@example.com", password: "a-strong-password"
  });
  assert.equal((await jsonRequest(base, "POST", "/api/auth/register", {
    name: "Other", email: "STUDENT@example.com", password: "a-strong-password"
  })).response.status, 409);
  const invalidData = { classes: [], tasks: [{ id: 1, subject: "test", title: "bad", due: "nonsense", done: false }], sessions: [] };
  const invalidNotes = { classes: [], tasks: [], sessions: [], notes: [{ id: 1, title: "unsafe", content: "" }] };
  assert.equal((await jsonRequest(base, "PUT", "/api/data", invalidData, a.cookie)).response.status, 400);
  assert.equal((await jsonRequest(base, "PUT", "/api/data", invalidNotes, a.cookie)).response.status, 400);
  const malicious = await fetch(base + "/api/auth/logout", {
    method: "POST", headers: { "Origin": "https://malicious.example", Cookie: a.cookie, "Content-Type": "application/json" }, body: "{}"
  });
  assert.equal(malicious.status, 403);
}));

test("existing SQLite rows without notes load with an empty notes array", async () => {
  const { createApp } = require("../server");
  const app = createApp({ databasePath: ":memory:", cookieSecure: false, demoAccount: null });
  await app.locals.database.ready;
  const userId = await app.locals.database.createUser("Legacy", "legacy@example.com", "00".repeat(16), "00".repeat(64), Date.now());
  await app.locals.database.writeData(userId, JSON.stringify({ classes: [], tasks: [], sessions: [] }), Date.now());
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise(resolve => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    const token = "12".repeat(32);
    const { createHash } = require("node:crypto");
    const hash = createHash("sha256").update(token).digest("hex");
    await app.locals.database.createSession(hash, userId, Date.now() + 60000);
    const result = await jsonRequest(base, "GET", "/api/data", undefined, "studenthub=" + token);
    assert.equal(result.response.status, 200);
    assert.deepEqual(result.data, { classes: [], tasks: [], sessions: [], notes: [] });
  } finally {
    await new Promise(resolve => server.close(resolve));
    await app.locals.database.close();
  }
});
