"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createApp } = require("../server");
const { buildDemoData } = require("../demo-data");

const demoAccount = {
  name: "데모 학생",
  email: "test-student@example.com",
  password: "private-demo-password-2026"
};

async function jsonRequest(base, method, endpoint, body, cookie) {
  const response = await fetch(base + endpoint, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(cookie ? { Cookie: cookie } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return {
    status: response.status,
    cookie: response.headers.get("set-cookie")?.split(";")[0],
    data: await response.json()
  };
}

test("demo content has all four valid collections and relative deadlines", () => {
  const fixture = buildDemoData(new Date("2026-12-12T04:00:00Z"));
  for (const key of ["classes", "tasks", "sessions", "notes"]) {
    assert.ok(Array.isArray(fixture[key]) && fixture[key].length >= 2, key);
  }
  assert.equal(fixture.tasks[0].due, "2026-12-13");
  assert.equal(fixture.tasks[1].due, "2026-12-15");
  assert.equal(fixture.sessions[0].date, "2026-12-12");
  const ids = Object.values(fixture).flat().map(row => row.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("SQLite seeds the demo account and sample content before accepting API requests", async () => {
  const app = createApp({ databasePath: ":memory:", demoAccount, cookieSecure: false });
  let server;
  try {
    await app.locals.ready;
    const seeded = await app.locals.database.findUserByEmail(demoAccount.email);
    assert.ok(seeded);
    assert.equal(seeded.name, demoAccount.name);
    assert.notEqual(seeded.password_hash, demoAccount.password);

    server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    const base = "http://127.0.0.1:" + server.address().port;

    // Seeding must never authenticate anonymous visitors or set a session cookie.
    const home = await fetch(base + "/");
    assert.equal(home.status, 200);
    assert.equal(home.headers.get("set-cookie"), null);
    const anonymous = await jsonRequest(base, "GET", "/api/auth/me");
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.cookie, undefined);
    const privateData = await jsonRequest(base, "GET", "/api/data");
    assert.equal(privateData.status, 401);

    const login = await jsonRequest(base, "POST", "/api/auth/login", {
      email: demoAccount.email, password: demoAccount.password
    });
    assert.equal(login.status, 200);
    assert.equal(login.data.user.name, "데모 학생");

    const saved = await jsonRequest(base, "GET", "/api/data", undefined, login.cookie);
    assert.equal(saved.status, 200);
    assert.deepEqual(Object.keys(saved.data).sort(), ["classes", "notes", "sessions", "tasks"]);
    assert.equal(saved.data.classes.length, 3);
    assert.equal(saved.data.tasks.length, 4);
    assert.equal(saved.data.sessions.length, 3);
    assert.equal(saved.data.notes.length, 2);

    const other = await jsonRequest(base, "POST", "/api/auth/register", {
      name: "일반 학생", email: "another@example.com", password: "another-long-password"
    });
    assert.equal(other.status, 201);
    const isolated = await jsonRequest(base, "GET", "/api/data", undefined, other.cookie);
    assert.deepEqual(isolated.data, { classes: [], tasks: [], sessions: [], notes: [] });
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await app.locals.database.close();
  }
});

test("second startup leaves the same demo password and edited records untouched", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "studenthub-demo-"));
  const dbPath = path.join(directory, "studenthub.sqlite");
  try {
    const first = createApp({ databasePath: dbPath, demoAccount, cookieSecure: false });
    await first.locals.ready;
    const user = await first.locals.database.findUserByEmail(demoAccount.email);
    const originalHash = user.password_hash;
    const data = JSON.parse(await first.locals.database.readData(user.id));
    data.notes.push({ id: 99, title: "교수님 시연용 메모", content: "기존 데이터 유지 확인" });
    await first.locals.database.writeData(user.id, JSON.stringify(data), Date.now());
    await first.locals.database.close();

    const second = createApp({ databasePath: dbPath, demoAccount, cookieSecure: false });
    try {
      await second.locals.ready;
      const again = await second.locals.database.findUserByEmail(demoAccount.email);
      assert.equal(again.id, user.id);
      assert.equal(again.password_hash, originalHash);
      assert.deepEqual(JSON.parse(await second.locals.database.readData(again.id)), data);
    } finally {
      await second.locals.database.close();
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("seeding is disabled without configuration and rejects malformed credentials", async () => {
  const disabled = createApp({ databasePath: ":memory:", demoAccount: null, cookieSecure: false });
  try {
    await disabled.locals.ready;
    assert.equal(await disabled.locals.database.findUserByEmail(demoAccount.email), null);
  } finally {
    await disabled.locals.database.close();
  }

  const invalid = createApp({
    databasePath: ":memory:", cookieSecure: false,
    demoAccount: { name: "데모 학생", email: "test@example.com", password: "short" }
  });
  try {
    await assert.rejects(invalid.locals.ready, /데모 계정 설정 오류/);
    assert.equal(await invalid.locals.database.findUserByEmail("test@example.com"), null);
  } finally {
    await invalid.locals.database.close();
  }
});
