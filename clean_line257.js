const fs = require("fs");
let lines = fs.readFileSync("bot.js", "utf8").split("\n");

lines = lines.map((line) => {
  if (line.includes("Promise.resolve()")) {
    return "Promise.resolve().catch(() => {});";
  }
  return line;
});

fs.writeFileSync("bot.js", lines.join("\n"), "utf8");
console.log("Cleaned line 257 cleanly.");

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
