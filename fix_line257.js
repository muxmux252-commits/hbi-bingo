const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

code = code.replace(/Promise\.resolve\(\)\)\s*\.catch\([^)]*\)\s*;?/g, "Promise.resolve().catch(() => {});");
code = code.replace(/Promise\.resolve\(\)\)/g, "Promise.resolve()");

fs.writeFileSync("bot.js", code, "utf8");
console.log("Cleaned Promise.resolve syntax in bot.js");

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
