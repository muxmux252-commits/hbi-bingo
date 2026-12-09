const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

code = code.replace(/\/\/ hbi-invite-handler[\s\S]*?(?=\n\/\/ hbi-|\n\(function|\z)/g, "");
code = code.replace(/\/\/ hbi-support-direct-chat[\s\S]*?(?=\n\/\/ hbi-|\n\(function|\z)/g, "");

const combinedBlock = `
// hbi-invite-handler
(function setupHbiInviteHandler() {
  if (typeof bot === "undefined" || !bot) return;

  const botUsername = (process.env.BOT_USERNAME || "hbi_bingo_et_bot").replace(/^@/, "");

  function sendInviteLink(msg) {
    if (!msg || !msg.chat || !msg.chat.id) return;
    const userId = msg.from && msg.from.id ? msg.from.id : msg.chat.id;
    const inviteUrl = "https://t.me/" + botUsername + "?start=" + userId;

    bot.sendMessage(
      msg.chat.id,
      "Hiriyoota keessan affeeraa:\\n" + inviteUrl,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: "Share Invite Link", url: "https://t.me/share/url?url=" + encodeURIComponent(inviteUrl) + "&text=" + encodeURIComponent("HBI Bingo irratti na waliin taphadhaa!") }]
          ]
        }
      }
    ).catch((err) => {
      console.error("Invite sendMessage error:", err.message);
    });
  }

  bot.onText(/^\\/?invite(?:@\\w+)?$/i, (msg) => {
    sendInviteLink(msg);
  });

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    if (/^(?:\\/?invite)$/i.test(msg.text.trim())) {
      sendInviteLink(msg);
    }
  });
})();

// hbi-support-direct-chat
(function setupHbiSupportChatButton() {
  if (typeof bot === "undefined" || !bot) return;

  const rawTarget = process.env.SUPPORT_USERNAME || "@hbi_bingo_et_bot";
  const cleanTarget = String(rawTarget).trim().replace(/^@/, "");
  const chatUrl = "https://t.me/" + cleanTarget;

  function replyWithSupportChat(msg) {
    if (!msg || !msg.chat || !msg.chat.id) return;
    bot.sendMessage(
      msg.chat.id,
      "Gargaarsaaf (*Support*) kallattiin *chat* banuuf *button* gadii tuqaa:",
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Chat with Support", url: chatUrl }]
          ]
        }
      }
    ).catch((err) => {
      console.error("Support sendMessage error:", err.message);
    });
  }

  bot.onText(/^\\/?support(?:@\\w+)?$/i, (msg) => {
    replyWithSupportChat(msg);
  });

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    if (/^(?:\\/?support)$/i.test(msg.text.trim())) {
      replyWithSupportChat(msg);
    }
  });
})();
`;

code = code.trimEnd() + "\n" + combinedBlock;
fs.writeFileSync("bot.js", code, "utf8");
console.log("Updated Invite and Support handlers cleanly.");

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
