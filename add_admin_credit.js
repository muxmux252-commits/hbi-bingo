const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-admin-credit")) {
  const adminBlock = `
// hbi-admin-credit
(function setupHbiAdminCredit() {
  if (typeof bot === "undefined" || !bot) return;

  const ADMIN_IDS = (process.env.ADMIN_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);

  function isAdmin(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id) : "";
    if (!uid) return false;
    if (ADMIN_IDS.length > 0) return ADMIN_IDS.includes(uid);
    return false;
  }

  bot.onText(/^\\/addcredit(?:@\\w+)?\\s+(\\d+)\\s+(\\d+(?:\\.\\d+)?)$/i, (msg, match) => {
    if (!isAdmin(msg)) return;
    const targetUserId = match[1];
    const amount = Number(match[2]);
    if (!amount || amount <= 0) return;

    // Yoo global/db object jiraate dabarsuuf
    if (typeof global.hbiAddCredit === "function") {
      global.hbiAddCredit(targetUserId, amount);
    }

    bot.sendMessage(
      msg.chat.id,
      "User ID *" + targetUserId + "* irratti *credit* *" + amount + "* dabarsameera."
    ).catch(() => {});

    bot.sendMessage(
      targetUserId,
      "Kaffaltiin keessan mirkanaa'eera! *Credit* *" + amount + "* *account* keessan irratti dabarsameera."
    ).catch(() => {});
  });
})();
`;
  code = code.trimEnd() + "\n" + adminBlock;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Added /addcredit admin helper.");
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
