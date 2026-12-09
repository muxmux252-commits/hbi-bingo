const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

if (!code.includes("hbi-start-share-contact-and-menu")) {
  const block = `
// hbi-start-share-contact-and-menu
(function setupStartShareContactAndMenu() {
  if (typeof bot === "undefined" || !bot) return;

  const shareContactKeyboard = {
    reply_markup: {
      resize_keyboard: true,
      one_time_keyboard: false,
      keyboard: [
        [{ text: "Share Phone Number", request_contact: true }],
        ["Play Game"],
        ["Account Status", "Report Payment"],
        ["Request Payout"],
        ["Transfer Credit", "Invite", "How to Play"],
        ["Support", "Join Official Channel"]
      ]
    }
  };

  bot.onText(/^\\/start(?:\\s+.*)?$/i, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(
      chatId,
      "Baga nagaan gara *HBI Bingo* dhuftan!\\n\\nGalmaa'uuf *Share Phone Number* tuqaa, akkasumas *menu* gadii keessaa filannoo keessan fayyadamaa:",
      Object.assign({ parse_mode: "Markdown" }, shareContactKeyboard)
    ).catch(() => {});
  });

  bot.on("contact", (msg) => {
    const chatId = msg.chat.id;
    const phone = msg.contact && msg.contact.phone_number ? msg.contact.phone_number : "";
    bot.sendMessage(
      chatId,
      "Galmaa'iin keessan milkaa'eera!" + (phone ? "\\nBilbila: *" + phone + "*" : "") + "\\nAmma *menu* guutuu fayyadamuu dandeessu:",
      Object.assign({ parse_mode: "Markdown" }, shareContactKeyboard)
    ).catch(() => {});
  });
})();
`;
  code = code + "\n" + block;
  fs.writeFileSync("bot.js", code, "utf8");
  console.log("Updated /start to show Share Phone Number and all menu buttons to everyone.");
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
