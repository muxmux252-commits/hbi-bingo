const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-render-port-and-safe-errors")) {
  const addition = `
// hbi-render-port-and-safe-errors
(function setupRenderPortAndSafeErrors() {
  const http = require("http");
  const port = Number(process.env.PORT || 10000);

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:", reason && reason.message ? reason.message : reason);
  });

  process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err && err.message ? err.message : err);
  });

  if (typeof app !== "undefined" && app && typeof app.listen === "function") {
    return;
  }

  const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("HBI Bingo server is running");
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.log("Port " + port + " already in use by existing server.");
    } else {
      console.error("HTTP server error:", err.message);
    }
  });

  server.listen(port, "0.0.0.0", () => {
    console.log("Fallback HTTP server listening on port " + port);
  });
})();
`;
  code = code + "\n" + addition;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Added Render port listener and safe error handlers.");
}

// hbi-manual-deposit-only
(function enforceManualDeposit() {
  global.hbiRequireManualDeposit = true;
  global.hbiAutoDepositEnabled = false;
  if (typeof global.hbiOnDepositRequest !== "function") {
    global.hbiOnDepositRequest = function (req) {
      return {
        status: "pending",
        autoCredited: false,
        message: "Gaaffiin deposit keessanii galmaa'eera. Telebirr irratti erga mirkanaa'ee booda admin credit ni dabarsa."
      };
    };
  }
})();

// hbi-manual-deposit-withdraw-only
(function enforceManualDepositAndWithdraw() {
  global.hbiRequireManualDeposit = true;
  global.hbiAutoDepositEnabled = false;
  global.hbiRequireManualWithdraw = true;
  global.hbiAutoWithdrawEnabled = false;

  if (typeof global.hbiOnDepositRequest !== "function") {
    global.hbiOnDepositRequest = function () {
      return {
        status: "pending",
        autoCredited: false,
        message: "Gaaffiin deposit keessanii galmaa'eera. Telebirr irratti erga mirkanaa'ee booda admin credit ni dabarsa."
      };
    };
  }

  if (typeof global.hbiOnWithdrawRequest !== "function") {
    global.hbiOnWithdrawRequest = function () {
      return {
        status: "pending",
        autoWithdrawn: false,
        message: "Gaaffiin withdraw keessanii galmaa'eera. Admin erga mirkaneessee booda kaffaltiin ni raawwatama."
      };
    };
  }
})();
