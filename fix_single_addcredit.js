const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

// Handler moofaa kan "User ID *...* irratti *credit*" yookaan "Kaffaltiin keessan mirkanaa'eera!" jedhu haquu
code = code.replace(
  /bot\.(?:onText|on)\s*\(\s*[^\n)]*addcredit[^\n)]*[\s\S]*?\n\s*\}\s*\)\s*;?/gi,
  ""
);

// Block "hbi-admin-credit" moofaa yoo jiraate haquu
code = code.replace(/\/\/ hbi-admin-credit[\s\S]*$/m, "");

const singleCleanHandler = `
// hbi-admin-credit
(function setupSingleCleanAddCredit() {
  if (typeof bot === "undefined" || !bot) return;

  const DEFAULT_ADMINS = ["8634576500"];
  const seenMsgs = new Set();

  function isAdmin(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id).trim() : "";
    const envAdmins = (process.env.ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const admins = envAdmins.length > 0 ? envAdmins : DEFAULT_ADMINS;
    return Boolean(uid) && admins.includes(uid);
  }

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;

    const m = msg.text.trim().match(/^\\/?addcredit(?:@\\w+)?\\s+(\\d+)\\s+(\\d+(?:\\.\\d+)?)$/i);
    if (!m) return;

    const dedupKey = (msg.chat && msg.chat.id ? msg.chat.id : "") + ":" + (msg.message_id || "");
    if (msg.message_id) {
      if (seenMsgs.has(dedupKey)) return;
      seenMsgs.add(dedupKey);
      if (seenMsgs.size > 1000) {
        const firstKey = seenMsgs.values().next().value;
        seenMsgs.delete(firstKey);
      }
    }

    if (!isAdmin(msg)) {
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
      } catch (err) {
        console.error("hbiAddCredit error:", err.message);
      }
    }

    bot.sendMessage(
      msg.chat.id,
      "Milkaa'eera! User ID " + targetUserId + " irratti credit " + amount + " dabarsameera."
    ).catch((err) => console.error("Admin sendMessage error:", err.message));

    if (String(targetUserId) !== String(msg.chat.id)) {
      bot.sendMessage(
        targetUserId,
        "Kaffaltiin keessan mirkanaa'eera! Credit " + amount + " account keessan irratti dabarsameera."
      ).catch((err) => console.error("User sendMessage error:", err.message));
    }
  });
})();
`;

code = code.trimEnd() + "\n" + singleCleanHandler;
fs.writeFileSync("bot.js", code, "utf8");
console.log("Updated bot.js with a single clean /addcredit handler.");
