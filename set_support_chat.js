const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-support-direct-chat")) {
  const supportBlock = `
// hbi-support-direct-chat
(function setupHbiSupportChat() {
  if (typeof bot === "undefined" || !bot) return;

  const supportTarget = process.env.SUPPORT_USERNAME || "@hbi_bingo_et_bot";
  const cleanUser = supportTarget.replace(/^@/, "");
  const supportUrl = "https://t.me/" + cleanUser;

  bot.onText(/^Support$/i, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(
      chatId,
      "Gargaarsaaf (*Support*) kallattiin *chat* banuuf *button* gadii tuqaa:",
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Chat with Support", url: supportUrl }]
          ]
        }
      }
    ).catch(() => {});
  });
})();
`;
  code = code + "\n" + supportBlock;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Added direct chat link for Support button.");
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
