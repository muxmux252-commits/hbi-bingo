const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

code = code.replace(/\/\/ hbi-admin-credit[\s\S]*?(?=\n\/\/ hbi-|\n\(function|\z)/g, "");

const cleanBlock = `
// hbi-admin-credit
(function setupHbiAdminCreditClean() {
  if (typeof bot === "undefined" || !bot) return;

  const DEFAULT_ADMINS = ["8634576500"];
  const processedMsgIds = new Set();

  function getAdminIds() {
    const envList = (process.env.ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return envList.length > 0 ? envList : DEFAULT_ADMINS;
  }

  function isAdminMsg(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id).trim() : "";
    if (!uid) return false;
    return getAdminIds().includes(uid);
  }

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    const key = (msg.chat && msg.chat.id ? msg.chat.id : "") + ":" + (msg.message_id || "");
    if (msg.message_id && processedMsgIds.has(key)) return;

    const m = msg.text.trim().match(/^\\/?addcredit(?:@\\w+)?\\s+(\\d+)\\s+(\\d+(?:\\.\\d+)?)$/i);
    if (!m) return;

    if (msg.message_id) {
      processedMsgIds.add(key);
      if (processedMsgIds.size > 500) {
        const first = processedMsgIds.values().next().value;
        processedMsgIds.delete(first);
      }
    }

    if (!isAdminMsg(msg)) {
      bot.sendMessage(msg.chat.id, "Command kun admin qofaaf heeyyamameera.").catch(() => {});
      return;
    }

    const targetUserId = m[1];
    const amount = Number(m[2]);
    if (!amount || amount <= 0) {
      bot.sendMessage(msg.chat.id, "Hamma sirrii galchaa, fakkeenya: /addcredit 8634576500 50").catch(() => {});
      return;
    }

    if (typeof global.hbiAddCredit === "function") {
      try {
        global.hbiAddCredit(targetUserId, amount);
      } catch (e) {
        console.error("hbiAddCredit hook error:", e.message);
      }
    }

    bot.sendMessage(
      msg.chat.id,
      "Milkaa'eera! User ID " + targetUserId + " irratti credit " + amount + " dabarsameera."
    ).catch((err) => console.error("Admin reply error:", err.message));

    if (String(targetUserId) !== String(msg.chat.id)) {
      bot.sendMessage(
        targetUserId,
        "Kaffaltiin keessan mirkanaa'eera! Credit " + amount + " account keessan irratti dabarsameera."
      ).catch((err) => console.error("User notify error:", err.message));
    }
  });
})();
`;

code = code.trimEnd() + "\n" + cleanBlock;
fs.writeFileSync("bot.js", code, "utf8");
console.log("Cleaned /addcredit duplicate messages and formatting.");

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
