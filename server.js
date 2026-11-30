"use strict";

const express = require("express");
const path = require("node:path");

const ROOT = __dirname;

function createApp() {
  const app = express();
  app.disable("x-powered-by");

  // Serve only public assets. Do not expose server source or configuration files.
  app.use("/css", express.static(path.join(ROOT, "css"), { index: false }));
  app.use("/js", express.static(path.join(ROOT, "js"), { index: false }));

  // Simple HTTP API endpoint for demonstrating Express JSON responses.
  app.get("/api/health", (req, res) => {
    res.status(200).json({
      status: "ok",
      service: "SeoulTech Student Hub",
      server: "Express"
    });
  });

  // Serve the existing frontend through the Node.js server.
  app.get("/", (req, res) => {
    res.sendFile(path.join(ROOT, "index.html"));
  });

  app.use("/api", (req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

  app.use((req, res) => {
    res.status(404).type("text/plain").send("404 Not Found");
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, "0.0.0.0", () => {
    console.log(`SeoulTech Student Hub running at http://localhost:${port}`);
  });
}

module.exports = { createApp };
