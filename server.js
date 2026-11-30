"use strict";

const express = require("express");
const path = require("node:path");
const fs = require("node:fs");
const { randomBytes, createHash, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const { DatabaseSync } = require("node:sqlite");

const scryptAsync = promisify(scrypt);
const ROOT = __dirname;
const SESSION_AGE = 7 * 24 * 60 * 60 * 1000;
const HASH_OPTIONS = { N: 1 << 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

function createApp(options = {}) {
  const app = express();
  const dbPath = options.databasePath || process.env.DB_PATH || path.join(ROOT, "data", "studenthub.sqlite");
  if (dbPath !== ":memory:") fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS student_data (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());

  const secure = options.cookieSecure === undefined ? process.env.NODE_ENV === "production" : options.cookieSecure;
  const cookieName = secure ? "__Host-studenthub" : "studenthub";
  const loginFailures = new Map();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "128kb" }));

  // Cookies are inaccessible to client-side JavaScript; use Secure on HTTPS production.
  function cookie(token, maxAgeSeconds) {
    return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`;
  }
  function tokenHash(token) {
    return createHash("sha256").update(token).digest("hex");
  }
  function getSession(req) {
    const raw = req.headers.cookie || "";
    const pair = raw.split(";").map(v => v.trim()).find(v => v.startsWith(cookieName + "="));
    const token = pair ? pair.slice(cookieName.length + 1) : "";
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    return db.prepare(`
      SELECT users.id, users.name, users.email
      FROM sessions JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(tokenHash(token), Date.now()) || null;
  }
  function authRequired(req, res, next) {
    const user = getSession(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요합니다." });
    req.student = user;
    next();
  }
  function issueSession(res, userId) {
    const token = randomBytes(32).toString("hex");
    db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(tokenHash(token), userId, Date.now() + SESSION_AGE);
    res.setHeader("Set-Cookie", cookie(token, SESSION_AGE / 1000));
  }
  function validateSameOrigin(req, res, next) {
    const origin = req.get("origin");
    if (origin) {
      try {
        if (new URL(origin).host !== req.get("host")) return res.status(403).json({ error: "허용되지 않은 요청입니다." });
      } catch {
        return res.status(403).json({ error: "허용되지 않은 요청입니다." });
      }
    }
    next();
  }
  function cleanEmail(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
  }
  function publicUser(row) {
    return { id: row.id, name: row.name, email: row.email };
  }
  async function hashPassword(password, salt) {
    return (await scryptAsync(password, Buffer.from(salt, "hex"), 64, HASH_OPTIONS)).toString("hex");
  }
  const defaultData = { classes: [], tasks: [], sessions: [] };
  function validData(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) return false;
    const { classes, tasks, sessions } = body;
    if (![classes, tasks, sessions].every(x => Array.isArray(x) && x.length <= 2000)) return false;
    const validId = x => x && Number.isSafeInteger(x.id) && x.id > 0;
    const validText = (x, limit) => typeof x === "string" && x.trim().length > 0 && x.length <= limit;
    const validDate = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x + "T00:00:00"));
    const validTime = x => typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
    return classes.every(x => validId(x) && validText(x.subject, 70) && Number.isInteger(x.day) && x.day >= 0 && x.day <= 6 && validTime(x.start) && validTime(x.end) && x.start < x.end)
      && tasks.every(x => validId(x) && validText(x.title, 100) && validText(x.subject, 70) && validDate(x.due) && typeof x.done === "boolean")
      && sessions.every(x => validId(x) && validText(x.subject, 70) && validDate(x.date) && Number.isInteger(x.minutes) && x.minutes >= 1 && x.minutes <= 1440);
  }

  // The API accepts JSON only, and checks Origin in addition to SameSite cookies.
  app.use("/api", (req, res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return validateSameOrigin(req, res, next);
    next();
  });

  app.get("/api/health", (req, res) => res.status(200).json({
    status: "ok", service: "SeoulTech Student Hub", server: "Express"
  }));

  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const clean = cleanEmail(email);
    if (cleanName.length < 2 || cleanName.length > 60
      || clean.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)
      || typeof password !== "string" || password.length < 10 || password.length > 128) {
      return res.status(400).json({ error: "이름, 이메일, 비밀번호(10자 이상)를 확인해 주세요." });
    }
    if (db.prepare("SELECT id FROM users WHERE email = ?").get(clean)) {
      return res.status(409).json({ error: "이미 가입된 이메일입니다." });
    }
    const salt = randomBytes(16).toString("hex");
    const hash = await hashPassword(password, salt);
    try {
      const row = db.prepare("INSERT INTO users (name, email, salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(cleanName, clean, salt, hash, Date.now());
      issueSession(res, Number(row.lastInsertRowid));
      return res.status(201).json({ user: publicUser({ id: Number(row.lastInsertRowid), name: cleanName, email: clean }) });
    } catch (error) {
      if (String(error.message).includes("UNIQUE")) return res.status(409).json({ error: "이미 가입된 이메일입니다." });
      throw error;
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body || {};
    const clean = cleanEmail(email);
    if (!clean || typeof password !== "string") return res.status(400).json({ error: "이메일과 비밀번호를 입력해 주세요." });
    const key = req.ip + ":" + clean;
    const limit = loginFailures.get(key);
    const now = Date.now();
    if (limit && limit.until > now && limit.count >= 8) {
      return res.status(429).json({ error: "로그인 시도가 많습니다. 15분 후 다시 시도해 주세요." });
    }
    if (!limit || limit.until <= now) loginFailures.set(key, { count: 0, until: now + 15 * 60 * 1000 });
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(clean);
    const salt = row ? row.salt : "00".repeat(16);
    const computed = Buffer.from(await hashPassword(password, salt), "hex");
    const expected = Buffer.from(row ? row.password_hash : "00".repeat(64), "hex");
    if (!row || !timingSafeEqual(computed, expected)) {
      loginFailures.get(key).count++;
      return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
    }
    loginFailures.delete(key);
    issueSession(res, row.id);
    res.json({ user: publicUser(row) });
  });

  app.get("/api/auth/me", (req, res) => {
    const student = getSession(req);
    if (!student) return res.status(401).json({ error: "로그인이 필요합니다." });
    res.json({ user: publicUser(student) });
  });
  app.post("/api/auth/logout", (req, res) => {
    const raw = req.headers.cookie || "";
    const pair = raw.split(";").map(v => v.trim()).find(v => v.startsWith(cookieName + "="));
    const token = pair ? pair.slice(cookieName.length + 1) : "";
    if (/^[a-f0-9]{64}$/.test(token)) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash(token));
    }
    res.setHeader("Set-Cookie", cookie("", 0));
    res.json({ ok: true });
  });

  app.get("/api/data", authRequired, (req, res) => {
    const row = db.prepare("SELECT body FROM student_data WHERE user_id = ?").get(req.student.id);
    res.json(row ? JSON.parse(row.body) : defaultData);
  });
  app.put("/api/data", authRequired, (req, res) => {
    if (!validData(req.body)) return res.status(400).json({ error: "저장 데이터 형식이 올바르지 않습니다." });
    const body = JSON.stringify({
      classes: req.body.classes, tasks: req.body.tasks, sessions: req.body.sessions
    });
    db.prepare(`INSERT INTO student_data (user_id, body, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at`)
      .run(req.student.id, body, Date.now());
    res.json({ ok: true });
  });

  // Serve public frontend assets; never expose credentials or database files.
  app.use("/css", express.static(path.join(ROOT, "css"), { index: false }));
  app.use("/js", express.static(path.join(ROOT, "js"), { index: false }));
  app.get("/", (req, res) => res.sendFile(path.join(ROOT, "index.html")));
  app.use("/api", (req, res) => res.status(404).json({ error: "API endpoint not found" }));
  app.use((req, res) => res.status(404).type("text/plain").send("404 Not Found"));
  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, "0.0.0.0", () => {
    console.log(`SeoulTech Student Hub running at http://localhost:${port}`);
  });
}

module.exports = { createApp };
