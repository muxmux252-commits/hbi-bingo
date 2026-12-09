const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-port-listen")) {
  const block = `
// hbi-port-listen
(function startHttpKeepAlive() {
  try {
    const http = require("http");
    const port = process.env.PORT || 10000;
    const srv = http.createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("OK");
    });
    srv.listen(port, "0.0.0.0", () => {
      console.log("Listening on port", port);
    });
  } catch (err) {
    console.error("HTTP listen failed:", err.message);
  }
})();
`;
  code = code.trimEnd() + "\n" + block;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Injected HTTP port listener into bot.js");
} else {
  console.log("HTTP port listener already in bot.js");
}
