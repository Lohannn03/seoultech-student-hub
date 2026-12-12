"use strict";

const express = require("express");
const path = require("node:path");
const { randomBytes, createHash, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const { createDatabase } = require("./database");
const { buildDemoData } = require("./demo-data");

const scryptAsync = promisify(scrypt);
const ROOT = __dirname;
const SESSION_AGE = 7 * 24 * 60 * 60 * 1000;
const HASH_OPTIONS = { N: 1 << 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

function createApp(options = {}) {
  const app = express();
  const db = createDatabase(options);

  const secure = options.cookieSecure === undefined ? process.env.NODE_ENV === "production" : options.cookieSecure;
  const cookieName = secure ? "__Host-studenthub" : "studenthub";
  const loginFailures = new Map();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "512kb" }));

  // Cookies are inaccessible to client-side JavaScript; use Secure on HTTPS production.
  function cookie(token, maxAgeSeconds) {
    return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`;
  }
  function tokenHash(token) {
    return createHash("sha256").update(token).digest("hex");
  }
  async function getSession(req) {
    const raw = req.headers.cookie || "";
    const pair = raw.split(";").map(v => v.trim()).find(v => v.startsWith(cookieName + "="));
    const token = pair ? pair.slice(cookieName.length + 1) : "";
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    return await db.findSession(tokenHash(token), Date.now());
  }
  async function authRequired(req, res, next) {
    const user = await getSession(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요합니다." });
    req.student = user;
    next();
  }
  async function issueSession(res, userId) {
    const token = randomBytes(32).toString("hex");
    await db.createSession(tokenHash(token), userId, Date.now() + SESSION_AGE);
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
  const defaultData = { classes: [], tasks: [], sessions: [], notes: [] };
  function withNotes(body) {
    if (!body) return { ...defaultData };
    const data = JSON.parse(body);
    return { ...data, notes: Array.isArray(data.notes) ? data.notes : [] };
  }
  function validData(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) return false;
    const { classes, tasks, sessions, notes } = body;
    if (![classes, tasks, sessions].every(x => Array.isArray(x) && x.length <= 2000)) return false;
    if (notes !== undefined && (!Array.isArray(notes) || notes.length > 200)) return false;
    const validId = x => x && Number.isSafeInteger(x.id) && x.id > 0;
    const validText = (x, limit) => typeof x === "string" && x.trim().length > 0 && x.length <= limit;
    const validDate = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x + "T00:00:00"));
    const validTime = x => typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
    return classes.every(x => validId(x) && validText(x.subject, 70) && Number.isInteger(x.day) && x.day >= 0 && x.day <= 6 && validTime(x.start) && validTime(x.end) && x.start < x.end)
      && tasks.every(x => validId(x) && validText(x.title, 100) && validText(x.subject, 70) && validDate(x.due) && typeof x.done === "boolean")
      && sessions.every(x => validId(x) && validText(x.subject, 70) && validDate(x.date) && Number.isInteger(x.minutes) && x.minutes >= 1 && x.minutes <= 1440)
      && (notes === undefined || notes.every(x => validId(x) && validText(x.title, 100) && validText(x.content, 1000)));
  }

  // Demo credentials are configured through private server environment variables.
  // Seeding is transactional and skips an existing account instead of replacing its work.
  const demoAccount = Object.hasOwn(options, "demoAccount")
    ? options.demoAccount
    : (process.env.DEMO_EMAIL || process.env.DEMO_PASSWORD
        ? { email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD,
            name: process.env.DEMO_NAME || "데모 학생" }
        : null);
  async function seedDemoAccount() {
    if (!demoAccount) return;
    const email = cleanEmail(demoAccount.email);
    const password = demoAccount.password;
    const name = typeof demoAccount.name === "string" ? demoAccount.name.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
      || typeof password !== "string" || password.length < 12 || password.length > 128
      || name.length < 2 || name.length > 60) {
      throw new Error("데모 계정 설정 오류: DEMO_EMAIL, DEMO_PASSWORD(12자 이상), DEMO_NAME을 확인하세요.");
    }
    const data = buildDemoData();
    if (!validData(data)) throw new Error("데모 학습 데이터 형식이 올바르지 않습니다.");
    const salt = randomBytes(16).toString("hex");
    const hash = await hashPassword(password, salt);
    const created = await db.createSeededUser(name, email, salt, hash, Date.now(), JSON.stringify(data));
    console.info(created ? "데모 계정 및 기본 데이터가 생성되었습니다."
      : "기존 데모 계정을 유지합니다. 사용자 데이터는 변경하지 않았습니다.");
  }
  const ready = db.ready.then(seedDemoAccount);
  app.locals.ready = ready;

  // Wait for schema initialization before processing API requests.
  app.use("/api", async (req, res, next) => {
    try { await ready; } catch (error) {
      console.error("Database unavailable:", error.message);
      return res.status(503).json({ error: "데이터베이스 연결이 불가능합니다." });
    }
    next();
  });

  // Check Origin on writes in addition to SameSite cookies.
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
    if (await db.findUserByEmail(clean)) {
      return res.status(409).json({ error: "이미 가입된 이메일입니다." });
    }
    const salt = randomBytes(16).toString("hex");
    const hash = await hashPassword(password, salt);
    try {
      const userId = await db.createUser(cleanName, clean, salt, hash, Date.now());
      await issueSession(res, userId);
      return res.status(201).json({ user: publicUser({ id: userId, name: cleanName, email: clean }) });
    } catch (error) {
      if (error.code === "23505" || String(error.message).includes("UNIQUE")) return res.status(409).json({ error: "이미 가입된 이메일입니다." });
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
    const row = await db.findUserByEmail(clean);
    const salt = row ? row.salt : "00".repeat(16);
    const computed = Buffer.from(await hashPassword(password, salt), "hex");
    const expected = Buffer.from(row ? row.password_hash : "00".repeat(64), "hex");
    if (!row || !timingSafeEqual(computed, expected)) {
      loginFailures.get(key).count++;
      return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
    }
    loginFailures.delete(key);
    await issueSession(res, row.id);
    res.json({ user: publicUser(row) });
  });

  app.get("/api/auth/me", async (req, res) => {
    const student = await getSession(req);
    if (!student) return res.status(401).json({ error: "로그인이 필요합니다." });
    res.json({ user: publicUser(student) });
  });
  app.post("/api/auth/logout", async (req, res) => {
    const raw = req.headers.cookie || "";
    const pair = raw.split(";").map(v => v.trim()).find(v => v.startsWith(cookieName + "="));
    const token = pair ? pair.slice(cookieName.length + 1) : "";
    if (/^[a-f0-9]{64}$/.test(token)) {
      await db.deleteSession(tokenHash(token));
    }
    res.setHeader("Set-Cookie", cookie("", 0));
    res.json({ ok: true });
  });

  app.get("/api/data", authRequired, async (req, res) => {
    const body = await db.readData(req.student.id);
    res.json(withNotes(body));
  });
  app.put("/api/data", authRequired, async (req, res) => {
    if (!validData(req.body)) return res.status(400).json({ error: "저장 데이터 형식이 올바르지 않습니다." });
    // Older clients send only classes/tasks/sessions. Retain their existing notes.
    const previous = req.body.notes === undefined ? await db.readData(req.student.id) : null;
    const notes = req.body.notes === undefined ? withNotes(previous).notes : req.body.notes;
    const body = JSON.stringify({
      classes: req.body.classes, tasks: req.body.tasks, sessions: req.body.sessions, notes
    });
    await db.writeData(req.student.id, body, Date.now());
    res.json({ ok: true });
  });

  // Serve public frontend assets; never expose credentials or database files.
  app.use("/css", express.static(path.join(ROOT, "css"), { index: false }));
  // Keep HTML and JavaScript on the same deployment revision after UI updates.
  // Authentication must not initialize against stale dashboard markup.
  app.use("/js", express.static(path.join(ROOT, "js"), {
    index: false,
    setHeaders(res) { res.setHeader("Cache-Control", "no-store"); }
  }));
  app.get("/", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.sendFile(path.join(ROOT, "index.html"));
  });
  app.use("/api", (req, res) => res.status(404).json({ error: "API endpoint not found" }));
  app.use((req, res) => res.status(404).type("text/plain").send("404 Not Found"));
  app.locals.database = db;
  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.locals.ready.then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`SeoulTech Student Hub running at http://localhost:${port}`);
    });
  }).catch(error => {
    console.error("Database initialization failed:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { createApp };
