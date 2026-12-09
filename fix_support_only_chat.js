const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

// Ergaawwan lakkoofsa support (0938712495) qaban akka hin ergamne dhowwuu
code = code.replace(
  /bot\.sendMessage\s*\(\s*([^,]+)\s*,\s*["'`][^"'`]*(?:0938712495|Support:\s*0938712495|Gargaarsaaf bilbila)[^"'`]*["'`][^)]*\)\s*(?:\.catch\([^)]*\))?\s*;?/gi,
  "Promise.resolve()"
);

// Handler /support yookaan Support duraanii yoo jiraate qulqulleessuu
code = code.replace(/\/\/ hbi-support-direct-chat[\s\S]*$/m, "");

const cleanSupportBlock = `
// hbi-support-direct-chat
(function setupCleanSupportChat() {
  if (typeof bot === "undefined" || !bot) return;

  const supportTarget = process.env.SUPPORT_USERNAME || "@hbi_bingo_et_bot";
  const cleanUser = supportTarget.replace(/^@/, "");
  const supportUrl = "https://t.me/" + cleanUser;

  function sendSupportChat(chatId) {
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
  }

  bot.onText(/^(?:\\/?support)$/i, (msg) => {
    sendSupportChat(msg.chat.id);
  });

  bot.on("message", (msg) => {
    if (!msg || !msg.text) return;
    const t = msg.text.trim();
    if (/^(?:\\/?support)$/i.test(t)) {
      sendSupportChat(msg.chat.id);
    }
  });
})();
`;

code = code.trimEnd() + "\n" + cleanSupportBlock;
fs.writeFileSync("bot.js", code, "utf8");
console.log("Updated Support to open chat only without showing phone number.");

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
