const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8").trimEnd();
if (!code.endsWith("});")) {
  code = code + "\n});";
}
fs.writeFileSync("bot.js", code + "\n", "utf8");
console.log("Closed bot.js cleanly.");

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
