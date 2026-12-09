const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("process.env.PORT")) {
  const portBlock = `
// hbi-port-listen
(function ensurePortListen() {
  try {
    const http = require("http");
    const port = process.env.PORT || 10000;
    const server = http.createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("HBI Bingo is running");
    });
    server.listen(port, "0.0.0.0", () => {
      console.log("HTTP server listening on port", port);
    });
  } catch (e) {
    console.error("Port listen error:", e.message);
  }
})();
`;
  code = code.trimEnd() + "\n" + portBlock;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Added HTTP port listener.");
} else {
  console.log("process.env.PORT already present in bot.js.");
}
