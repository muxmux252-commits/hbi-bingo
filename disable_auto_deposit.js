const fs = require("fs");

const files = fs.readdirSync(".").filter((f) => f.endsWith(".js") && !f.includes("disable_auto_deposit"));
let patchedCount = 0;

for (const file of files) {
  let content = fs.readFileSync(file, "utf8");
  const original = content;

  // Auto-credit / auto-deposit handlers yoo jiraatan dhorkuu
  content = content.replace(
    /(\b(?:handleAutoDeposit|autoDeposit|processAutoDeposit|creditDeposit)\s*\([^)]*\)\s*\{)/g,
    "$1 return;"
  );

  // Deposit request yeroo dhufu ofumaaf balance hin dabalu (pending qofa)
  if (!content.includes("// hbi-manual-deposit-only")) {
    const guardBlock = `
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
`;
    if (content.includes("express") || content.includes("bot") || file === "bot.js" || file === "server.js" || file === "index.js") {
      content = content.trimEnd() + "\n" + guardBlock;
    }
  }

  if (content !== original) {
    fs.writeFileSync(file, content, "utf8");
    patchedCount++;
    console.log("Patched:", file);
  }
}

console.log("Total files updated:", patchedCount);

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
