const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

code = code.replace(/\/\/ hbi-cartella-tiers[\s\S]*?(?=\n\/\/ hbi-|\n\(function|\z)/g, "");

const tierBlock = `
// hbi-cartella-tiers
(function setupHbiCartellaTiers() {
  if (typeof bot === "undefined" || !bot) return;

  const TIERS = [10, 20, 50, 100];
  const userSelections = new Map();

  function parseStakeAndCartella(text) {
    if (!text || typeof text !== "string") return null;
    const cleaned = text.trim();

    // Fakkeenya: "Cartella abba 50" yookaan "abba 50" yookaan "Cartella 50 #12"
    const tierMatch = cleaned.match(/(?:cartella\s+)?abba\s+(10|20|50|100)(?:\s*(?:#|no\.?|cartella)?\s*(\d+))?/i);
    if (tierMatch) {
      return {
        stake: Number(tierMatch[1]),
        cartellaNo: tierMatch[2] ? Number(tierMatch[2]) : null
      };
    }
    return null;
  }

  global.hbiCartellaTiers = {
    tiers: TIERS,
    select: (userId, stake, cartellaNo) => {
      userSelections.set(String(userId), { stake, cartellaNo, updatedAt: Date.now() });
    },
    get: (userId) => userSelections.get(String(userId)) || null
  };

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    const parsed = parseStakeAndCartella(msg.text);
    if (!parsed) return;

    const uid = msg.from && msg.from.id ? String(msg.from.id) : String(msg.chat.id);
    const { stake, cartellaNo } = parsed;

    userSelections.set(uid, { stake, cartellaNo, updatedAt: Date.now() });

    if (typeof global.hbiDeductCredit === "function") {
      try {
        global.hbiDeductCredit(uid, stake);
      } catch (e) {
        console.error("hbiDeductCredit hook error:", e.message);
      }
    }

    const cartellaLabel = cartellaNo ? " (Cartella #" + cartellaNo + ")" : "";
    bot.sendMessage(
      msg.chat.id,
      "Cartella abba " + stake + cartellaLabel + " filatameera! Hamma taphaa: " + stake + "."
    ).catch((err) => console.error("Cartella reply error:", err.message));
  });
})();
`;

code = code.trimEnd() + "\n" + tierBlock;
fs.writeFileSync("bot.js", code, "utf8");
console.log("Added cartella tiers (10, 20, 50, 100) to bot.js.");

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
