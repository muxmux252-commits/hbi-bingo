const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-show-all-buttons")) {
  const menuBlock = `
// hbi-show-all-buttons
(function setupHbiFullMenu() {
  if (typeof bot === "undefined" || !bot) return;

  const fullKeyboard = {
    reply_markup: {
      resize_keyboard: true,
      keyboard: [
        ["Play Game"],
        ["Account Status", "Report Payment"],
        ["Request Payout"],
        ["Transfer Credit", "Invite", "How to Play"],
        ["Support", "Join Official Channel"]
      ]
    }
  };

  bot.onText(/^\\/start(?:\\s+.*)?$/i, (msg) => {
    setTimeout(() => {
      bot.sendMessage(
        msg.chat.id,
        "Baga nagaan gara *HBI Bingo* dhuftan! Menu gadii filachuun itti fufaa:",
        Object.assign({ parse_mode: "Markdown" }, fullKeyboard)
      ).catch(() => {});
    }, 350);
  });

  bot.on("contact", (msg) => {
    setTimeout(() => {
      bot.sendMessage(
        msg.chat.id,
        "Menu guutuu argattanii jirtu:",
        fullKeyboard
      ).catch(() => {});
    }, 500);
  });
})();
`;
  code = code + "\n" + menuBlock;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Added full menu keyboard for all users.");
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
