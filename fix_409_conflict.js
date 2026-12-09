const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-409-conflict-guard")) {
  const guardBlock = `
// hbi-409-conflict-guard
(function setup409ConflictGuard() {
  if (typeof bot === "undefined" || !bot) return;

  let restarting = false;
  bot.on("polling_error", (err) => {
    const msg = err && err.message ? err.message : String(err);
    if (msg.includes("409") && !restarting) {
      restarting = true;
      console.warn("409 polling conflict detected, backing off for 8s...");
      bot.stopPolling().catch(() => {}).finally(() => {
        setTimeout(() => {
          restarting = false;
          bot.startPolling().catch(() => {});
        }, 8000);
      });
    }
  });
})();
`;
  code = code.trimEnd() + "\n" + guardBlock;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Added 409 polling conflict recovery guard.");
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
