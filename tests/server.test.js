"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../server");

async function withServer(run) {
  const server = createApp().listen(0, "127.0.0.1");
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

test("GET / serves the existing Korean HTML page", () => withServer(async base => {
  const response = await fetch(base + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(await response.text(), /SeoulTech Student Hub/);
}));

test("GET /css/dashboard.css serves stylesheet", () => withServer(async base => {
  const response = await fetch(base + "/css/dashboard.css");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /\.stat-card/);
}));

test("GET /js/app.js serves frontend JavaScript", () => withServer(async base => {
  const response = await fetch(base + "/js/app.js");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /DOMContentLoaded/);
}));

test("GET /api/health responds with status 200 and JSON", () => withServer(async base => {
  const response = await fetch(base + "/api/health");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);
  assert.deepEqual(await response.json(), {
    status: "ok", service: "SeoulTech Student Hub", server: "Express"
  });
}));

test("unknown API returns JSON 404", () => withServer(async base => {
  const response = await fetch(base + "/api/unknown");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "API endpoint not found" });
}));

test("server source is not publicly served", () => withServer(async base => {
  for (const path of ["/server.js", "/package.json", "/README.md"]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404);
  }
}));
